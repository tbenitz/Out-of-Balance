// OUT OF BALANCE • sound stage
// Deterministic PCM sources and live filters. Nothing is fetched, decoded or
// played before a gesture. Rack voices loop, impact voices self-disconnect.
const bounded=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),tau=2*Math.PI;
const modes={
 // resonances in Hz, ringing time and proportion of broadband sound
 metal:[[113,317,511,941,1358,2312],.39,.23],
 glass:[[795,1267,1851,2551,3517],.46,.08],
 ceramic:[[440,741,1214,2354],.24,.09],
 wood:[[104,193,324,449,961],.124,.27],
 cardboard:[[79,123,211,344],.077,.6],
 fabric:[[63,98,131],.052,.28],
 stone:[[92,146,284,369,687],.096,.39],
 plastic:[[176,392,598,955],.143,.31],
 rubber:[[76,161,258],.14,.08]
};
function bank(ctx){
 let seed=53826;
 const sr=ctx.sampleRate,random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),white=()=>random()*2-1;
 const noise=ctx.createBuffer(1,sr*3,sr),data=noise.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=white();
 const engine=ctx.createBuffer(1,sr,sr),combustion=engine.getChannelData(0);
 // Two firing pulses per revolution. Uneven ignition timing and exhaust
 // response make the low range rumble while combustion gets brighter at speed.
 for(let j=0;j<48;j++){
  const start=Math.floor(sr*(j+.073*random())/48),v=(j%4===0?1:j%2?.67:.85)*(.86+.14*random());
  for(let i=0;i<sr*.086;i++){
   const t=i/sr,phase=t*tau,burn=Math.exp(-t*125),muffler=Math.exp(-t*48);
   combustion[(i+start)%sr]+=v*(.48*Math.sin(phase*(67+28*burn))*muffler+
    .39*Math.sin(phase*138)*burn+.28*Math.sin(phase*243)*burn+white()*.181*burn);
  }
 }
 const out={noise,engine};
 for(const [id,[hz,decay,air]] of Object.entries(modes)){
  const b=ctx.createBuffer(1,Math.ceil(sr*decay*1.81),sr),d=b.getChannelData(0);
  let smooth=0;
  for(let i=0;i<d.length;i++){
   const w=white(),t=i/sr;
   smooth+=.42*(w-smooth);
   d[i]=air*(id==='glass'||id==='metal'?w:smooth)*Math.exp(-t*65);
  }
  for(let n=0;n<hz.length;n++){
   let amp=.47/(1+n*.6),x=1,y=0;
   const phase=tau*hz[n]/sr,co=Math.cos(phase),si=Math.sin(phase),damp=Math.exp(-(3.1+n*.5)/(sr*decay));
   for(let i=0;i<d.length;i++){
    d[i]+=amp*y;
    const old=x;x=x*co-y*si;y=old*si+y*co;amp*=damp;
   }
  }
  out[id]=b;
 }
 return out;
}
export class Sound{
 constructor(){
  this.level=.55;this.ctx=null;this.live=false;this.run=null;this.voices=new Set();
  this.next=new Map();this.sequence=0;
 }
 start(){
  const C=globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!C)return;
  try{
   if(!this.ctx||this.ctx.state==='closed')this.init(new C({latencyHint:'interactive'}));
   if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
   this.live=true;
  }catch{
   // The simulator remains playable when audio devices are unavailable.
   this.ctx?.close().catch(()=>{});this.ctx=null;
  }
 }
 init(ctx){
  this.ctx=ctx;this.bank=bank(ctx);this.params=new WeakMap();this.run=null;this.next.clear();this.voices.clear();
  const master=this.master=ctx.createGain(),mix=this.mix=ctx.createGain(),loop=this.loop=ctx.createGain();
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-12;limiter.knee.value=10;limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.12;
  master.gain.value=this.level;loop.gain.value=0;loop.connect(mix);mix.connect(limiter);limiter.connect(master);master.connect(ctx.destination);
  const delay=ctx.createDelay(.25),room=this.room=ctx.createGain(),reflection=ctx.createBiquadFilter();
  delay.delayTime.value=.096;room.gain.value=.04;reflection.type='lowpass';reflection.frequency.value=2600;
  mix.connect(delay);delay.connect(reflection);reflection.connect(room);room.connect(limiter);
  this.rack={};
  for(const [name,kind,filter,hz,q] of [
   ['engine','engine','lowpass',640,.63],['gear','triangle','lowpass',1300,.46],['bass','sine','lowpass',160,.6],
   ['road','noise','bandpass',380,.84],['air','noise','lowpass',570,.64],['rain','noise','highpass',2600,.82],
   ['skid','noise','bandpass',1530,6],['rub','triangle','bandpass',1670,2],['slide','noise','bandpass',760,1.2],
   ['pump','triangle','lowpass',790,.84]
  ]){
   const sample=this.bank[kind],source=sample?ctx.createBufferSource():ctx.createOscillator();
   if(sample){source.buffer=sample;source.loop=true}else source.type=kind;
   const eq=ctx.createBiquadFilter(),gain=ctx.createGain();
   eq.type=filter;eq.frequency.value=hz;eq.Q.value=q;gain.gain.value=0;
   source.connect(eq);eq.connect(gain);gain.connect(loop);
   source.start(0,sample&&kind==='noise'?Math.random()*2:0);
   this.rack[name]={rate:sample?source.playbackRate:source.frequency,frequency:eq.frequency,gain:gain.gain};
  }
 }
 volume(v){
  if(!Number.isFinite(+v))return;
  this.level=bounded(+v);
  if(this.ctx)this.master.gain.setTargetAtTime(this.level,this.ctx.currentTime,.019);
 }
 pause(){
  this.live=false;
  if(!this.ctx)return;
  const t=this.ctx.currentTime;
  this.params.delete(this.loop.gain);this.loop.gain.setTargetAtTime(0,t,.012);
  for(const source of this.voices){
   if(source.ui)continue;
   source.fade.gain.cancelScheduledValues(t);source.fade.gain.setTargetAtTime(0,t,.012);source.stop(t+.061);
  }
 }
 gate(key,delay){
  const t=this.ctx.currentTime;
  if((this.next.get(key)||0)>t)return false;
  this.next.set(key,t+delay);return true;
 }
 // Skip inaudible parameter changes and keep the browser automation queues short.
 tune(param,target,t,smooth){
  const value=this.params.get(param);
  if(value!==undefined&&Math.abs(target-value)<Math.max(.000013,Math.abs(target)*.0012))return;
  this.params.set(param,target);param.setTargetAtTime(target,t,smooth);
 }
 // Sources may be pitched buffers, filtered noise or swept oscillators.
 voice(name,level,duration,pitch=1,end=pitch,pan=0,delay=0,filter=0,ui=false){
  const ctx=this.ctx;
  if(!ctx||!this.level||level<.001||this.voices.size>=38||(!this.live&&!ui))return;
  const t=ctx.currentTime+delay,buf=this.bank[name];
  let source=buf?ctx.createBufferSource():ctx.createOscillator();
  if(buf)source.buffer=buf;else source.type=name;
  const freq=buf?source.playbackRate:source.frequency;
  freq.setValueAtTime(Math.max(.04,pitch),t);
  if(pitch!==end)freq.exponentialRampToValueAtTime(Math.max(.04,end),t+duration*.83);
  let node=source;
  if(filter){
   const eq=ctx.createBiquadFilter();eq.type='bandpass';eq.frequency.value=filter;eq.Q.value=.84;
   node.connect(eq);node=eq;
  }
  if(pan&&ctx.createStereoPanner){
   const p=ctx.createStereoPanner();p.pan.value=bounded(pan,-.92,.92);node.connect(p);node=p;
  }
  const fade=ctx.createGain(),g=fade.gain;
  source.fade=fade;source.ui=ui;node.connect(fade);fade.connect(this.mix);
  g.setValueAtTime(.00001,t);g.linearRampToValueAtTime(level,t+(buf&&name!=='noise'?.0009:.004));
  if(buf&&name!=='noise')g.setValueAtTime(level,t+duration*.57);
  g.exponentialRampToValueAtTime(.00001,t+duration);
  this.voices.add(source);
  source.onended=()=>{this.voices.delete(source);source.disconnect();fade.disconnect()};
  if(buf)source.start(t,name==='noise'?Math.random()*.94:0);else source.start(t);
  source.stop(t+duration+.008);
 }
 strike(mat,mass,gain,pan=0,delay=0){
  if(!modes[mat])mat='wood';
  const rate=bounded((37/Math.max(1,mass||34))**.13,.56,1.46)*(.94+Math.random()*.12);
  this.voice(mat,gain,this.bank[mat].duration/rate,rate,rate,pan,delay);
  this.voice('sine',gain*.55,.146,124*rate,44*rate,pan,delay);
 }
 event(type,b,c){
  if(!this.ctx||!this.level||type==='remove')return;
  if(type==='click'||type==='note'||type==='power'||type==='finish'){
   const tones=type==='power'?[523,784,1046]:type==='finish'?[392,494,587,784,987]:type==='click'?[780]:[622,831];
   if(!this.gate('ui',.049))return;
   tones.forEach((hz,i)=>this.voice('sine',type==='click'?.116:.147,type==='click'?.085:.367,hz,hz*.996,0,.067*i,0,true));
   if(type==='click')this.voice('noise',.096,.058,1,1,0,0,1940,true);
   return;
  }
  if(!this.live)return;
  const p=this.run?.player,car=typeof c==='object'?c:b?.owner||(b?.spec?b:null),pos=b?.pos||car?.pos;
  let pan=0,amp=1;
  if(pos&&p){
   const dx=pos.x-p.pos.x,dz=pos.z-p.pos.z,dist=Math.hypot(dx,dz);
   if(dist>35)return;
   pan=bounded((dx*Math.cos(p.yaw)+dz*Math.sin(p.yaw))/(4+dist*.85),-.87,.87);
   amp=(car?.id ? .52 : 1)/(1+.024*dist*dist);
  }
  const mat=b?.c?.material||'metal',mass=b?.mass||b?.c?.mass||45;
  if(type==='knock'){
   const force=bounded((c||1)*.119+.076);
   if(!this.gate(force>.5?'hit':'tap',force>.5?.023:.075))return;
   this.strike(mat,mass,amp*force*.56,pan);return;
  }
  if(type==='lift'){
   this.strike('metal',19,.259*amp,pan);
   this.voice('triangle',.068*amp,.455,246,667,pan);
   this.voice('noise',.26*amp,.539,1,.56,pan,0,964);return;
  }
  if(type==='loaded'){
   this.strike(mat,mass,.367*amp,pan);
   this.voice('noise',.19*amp,.192,.92,.71,pan,.035,310);
   if(!car?.id)this.voice('sine',.115,.179,880,1050,0,.05);return;
  }
  if(type==='lost'){
   if(this.gate('loss',.109)){
    this.voice('noise',amp*.251,.48,1.4,.54,pan,0,798);
    this.voice('triangle',amp*.08,.433,386,89,pan);
   }
   return;
  }
  if(type==='smash'||type==='wall'||type==='break'||type==='tip'){
   if(!this.gate('smash',.046))return;
   const material=type==='break'?mat:type==='smash'?({glass:'glass',fence:'wood',display:'cardboard',barrier:'plastic',shelf:'metal'})[b?.kind]||'metal':'metal';
   this.strike(material,type==='break'?mass:236,amp*.67,pan);
   this.voice('noise',amp*.47,.409,.82,.41,pan,0,222);
   this.voice('sine',amp*.301,.39,85,36,pan);
   if(material==='glass'||material==='ceramic'){
    for(let i=0;i<7;i++){
     const rate=.68+Math.random()*1.55;
     this.voice('glass',amp*(.266-i*.023),.421,rate,rate,pan+Math.random()-.5,.031+i*.057);
    }
   }else{
    for(let i=0;i<4;i++){
     const pitch=.71+Math.random()*.89,wait=.024+.061*i,place=pan+.52*(Math.random()-.5);
     this.voice(material,amp*(.284-.052*i),.34,pitch,pitch,place,wait);
     this.voice('noise',amp*.28,.15,1.37,.95,place,wait,material==='cardboard'?2650:1103);
    }
   }
  }
 }
 update(run,dt){
  if(!this.ctx||!this.live||!run?.player||this.ctx.state==='closed')return;
  const now=this.ctx.currentTime;
  if(run!==this.run){this.run=run;this.frameTime=-1;this.lastGear=0;this.wasStab=false;this.wasOver=false}
  if(now-this.frameTime<.018)return;
  this.frameTime=now;
  if(!this.level)return;
  const p=run.player,m=run.map,s=Math.abs(p.speed),spec=p.spec,n=bounded(s/spec.speed),
   acc=bounded(p.acc/4),load=bounded(p.mass/spec.mass,0,1.75),throttle=bounded(n*.62+acc*.82+load*.15),
   t=run.time,rock=bounded(Math.abs(p.vy)*.89+Math.abs(p.rv)*.55+Math.abs(p.pv)*.48),
   stress=p.count?bounded((86-p.stability)/66):0,heavy=spec.mass>2600;
  this.tune(this.loop.gain,.96,now,.042);
  this.tune(this.room.gain,[1,2,5,13].includes(m.location)?.219:.035,now,.16);
  const mod=(id,level,hz,tone,smooth=.072)=>{
   const voice=this.rack[id];
   this.tune(voice.gain,level,now,smooth);
   if(!level)return;
   this.tune(voice.rate,hz,now,smooth);
   this.tune(voice.frequency,tone,now,smooth);
  };
  const gear=n>.84?4:n>.62?3:n>.42?2:n>.226?1:0;
  if(gear!==this.lastGear&&this.gate('shift',.23)){
   this.strike('metal',111,.083);this.lastGear=gear;
  }
  const revolutions=(heavy?.42:.647)+1.22*n+1.06*(n-gear*.203)+throttle*.28+Math.sin(t*13)*.019;
  mod('engine',.165+throttle*.206+load*.022,revolutions*(1+load*.06),433+930*throttle+218*n);
  mod('bass',.04+throttle*.049,revolutions*46.7,240);
  mod('gear',.005+.017*n+.008*acc,spec.id<2?184+541*n:83+229*n,1430);
  if(p.speed<-.36&&this.gate('reverse',.845))this.voice('sine',.072,.289,956,956);
  const rough=[4,6,8,12].includes(m.location),wet=m.wet||m.ice;
  mod('road',Math.sqrt(n)*(rough?.32:.194)+rock*.066,.53+n,rough?225+427*n:301+636*n);
  mod('air',.031+n*.134+Math.min(.215,m.wind*.015),.68+.41*n,290+Math.sin(t*.86)*90+n*504);
  mod('rain',m.wet?.058:m.weather===6?.023:0,1.05+Math.sin(t*.21)*.084,2390);
  const slip=bounded((p.slip-.44)/3.17+Math.max(0,-p.acc-6.4)*.109)*bounded(s*.37);
  const squeal=1090+86*Math.sin(17.2*t)+192*n;
  mod('skid',slip*(wet?.316:.463),.81+n*.3,squeal,.039);
  mod('rub',slip*(wet?.007:.033),squeal*.74,squeal*.82,.039);
  if(!!p.stab!==this.wasStab){
   this.wasStab=!!p.stab;
   this.voice('noise',.292,.319,1,.61,0,0,1382);this.strike('metal',74,.18,0,.083);
  }
  const lift=p.arm&&!p.arm.manual;
  mod('pump',lift?.041:p.stab?.021:0,lift?431+Math.sin(Math.PI*p.arm.time)*259:206,1250,.036);
  const shift=bounded(stress*(n*.72+.18)+rock*.38+(p.count?Math.abs(p.lat)*.029:0));
  mod('slide',shift*.127,.79+stress*.31,515+stress*593);
  if(rock>.32&&this.gate('suspension',.228)){
   this.strike('rubber',273,.231*rock);
   this.voice('triangle',.043*rock,.243,176,116);
  }
  if(p.count&&(stress>.24||rock>.22)&&this.gate('creak',.199+Math.random()*(1.1-stress))){
   const item=p.items[this.sequence++%p.items.length],a=stress+.37*rock;
   this.strike(item?.c?.material||'wood',item?.mass||36,.184*a,p.lean*.43);
   this.voice('triangle',.031*a,.226,163+stress*68,114+Math.random()*148);
   this.voice('noise',.131*a,.23,1,.6,0,0,427);
  }
  if(m.weather===4&&Math.sin(t*2.8)>.97&&Math.cos(t*.63)>.3&&this.gate('storm',4.8)){
   this.voice('noise',.68,1.89,.68,.41,-.36,.308,111);
   this.voice('sine',.12,1.6,73,32,0,.326);
  }
  if(run.over&&!this.wasOver){this.wasOver=true;this.event('finish')}
 }
}
