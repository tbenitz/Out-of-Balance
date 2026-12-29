import * as T from './vendor/three.module.js'
import {fleet,makeVehicle} from './vehicles.js'
import {catalog,makeCargo} from './cargo.js'
import {Sound} from './audio.js'
import {Run,ready,dt} from './physics.js'
import {View,initRenderer,snapshot} from './view.js'
import {defaults,course,config,routes,modes,terrain,goals,weather,platforms,gear,powers,keys,labels,cameras,clamp,mix} from './rules.js'
const $=id=>document.getElementById(id),show=(id,y=true)=>$(id).hidden=!y,html=(id,v)=>{if($(id).innerHTML!==v)$(id).innerHTML=v}
let data={opts:structuredClone(defaults),xp:0,log:[],seen:[],top:{},courses:[]},db,storage=true,film=null
let run,view,renderer,mode='home',page='',record=[],audio=new Sound(),last=0,toastTimer,pressed={},touch={},binding=null,tab=0,idx=0,labCat=-1,search='',gpu,model,studio,pointer=null,viewAngle=0,dimension,scale=1,recordAt=0,highlight=0,filmPos=0,filmSpeed=1,filmBack='',capture,compare=false,previewTime=0,gamepad=[],replayFrames=[],wasManual=false
const paths={
 settings:'M10 2h4l.7 2.6 2 .95 2.6-.9 2 3.5-1.9 1.9v3.9l1.9 1.9-2 3.5-2.6-.9-2 .95L14 22h-4l-.7-2.6-2-.95-2.6.9-2-3.5 1.9-1.9v-3.9l-1.9-1.9 2-3.5 2.6.9 2-.95z M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
 sound:'M2 9h4l5-5v16l-5-5H2z M15 8q4 4 0 8M18 5q7 7 0 14',
 mute:'M2 9h4l5-5v16l-5-5H2z M16 9l6 6m-6 0l6-6',
 screen:'M3 9V3h6M15 3h6v6m0 6v6h-6m-6 0H3v-6',
 garage:'M3 21V7l9-5 9 5v14m-15 0V10h12v11M6 14h12M6 18h12',
 crate:'M3 6.5 12 2l9 4.5v11L12 22l-9-4.5zM3 6.5l9 4.5 9-4.5M12 11v11M8 4l9 4.5v4',
 trophy:'M6 3h12v5q0 8-6 8T6 8zM6 6H2q0 6 5 6M18 6h4q0 6-5 6m-5 4v5m-5 0h10',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4.5 2.6Q12 12.5 12 14m0 3v.2',
 flag:'M4 22V3q4-2 8 0t9 0v11q-4 2-9 0t-8 0M9 3v10m7-9v11M4 8q4-2 8 0t9 0',
 arrow:'M8 5l7 7-7 7',close:'M5 5l14 14M5 19 19 5',camera:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0'
}
const icon=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`
const btn=(a,t,css='',attr='')=>`<button data-act="${a}" class="${css}" ${attr}>${t}</button>`
const ib=(a,i,label)=>btn(a,icon(i),'icon',`title="${label}" aria-label="${label}"`)
const stat=(k,v)=>`<div class="stat">${k}<b>${v}</b></div>`
const fmt=n=>Math.round(n).toLocaleString('en-US'),money=n=>'$'+fmt(n),clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const cap=k=>(run?.o.keys[k]||data.opts.keys[k]||k).replace('Key','').replace('ShiftLeft','Shift').replace('Digit','').replace('Arrow','')
const key=k=>'<kbd>'+cap(k)+'</kbd>'
const list=(v,arr)=>arr.map((t,i)=>`<option value="${i}" ${i===v?'selected':''}>${t}</option>`).join('')
function note(text){clearTimeout(toastTimer);$('toast').textContent=text;show('toast');toastTimer=setTimeout(()=>show('toast',false),2100)}
function save(){
 if(!db)return
 const tx=db.transaction('game','readwrite');tx.objectStore('game').put(data,'player');tx.commit?.();tx.onabort=()=>{storage=false;note('Storage unavailable · session only')}
}
async function read(){
 try{
  db=await new Promise((res,rej)=>{let req=indexedDB.open('oob-moving-tower',1);req.onupgradeneeded=()=>req.result.createObjectStore('game');req.onsuccess=()=>res(req.result);req.onerror=rej})
  let get=k=>new Promise((res,rej)=>{let req=db.transaction('game').objectStore('game').get(k);req.onsuccess=()=>res(req.result);req.onerror=rej})
  let file=await get('player')
  if(file)data={...data,...file,opts:{...defaults,...file.opts}}
  film=await get('replay')
  if(!film&&file?.hasFilm&&navigator.storage?.getDirectory){
   try{let dir=await navigator.storage.getDirectory(),f=await dir.getFileHandle('oob-last.json');film=JSON.parse(await (await f.getFile()).text())}catch{}
  }
 }catch{storage=false}
}
async function saveFilm(){
 data.hasFilm=true;save()
 if(!db)return
 try{
  let dir=await navigator.storage.getDirectory(),f=await dir.getFileHandle('oob-last.json',{create:true}),w=await f.createWritable()
  await w.write(JSON.stringify(film));await w.close()
  db.transaction('game','readwrite').objectStore('game').delete('replay')
 }catch{db.transaction('game','readwrite').objectStore('game').put(film,'replay')}
}
function homeInfo(){
 const o=data.opts
 html('tools',ib('mute',o.sound?'sound':'mute',o.sound?'Mute':'Enable sound')+ib('settings','settings','Settings')+ib('screen','screen','Fullscreen'))
 html('selection',btn('setup',icon('flag')+`<span>${routes[course(o).location]}<small>${modes[o.mode]} &nbsp; · &nbsp; ${fleet[o.truck].name}</small></span><b>${icon('arrow')}</b>`))
 html('nav',btn('garage',icon('garage')+'Garage')+btn('cargo',icon('crate')+'Cargo catalog')+btn('records',icon('trophy')+'Records')+btn('guide',icon('help')+'How to play'))
}
function panel(name,title,content,foot='',small=false){
 page=name;show('overlay');$('panel').className=small?'compact':''
 html('panel',`<div class="bar"><h2>${title}</h2>${ib('close','close','Close')}</div><div class="scroll">${content}</div>`+(foot?'<footer>'+foot+'</footer>':''))
}
function closePanel(){
 page='';binding=null;show('overlay',false);dropPreview()
 if(mode==='pause')pauseMenu()
 if(mode==='play')clearKeys()
 if(mode==='end')resultMenu()
}
const free=()=>data.opts.mode===9
const unlocked=()=>free()?11:Math.min(11,1+Math.floor(data.xp/560))
function checkTruck(){if(data.opts.truck>unlocked()){data.opts.truck=0;data.opts.paint=fleet[0].paint}}
function setup(){
 const o=data.opts,m=course(o)
 let options=(k,label,arr)=>`<label>${label}<select data-option="${k}">${list(o[k],arr)}</select></label>`
 panel('setup','Run setup',`<div class="columns"><div><h3>Game mode</h3><div class="options">${modes.map((t,i)=>btn('mode:'+i,t,o.mode===i?'selected':'')).join('')}</div><p>${goals[o.mode]}</p></div>
 <div><h3>Course</h3>${options('route','Location',routes)}<p class="muted">${routes[m.location]} · ${terrain[m.location]} · ${m.arena?'Arena':isFinite(m.length)?m.length+' m':'Endless'}</p>
 ${options('weather','Conditions',weather)}${options('assist','Stacking',['Assisted','Manual','Automatic'])}
 <label>Course seed<div class="row"><input type="number" min="1" max="9999999" value="${o.seed}" data-option="seed">${btn('random','Shuffle','bind')}</div></label>
 ${[1,4].includes(o.mode)?slider('rivals','Rivals',1,8,1):''}
 <label>Saved setups<div class="row"><select id="courses"><option value="-1">Load setup…</option>${data.courses.map((a,j)=>`<option value="${j}">${routes[course(a).location]} · ${a.seed}</option>`).join('')}</select>${btn('store','Save','bind')}</div></label>
 <label>Arcade power-ups<input type="checkbox" data-option="arcade" ${o.arcade?'checked':''}></label>
 ${o.mode===9?'<p>All vehicles available. Open the garage to pick one.</p>':''}</div></div>`,btn('settings:1','Physics')+btn('garage','Garage')+btn('start','Start run','primary'))
}
function slider(k,label,a,b,s){return `<label>${label}<span class="row"><input data-option="${k}" type="range" min="${a}" max="${b}" step="${s}" value="${data.opts[k]}"><output>${data.opts[k]}</output></span></label>`}
function settings(){
 const o=data.opts,titles=['Graphics & sound','Physics','Controls']
 let sliders=tab===0?`<label>Graphics<select data-option="quality">${list(o.quality,['Low','Medium','High','Ultra','Cinematic'])}</select></label><label>Adaptive resolution<input type="checkbox" data-option="autoRes" ${o.autoRes?'checked':''}></label>
 ${slider('solver','Solver iterations',4,20,1)}${slider('sound','Volume',0,1,.05)}
 <p>Low disables sun shadows. Medium starts at 85% resolution. Higher settings extend viewing distance and sharpen shadows. The physics solver always runs at 90 Hz.</p>`:tab===1?`<div class="row">${btn('preset:0','Realistic')+btn('preset:1','Arcade')+btn('preset:2','Moon gravity')}</div>
 <div class="columns"><div>${slider('gravity','Gravity',1,20,.01)+slider('friction','Friction',.1,3,.1)+slider('mass','Cargo weight',.2,3,.1)+slider('bounce','Bounce',0,3,.1)+slider('limit','Pieces per truck',5,200,5)+slider('wind','Wind',0,3,.1)+slider('stiff','Suspension',.4,2,.1)}</div><div>
 ${slider('wide','Deck width',.8,1.6,.05)+slider('long','Deck length',.8,1.6,.05)+slider('stability','Stabilizer',0,2,.1)+slider('damage','Damage',0,2,.1)+slider('health','Durability',.5,3,.1)+slider('road','Turns & bumps',.4,1.6,.1)+slider('density','Hazards',0,2,.1)+slider('penalty','Score penalties',0,2,.1)}</div></div>`:`<div class="columns">${[0,10].map(i=>'<div>'+Object.keys(keys).slice(i,i+10).map((k,j)=>`<div class="setting">${labels[i+j]}${btn('bind:'+k,binding===k?'Press a key':cap(k),'bind')}</div>`).join('')+'</div>').join('')}</div><p>Gamepad · Left stick steers, triggers drive, A loads, X places, Y recovers, B uses a boost, LB stabilizes, RB changes view. Start pauses.</p>`
 panel('settings','Settings',`<div class="tabs">${titles.map((t,i)=>btn('settings:'+i,t,tab===i?'selected':'')).join('')}</div>${sliders}`,btn('restore','Defaults')+btn('close','Done','primary'),tab===0)
}
function garage(){
 const o=data.opts,f=config({...data.opts,truck:idx},fleet),ok=idx<=unlocked()
 panel('garage','Garage',`<div class="columns"><div><div class="row"><span class="tag gold">${free()?'Sandbox · open fleet':fmt(data.xp)+' XP · '+(unlocked()+1)+' / 12 rigs'}</span></div>
 <div class="options">${fleet.map((v,i)=>btn('rig:'+i,(i>unlocked()?'◆ ':'')+v.name,idx===i?'selected':'')).join('')}</div>
 <h3>Equipment</h3><div class="options">${gear.map((n,i)=>btn('gear:'+i,n,'bind '+(o.gear.includes(i)?'selected':''))).join('')}</div></div><div><canvas id="preview"></canvas><h3>${f.name}</h3>
 <div class="cards">${stat('Mass',fmt(f.mass)+' kg')+stat('Speed',fmt(f.speed*3.6)+' km/h')+stat('Deck',f.w.toFixed(2)+' × '+f.d.toFixed(2))}</div>
 <label>Platform<select data-option="platform">${list(o.platform,platforms)}</select></label><label>Paint<input data-option="paint" type="color" value="${o.paint}"></label>
 <p>${ok?'Drag the model to rotate. Equipment and deck settings carry over between trucks.':'Unlocks at '+fmt((idx-1)*560)+' XP. All rigs are available in Free-Play Sandbox.'}</p></div></div>`,btn('setup','Run setup')+btn('use','Use vehicle','primary',ok?'':'disabled'))
 preview(true)
}
function dropPreview(){if(model&&model.userData.wheels)model.traverse(v=>v.geometry?.dispose());model=null;studio=null}
function preview(vehicle=false){
 dropPreview();const c=$('preview');if(!c)return
 if(!gpu)gpu=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})
 gpu.toneMapping=T.ACESFilmicToneMapping
 studio=new T.Scene();studio.add(new T.HemisphereLight(0xe0f2ff,0xf1d4b7,2.2))
 for(let j of [-1,1]){let l=new T.DirectionalLight(j<0?0xffefc4:0xb4deff,j<0?3.2:1.8);l.position.set(5*j,6,4*-j);studio.add(l)}
 model=vehicle?makeVehicle(idx,config({...data.opts,truck:idx},fleet)):makeCargo(catalog[idx])
 studio.add(model);const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3())
 model.position.sub(bounds.getCenter(new T.Vector3()));dimension=Math.max(size.length()*.87,1.07*size.y)
 viewAngle=vehicle?2.36:.55;previewTime=0
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pointer=e.clientX}
 c.onpointermove=e=>{if(pointer!=null){viewAngle-=(e.clientX-pointer)*.015;pointer=e.clientX}}
 c.onlostpointercapture=()=>pointer=null
}
function renderStudio(){
 const c=$('preview');if(!studio||!c)return
 let w=Math.round(c.clientWidth*1.35),h=Math.round(c.clientHeight*1.35)
 if(!w||!h)return
 if(gpu.domElement.width!==w||gpu.domElement.height!==h)gpu.setSize(w,h,false)
 if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 const cam=new T.PerspectiveCamera(49,w/h,.02,120);cam.position.set(Math.sin(viewAngle)*dimension,dimension*.49,Math.cos(viewAngle)*dimension);cam.lookAt(0,0,0)
 gpu.render(studio,cam);let ctx=c.getContext('2d');ctx.clearRect(0,0,w,h);ctx.drawImage(gpu.domElement,0,0)
}
const categories=[...new Set(catalog.map(c=>c.category))]
function cargo(){
 const spawn=mode==='play',c=catalog[idx]
 panel('cargo',spawn?'Select cargo':'Cargo catalog',`<div class="columns"><div><div class="row"><input type="search" id="filter" placeholder="Find cargo"><select id="cat">${list(labCat+1,['All categories',...categories])}</select></div><p id="matches"></p><div class="cargoList" id="items"></div></div><div><canvas id="preview"></canvas><h3 id="itemtitle"></h3><div id="description"></div></div></div>`,`<span>${data.seen.length} / ${catalog.length} collected</span>`+btn('close','Back')+(spawn?btn('spawn','Place on deck','primary'):btn('sandbox','Try in sandbox','primary')))
 $('filter').value=search;$('filter').oninput=e=>{search=e.target.value;filterItems()};$('cat').onchange=e=>{labCat=+e.target.value-1;filterItems()}
 filterItems();inspect()
}
function filterItems(){
 let rows=catalog.filter(c=>(labCat<0||c.category===categories[labCat])&&c.name.toLowerCase().includes(search.toLowerCase()))
 html('matches',rows.length+' pieces');html('items',rows.map(c=>btn('item:'+c.id,`${c.name}<small>${c.mass} kg</small>`,idx===c.id?'selected':'')).join(''))
}
function inspect(){
 let c=catalog[idx];$('itemtitle').textContent=c.name
 html('description',`<p>${c.category} · ${c.material} ${c.fragile?' · Fragile':''}</p><div class="cards">${stat('Mass',c.mass+' kg')+stat('Value',money(c.value))+stat('Friction',c.friction)}</div><p>${c.w} × ${c.h} × ${c.d} m · width × height × depth</p>`)
 preview()
}
function records(){
 const t=data.top
 panel('records','Local records',`<div class="cards">${stat('Tallest tower',(t.height||0).toFixed(2)+' m')+stat('Heaviest load',fmt(t.weight||0)+' kg')+stat('Most pieces',t.count||0)+stat('Highest value',money(t.value||0))+stat('Stable speed',fmt(t.speed||0)+' km/h')+stat('Clean distance',fmt(t.clean||0)+' m')+stat('Largest collapse',t.largest||0)+stat('Recoveries',t.recovered||0)+stat('Fastest delivery',t.fast?clock(t.fast):'—')+stat('Longest delivery',fmt(t.distance||0)+' m')+stat('Intact height',(t.intact||0).toFixed(2)+' m')+stat('Fleet XP',fmt(data.xp))}</div>
 <h3>Leaderboard</h3><label>Vehicle<select id="rankfilter">${list(0,['All vehicles',...fleet.map(f=>f.name)])}</select></label><div id="ranks"></div>`,`<span>${storage?'Saved on this device':'Session only'}</span>`+(film?btn('saved','Last replay'):'')+btn('close','Back'))
 function rank(){const rows=data.log.filter(r=>!+$('rankfilter').value||r.truck===+$('rankfilter').value-1).sort((a,b)=>b.score-a.score).slice(0,15)
 html('ranks',rows.length?`<table><tr><th>Rig</th><th>Route</th><th>Game</th><th>Height</th><th>Time</th><th>Score</th></tr>${rows.map(r=>`<tr><td>${fleet[r.truck].name}</td><td>${routes[r.map]}</td><td>${modes[r.mode]}</td><td>${r.height.toFixed(2)} m</td><td>${clock(r.time)}</td><td>${fmt(r.score)}</td></tr>`).join('')}</table>`:'<p>Complete your first delivery to set a record.</p>')}
 $('rankfilter').onchange=rank;rank()
}
function guide(){
 panel('guide','How to play',`<div class="columns"><div><h3>Pick up & deliver</h3><p>Look for the turquoise rings. When the ring turns gold, press ${key('pickup')} to load. Reach the finish with cargo aboard. More height means more points and a higher risk of tipping. At a stop or crawl, point at a nearby object to aim the crane. Click it to begin placement.</p><h3>Build a stable base</h3><p>Put large crates low and center heavy objects. Press ${key('stack')} to position a nearby piece. Use the mouse or arrow keys, ${key('rotate')} to turn and ${key('orient')} to lay it down. Scroll to raise the drop. Release with ${key('pickup')}.</p><p>Press ${key('stack')} away from pickups to move the top piece, or click stacked cargo. Use ${key('strap')} to tether it. Hold ${key('stabilize')} before a turn, then let the hydraulics recharge.</p>
 <h3>Read the road</h3><p>Lift off the throttle before a bend. Drive around low bars. Brake near a fallen piece, then use ${key('recover')}. Gold bolts grant a boost. The catalog is available on demand in Precision and Sandbox.</p>
 </div><div class="two">${Object.keys(keys).map((k,i)=>key(k)+'<span>'+labels[i]+'</span>').join('')}<kbd>Esc</kbd>Pause or cancel</div></div>
 <p>On tilting, split or rotating decks hold ${key('deck')} with left or right. Hold it on the extendable platform to spread it. Drag to orbit, scroll to zoom. Free camera uses driving keys plus Space and Shift for elevation.</p>`,btn('close','Got it','primary'))
}

function clearKeys(){pressed={};touch={};gamepad=[];pointer=null}
function resize(){
 if(!renderer||!run)return
 let q=run.o.quality,dpr=Math.min(devicePixelRatio,1.5),s=[.68,.85,1,1.16,1.5][q]*scale
 renderer.setPixelRatio(Math.min(1.6,s*(q>=2?dpr:1)));renderer.setSize(innerWidth,innerHeight,false)
}
function cleanup(){
 dropPreview();audio.pause()
 if(view)view.dispose()
 if(run)run.destroy()
 view=run=null;clearKeys();page='';show('overlay',false);show('hud',false);show('playback',false)
}
function home(){
 cleanup();mode='home';homeInfo();show('home');save()
}
function onEvent(type,b,c){
 if(!run||!view)return
 const p=run.player
 audio.event(type,b,c)
 if(type==='smash'){view.burst(new T.Vector3(b.x,b.y,-b.s),b.kind,c.speed);if(c===p)view.impact=.14}
 if(type==='wall'&&b===p){view.impact=.1;view.burst(p.pos,'wall')}
 if(type==='break'){view.burst(b.pos,b.c.material,p.speed);if(b.owner===p){note(b.c.name+' broke');highlight=run.time}}
 if(type==='loaded'&&c===p){
  if(!data.seen.includes(b.c.id)){data.seen.push(b.c.id);save()}
  if(b.c.fragile)note('Fragile · '+b.c.name)
 }
 if(type==='lost'&&c===p){highlight=run.time;if(run.chain<2)note('Cargo lost · '+b.c.name);else note(run.chain+' pieces fell · F to recover')}
 if(type==='tip'&&b===p)note('Tipped over · '+cap('reset')+' to right truck')
 if(type==='power')note(b+' · '+cap('power')+' to use')
 if(type==='note')note(b)
}
async function start(replay=null,spawnId=-1){
 let o=structuredClone(replay?replay.o:data.opts)
 cleanup();mode='loading';show('loading');$('loadName').textContent=routes[course(o).location]+'   /   '+fleet[o.truck].name
 if(!replay){save();audio.start();audio.volume(o.sound)}
 await new Promise(res=>setTimeout(res,45))
 try{
  await ready;await document.fonts.ready
  if(!renderer)renderer=initRenderer($('road'))
  run=new Run(o,onEvent);scale=1;resize();view=new View(renderer,run)
  record=[];recordAt=0;highlight=0;wasManual=false
  show('home',false);view.draw(.02);perfTime=perfFrames=accum=0
  show('loading',false)
  if(replay){replayFrames=replay.frames;replayStart('home',replay.highlight);return}
  mode='play';show('hud');hud()
  if(spawnId>=0)spawn(spawnId)
  if(o.mode===7){idx=1;cargo()}
  last=performance.now()
 }catch(e){console.error(e);show('loading',false);home();note('Could not start · '+e.message)}
}
function pauseMenu(){
 const o=run.o
 panel('pause','Paused',`<span class="tag gold">${routes[run.map.location]} · ${modes[o.mode]}</span><p>${goals[o.mode]}</p>
 <div class="stack">${btn('resume','Resume','primary')+btn('retry','Restart run')+(record.length>2?btn('replay','Instant replay'):'')+btn('guide','How to play')+btn('photo','Save screenshot')+([5,9].includes(o.mode)?btn('finish','Bank run'):'')+btn('home','Main menu')}</div>`,'',true)
}
function pause(){
 if(mode!=='play')return
 mode='pause';clearKeys();audio.pause();pauseMenu()
}
function resume(){
 mode='play';page='';show('overlay',false);clearKeys();audio.start();last=performance.now()
}
function bank(){
 if(mode==='end')return
 run.over=true;mode='end';show('hud',false);audio.event('finish');audio.pause();clearKeys()
 const p=run.player,win=run.objective&&p.count>0,score=run.score,bonus=run.o.mode===9?0:Math.round(Math.min(2600,score*.4)+(win?320:0))
 data.xp+=bonus;run.earned=bonus
 if(run.o.mode!==9){
  for(let k of ['height','weight','count','value','speed','clean','largest','recovered'])data.top[k]=Math.max(data.top[k]||0,run.stats[k])
  if(win){
   data.top.distance=Math.max(data.top.distance||0,p.progress);data.top.intact=Math.max(data.top.intact||0,p.height)
   if(p.finished)data.top.fast=Math.min(data.top.fast||Infinity,run.time)
  }
  data.log.unshift({score,time:run.time,height:p.height,truck:run.o.truck,mode:run.o.mode,map:run.map.location});data.log.length=Math.min(150,data.log.length)
 }
 if(record.length>2){film={frames:record,o:run.o,highlight};saveFilm()}else save()
 resultMenu()
}
function resultMenu(){
 const p=run.player,st=run.stats
 panel('result',run.objective&&p.count?'Delivery complete':run.o.mode===9?'Sandbox report':'Run complete',`<span class="tag gold">${routes[run.map.location]} · ${clock(run.time)} · +${fmt(run.earned)} XP</span>
 <h2>${fmt(run.score)} pts</h2><p>${run.objective?'Objective complete.':'Goal missed. '+goals[run.o.mode]} ${run.bonus?'Challenge bonus +400':''}</p><div class="cards">${stat('Intact',p.count)+stat('Height',p.height.toFixed(2)+' m')+stat('Weight',fmt(p.mass)+' kg')+stat('Value',money(p.value))+stat('Fell / broke',st.loss+' / '+st.broken)+stat('Best height',st.height.toFixed(2)+' m')}</div>
 <p>${run.o.mode===1?'Finish position '+p.place+' of '+run.cars.length+' · ':''}${unlocked()+1} vehicles available</p><div class="stack">${btn('retry','Run again','primary')+(record.length>2?btn('replay','Replay highlights'):'')+btn('home','Main menu')}</div>`,'',true)
}
function replayStart(from,highlightTime){
 filmBack=from;page='';mode='replay';show('overlay',false);show('playback');show('hud',false);clearKeys()
 filmSpeed=1;compare=false
 let start=Math.max(0,replayFrames.findIndex(f=>f.time>=highlightTime-2))
 filmPos=highlightTime>replayFrames[0].time?start:0
 view.beforeReplay=[view.camera,view.orbit,view.vertical,view.zoom,view.pip];view.camera=6;view.orbit=0;view.vertical=0;view.zoom=1;view.pip=false
 html('playback',btn('filmplay','Pause','','id="filmplay"')+btn('step:-1','‹')+btn('step:1','›')+`<input aria-label="Replay timeline" id="seek" type="range" min="0" max="${replayFrames.length-1}" value="${filmPos}"><select id="rate" aria-label="Replay speed"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option><option value="2">2×</option></select>`+btn('cycle','Camera')+btn('compare','Split')+ib('photo','camera','Save frame')+(window.MediaRecorder&&$('road').captureStream?btn('capture','WebM','','id="capture"'):'')+btn('backFilm','Exit'))
 $('seek').oninput=e=>{filmPos=+e.target.value;filmSpeed=0}
}
function stopFilm(){
 if(capture?.state==='recording')capture.stop()
 show('playback',false);[view.camera,view.orbit,view.vertical,view.zoom,view.pip]=view.beforeReplay
 view.snap=true
 if(filmBack==='home')home()
 else{mode=filmBack;if(mode==='end')resultMenu();else{show('hud');pauseMenu()}}
}
function download(blob,name){
 if(!blob)return
 let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function renderFilm(d){
 filmPos=Math.min(replayFrames.length-1,filmPos+filmSpeed*d*15)
 if(filmPos>=replayFrames.length-1)filmSpeed=0
 let i=Math.floor(filmPos),f=replayFrames[i],next=replayFrames[i+1]||f,k=filmPos-i
 let blend=(a,b)=>a.map((x,j)=>mix(x,b[j],k))
 let q=(a,b)=>new T.Quaternion().fromArray(a).slerp(new T.Quaternion().fromArray(b),k).toArray()
 let frame={...f,pos:blend(f.pos,next.pos),q:q(f.q,next.q),deck:q(f.deck,next.deck),yaw:mix(f.yaw,next.yaw,k),items:f.items.map(a=>{
  let b=next.items.find(h=>h[0]===a[0]);if(!b)return a
  return [...blend(a.slice(0,5),b.slice(0,5)),...q(a.slice(5),b.slice(5))]
 })}
 $('seek').value=i;$('filmplay').textContent=filmSpeed?'Pause':'Play'
 if(compare){
  const w=innerWidth/2,h=innerHeight
  renderer.setScissorTest(true);renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h)
  view.split=true;view.draw(d,replayFrames[0]);renderer.setViewport(w,0,w,h);renderer.setScissor(w,0,w,h);view.draw(d,frame,input())
  renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);view.split=false
 }else view.draw(d,frame,input())
}
function spawn(id){
 const p=run.player
 if(!run.plan(p,{c:catalog[id],pos:p.deck.clone().add(new T.Vector3(3,0,0))},true))note('Finish loading or raise the piece limit')
}
function turn(i){
 view.camera=(view.camera+i+cameras.length)%cameras.length;view.snap=true;view.vertical=view.orbit=0;view.zoom=1;view.free=null
 note(cameras[view.camera]+(view.camera===7?' · WASD + Space / Shift':''))
}
function action(k){
 if(!run||mode!=='play'||page)return
 const p=run.player,a=p.arm,manual=a?.manual
 if(k==='camera')turn(1)
 if(k==='pip')view.pip=!view.pip
 if(manual){
  if(k==='rotate')a.r=(a.r+1)%4
  if(k==='orient')a.t=(a.t+1)%4
  if(k==='stack'){p.arm=null;return}
  run.target(p,a)
  if(k==='pickup')run.release(p)
  return
 }
 if(k==='reset'){run.reset();view.snap=true}
 if(k==='power'){if(p.held>=0)run.boost();else note('Drive through a gold bolt first')}
 if(k==='strap'){if(p.items.length){let old=p.items.at(-1).rope;run.strap();if(old!==p.items.at(-1).rope)note(p.items.at(-1).rope?'Strap secured':'Strap released')}else note('Collect cargo first')}
 if(k==='spawn'&&[7,9].includes(run.o.mode)){if(!a){idx=0;clearKeys();cargo()}return}
 if(a)return
 if(k==='pickup'||k==='stack'||k==='recover'){
  let b=run.nearest(p,k==='recover')
  if(k==='stack'&&!b)b=p.items.at(-1)
  if(!b){if([7,9].includes(run.o.mode)&&k!=='recover'){idx=1;cargo();return}
   note(k==='recover'?'Move closer to fallen cargo':'Move closer to a turquoise ring');return}
  if(!run.plan(p,b,k==='stack'||run.o.assist===1))note('Piece limit reached')
 }
}
const actions={
 start:()=>start(),home,records,guide,setup:()=>{dropPreview();setup()},
 garage:()=>{idx=data.opts.truck;garage()},cargo:()=>{idx=0;search='';labCat=-1;cargo()},
 mute:()=>{data.opts.sound=data.opts.sound?0:.55;audio.volume(data.opts.sound);homeInfo();save()},
 screen:()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>note('Fullscreen unavailable'))},
 store:()=>{data.courses=[structuredClone(data.opts),...data.courses.filter(c=>JSON.stringify(c)!==JSON.stringify(data.opts))].slice(0,20);save();setup();note('Run setup saved')},
 mode:i=>{data.opts.mode=i;data.opts.route=course(data.opts).location;checkTruck();setup()},random:()=>{data.opts.seed=1+Math.floor(Math.random()*999999);setup()},
 settings:i=>{tab=i||0;binding=null;settings()},
 restore:()=>{if(tab===2)data.opts.keys={...keys};else if(tab===1)actions.preset(1);else for(let k of ['quality','autoRes','solver','sound'])data.opts[k]=defaults[k];settings()},
 preset:i=>{for(let k of ['mass','gravity','bounce','health','stability','friction','wind','damage','wide','long','stiff','density','road','limit','penalty','arcade','assist'])data.opts[k]=defaults[k]
 Object.assign(data.opts,[{arcade:false,assist:1,stability:.6},{},{gravity:1.62,bounce:1.85,wind:.35}][i]);settings()},
 close:()=>{if(page==='pause'){resume();return}if(page==='result'){home();return}closePanel();homeInfo();save()},
 bind:(i,raw)=>{binding=raw;settings()},rig:i=>{idx=i;garage()},gear:i=>{const g=data.opts.gear;if(g.includes(i))g.splice(g.indexOf(i),1);else g.push(i);garage()},
 use:()=>{data.opts.truck=idx;actions.close()},
 item:i=>{idx=i;for(let b of $('items').children)b.classList.toggle('selected',b.dataset.act==='item:'+i);inspect()},
 sandbox:()=>{data.opts.mode=9;start(null,idx)},spawn:()=>{closePanel();spawn(idx)},
 pause,resume,retry:()=>start(),finish:bank,cycle:()=>turn(1),
 replay:()=>{replayFrames=record;replayStart(mode,highlight)},saved:()=>start(film),backFilm:stopFilm,
 filmplay:()=>{if(filmPos>=replayFrames.length-1)filmPos=0;filmSpeed=filmSpeed?0:+$('rate').value},step:i=>{filmSpeed=0;filmPos=clamp(Math.round(filmPos)+i,0,replayFrames.length-1)},
 compare:()=>{compare=!compare;note(compare?'Start  /  Current':'Single view')},
 photo:()=>{if(mode==='replay')renderFilm(0);else view.draw(.016);$('road').toBlob(b=>download(b,'Out-of-Balance.png'))},
 capture:()=>{
  if(capture?.state==='recording'){capture.stop();$('capture').textContent='WebM';return}
  const stream=$('road').captureStream(30),chunks=[]
  capture=new MediaRecorder(stream,{mimeType:'video/webm'})
  capture.ondataavailable=e=>chunks.push(e.data);capture.onstop=()=>{stream.getTracks().forEach(t=>t.stop());download(new Blob(chunks,{type:'video/webm'}),'Moving-Tower.webm')}
  capture.start();$('capture').textContent='Stop'
 }
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return
 const [name,v]=el.dataset.act.split(':');el.blur()
 if(['setup','garage','cargo','settings','records','guide','mute'].includes(name)&&mode==='home'){audio.start();audio.volume(data.opts.sound);audio.event('click')}
 actions[name]?.(+v,v)
 if(mode==='home'&&!['setup','garage','cargo','settings','records','guide','item','rig','store','mute','close'].includes(name)){homeInfo();save()}
})
document.addEventListener('input',e=>{
 const k=e.target.dataset.option;if(!k)return
 const v=e.target.type==='checkbox'?e.target.checked:e.target.type==='color'?e.target.value:+e.target.value
 data.opts[k]=k==='seed'?clamp(Math.round(v),1,9999999):v
 if(e.target.type==='range')e.target.nextElementSibling.value=v
 if(k==='sound')audio.volume(v)
 if(k==='paint')preview(true)
})
document.addEventListener('change',e=>{
 let k=e.target.dataset.option
 if(e.target.id==='courses'&&+e.target.value>=0){
  const {keys,sound,quality,autoRes}=data.opts
  data.opts={...structuredClone(data.courses[+e.target.value]),keys,sound,quality,autoRes}
  checkTruck();save();homeInfo();setup()
 }
 if(page==='setup'&&['weather','seed','route'].includes(k)){if(k==='route'&&(data.opts.mode===6&&data.opts.route!==4||data.opts.mode===8&&![1,2,5].includes(data.opts.route)))data.opts.mode=0;setup()}
 if(k==='platform')garage()
 if(e.target.id==='rate')filmSpeed=+e.target.value
 if(k){save();homeInfo()}
})

window.addEventListener('keydown',e=>{
 const code=e.code
 if(binding){e.preventDefault()
  if(code!=='Escape'){
   let old=Object.keys(data.opts.keys).find(k=>data.opts.keys[k]===code)
   if(old)data.opts.keys[old]=data.opts.keys[binding]
   data.opts.keys[binding]=code;save()
  }
  binding=null;settings();return
 }
 if(e.target.matches('input,select')&&code!=='Escape')return
 if(e.repeat&&code==='Escape')return
 if(code==='Escape'){
  e.preventDefault()
  if(page)actions.close();else if(mode==='replay')stopFilm();else if(run?.player.arm?.manual){run.player.arm=null;view.snap=true}else if(mode==='play')pause()
  return
 }
 if(page)return
 if(mode==='home'&&['Enter','Space'].includes(code)){e.preventDefault();if(!e.repeat)start();return}
 if(mode==='replay'&&code==='Space'){e.preventDefault();actions.filmplay();return}
 if(mode!=='play'&&mode!=='replay')return
 const k=Object.keys(run.o.keys).find(k=>run.o.keys[k]===code)
 if(k||code.startsWith('Arrow')||code==='Space')e.preventDefault()
 pressed[code]=1
 if(!e.repeat&&k)action(k)
 if(!e.repeat&&code==='Enter'&&run.player.arm?.manual)action('pickup')
})
window.addEventListener('keyup',e=>{delete pressed[e.code]})
window.addEventListener('blur',()=>{clearKeys();if(mode==='play'&&!page)pause()})
window.addEventListener('resize',resize)
const canvas=$('road')
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(!view||page)return
 canvas.setPointerCapture(e.pointerId);pointer={x:e.clientX,y:e.clientY,n:0,b:e.button}
}
function aim(e){
 const p=run.player
 view.aimed=null
 if(p.arm||Math.abs(p.speed)>2.5||mode!=='play'||page)return null
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),view.main)
 let best=Infinity
 for(const obj of [...run.pads,...run.loose]){
  if(obj.taken||obj.power)continue
  let d=Math.hypot(obj.pos.x-p.pos.x,obj.pos.z-p.pos.z)
  const reach=(p.spec.g(10)?13:10)+(obj.body&&p.spec.id===6?4:0)
  if(d>reach)continue
  const v=view.objects.get(obj.body?obj.uid:'p'+obj.uid)
  if(!v?.visible)continue
  const hit=ray.intersectObject(v,true)[0]
  if(hit&&hit.distance<best){best=hit.distance;view.aimed=obj}
 }
 return view.aimed
}
function point(e){
 const p=run.player,a=p.arm
 let ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),view.main)
 if(!a){
  const aimed=aim(e)
  if(aimed){view.aimed=null;canvas.style.cursor='';run.plan(p,aimed,true);return}
  const pick=p.items.map(b=>view.objects.get(b.uid)).filter(Boolean),hit=ray.intersectObjects(pick,false)[0]
  if(hit){let b=p.items.find(b=>view.objects.get(b.uid)===hit.object);run.plan(p,b,true)}
  return
 }
 if(!a.manual)return
 let world=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-a.pos.y),new T.Vector3())
 if(world){let v=run.local(p,world);a.x=clamp(v.x,-p.spec.w*.52,p.spec.w*.52);a.z=clamp(v.z,-p.spec.d*.49,p.spec.d*.49);run.target(p,a)}
}
canvas.onpointermove=e=>{
 if(!view||page)return
 if(run.player.arm?.manual&&mode==='play'&&pointer?.b!==2){point(e);return}
 if(!pointer||typeof pointer!=='object'){if(mode==='play')canvas.style.cursor=aim(e)?'crosshair':'';return}
 let dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer.n+=Math.abs(dx)+Math.abs(dy);pointer.x=e.clientX;pointer.y=e.clientY
 view.orbit-=dx*.006;view.vertical=clamp(view.vertical+dy*.004,-.7,1.18)
}
canvas.onpointerup=e=>{
 if(pointer?.n<6&&mode==='play'&&!page&&pointer.b===0){point(e)}
 pointer=null
}
canvas.onpointercancel=()=>pointer=null
canvas.onwheel=e=>{
 if(!view||page)return
 const a=run.player.arm
 if(a?.manual){a.lift=clamp(a.lift-e.deltaY*.002,0,4);run.target(run.player,a)}
 else view.zoom=clamp(view.zoom+e.deltaY*.001,.5,3)
 e.preventDefault()
}
function input(){
 const gp=navigator.getGamepads?.()?.[0],k=run.o.keys
 const down=code=>pressed[k[code]]||touch[code]||0,axis=x=>Math.abs(x)>.15?x:0
 if(gp){
  for(let [id,act] of [[0,'pickup'],[1,'power'],[2,'stack'],[3,'recover'],[5,'camera'],[9,'pause']]){
   const pressed=gp.buttons[id]?.pressed
   if(pressed&&!gamepad[id]){if(act==='pause')pause();else action(act)}
   gamepad[id]=pressed
  }
 }
 const gas=down('go')-down('back')+(pressed.ArrowUp||0)-(pressed.ArrowDown||0)+(gp?.buttons[7]?.value||0)-(gp?.buttons[6]?.value||0)-axis(gp?.axes[1]||0)
 const steer=down('right')-down('left')+(pressed.ArrowRight||0)-(pressed.ArrowLeft||0)+axis(gp?.axes[0]||0)
 return {gas:clamp(gas,-1,1),steer:down('deck')?0:clamp(steer,-1,1),brake:down('brake'),stab:down('stabilize')||gp?.buttons[4]?.pressed,tilt:down('deck')*steer,deck:down('deck'),fly:down('brake')-down('stabilize')}
}
const challenges=['Deliver 5 pieces','Reach 3.5 m at finish','3 pieces · no losses','Recover a dropped item']
const track=(v,color='var(--gold)')=>`<progress style="--bar:${color}" max="100" value="${clamp(v,0,100)}"></progress>`
function hud(){
 let p=run.player,o=run.o,m=run.map,near=run.nearest(),fallen=run.nearest(p,true),a=p.arm,mode=o.mode,s=-p.pos.z
 let status=mode===7?`Hold ${run.stage+.5} m · ${run.hold.toFixed(1)} / 3 s`:mode===2?['Box','Crate','Suitcase'].map((t,i)=>p.items.some(b=>b.c.id===i)?'✓ '+t:t).join(' · '):mode===3?`${p.items.filter(b=>b.c.fragile).length} / 3 fragile`:mode===1?'Place '+(1+run.cars.filter(c=>-c.pos.z>s).length)+' / '+run.cars.length:mode===4?'Rank '+(1+run.cars.filter(c=>c.height>p.height).length)+' / '+run.cars.length:mode===6?'Deliver 3 pieces':mode===8?'Deliver 8 pieces':mode===9?cap('spawn')+' · Spawn cargo':(run.bonus?'✓ ':'')+challenges[run.challenge]
 html('mission',`<small>${modes[mode]}</small><strong>${status}</strong>`)
 html('distance',`<strong>${mode===4?clock(Math.ceil(90-run.time))+' left':mode===7?'Round '+Math.min(3,run.stage)+' / 3':isFinite(m.length)?fmt(Math.max(0,m.length-s))+' m to finish':fmt(p.progress)+' m'}</strong>`+track(mode===4?100-run.time/ .9:mode===7?run.hold/ .03:isFinite(m.length)?s/m.length*100:p.progress%100))
 html('score',`<small>${clock(run.time)} &nbsp; · &nbsp; Score</small><strong>${fmt(run.score)}</strong>`)
 const color=p.stability>68?'var(--mint)':p.stability>35?'var(--gold)':'#ff643b'
 html('meter',`<b>${fmt(Math.abs(p.speed)*3.6)}</b><small>${p.speed<-.1?'R · ':''}km/h</small><div class="row"><span>Stability</span><span style="color:${color}">${fmt(p.stability)}%</span></div>${track(p.stability,color)}<div class="row"><span>${p.stab?'Leveling':'Hydraulics'}</span><span>${fmt(p.charge*100)}%</span></div>${track(p.charge*100,'#79baff')}`)
 html('load',`<div><small>Height</small><strong>${p.height.toFixed(1)} m</strong></div><div><small>Weight</small><strong>${fmt(p.mass)} kg</strong></div><div><small>Pieces</small><strong>${p.count}</strong></div><div><small>Value</small><strong>${money(p.value)}</strong></div>`)
 html('power',(p.held>=0?key('power')+powers[p.held]+' ':'')+(p.boost>=0?powers[p.boost]+' · '+Math.ceil(p.timer)+'s':''))
 const low=run.hazards.find(h=>h.low&&h.s>s&&h.s-s<28&&Math.abs(p.pos.x-h.x)<h.w/2+1&&h.y-m.grade(h.s)<p.height+p.spec.height+.4)
 let prompt=''
 if(a?.manual)prompt=`<strong>${a.c.name} · ${a.lift.toFixed(1)} m drop</strong><small>Mouse or arrows · ${key('rotate')} Turn ${key('orient')} Tip · Scroll height ${key('pickup')} Release</small>`
 else if(p.flip)prompt=key('reset')+' Right vehicle'
 else if(low)prompt=`<strong class="gold">Low clearance · pass ${low.side>0?'left':'right'}</strong>`
 else if(a)prompt='Loading '+a.c.name
 else if(view.camera===7)prompt='Free camera · '+key('camera')+' Return'
 else if(view.aimed)prompt='<strong>Click to lift · '+view.aimed.c.name+'</strong><small>Direct crane control</small>'
 else if(mode===7)prompt=key('spawn')+' Add cargo'
 else if(near)prompt=key('pickup')+` <strong>${near.c.name}</strong> &nbsp; ${near.c.mass} kg · ${money(near.c.value)}<small>${key('stack')} Place manually${fallen?' &nbsp; '+key('recover')+' Recover':''}</small>`
 else if(fallen)prompt=key('recover')+' Recover '+fallen.c.name
 else if(p.stability<50)prompt=key('stabilize')+' Stabilize · ease off the throttle'
 else if(run.time<8)prompt='Drive toward the turquoise rings'
 $('prompt').className=a?.manual?'place':'';html('prompt',prompt?'<div>'+prompt+'</div>':'')
 html('help',`<span class="extra">${key('go')}${key('left')}${key('back')}${key('right')} Drive &nbsp; </span>${key('pickup')} Load &nbsp; ${key('stabilize')} Stabilize &nbsp; ${key('camera')} View`)
 const touchMode=a?.manual?'manual':mode===7||mode===9?'catalog':'drive'
 if($('touch').dataset.state!==touchMode){
  $('touch').dataset.state=touchMode
  html('touch',['left:◀ right:▶',a?.manual?'rotate:Turn orient:Tip pickup:Drop':(touchMode==='catalog'?'spawn:Add ':'')+'pickup:Load stabilize:Hold','back:Brake go:Go'].map(str=>'<div>'+str.split(' ').map(pair=>`<button data-key="${pair.split(':')[0]}">${pair.split(':')[1]}</button>`).join('')+'</div>').join(''))
 }
}
$('touch').onpointerdown=e=>{let k=e.target.dataset.key;if(k){e.target.setPointerCapture(e.pointerId);touch[k]=1;action(k)}}
$('touch').onlostpointercapture=e=>{delete touch[e.target.dataset.key]}
let accum=0,lastUI=-1,perfTime=0,perfFrames=0
function tick(t){
 requestAnimationFrame(tick)
 let real=Math.max(0,(t-last)/1000);last=t
 let d=Math.min(.1,real)
 if(studio&&page&&t-previewTime>55){renderStudio();previewTime=t}
 if(mode==='replay'){renderFilm(d);return}
 if(mode!=='play'||page||!run)return
 if(view.aimed&&(view.aimed.taken||run.player.arm||Math.abs(run.player.speed)>2.5||view.aimed.pos.distanceTo(run.player.pos)>14)){view.aimed=null;canvas.style.cursor=''}
 let u=input(),p=run.player,a=p.arm
 if(mode!=='play'||page)return
 if(!!a?.manual!==wasManual){view.snap=true;wasManual=!!a?.manual;view.orbit=view.vertical=0;view.zoom=1}
 if(a?.manual){
  a.x=clamp(a.x+u.steer*d*1.38,-p.spec.w*.52,p.spec.w*.52);a.z=clamp(a.z-u.gas*d*1.38,-p.spec.d*.49,p.spec.d*.49)
  run.target(p,a);if(!wasPaused)audio.pause()
 }else{
  if(wasPaused){audio.start();wasPaused=false}
  if(view.camera===7)u.brake=true
  accum+=d*(p.boost===7?.42:1)
  while(accum>=dt&&!run.over){
   run.step(view.camera===7?{brake:true}:u);accum-=dt
   if(run.time>=recordAt){
    recordAt+=1/15;record.push(snapshot(run));if(record.length>450)record.shift()
   }
  }
  audio.update(run,d)
 }
 if(a?.manual)wasPaused=true
 view.draw(d,null,u)
 if(t-lastUI>55){hud();lastUI=t}
 if(run.over){bank();accum=0;return}
 if(run.o.autoRes&&run.time>1){
  perfTime+=real;perfFrames++
  if(perfTime>2.2){
   let fps=perfFrames/perfTime,next=clamp(scale+(fps<27?-.1:fps>52?.05:0),.65,1)
   if(scale!==next){scale=next;resize()}
   perfTime=perfFrames=0
  }
 }
}
let wasPaused=false
await read();homeInfo();audio.volume(data.opts.sound)
if(!storage)note('Storage unavailable · session only')
requestAnimationFrame(tick)

