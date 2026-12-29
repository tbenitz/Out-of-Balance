// Cargo is integrated in world coordinates by Rapier. Vehicle forces are integrated
// in the ground plane, with tire slip, axle samples and a sprung deck driving
// position-based kinematic contacts. All units are SI.
import * as T from './vendor/three.module.js'
import R from './vendor/rapier.js'
import {catalog} from './cargo.js'
import {fleet} from './vehicles.js'
import {config,course,clamp,mix,rng,powers} from './rules.js'
const {sin,cos,max,min,hypot,abs,atan2,round,PI}=Math
const V=T.Vector3,Q=T.Quaternion,E=T.Euler, up=new V(0,1,0), X=new V(1,0,0),Z=new V(0,0,1)
const vec=p=>new V().copy(p),quat=q=>new Q().copy(q), C=R.ColliderDesc,B=R.RigidBodyDesc
export const ready=R.init(), dt=1/90
const pools=[[0,1,2,3,4,5,6,7,8,9,10,11],[6,7,10,12,13,16,21,25,28,34,41,47],[0,1,2,3,175,178,182,193,267,271],[1,106,107,110,115,123,124,192,193],[1,2,8,155,166,172,203,215,220],[5,6,7,9,75,80,94,267,270,274],[1,4,8,121,132,133,140,143,150],[2,4,5,7,160,166,174,222,241],[1,102,119,126,226,231,239,247],[2,6,8,171,199,205,212,218,223],[9,157,257,266,280,281,282,287,291,297],[1,3,4,5,8,75,79,85,88,90,95],[1,104,107,130,144,180,202,210,218],[0,1,8,133,135,141,143,148,153],[5,9,61,73,252,263,279,282,294,299]]
const delicate=catalog.filter(c=>c.fragile).map(c=>c.id)
const span=(c,q)=>{const m=new T.Matrix4().makeRotationFromQuaternion(q).elements;return new V(...[0,1,2].map(i=>abs(m[i])*c.w+abs(m[4+i])*c.h+abs(m[8+i])*c.d))}
const rot=(a,b)=>new Q().setFromEuler(new E(b*PI/2,a*PI/2,0,'YXZ'))
function truck(o,id,x,s,route){
 const spec=config(o,fleet),pos=new V(x,route.grade(s),-s)
 return {id,spec,pos,deck:new V(x,pos.y+spec.height,-s),q:new Q(),bodyQ:new Q(),yaw:0,vx:0,vs:0,speed:0,acc:0,lat:0,roll:0,pitch:0,vy:0,ride:0,rv:0,pv:0,steer:0,stability:100,lean:0,mass:0,height:0,value:0,count:0,lost:0,delay:0,cool:0,items:[],arm:null,com:new V(),held:-1,boost:-1,timer:0,turn:0,tilt:0,extend:1,flip:0,charge:1,bank:0,crash:0,slip:0,goal:null,finished:false,home:pos.clone(),lane:0,progress:0}
}
export class Run {
 constructor(o,emit=()=>{}){
  this.o=o;this.emit=emit;this.map=course(o);this.rand=rng(o.seed);this.time=0;this.over=false
  this.world=new R.World({x:0,y:-o.gravity,z:0});this.world.timestep=dt
  this.world.numSolverIterations=o.solver;this.world.integrationParameters.numInternalPgsIterations=2;this.world.integrationParameters.maxCcdSubsteps=3
  this.events=new R.EventQueue(true);this.lookup=new Map();this.contacts=new Map();this.loose=[];this.pads=[];this.hazards=[];this.ground=[];this.seq=0
  this.stats={height:0,weight:0,count:0,value:0,speed:0,recovered:0,loss:0,broken:0,braces:0,damage:0,largest:0,clear:0,clean:0,fast:0}
  this.challenge=(o.seed+this.map.location+1)%4;this.stage=1;this.hold=0;this.lastLoss=-9
  this.player=truck(o,0,0,0,this.map);this.cars=[this.player]
  const rivalCount=[1,4].includes(o.mode)?o.rivals:0
  for(let j=0;j<rivalCount;j++){
   const id=j%6,idx=[1,2,0,5,4,3][id],x=(j%2?1:-1)*(3.7+(j%4>1?1:0))
   let car=truck({...o,truck:idx,gear:[],platform:0,wide:1,long:1,paint:['#e63f35','#20bcc2','#75ad28','#9d5bec','#f15f98','#3572de'][id]},j+1,x,-Math.floor(j/2)*5.5,this.map)
   if(o.mode===4){car.pos.set(22*sin(j*2.4),0,-22*cos(j*2.4));car.yaw=j*2.4+PI}
   car.lane=x*.78;this.cars.push(car)
  }
  for(const c of this.cars){
   c.deck.copy(c.pos).y+=c.spec.height
   c.body=this.world.createRigidBody(B.kinematicPositionBased().setTranslation(...c.deck.toArray()))
   const {w,d,platform:p,cab,height}=c.spec
   c.floor=this.world.createCollider((p===3?C.cylinder(.075,w/2):C.cuboid(w/2,.075,p===6?d/4:d/2)).setTranslation(0,-.075,p===6?d/4:0).setFriction(1.04),c.body)
   if(p===6){
    c.wing=this.world.createRigidBody(B.kinematicPositionBased().setTranslation(...c.deck.toArray()))
    c.flap=this.world.createCollider(C.cuboid(w/2,.075,d/4).setTranslation(0,-.075,-d/4),c.wing)
   }
   if(p===9)this.world.createCollider(C.cuboid(w/2,.2,d/4).setTranslation(0,.2,-d/4),c.body)
   c.cab=this.world.createRigidBody(B.kinematicPositionBased().setTranslation(...c.deck.toArray()))
   this.world.createCollider(C.cuboid(cab*.47,.58,.63).setTranslation(0,.37,-d/2-1.01),c.cab)
   this.world.createCollider(C.cuboid(w*.42,height*.3,d*.46).setTranslation(0,-height*.48,0),c.cab)
  }
  this.front=-40;this.nextPad=6;this.nextHaz=49;this.nextBoost=32;this.generate()
 }
 destroy(){this.events.free();this.world.free()}
 addPad(id,x,s,power=false){
  const item=catalog[id],pos=new V(x,this.map.grade(s),-s)
  pos.y+=power?1.12:item.h/2+.05
  this.pads.push({id,c:item,pos,power,uid:++this.seq,taken:false})
 }
 generate(){
  const o=this.o,m=this.map,r=this.rand,k=m.location,until=m.arena?40:min(m.length+40,Math.ceil((this.cars.reduce((s,c)=>max(s,-c.pos.z),0)+220)/80)*80)
  if(this.front>=until)return
  let verts=[],idx=[]
  for(let s=this.front,i=0;s<=until;s++,i+=2){
   let y=m.grade(s);verts.push(-100,y,-s,100,y,-s)
   if(s<until)idx.push(i,i+1,i+2,i+1,i+3,i+2)
  }
  const body=this.world.createRigidBody(B.fixed())
  this.world.createCollider(C.trimesh(Float32Array.from(verts),Uint32Array.from(idx)).setFriction(.83),body)
  this.ground.push({body,s:until});this.front=until
  if(m.arena){
   if(o.mode===4)for(let i=0;i<46;i++){const t=r()*PI*2,d=5+r()*29;this.addPad(i<10?i:Math.floor(r()*300),sin(t)*d,cos(t)*d)}
   return
  }
  const end=min(until,m.length-7),span=m.width*.60
  while(this.nextPad<end){
   const s=this.nextPad,i=this.counter=(this.counter??-1)+1,pool=pools[k]
   let id=o.mode===2?[0,1,2,4,5,6][i%6]:o.mode===3?delicate[Math.floor(r()*delicate.length)]:i<3?[0,1,2][i]:k===0&&i<11?[0,1,2,4,6,5,7,8,9,11,12][i]:r()<.22?Math.floor(r()*300):pool[Math.floor(r()*pool.length)]
   let off=i===0?-2.32:i===1?1.8:(r()*2-1)*span*.83
   this.addPad(id,m.path(s)+off,s)
   if(o.mode===1||o.mode===8||i%3===2)this.addPad(o.mode===3?delicate[i%delicate.length]:pool[(i+2)%pool.length],m.path(s)+(off<0?1:-1)*span,s+1.8)
   this.nextPad+=o.mode===8?6+r()*3:10+r()*7
  }
  while(this.nextBoost<end&&o.arcade){let s=this.nextBoost;this.addPad(Math.floor(r()*20),m.path(s)+(r()-.5)*4,s,true);this.nextBoost+=43+r()*27}
  while(this.nextHaz<end&&o.density>0){
   const s=this.nextHaz,i=this.hazCount=(this.hazCount??-1)+1
   let kind=i===0?'bump':i===1?'barrier':i===2?'bridge':['bump','fence','bridge','spinner','ice','mud','gate','display','rail','hole','water','lift','drop','glass','shelf'][((i*7+k+Math.floor(r()*4))%15)]
   if(k===13&&i%2)kind='bridge';if(k===7&&i%3===0)kind='ice';if(k===12&&i%3===1)kind='mud'
   const side=r()<.5?-1:1,low=kind==='bridge'||kind==='gate',broad=['bump','mud','ice','water','lift','rail'].includes(kind)
   const w=low?m.width*1.18:broad?m.width*1.45:kind==='spinner'?5.5:kind==='hole'?2.3:3.4
   const x=m.path(s)+(low?side*m.width*.40:broad?0:side*m.width*.35)
   const h=low?.64:kind==='spinner'?.32:kind==='shelf'||kind==='glass'?2.4:1.03
   const y=m.grade(s)+(low?max(2.8,(k===13?5.7-i*.35:3.6+r()*2)):kind==='spinner'?2.45:kind==='drop'?7:0)
   const depth=low?1:kind==='spinner'?.32:kind==='bump'?.85:kind==='hole'?1.7:broad?5:.45
   const a={uid:++this.seq,kind,s,x,y,w,h,depth,low,broad,side,angle:0,base:y,dead:false}
   if(!broad&&kind!=='hole'){
    let body=this.world.createRigidBody(B.kinematicPositionBased().setTranslation(x,y+h/2,-s))
    a.body=body;a.col=this.world.createCollider(C.cuboid(w/2,h/2,depth/2).setFriction(.47),body)
   }
   this.hazards.push(a);this.nextHaz+=(26+20*r())/o.density
  }
  if(!isFinite(m.length)){
   let tail=-this.player.pos.z-165
   this.pads=this.pads.filter(p=>-p.pos.z>tail)
   for(const a of [...this.ground,...this.hazards])if(a.s<tail&&a.body)this.world.removeRigidBody(a.body)
   this.ground=this.ground.filter(a=>a.s>=tail);this.hazards=this.hazards.filter(a=>a.s>=tail)
   for(const l of [...this.loose])if(-l.pos.z<tail)this.remove(l)
  }
 }
 nearest(car=this.player,lost=false){
  let best=null,range=(lost?car.boost===13?32:car.spec.id===6?16:10:car.spec.g(10)||car.spec.id===4?10:7.9)
  for(const p of lost?this.loose:this.pads){
   if(p.taken||p.power)continue
   const d=hypot(p.pos.x-car.pos.x,p.pos.z-car.pos.z)
   if(d<range){range=d;best=p}
  }
  return best
 }
 local(c,p){return vec(p).sub(c.deck).applyQuaternion(quat(c.q).invert())}
 worldPos(c,p){return vec(p).applyQuaternion(c.q).add(c.deck)}
 bounds(c,b){
  const v=this.local(c,b.pos),size=span(b.c,quat(c.q).invert().multiply(b.q))
  return {v,size,top:v.y+size.y/2,bottom:v.y-size.y/2,b}
 }
 target(car,a){
  const size=span(a.c,rot(a.r,a.t)),spec=car.spec,x=a.x,z=a.z
  let y=spec.platform===9&&z-size.z/2<0?.4:0,support=1
  for(const b of car.items){
   if(b===a.from)continue
   let {v,size:d,top}=this.bounds(car,b)
   const dx=(size.x+d.x)/2-abs(x-v.x),dz=(size.z+d.z)/2-abs(z-v.z)
   if(dx>-.012&&dz>-.012&&top>y){y=top;support=clamp(min(dx/size.x,dz/size.z)*1.45,0,1)}
  }
  if(z-size.z/2< -spec.d/2-.34)y=max(y,1)
  if(spec.platform===6)y=max(y,max(0,-z+size.z/2)*Math.tan(car.tilt))
  a.support=support;a.size=size;a.local=new V(x,y+size.y/2+.022+a.lift,z)
  a.pos=this.worldPos(car,a.local);a.q=quat(car.q).multiply(rot(a.r,a.t))
  return a
 }
 plan(car,p,manual=false){
  if(!p||car.arm||p.taken||car.items.length>=this.o.limit&&!car.items.includes(p))return false
  let a={c:p.c,from:p,x:0,z:0,r:0,t:0,lift:0,manual,time:0,start:vec(p.pos),grab:p.body?'recover':'load'}
  if(car.items.includes(p)){a.grab='move';let local=this.local(car,p.pos);a.x=local.x;a.z=local.z}
  if(a.c.d>car.spec.d&&a.c.w<car.spec.d)a.r=1
  if(this.o.assist!==1&&a.grab!=='move'&&a.c.h>1.45&&a.c.h<car.spec.d-.08&&a.c.w<car.spec.w)a.t=1
  if(!manual&&car.id&&car.id%3===1)a.x=(this.rand()-.5)*.19
  car.arm=this.target(car,a)
  if(!manual)this.release(car)
  return true
 }
 release(car){
  const a=car.arm;if(!a)return
  if(a.from.taken&&!a.from.body){car.arm=null;return}
  a.manual=false;a.from.taken=true
  if(a.from.body)this.remove(a.from)
  this.emit('lift',a,car)
 }
 remove(b){
  const list=b.owner?b.owner.items:this.loose
  if(list.includes(b))list.splice(list.indexOf(b),1)
  if(b.body){this.lookup.delete(b.col.handle);for(const piece of b.parts)this.contacts.delete(piece.col.handle);this.world.removeRigidBody(b.body);b.body=null}
  this.emit('remove',b)
 }
 add(car,a){
  const c=a.c,o=this.o,q=a.q,p=a.pos
  const mass=c.mass*o.mass,vel=new V(car.vx,car.vy,-car.vs)
  const body=this.world.createRigidBody(B.dynamic().setTranslation(p.x,p.y,p.z).setRotation(q).setLinvel(...vel.toArray()).setAngularDamping(.33).setLinearDamping(.013).setCcdEnabled(true))
  let shape=c.shape==='sphere'?C.ball(c.w/2):c.shape==='wheel'?C.cylinder(c.w/2,c.h/2).setRotation(new Q().setFromAxisAngle(Z,PI/2)):c.shape==='cylinder'?C.cylinder(c.h/2,min(c.w,c.d)/2):C.cuboid(c.w/2,c.h/2,c.d/2)
  const pieces=c.parts?.map(([x,y,z,w,h,d,fraction])=>[C.cuboid(w*c.w/2,h*c.h/2,d*c.d/2).setTranslation(x*c.w,y*c.h,z*c.d),fraction])||[[shape,1]]
  const parts=pieces.map(([desc,fraction])=>({fraction,col:this.world.createCollider(desc.setMass(mass*fraction).setFriction(c.friction*o.friction).setRestitution(min(.95,c.bounce*o.bounce)).setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),body)})),col=parts[0].col
  const b={uid:++this.seq,body,col,parts,c,mass,pos:p,q,owner:car,age:0,looseTime:0,prev:vel,hit:0,rope:null,slosh:0}
  car.items.push(b);this.lookup.set(col.handle,b);for(const piece of parts)this.contacts.set(piece.col.handle,b)
  if(car===this.player&&a.grab==='recover')this.stats.recovered++
  car.arm=null;car.cool=.36;this.emit('loaded',b,car)
 }
 strap(car=this.player){
  const b=car.items.at(-1);if(!b)return
  if(b.rope){b.rope=null;return}
  if(car.items.filter(b=>b.rope).length>=(car.spec.g(11)?4:1))return this.emit('note','All straps in use')
  b.rope=this.local(car,b.pos)
 }
 boost(c=this.player){
  if(c.held<0)return
  const id=c.held;c.held=-1;c.timer=11;c.boost=id
  if(id===14&&!c.arm){
   const last=this.loose.filter(b=>!b.taken&&b.pos.distanceToSquared(c.pos)<1225).at(-1)
   if(last)this.plan(c,last)
  }
  if(id===19){
   this.reset(c,!this.map.arena&&c.safe!=null?c.safe:-c.pos.z)
  }
  if(id===18)c.bank+=c.value
  if(!c.id)this.emit('note',powers[id])
 }
 reset(c=this.player,station=-c.pos.z){
  const s=clamp(station,0,this.map.length-3),x=this.map.arena?0:this.map.path(s),pos=new V(x,this.map.grade(s),-s),delta=pos.clone().sub(c.pos)
  c.pos.copy(pos);c.deck.add(delta);c.flipTime=0;c.overload=0;c.vx=c.vs=c.speed=c.flip=c.roll=c.pitch=c.steer=c.rv=c.pv=0;c.yaw=0
  for(const b of c.items){b.pos.add(delta);b.body.setTranslation(b.pos,true);b.body.setLinvel(new V(),true)}
  c.wing?.setTranslation(c.deck,true);c.cab.setTranslation(c.deck,true);c.body.setTranslation(c.deck,true);c.crash=0
 }
 ai(c){
  const {map:m,player:p}=this,s=-c.pos.z,i=c.id-1
  let target=[12.9,8.1,9,8,9.7,11.4][i%6]/(1+c.height*.044),x=m.path(s+11)+c.lane,z=s+11
  let closest=17
  for(const a of [...this.pads,...this.loose]){
   if(a.taken||a.power)continue
   const dx=a.pos.x-c.pos.x,dz=-a.pos.z-s
   const d=hypot(dx,dz)
   if(d<closest&&(m.arena||dz>3&&abs(dx)<5)&&(!a.body||d<10)){closest=d;x=a.pos.x;z=-a.pos.z}
  }
  if(m.arena&&closest===17||m.arena&&i%6===5&&sin(this.time)>.5){x=p.pos.x;z=-p.pos.z}
  for(const a of this.hazards)if(!a.broad&&!a.dead&&a.s>s&&a.s-s<17&&(!a.low||c.height+c.spec.height>a.y-m.grade(a.s)-.3)){x=m.path(a.s)-a.side*m.width*.63;z=a.s;target*=.78}
  if(!c.finished&&!c.arm&&c.cool<=0){
   let near=this.nearest(c,true)||this.nearest(c)
   if(near&&i%6>=2&&i%6<=4){
    let best=-Infinity
    for(const a of this.pads){
     let d=hypot(c.pos.x-a.pos.x,c.pos.z-a.pos.z)
     if(a.taken||a.power||d>=5.4)continue
     let merit=i%6===2?a.c.h:i%6===3?a.c.mass:Math.min(a.c.w,a.c.d)/a.c.h
     if(merit>best){best=merit;near=a}
    }
   }
   if(near&&hypot(c.pos.x-near.pos.x,c.pos.z-near.pos.z)<5.4)this.plan(c,near)
  }
  if(!m.arena){
   for(const other of this.cars)if(c!==other){
    const lead=-other.pos.z-s,gap=other.pos.x-c.pos.x
    if(lead>=0&&lead<8&&abs(gap)<(other.spec.w+c.spec.w)*.58){
     let side=gap>0?-1:1,mid=m.path(s+7)
     if(abs(other.pos.x+side*3.4-mid)>m.width-1.6)side=-side
     x=clamp(other.pos.x+side*3.4,mid-m.width+1.5,mid+m.width-1.5);z=s+7
     if(lead<3.7)target=min(target,max(3,other.speed))
    }
   }
   if(!c.finished){
    if(s>=(c.best||-50)+1){c.best=s;c.delay=0}else c.delay+=dt
    if(c.delay>4||c.flip){this.reset(c);c.delay=0;c.best=s;c.yaw=atan2(m.path(s+7)-m.path(s),7)}
   }
  }else if(c.flip)this.reset(c)
  const err=atan2(x-c.pos.x,z-s)-c.yaw,angle=atan2(sin(err),cos(err))
  if(abs(angle)>.45)target=min(target,5.7)
  return {gas:clamp((target-c.speed)*.9,-1,1),steer:clamp(angle*2.8,-1,1),stab:c.stability<48,brake:c.finished}
 }
 drive(c,u){
  const t=dt,m=this.map,o=this.o,f=c.spec,g=f.g,p=c.boost,player=c===this.player
  let sx=sin(c.yaw),cx=cos(c.yaw),s=-c.pos.z,fr=m.ice?.54:m.wet?.78:1,road=0,slope=(m.grade(s+1)-m.grade(s-1))*.5
  if(c.finished&&c.id){c.speed=c.vx=c.vs=0;return}
  c.cool-=t;c.crash=max(0,c.crash-t);c.timer-=t;if(c.timer<=0)c.boost=-1
  if(c.arm&&!c.arm.manual){
   const a=c.arm;a.time+=t*(f.id===4?2.2:1.54)
   this.target(c,a);if(a.time>=1)this.add(c,a)
  }
  if(!c.finished&&!c.arm&&c.cool<=0&&(player&&o.assist===2||p===8)){
   let a=this.nearest(c);if(a&&(p!==8||a.c.material==='metal'))this.plan(c,a)
  }
  for(const pad of this.pads)if(pad.power&&!pad.taken&&c.held<0&&hypot(pad.pos.x-c.pos.x,pad.pos.z+s)<3){
   pad.taken=true;c.held=pad.id;if(player)this.emit('power',powers[c.held]);else this.boost(c)
  }
  for(const h of this.hazards){
   if(h.dead||abs(s-h.s)>8||abs(c.pos.x-h.x)>h.w/2+f.w*.41)continue
   const ds=s-h.s
   if(h.broad||h.kind==='hole'){
    if(abs(ds)<h.depth/2)fr*=({mud:.59,ice:.24,water:.65}[h.kind]||1)
    const z=abs(ds),k=h.kind
    if(k==='bump'||k==='rail'||k==='hole'){
     for(let side of [-1,1]){let x=abs(ds+side*f.wheelbase*.5)
      if(x<1.05)road+=(k==='hole'?-.098:k==='rail'?.049:.085)*(.5+.5*cos(x*PI/1.05))*o.road}
    }else if(k==='lift'&&z<3)road=h.y-h.base
    continue
   }
   if(h.low||h.kind==='spinner'||h.y-m.grade(s)>1.8||p===16)continue
   if(abs(ds+f.d*.35)<f.d*.52+.89){
    h.dead=true;this.world.removeRigidBody(h.body);h.body=null
    this.emit('smash',h,c)
    if(p!==11){c.vx*=.69;c.vs*=.69;c.crash=.35;if(player)this.stats.damage+=abs(c.speed)*o.damage}
   }
  }
  let load=c.mass*(p===2?.48:1),total=f.mass+load,ratio=load/f.mass
  if(c.charge<=.005)c.recharging=true
  if(c.charge>.28)c.recharging=false
  const stab=!!(u.stab&&!c.recharging&&o.stability>0)||p===4
  if(!c.stab&&stab&&player&&c.stability<62)c.saving=true
  if(c.saving&&c.stability>76&&c.count&&this.time-this.lastLoss>1.3){
   if(this.time-(c.lastBrace||0)>3){this.stats.braces++;c.lastBrace=this.time}
   c.saving=false
  }
  if(!stab)c.saving=false
  c.stab=stab;c.charge=clamp(c.charge+t*(stab?-.149:.061),0,1)
  let forward=c.vx*sx+c.vs*cx,lateral=c.vx*cx-c.vs*sx,steering=clamp(u.steer||0,-1,1)
  const speed=abs(forward),gas=c.flip?0:u.gas||0,brake=u.brake||p===17||c.finished||!!c.flip||o.mode===7
  const mu=f.grip*fr*o.gravity,cmd=steering*(g(5)?.67:.54)/(1+speed*.127)
  c.steer=mix(c.steer,cmd,t*(g(5)?8:6))
  const yawRate=clamp(forward*Math.tan(c.steer)/f.wheelbase,-1.55,1.55)
  const grip=mu/(1+.1*ratio),latAcc=clamp(-lateral*11,-grip,grip)
  c.yaw+=yawRate*t
  const resistance=.13*total+(.44+c.height*.37)*speed*speed
  const maxSpeed=f.speed*(p===6?1.6:1),motor=f.power*(p===6?1.85:1)
  let force=gas*motor*(1-.77*min(1,speed/maxSpeed)**2)
  if(gas*forward<-.1||brake)force=-Math.sign(forward)*min(speed*total/t,(brake?11:7.55)*f.mass*(g(4)?1.25:1))
  if(speed>.01)force-=Math.sign(forward)*min(speed*total/t,resistance)
  
  let accel=clamp(force/total,-mu,mu)-slope*cx*o.gravity
  if(speed<.14&&(!gas||brake))accel=-forward/t
  if(forward>=maxSpeed&&accel>0||forward< -6&&accel<0)accel=0
  c.acc=mix(c.acc,accel,t*9);c.lat=mix(c.lat,latAcc,t*8);c.speed=forward;c.brake=brake||gas*forward<-.1;c.slip=abs(lateral)
  c.vx+=t*(sx*accel+cx*latAcc);c.vs+=t*(cx*accel-sx*latAcc)
  c.pos.x+=c.vx*t;c.pos.z-=c.vs*t
  if(m.arena){
   if(hypot(c.pos.x,c.pos.z)>37){let v=c.pos.clone();v.y=0;v.normalize();c.pos.x=v.x*36.9;c.pos.z=v.z*36.9;c.vx*=-.35;c.vs*=-.35;c.yaw+=PI}
  }else{
   if(c.pos.z>22){c.pos.z=22;c.vs=max(0,c.vs)}
   const lane=m.path(-c.pos.z),lim=m.width-max(f.track,f.w*.91)/2
   if(abs(c.pos.x-lane)>lim){
    let side=Math.sign(c.pos.x-lane)
    c.pos.x=lane+lim*side
    if(c.crash<=0&&abs(c.vx)>1){this.emit('wall',c);if(player)this.stats.damage+=abs(c.vx)*.35*o.damage;c.crash=.46;c.vs*=.81}
    c.vx=-side*abs(c.vx)*.18
    c.yaw=mix(atan2(sin(c.yaw),cos(c.yaw)),atan2(m.path(s+2)-m.path(s),2),.19)
   }
  }
  let weightShift=c.com.x-c.lat*c.com.y/o.gravity,risk=abs(weightShift)*2/f.track
  const control=stab?1+o.stability*(g(12)?4:2):1
  let spring=o.stiff*(g(3)?1.5:1)*(p===1?2:1)*control
  const suspension=clamp(-.115*ratio/spring,-.21,.02),heave=suspension+road/(p===1||f.platform===8?2.6:1)
  c.vy+=((heave-c.ride)*240*min(2,spring)-24*Math.sqrt(min(2,spring))*c.vy)*t;c.ride+=c.vy*t
  const level=g(9)||p===10||stab
  const targetRoll=clamp(-weightShift*.15/spring,-.19,.19),targetPitch=clamp(c.acc*.011/spring-.06*c.com.z,-.16,.16)
  c.rv+=((targetRoll-c.roll)*107-14*c.rv)*t;c.roll+=c.rv*t
  c.pv+=((targetPitch-c.pitch)*103-13*c.pv)*t;c.pitch+=c.pv*t
  c.overload=clamp((c.overload||0)+t*(risk>1.3*control&&abs(c.roll)>.095&&load>f.mass*.38?1:-1.75),0,.48)
  if(!c.flip&&c.overload>.34){c.flip=Math.sign(c.roll)*.1;this.emit('tip',c)}
  if(c.flip){c.flip=Math.sign(c.flip)*min(1.53,abs(c.flip)+t*1.85);c.flipTime=(c.flipTime||0)+t;if(c.flipTime>2.6)this.reset(c)}
  c.pos.y=m.grade(-c.pos.z)+c.ride+abs(sin(c.flip))*f.track*.48
  c.bodyQ.setFromEuler(new E(slope*cx+c.pitch,-c.yaw,c.flip||c.roll,'YXZ'))
  c.deck.set(0,f.height,0).applyQuaternion(c.bodyQ).add(c.pos)
  let tilt=(u.tilt||0)
  if(f.platform===3)c.turn+=tilt*dt*.45
  if(f.platform===4||f.platform===6)c.tilt=clamp(c.tilt+tilt*dt*.12,-.26,.26)
  let ex=p===9||f.platform===5&&u.deck?1.4:1
  if(ex!==c.extend&&f.platform!==3){c.extend=ex;c.floor.setHalfExtents(new V(f.w*ex/2,.075,c.wing?f.d/4:f.d/2));if(c.wing)c.flap.setHalfExtents(new V(f.w*ex/2,.075,f.d/4))}
  c.q.copy(c.bodyQ)
  if(level&&!c.flip)c.q.slerp(new Q().setFromAxisAngle(up,-c.yaw),p===10?.98:.74)
  c.q.multiply(new Q().setFromEuler(new E(0,c.turn,f.platform===4?c.tilt:0)))
  if(c.wing){c.wing.setNextKinematicTranslation(c.deck);c.wing.setNextKinematicRotation(c.q.clone().multiply(new Q().setFromAxisAngle(X,c.tilt)))}
  c.cab.setNextKinematicTranslation(c.deck);c.cab.setNextKinematicRotation(c.bodyQ)
  c.body.setNextKinematicTranslation(c.deck);c.body.setNextKinematicRotation(c.q)
  c.progress=max(c.progress,-c.pos.z)
  if(!m.arena&&-c.pos.z>=m.length&&!c.finished){c.finished=this.time;c.delivered=c.count;c.place=1+this.cars.filter(k=>k!==c&&k.finished&&k.delivered).length}
  const wind=m.wind*(sin(this.time*1.07+s*.027)+.35*sin(this.time*3.4))*(p===5?0:1)
  
  for(const b of c.items){
   let r=b.body,vel=r.linvel(),oMass=b.mass*(p===2?.48:1)
   b.age+=t;b.prev.copy(vel)
   if(b.last!==p){
    for(const {col,fraction} of b.parts){col.setFriction(b.c.friction*o.friction*(p===0?3:1));col.setMass(oMass*fraction)}r.setGravityScale(p===3?1.52:1,true);b.last=p
   }
   const lift=max(0,b.pos.y-c.deck.y)
   let push=wind*abs(wind)*.45*b.c.h*b.c.d*(.4+lift*.16)
   if(b.c.kind==='tank'||b.c.name==='Water tank'){b.slosh=mix(b.slosh,c.lat,t*2.2);push+=(b.slosh-c.lat)*oMass*.26}
   const drag=.19*b.c.w*b.c.h*clamp(vel.z*abs(vel.z),-225,225)
   if(abs(push)+abs(drag)>.01)r.applyImpulse({x:push*t,y:0,z:-drag*t},true)
   if(b.rope||p===15||stab&&g(12)){
    if(!b.anchor)b.anchor=this.local(c,b.pos)
    let dist=this.worldPos(c,b.rope||b.anchor).sub(b.pos)
    let v=new V(c.vx-vel.x,-vel.y,-c.vs-vel.z)
    r.applyImpulse(dist.multiplyScalar(b.rope?82:27).addScaledVector(v,5).clampLength(0,15).multiplyScalar(oMass*t),true)
   }else b.anchor=null
  }
 }
 updateLoad(c){
  const f=c.spec,center=new V(0,f.g(8)?.36:.51,0).multiplyScalar(f.mass),m=this.map
  let mass=0,height=0,value=0,danger=0,items=[]
  for(const b of [...c.items]){
   const box=this.bounds(c,b),{v,size,top,bottom}=box
   const edge=max((abs(v.x)-f.w*c.extend/2)/(size.x/2),(abs(v.z)-f.d/2)/(size.z/2))
   if((edge>1.02||top<-.06||v.y<-.12)&&!b.rope)b.looseTime+=dt;else b.looseTime=0
   const road=b.pos.y-m.grade(-b.pos.z)
   if(abs(c.flip)>1.05||b.looseTime>.19||road<size.y*.5+.045&&bottom<-.35){
    b.owner=null;b.rope=null;b.taken=false;c.items.splice(c.items.indexOf(b),1);this.loose.push(b);c.lost++
    if(c===this.player){this.stats.loss++;this.chain=this.time-this.lastLoss<1.3?this.chain+1:1;this.lastLoss=this.time;this.stats.largest=max(this.stats.largest,this.chain)}
    this.emit('lost',b,c);continue
   }
   const kg=b.mass*(c.boost===2?.48:1)
   mass+=kg;center.addScaledVector(new V(v.x,v.y+f.height,v.z),kg)
   height=max(height,top);value+=b.c.value
   const vel=b.body.linvel(),slip=hypot(vel.x-c.vx,vel.z+c.vs),spin=vec(b.body.angvel()).length()
   if(b.age>.2)danger=max(danger,(edge+.75)*.52,slip*.25+spin*.19)
   items.push(box)
  }
  // Project the effective gravity line into the support polygon below each load.
  for(const {v,size,bottom,b} of items){
   if(bottom<.08||b.age<.26)continue
   let left=Infinity,right=-Infinity,front=Infinity,back=-Infinity
   for(const h of items)if(h.b!==b&&abs(h.top-bottom)<.16&&abs(h.v.x-v.x)<(h.size.x+size.x)/2&&abs(h.v.z-v.z)<(h.size.z+size.z)/2){
    left=min(left,h.v.x-h.size.x/2);right=max(right,h.v.x+h.size.x/2);front=min(front,h.v.z-h.size.z/2);back=max(back,h.v.z+h.size.z/2)
   }
   let x=v.x-c.lat*size.y*.5/this.o.gravity,z=v.z+c.acc*size.y*.5/this.o.gravity
   if(isFinite(left))danger=max(danger,.76-min(x-left,right-x,z-front,back-z)/max(.23,size.x*.5))
   else danger=max(danger,.85)
  }
  center.divideScalar(f.mass+mass);c.com.copy(center)
  c.mass=mass;c.height=height;c.count=items.length;c.value=value
  danger=max(danger,abs(center.x-c.lat*center.y/this.o.gravity)*1.8/f.track,abs(c.acc)*height*.022)
  c.stability=mix(c.stability,100*clamp(1-danger,0,1),.125)
 }
 get bonus(){const p=this.player,s=this.stats;return [p.count>=5,p.height>=3.5,p.count>=3&&s.loss+s.broken===0,s.recovered>0][this.challenge]}
 get objective(){const c=this.player;return [c.count>0,c.count>0&&c.place===1,[0,1,2].every(i=>c.items.some(b=>b.c.id===i)),c.items.filter(b=>b.c.fragile).length>=3,c.count>0&&this.cars.every(r=>r.height<=c.height),c.count>0,c.count>=3,this.stage>=4,c.count>=8,true][this.o.mode]}
 get score(){
  const c=this.player,s=this.stats,o=this.o
  const earned=c.value*(o.mode===0?1+c.height*.32:1)+c.height*175+c.mass*.36+c.count*75+s.recovered*100+s.braces*30+c.items.filter(b=>b.c.fragile).length*90+s.clear*40+c.progress*.75+s.speed*3+c.bank+(this.bonus?400:0)
  const penalty=(s.loss*35+s.damage*2+s.broken*75)*o.penalty
  return round(max(c.count?earned*.25:0,earned-penalty)+(this.objective&&this.over?750:0))
 }
 step(input={}){
  if(this.over)return
  this.time+=dt;this.generate()
  if(this.o.mode===4&&this.pads.filter(a=>!a.taken).length<18){
   const t=this.rand()*PI*2,d=6+this.rand()*27
   this.addPad(Math.floor(this.rand()*300),sin(t)*d,cos(t)*d)
  }
  const o=this.o,p=this.player,m=this.map,st=this.stats
  for(const h of this.hazards){
   if(h.dead)continue
   if(h.kind==='spinner'){h.angle=this.time*1.7;h.body.setNextKinematicRotation(new Q().setFromAxisAngle(up,h.angle))}
   if(h.kind==='gate'||h.kind==='drop'){h.y=h.kind==='gate'?h.base+1.02*sin(1.7*this.time):h.base-6.92*max(0,1-abs(h.s+p.pos.z-1.5)/12)
    h.body.setNextKinematicTranslation({x:h.x,y:h.y+h.h/2,z:-h.s})}
   if(h.kind==='lift')h.y=h.base+.18+.18*sin(this.time*3)
   if(h.col&&p.boost===16&&abs(h.s+p.pos.z)<14){h.col.setEnabled(false);h.phased=true}else if(h.phased){h.phased=false;h.col.setEnabled(true)}
   if(!h.passed&&-p.pos.z>h.s+2){h.passed=true;st.clear++}
  }
  for(const c of this.cars)this.drive(c,c===p?input:this.ai(c))
  for(let i=0;i<this.cars.length;i++)for(let j=0;j<i;j++){
   let a=this.cars[i],b=this.cars[j],dx=a.pos.x-b.pos.x,dz=b.pos.z-a.pos.z,l=hypot(dx,dz)||.001,rad=(a.spec.w+b.spec.w)*.56
   if(l<rad&&!a.finished&&!b.finished){dx/=l;dz/=l;const v=min(0,dx*(a.vx-b.vx)+dz*(a.vs-b.vs))
    const impulse=-1.24*v/(1/(a.spec.mass+a.mass)+1/(b.spec.mass+b.mass))
    for(let c of [a,b]){let sign=c===a?1:-1,f=sign*impulse/(c.spec.mass+c.mass);c.vx+=f*dx;c.vs+=f*dz;c.pos.x+=dx*(rad-l)*.5*sign;c.pos.z-=dz*(rad-l)*.5*sign}
   }
  }
  this.world.step(this.events)
  const broken=new Set()
  this.events.drainCollisionEvents((a,b,start)=>{
   if(!start)return
   for(let key of [a,b]){
    const l=this.contacts.get(key);if(!l||!l.body)continue
    let impact=vec(l.body.linvel()).sub(l.prev).length()
    if(impact>.55)this.emit('knock',l,impact)
    if(l.owner?.boost!==12&&l.owner?.boost!==11&&impact*o.damage>o.health*(l.c.fragile?3.15:l.c.material==='cardboard'?6.8:l.c.material==='wood'?10:26))broken.add(l)
   }
  })
  for(const b of this.lookup.values()){
   b.pos.copy(b.body.translation());b.q.copy(b.body.rotation());if(!b.owner)b.prev.copy(b.body.linvel())
   if(b.pos.y< -40||abs(b.pos.x)>96)broken.add(b)
  }
  for(const b of broken){if(b.owner===p)st.broken++;this.emit('break',b);this.remove(b)}
  for(const c of this.cars)this.updateLoad(c)
  st.height=max(st.height,p.height);st.weight=max(st.weight,p.mass);st.count=max(st.count,p.count);st.value=max(st.value,p.value)
  if(st.loss+st.broken===0)st.clean=p.progress
  if(p.stability>64&&p.count)st.speed=max(st.speed,abs(p.speed)*3.6)
  if(!p.flip&&p.stability>78&&!p.crash&&(p.safe==null||-p.pos.z>p.safe+24))p.safe=max(0,-p.pos.z)
  if(o.mode===7){this.hold=p.height>=this.stage+.5&&p.stability>48?this.hold+dt:0;if(this.hold>3){this.hold=0;this.stage++;this.emit('note','Stack held • Round clear')}}
  if(p.finished||o.mode===4&&this.time>=90||o.mode===7&&this.stage>3)this.over=true
 }
}
