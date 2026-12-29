import * as T from './vendor/three.module.js'
import {HDRLoader} from './vendor/HDRLoader.js'
import {GLTFLoader} from './vendor/GLTFLoader.js'
import {buildWorld} from './world.js'
import {makeVehicle,moveCrane,driveVehicle} from './vehicles.js'
import {catalog,makeCargo} from './cargo.js'
import {clamp,mix} from './rules.js'
const V=T.Vector3,Q=T.Quaternion,{PI,min,max,cos,sin,abs,hypot}=Math
const lit=(color,opts={})=>new T.MeshStandardMaterial({color,...opts}),flat=color=>new T.MeshBasicMaterial({color}), geo=new T.BoxGeometry(),circle=new T.RingGeometry(.86,1,40),plane=new T.PlaneGeometry(), shard=new T.TetrahedronGeometry()
const materials=new Map(), signCache=new Map(),skins=new Map()
const material=(color,glow=false)=>{let id=color+':'+glow;if(!materials.has(id))materials.set(id,glow?flat(color):lit(color));return materials.get(id)}
function part(root,geometry,mat,x,y,z,w=1,h=1,d=1,shadow=true){
 let mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=mesh.receiveShadow=shadow;root.add(mesh);return mesh
}
const box=(root,color,x,y,z,w,h,d,glow=false)=>part(root,geo,material(color,glow),x,y,z,w,h,d,!glow)
function sign(text,warning=false){
 const key=text+warning
 if(!signCache.has(key)){
  const c=document.createElement('canvas');c.width=512;c.height=96;const a=c.getContext('2d')
  a.fillStyle=warning?'#fbb50d':'#101d29';a.fillRect(0,0,512,96)
  a.fillStyle=warning?'#131d28':'#fff9e9';a.textAlign='center';a.font='800 64px Cond, sans-serif';a.fillText(text,256,71,356)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)for(let k of [0,440])if((i+j)%2)a.fillRect(k+j*24,i*24,24,24)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  signCache.set(key,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 }
 return signCache.get(key)
}
function gate(scene,m,s){
 const root=new T.Group();scene.add(root);root.position.set(m.path(s),m.grade(s),-s)
 for(let i of [-1,1]){box(root,0x21252b,i*m.width,3.8,0,.35,7.6,.35)
  for(let j=0;j<8;j++)box(root,0xffb800,i*m.width,.4+j*.85,0,.37,.36,.37)
 }
 box(root,0x202b36,7-7,7.45,0,m.width*2+.6,1.2,.43)
 part(root,plane,sign('FINISH',true),0,7.45,.23,7,1.3,1,false)
 for(let j=0;j<2;j++)for(let i=0;i<24;i++)box(root,(i+j)%2?0xf6efe1:0x101921,(i-11.5)*m.width/12,.012,j*.5,m.width/12,.023,.49)
 return root
}
function hazard(a){
 let g=new T.Group(),k=a.kind,w=a.w,h=a.h,d=a.depth
 if(a.low){
  box(g,0x43484c,0,h/2,0,w,h,d)
  part(g,plane,sign('LOW   CLEARANCE',true),0,h/2,d/2+.02,4.7,.9,1,false)
  for(let side of [-1,1]){let x=side*w*.468;box(g,0x353842,x,-2.96,0,.22,6,.31)
   for(let i=0;i<5;i++)box(g,0xffb400,x,-i*.82-.3,0,.24,.38,.33)}
 }else if(a.broad||k==='hole'){
  if(k==='rail'){
   for(let i of [-1,1])box(g,0x423e37,0,.017,i*.77,w,.044,.13)
   for(let j=0;j<18;j++)box(g,0x7d6457,(j-8.5)*w/18,.012,0,.23,.02,2.33)
  }else if(k==='bump'){
   for(let j=0;j<18;j++)box(g,j%2?0x222426:0xf8b600,(j-8.5)*w/18,.03,0,w/18,.106,d)
  }else box(g,({water:0x599db9,ice:0xb0e0ff,mud:0x78503c,hole:0x32312e,lift:0xa3a9aa})[k],0,k==='lift'?-.16:.008,0,w,k==='lift'?.35:.018,d)
 }else if(k==='fence'){
  for(let j=0;j<15;j++)box(g,0xcfaa72,(j-7)*.22,.51,0,.19,1,.08)
  for(let j of [.22,.77])box(g,0x845b3a,0,j,.025,w,.1,.08)
 }else if(k==='shelf'||k==='display'){
  for(let j=0;j<4;j++){box(g,0x535e61,0,j*h/4+.075,0,w,.09,.62)
   for(let i=0;i<5;i++)box(g,[0xe7ad63,0xed5226,0xfecc43][(j+i)%3],(i-2)*.65,j*h/4+h*.14+.03,0,.57,h*.19,.42)}
 }else if(k==='glass'){
  part(g,geo,lit(0x81e6f9,{transparent:true,opacity:.52}),0,h/2,0,w,h,.1)
  for(let s of [-1,1])box(g,0x2c393a,w*.5*s,h/2,0,.08,h,.1)
 }else{
  box(g,0xf04a19,0,h*.5,0,w,h,d)
  const n=k==='spinner'?13:9
  for(let i=1;i<n;i++)box(g,0xfff5dd,(i-n/2)*w/n,h*.5,d*.505,w/n*.52,h*.78,.023).rotation.z=-.39
  if(k==='spinner')box(g,0x333c44,0,-1.09,0,.31,2.57,.31)
  else for(let s of [-1,1])box(g,0x343c41,w*.42*s,.09,0,.57,.18,.75)
 }
 return g
}
function blob(root){
 let c=document.createElement('canvas');c.width=c.height=128
 let ctx=c.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#000b');gradient.addColorStop(.64,'#0006');gradient.addColorStop(1,'#0000')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 let mesh=part(root,plane,new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}),0,0,0,1,1,1,false);mesh.rotation.x=-PI/2;return mesh
}
const magenta=0xffc22b,cyan=0x31ffe2
let boostModel=null
new GLTFLoader().load('./boost.glb',g=>{boostModel=g.scene;boostModel.rotation.x=PI/2},undefined,()=>{})
function sky(m,scene){
 let dusk=m.weather===10||m.weather===9||m.night,cloud=[2,3,4,5,6,7].includes(m.weather),fog=m.weather===6||m.weather===7
 const key=dusk?'qwantani_dusk_2_puresky':'kloofendal_48d_partly_cloudy_puresky'
 if(!skins.has(key))skins.set(key,new HDRLoader().loadAsync('./'+key+'.hdr').then(t=>{t.mapping=T.EquirectangularReflectionMapping;return t}))
 scene.background=new T.Color(m.night?0x0d1a3b:cloud?0xadbbc7:0x77b5e6)
 skins.get(key).then(tex=>{
  scene.environment=tex;scene.environmentIntensity=m.night?.145:dusk?.65:cloud?.17:.235
  if(!cloud){scene.background=tex;scene.backgroundIntensity=m.night?.075:dusk?1.3:.54;scene.backgroundRotation.y=dusk?1.32:.28}
 }).catch(()=>{})
 scene.fog=new T.FogExp2(m.night?0x1f2441:dusk?0xffcd9e:cloud?0xbac3c9:0xc3d7e5,fog?.032:cloud?.012:.0067)
 let amb=new T.HemisphereLight(m.night?0x83aaff:0xd2e7ff,m.night?0xdd99fb:0xc99674,m.night?1.14:cloud?1.94:1.23)
 let sun=new T.DirectionalLight(m.night?0x9bbcff:dusk?0xffc191:0xffe7c6,m.night?1.15:cloud?1.08:2.67)
 scene.add(amb,sun,sun.target)
 sun.castShadow=m.quality>0;sun.shadow.mapSize.setScalar([512,1024,1536,2048,3072][m.quality])
 const w=m.quality>1?22:14
 Object.assign(sun.shadow.camera,{left:-w,right:w,bottom:-w,top:w,near:.1,far:112})
 sun.shadow.normalBias=.028;sun.shadow.bias=-.00023
 return sun
}
export function initRenderer(canvas){
 let r=new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:true,alpha:false})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.03
 r.outputColorSpace=T.SRGBColorSpace;r.autoClear=true;return r
}
export function snapshot(run){
 const p=run.player,pack=v=>v.toArray().map(x=>Math.round(x*1000)/1000)
 return {time:run.time,pos:pack(p.pos),q:pack(p.bodyQ),deck:pack(p.q),yaw:p.yaw,speed:p.speed,height:p.height,items:[...p.items,...run.loose.filter(b=>b.pos.distanceToSquared(p.pos)<1600)].map(b=>[b.uid,b.c.id,...pack(b.pos),...pack(b.q)])}
}
export class View{
 constructor(renderer,run){
  this.r=renderer;this.run=run
  const m=run.map,s=this.scene=new T.Scene()
  this.main=new T.PerspectiveCamera(55,1,.055,470);this.top=new T.PerspectiveCamera(42,1,.08,180)
  this.sun=sky(m,s);this.environment=buildWorld(s,m)
  this.objects=new Map();this.bits=[];this.models=[]
  for(const c of run.cars){
   const v=makeVehicle(c.spec.id,{...c.spec,lod:!!c.id});this.models.push(v);s.add(v)
   v.userData.blob=blob(s)
   if(m.night||c.spec.lights){
    const beam=new T.SpotLight(0xffebcb,c.spec.lights?400:170,30,.68,.53,1.5);beam.position.set(0,1.28,v.userData.front-.1);v.add(beam,beam.target);beam.target.position.set(0,0,-12)
   }
  }
  this.preview=new T.Group();s.add(this.preview)
  this.ghost=part(this.preview,geo,new T.MeshBasicMaterial({color:cyan,transparent:true,opacity:.27,depthWrite:false}),0,0,0,1,1,1,false)
  this.edge=new T.LineSegments(new T.EdgesGeometry(geo),new T.LineBasicMaterial({color:cyan,transparent:true,opacity:.95}));this.preview.add(this.edge)
  this.camera=0;this.orbit=0;this.vertical=0;this.zoom=1;this.smoothHeight=0;this.pip=false;this.manual=false;this.snap=true;this.impact=0;this.free=null
  this.r.shadowMap.enabled=m.quality>0
  if(m.wet||m.weather===5||m.weather===6){
   let pts=new T.BufferGeometry(),n=(m.quality+1)*(m.weather===6?900:450)
   pts.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:n*3},()=>Math.random()*38-19),3))
   this.rain=new T.Points(pts,new T.PointsMaterial({size:m.wet?.051:.12,color:0xf4fbff,transparent:true,opacity:.68,depthWrite:false}));s.add(this.rain);this.rain.frustumCulled=false
  }
 }
 get(id,build){
  if(!this.objects.has(id)){let v=build();this.objects.set(id,v);this.scene.add(v)}
  const obj=this.objects.get(id);obj.visible=true;return obj
 }
 burst(pos,kind,impact=1){
  const colors=kind==='glass'?[0xd6fbff,0xe2fcff,0x8dcceb]:kind==='wall'?[0xffcd30,0xff8800,0xffffbb]:kind==='barrier'?[0xff4212,0xeff1cd,0x292b32]:[0xa8653d,0xe4c38e,0x795239]
  for(let i=0;i<12+this.run.o.quality*7;i++){
   const n=Math.random(),scale=kind==='wall'?.035:.16
   let fragment=part(this.scene,kind==='glass'?shard:geo,material(colors[i%3],kind==='wall'),pos.x+n-.5,pos.y+Math.random(),pos.z,scale*(.45+n)*2,.023,scale)
   this.bits.push({fragment,v:new V(n*8-4,Math.random()*6,Math.random()*7-3-impact*.24),life:2.4})
  }
 }
 draw(dt,frame=null,controls={}){
  const run=this.run,m=run.map,p=run.player,s=this.scene,time=frame?frame.time:run.time
  const pos=frame?new V().fromArray(frame.pos):p.pos,yaw=frame?frame.yaw:p.yaw,height=frame?frame.height:p.height,speed=frame?frame.speed:p.speed
  const station=-pos.z
  this.environment.update(station,time)
  this.sun.target.position.copy(pos);this.sun.target.position.z-=4
  this.sun.position.copy(this.sun.target.position).add(new V(-25,m.weather===10?18:36,14))
  if(m.weather===4)this.sun.intensity=sin(time*2.8)>.993&&cos(time*.63)>.3?6:1
  if(this.rain){this.rain.position.copy(pos);let a=this.rain.geometry.attributes.position
   for(let i=0;i<a.count;i++){a.setY(i,((a.getY(i)+57-dt*(m.wet?18:4))%38)-19);a.setX(i,((a.getX(i)+57-dt*m.wind*.34)%38)-19)}
   a.needsUpdate=true}
  for(const b of this.bits){
   b.life-=dt;b.v.y-=dt*11;const v=b.fragment;v.position.addScaledVector(b.v,dt);v.rotation.x+=dt*3;v.rotation.z+=dt*6
   let y=m.grade(-v.position.z)+.068
   if(v.position.y<y){v.position.y=y;b.v.y=abs(b.v.y)*.37;b.v.x*=.71;b.v.z*=.71}
   if(b.life<.4)v.scale.multiplyScalar(.86)
   if(b.life<=0)v.removeFromParent()
  }
  this.bits=this.bits.filter(b=>b.life>0)
  for(let v of this.objects.values())v.visible=false
  this.preview.visible=false
  for(let c of run.cars){
   const v=this.models[c.id],u=v.userData
   v.visible=u.blob.visible=!(frame&&c.id)&&(!c.id||c.pos.distanceToSquared(pos)<5600)
   if(!v.visible)continue
   v.position.copy(c.pos);v.quaternion.copy(c.bodyQ);u.deck.quaternion.copy(c.bodyQ).invert().multiply(c.q)
   if(frame){v.position.copy(pos);v.quaternion.fromArray(frame.q);u.deck.quaternion.copy(v.quaternion).invert().multiply(new Q().fromArray(frame.deck))}
   u.deck.scale.x=c.extend;if(u.deck.userData.wing)u.deck.userData.wing.rotation.x=c.tilt
   driveVehicle(v,-c.steer,c.brake,-(frame?speed:c.speed)*dt/u.radius,c)
   u.blob.position.set(v.position.x,m.grade(-v.position.z)+.035,v.position.z-.55);u.blob.rotation.set(-PI/2,0,-c.yaw);u.blob.scale.set(c.spec.w*1.66,c.spec.d*1.74+1,1)
   const arm=c.arm
   if(arm&&!frame){
    let from=arm.start,t=clamp(arm.time,0,1),mixT=t*t*(3-2*t),q=arm.q,to=arm.pos
    let a=from.clone().lerp(to,mixT);a.y+=sin(PI*t)*max(2,arm.local.y*.62+1)
    if(arm.manual){
     this.preview.visible=true;this.preview.position.copy(to);this.preview.quaternion.copy(q)
     this.preview.scale.set(arm.c.w,arm.c.h,arm.c.d)
     this.ghost.material.color.set(arm.support<.48?0xff4f28:cyan)
     const ghost=this.get('preview'+arm.c.id,()=>{
      let clone=makeCargo(arm.c);clone.traverse(v=>{if(v.isMesh){v.material=v.material.clone();v.material.transparent=true;v.material.opacity=.52;v.material.depthWrite=false}});return clone})
     ghost.position.copy(to);ghost.quaternion.copy(q)
    }else{
     let held=this.get('arm'+c.id+'_'+arm.c.id,()=>makeCargo(arm.c));held.position.copy(a);held.quaternion.copy(q)
    }
    const local=a.sub(c.pos).applyQuaternion(c.bodyQ.clone().invert())
    moveCrane(v,local.x,local.y+arm.size.y/2,local.z,arm.manual?0:min(1,t*6))
   }else if(!frame&&!c.id&&this.aimed){
    const b=this.aimed,local=b.pos.clone().sub(c.pos).applyQuaternion(c.bodyQ.clone().invert())
    moveCrane(v,local.x,local.y+b.c.h/2,local.z,1)
   }else moveCrane(v,0,0,0,0)
  }
  if(!frame)for(const b of run.lookup.values()){
   if(b.pos.distanceToSquared(pos)>5500)continue
   const v=this.get(b.uid,()=>makeCargo(b.c));v.position.copy(b.pos);v.quaternion.copy(b.q)
   if(b.rope){
    let start=b.owner.deck,end=b.pos.clone();end.y+=b.c.h*.5
    for(let side of [-1,1]){
     const anchor=new V(side*b.owner.spec.w*.46,0,0).applyQuaternion(b.owner.q).add(start)
     let rope=this.get('rope'+side+b.uid,()=>box(s,0xff7500,0,0,0,.048,1,.04))
     rope.position.lerpVectors(anchor,end,.5);rope.scale.y=anchor.distanceTo(end);rope.quaternion.setFromUnitVectors(new V(0,1,0),end.clone().sub(anchor).normalize())
    }
   }
  }
  if(frame)for(let [uid,id,x,y,z,qx,qy,qz,qw] of frame.items){
   let v=this.get('film'+uid,()=>makeCargo(catalog[id]));v.position.set(x,y,z);v.quaternion.set(qx,qy,qz,qw)
  }
  if(isFinite(m.length)&&!m.arena&&station>m.length-98)this.get('gate',()=>gate(s,m,m.length))
  for(const h of run.hazards)if(!h.dead&&abs(station-h.s)<97){
   let v=this.get('h'+h.uid,()=>hazard(h));v.position.set(h.x,h.y,-h.s);v.rotation.y=h.angle;v.visible=!h.phased
  }
  let near=run.nearest()
  for(let pad of run.pads){
   if(pad.taken||pad.pos.distanceToSquared(pos)>(m.arena?2400:3800))continue
   if(pad.power&&!boostModel)continue
   const node=this.get('p'+pad.uid,()=>{
    const g=new T.Group(),v=pad.power?boostModel.clone():makeCargo(pad.c);g.add(v)
    const r=pad.power?.63:max(.66,hypot(pad.c.w,pad.c.d)*.53)
    const ring=part(g,circle,material(pad.power?magenta:cyan,true),0,pad.power?-1.065:-pad.c.h/2,0,r,r,1,false);ring.rotation.x=-PI/2
    const marker=new T.Group();g.add(marker)
    for(const dir of [-1,1])box(marker,cyan,dir*.131,0,0,.32,.084,.066,true).rotation.z=dir*.58
    marker.visible=!pad.power;return g
   })
   node.position.copy(pad.pos)
   const [v,ring,marker]=node.children
   if(pad.power){node.rotation.y=time*2;v.position.y=.12*sin(4*time)}
   else{marker.position.y=pad.c.h/2+.59+sin(time*2.6+pad.uid)*.12;ring.material=material(pad===this.aimed?0xffffff:pad===near?magenta:cyan,true);marker.rotation.y=-yaw}
  }
  if(this.objects.size>185)for(let [k,v] of this.objects)if(!v.visible){v.removeFromParent();this.objects.delete(k)}
  const a=p.arm,manual=a?.manual&&!frame
  this.smoothHeight=mix(this.smoothHeight,height,1-Math.exp(-5*dt))
  const H=this.smoothHeight,f=p.spec,aim=pos.clone(),cam=this.main,mode=this.camera
  let dist=(5.72+f.d*.83+H*1.13)*this.zoom,angle=-yaw+this.orbit,pitch=.34+this.vertical
  const vec=new V(),driver=this.models[0],look=new V(-sin(-yaw),0,-cos(-yaw))
  aim.y+=f.height+H*.42+.45
  if(manual){
   aim.y=pos.y+f.height+a.local.y*.68
   dist=(5.2+f.w+a.local.y*.74)*this.zoom;pitch=1.04+this.vertical
  }else if(mode===0){
   aim.addScaledVector(look,1.08+H*.12);pitch=.276+this.vertical;angle+=.125/(1+abs(speed)*.25)
  }else if(mode===3){angle+=PI/2;pitch=.17+this.vertical}
  else if(mode===4){angle+=.55;pitch=.29+this.vertical;dist*=.78}
  else if(mode===5){pitch=1.56;dist*=1.3}
  else if(mode===6){angle+=sin(time*.41)*1.65;pitch=.19+.15*sin(time*.6);dist*=1.29}
  pitch=clamp(pitch,.06,1.566)
  if(!manual&&(mode===1||mode===2)){
   vec.copy(mode===1?driver.userData.eye:driver.userData.hood).applyQuaternion(driver.quaternion).add(pos)
   aim.copy(vec).add(new V(-sin(angle),this.vertical-.125,-cos(angle)).multiplyScalar(9))
  }else if(mode===7&&!manual){
   if(!this.free)this.free=cam.position.clone()
   this.free.addScaledVector(new V(-sin(this.orbit),0,-cos(this.orbit)),dt*11*(controls.gas||0))
   this.free.addScaledVector(new V(cos(this.orbit),0,-sin(this.orbit)),dt*11*(controls.steer||0))
   this.free.y+=dt*8*(controls.fly||0);vec.copy(this.free);aim.copy(vec).add(new V(-sin(this.orbit),this.vertical,-cos(this.orbit)))
  }else{
   vec.set(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)).multiplyScalar(dist).add(aim)
   if([1,2,5,13].includes(m.location)&&!m.arena)vec.y=min(vec.y,m.grade(-vec.z)+10.6)
  }
  if(this.impact>.001){vec.y+=this.impact*sin(performance.now()*.12);this.impact*=.79}
  cam.fov=mode===1?74:manual?48:54+min(8,abs(speed)*.33)
  cam.aspect=innerWidth/innerHeight/(this.split?2:1);cam.updateProjectionMatrix()
  if(this.snap||mode===1||mode===2||frame||mode===7)cam.position.copy(vec);else cam.position.lerp(vec,1-Math.exp(-14*dt))
  this.snap=false;cam.lookAt(aim)
  this.r.render(s,cam)
  if(this.pip&&!manual){
   let top=this.top;top.position.copy(pos);top.position.y+=H+f.height+max(5,f.d*1.72);top.up.copy(look);top.lookAt(pos)
   let size=this.r.getSize(new T.Vector2()),w=Math.round(min(size.x*.19,size.y*.27)),x=size.x-w-19,y=size.y-w-100
   this.r.setScissorTest(true);this.r.setScissor(x,y,w,w);this.r.setViewport(x,y,w,w);this.r.render(s,top)
   this.r.setScissorTest(false);this.r.setViewport(0,0,size.x,size.y)
  }
 }
 dispose(){
  this.environment.dispose();this.sun.shadow.dispose()
  for(const v of this.models){v.traverse(n=>n.geometry?.dispose());v.userData.blob.material.map.dispose();v.userData.blob.material.dispose()}
  this.rain?.geometry.dispose();this.rain?.material.dispose();this.edge.geometry.dispose();this.edge.material.dispose();this.ghost.material.dispose()
  this.scene.clear();this.objects.clear()
 }
}
