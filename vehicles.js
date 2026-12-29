// OUT OF BALANCE | Fleet workshop. Units are metres, kg, m/s, N, radians.
// Every chassis uses a shared PBR atlas and bakes the fittings into one mesh.
// Deck, wheels, steering wheel and cargo boom stay independently movable.
import * as T from './vendor/three.module.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';

export const fleet = [
 // name                   bed W    L    Y    kg   v    F    track  wb   mu   R    cab   colour
 ['Utility Cart',          1.75,2.15,.86,  615,21, 3360,1.32,2.32,.88,.31,1.53,'#ffad0a'],
 ['Modified Golf Cart',    1.65,2.05,.78,  520,22, 3080,1.29,2.16,.87,.28,1.43,'#31c6ae'],
 ['Mini Flatbed',          2.04,2.65,.94, 1080,20, 5140,1.58,2.72,.92,.35,1.77,'#f6f2dc'],
 ['Pickup Truck',          2.19,2.85,1.02,1910,23, 9400,1.74,3.57,.96,.40,1.98,'#ed4634'],
 ['Forklift',              2.15,2.4, .72, 2580,14,11600,1.53,2.12,1.0,.31,1.72,'#ff9019'],
 ['Delivery Flatbed',      2.52,3.55,1.16,3130,19,14100,1.94,3.71,.92,.43,2.18,'#1e79e0'],
 ['Tow Truck',             2.55,3.84,1.09,3520,19,16250,2.05,4.17,.97,.42,2.26,'#ee5525'],
 ['Heavy-Duty Truck',      2.77,4.32,1.36,5550,18,23400,2.23,5.23,.98,.53,2.52,'#bb2a28'],
 ['Six-Wheel Transporter', 2.98,4.46,1.39,6820,18,29950,2.34,4.32,1.1,.56,2.54,'#617155'],
 ['Industrial Platform',   3.64,4.76,1.18,8210,15,33300,2.94,4.53,.96,.435,3.38,'#ffd443'],
 ['Articulated Hauler',    3.51,5.57,1.65,10540,16,43500,2.79,6.43,1.12,.695,3.06,'#ff9e12'],
 ['Titan Transporter',     4.10,6.90,1.42,16300,15,67900,3.34,6.27,1.04,.53,3.94,'#10b6c9']
].map(([name,w,d,height,mass,speed,power,track,wheelbase,grip,r,cab,paint],id)=>({name,w,d,height,mass,speed,power,track,wheelbase,grip,r,cab,paint,id}));

const PI=Math.PI, Q=PI/2, TAU=2*PI, sides=[-1,1], V=T.Vector3;
const black=0x161d24, rubber=0x21242a, tread=0x2b2c30, trim=0x303943, seat=0x31373a,
 metal=0x65727d, alloy=0xbec4c8, chrome=0xe4eef4, red=0xeb2323, amber=0xff9c14, ivory=0xfff9de, blue=0x88cded;
const atlasAreas={sheet:[0,0,1024,512],stripe:[0,512,1024,64],warning:[0,512,256,64],small:[0,512,128,64],plate:[0,576,384,128],brand:[384,576,640,128],side:[0,704,512,128],grille:[512,704,512,128],instrument:[0,832,384,160],marker:[384,832,512,80],tyre:[384,912,512,92]};
let workshop,windows,simple=false;
function workshopMaterials(){
 if(workshop)return;
 let map=null;
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas'); c.width=c.height=1024;
  const a=c.getContext('2d');
  let state=62217; const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  function rect(x,y,w,h,col){a.fillStyle=col;a.fillRect(x,y,w,h)}
  function text(str,x,y,size,col,face='Arial'){a.font='900 '+size+'px '+face;a.fillStyle=col;a.textAlign='center';a.fillText(str,x,y)}
  rect(0,0,1024,1024,'white');
  // Bed. Dark brushed checker plate, worn guide paint, recessed hold-down points.
  const grad=a.createLinearGradient(0,0,1024,460);
  grad.addColorStop(0,'#4e5660');grad.addColorStop(.6,'#818589');grad.addColorStop(1,'#525958');
  rect(0,0,1024,512,grad);
  for(let i=0;i<6500;i++)rect(rand()*1024,rand()*512,1+rand()*2,rand()*39,rand()>.5?'#ffffff12':'#10101512');
  for(let i=0;i<60;i++)for(let j=0;j<30;j++){
   a.save();a.translate((i+.5)*17,(j+.5)*17);a.rotate(i%2===j%2?.8:-.8);
   rect(-7,-1,14,4,'#191a24b0');rect(-7,-2,14,2,'#ffffff80');a.restore();
  }
  for(let i=0;i<2;i++){
   rect(22+i*970,12,7,488,'#ffc03dde');
   for(let j=0;j<6;j++){const x=50+i*924,y=22+j*93;
    rect(x-10,y-16,20,32,'#9ca1a5');rect(x-9,y-15,18,29,'#22232a');rect(x-10,y-3,20,6,'#c0c3c6')}
  }
  for(let i=0;i<4;i++){a.save();a.translate(80+i%2*864,45+Math.floor(i/2)*420);
    a.scale(i%2===0?1:-1,i<2?1:-1);rect(0,0,96,6,'#ffe7b7');rect(0,0,6,47,'#ffe7b7');a.restore()}
  rect(0,512,1024,64,'#ffa70f');
  for(let i=0;i<16;i++){
   a.save();a.translate(i*64,512);a.transform(1,0,.5,1,0,0);rect(0,0,32,64,'#111825');a.restore()}
  for(let i=0;i<3900;i++)rect(rand()*1024,rand()*576,rand()*5,rand()*2,rand()>.5?'#ffffff42':'#1010153a');
  rect(0,576,384,128,'#24262c');rect(7,583,370,114,'#ffba27');text('OOB•042',192,673,95,'#151e2a','monospace');
  rect(384,576,640,128,'#14202c');text('HEAVY   LIFT',704,678,94,'#fffaf1');
  rect(0,704,512,128,'#18222e');rect(7,714,10,108,'#ffaf16');rect(27,714,10,108,'#ffaf16');text('SHIFT',270,806,112,'#faf5e6');
  rect(512,704,512,128,'#0e151b');for(let i=0;i<50;i++)for(let j=0;j<12;j++){
   rect(514+i*10+j%2*5,706+j*10,6,5,'#323c44');rect(514+i*10+j%2*5,705+j*10,6,1,'#69727a')}
  rect(0,832,384,160,'#0f1921');
  for(let i=0;i<2;i++){const x=80+i*224,y=912;
    for(let j=0;j<24;j++){a.save();a.translate(x,y);a.rotate(-2.22+j*.19);rect(-1,-62,3,j%4?7:15,j>17?'#fa551a':'#fefcda');a.restore()}
    a.save();a.translate(x,y);a.rotate(i-.86);rect(-2,-54,4,70,'#ff7831');a.restore()}
  rect(153,883,77,58,'#204a5b');text(' N ',191,925,42,'#e1f9fc');
  for(let i=0;i<8;i++) rect(384+i*64,832,64,80,i%2?'#fff4d2':'#ee261b');
  rect(384,912,512,92,'#23252b');text('ALL   TERRAIN',636,982,64,'#a3a29a');
  map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 }
 workshop=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.58,metalness:.2});
 // PBR per part, independent of draw call. Black tyre rubber and polished rims share a wheel mesh.
 workshop.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 finish; varying vec3 vFinish;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish=finish;');
  shader.fragmentShader='varying vec3 vFinish;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>','float roughnessFactor = vFinish.x;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor = vFinish.y;')
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance += diffuseColor.rgb * vFinish.z;');
 };
 windows=new T.MeshStandardMaterial({color:0x305668,metalness:.51,roughness:.093,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide});
 windows.forceSinglePass=true;
 windows.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
    'float ndv=abs(dot(normalize(vViewPosition),normal));\ndiffuseColor.a=gl_FrontFacing?(.54+.42*pow(1.-ndv,2.0)):.105;\n#include <opaque_fragment>');
 };
}
const box=new T.BoxGeometry(),plane=new T.PlaneGeometry(), stock=new Map();
function cached(key,fn){let g=stock.get(key);if(!g){g=fn();if(stock.size>384)stock.delete(stock.keys().next().value);stock.set(key,g)}return g}
const finishes=[[.66,.19,0],[.25,.33,0],[.40,.65,0],[.19,.8,0],[.88,.035,0],[.42,.1,.55],[.32,.1,2.5],[.38,.1,6],[.49,.16,.13]];
class Parts{
 constructor(){this.pos=[];this.nrm=[];this.uv=[];this.col=[];this.idx=[];this.mat=[]}
 add(g,x,y,z,w,h,d,c,k=0,rx=0,ry=0,rz=0,tile=null){
  const {position,normal,uv}=g.attributes,base=this.pos.length/3,p=new V(),n=new V(),color=new T.Color(c),
   q=rx?.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),f=finishes[k],
   tex=atlasAreas[tile];
  for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i);p.set(p.x*w,p.y*h,p.z*d).applyQuaternion(q);
   n.fromBufferAttribute(normal,i);n.set(n.x/w,n.y/h,n.z/d).normalize().applyQuaternion(q);
   this.pos.push(p.x+x,p.y+y,p.z+z);this.nrm.push(n.x,n.y,n.z);this.col.push(color.r,color.g,color.b);
   this.mat.push(f[0],f[1],f[2]);
   if(tex)this.uv.push((tex[0]+2+(tex[2]-4)*uv.getX(i))/1024,1-(tex[1]+2+(tex[3]-4)*(1-uv.getY(i)))/1024);
   else this.uv.push(.94,.06);
  }
  if(g.index)for(let i=0;i<g.index.count;i++)this.idx.push(base+g.index.getX(i));
  else for(let i=0;i<position.count;i++)this.idx.push(i+base);
 }
 b(x,y,z,w,h,d,c,k=0,r=0,rx=0,ry=0,rz=0){
  if(simple&&Math.max(w,h,d)<.096)return;
  if(r&&(!simple||r>.06)){const key='b'+[w,h,d,r].join();this.add(cached(key,()=>new RoundedBoxGeometry(w,h,d,r>.065?2:1,r)),x,y,z,1,1,1,c,k,rx,ry,rz)}
  else this.add(box,x,y,z,w,h,d,c,k,rx,ry,rz);
 }
 cyl(x,y,z,r,h,c,k=0,rx=0,rz=0,count=12){
  if(simple){if(r<.023)return;count=Math.min(10,count)}
  this.add(cached('c'+count,()=>new T.CylinderGeometry(1,1,1,count)),x,y,z,r,h,r,c,k,rx,0,rz);
 }
 rod(x,y,z,xx,yy,zz,r,c,k=0,count=8){
  const vec=new V(xx-x,yy-y,zz-z),len=vec.length();
  if(len<.0001)return;
  const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),vec.normalize());
  this.cyl((x+xx)/2,(y+yy)/2,(z+zz)/2,r,len,c,k,q,0,count);
 }
 label(x,y,z,w,h,tile,ry=0,rx=0,tint=0xffffff,k=8){
  this.add(plane,x,y,z,w,h,1,tint,k,rx,ry,0,tile);
 }
 make(parent,name,material=workshop){
  if(!this.pos.length)return null;
  const g=new T.BufferGeometry();
  for(const [key,data,len]of [['position',this.pos,3],['normal',this.nrm,3],['uv',this.uv,2],['color',this.col,3],['finish',this.mat,3]])
   g.setAttribute(key,new T.Float32BufferAttribute(data,len));
  g.setIndex(this.idx);g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material);mesh.name=name;mesh.castShadow=mesh.receiveShadow=material===workshop;parent.add(mesh);return mesh;
 }
}
function assembly(parent,name,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.name=name;g.position.set(x,y,z);return g}
function buildWheel(r,wd,color,heavy){
 const p=new Parts(),L=wd/2;
 if(simple){
  p.cyl(0,0,0,r,wd,rubber,4,0,Q,12);p.cyl(L,0,0,.55*r,.045,alloy,2,0,Q);p.cyl(L+.024,0,0,.34*r,.035,metal,2,0,Q);p.cyl(L+.034,0,0,.135*r,.048,trim,0,0,Q);return p;
 }
 const path=[[.45,-1],[.58,-1.03],[.79,-1.02],[.89,-.96],[.966,-.76],[.966,.76],[.89,.96],[.79,1.02],[.58,1.03],[.45,1]].map(([a,b])=>new T.Vector2(a*r,b*L));
 p.add(new T.LatheGeometry(path,24),0,0,0,1,1,1,rubber,4,0,0,-Q);
 for(let i=0;i<24;i++){
  const a=i*TAU/24;
  p.b(0,Math.cos(a)*r*.962,Math.sin(a)*r*.962,wd*.87,r*.065,r*.131,tread,4,0,a,(i%2?1:-1)*.17);
 }
 const disc=(x,rad,w,c,k=2,count=20)=>p.cyl(x,0,0,rad*r,w,c,k,0,Q,count);
 disc(0,.55,wd,metal);disc(L*.95,.55,L*.18,alloy);disc(L*1.04,.49,L*.055,trim);disc(L*1.065,.42,L*.042,alloy);
 disc(L*1.082,.275,L*.053,metal);disc(L*1.15,.19,L*.135,heavy?color:chrome,heavy?1:3);
 for(let i=0;i<8;i++){
  const a=i*PI/4;
  p.cyl(L*1.088,Math.cos(a)*r*.354,Math.sin(a)*r*.354,r*.054,L*.022,black,0,0,Q,8);
  p.cyl(L*1.117,Math.cos(a)*r*.227,Math.sin(a)*r*.227,r*.028,L*.065,chrome,3,0,Q,6);
 }
 p.label(L*1.034,r*.694,0,r*.58,r*.11,'tyre',Q);
 return p;
}
function buildDeck(node,v){
 const {w,d,paint,platform}=v, p=new Parts(),hw=w/2,hd=d/2, circ=platform===3, split=platform===6, tiered=platform===9;
 if(circ){
  p.cyl(0,-.085,0,hw,.17,paint,1,0,0,48);p.cyl(0,-.015,0,hw-.034,.03,metal,2,0,0,48);
  p.cyl(0,-.175,0,hw*.82,.05,trim,0,0,0,40);
  for(let i=0;i<24;i++){
   const a=TAU*i/24;
   p.b(hw*Math.sin(a),-.095,hw*Math.cos(a),.12,.145,.013,black,0,0,0,a,.39);
   p.cyl((hw-.085)*Math.sin(a),.004,(hw-.085)*Math.cos(a),.024,.012,alloy,3,0,0,6);
  }
 }else{
  function slab(y,z,depth,panel){
   const p=panel;
   p.b(0,y-.091,z,w,.174,depth,paint,1,.029);
   p.b(0,y-.028,z,w-.047,.055,depth-.05,metal,2,.012);
   p.label(0,y+.002,z,w-.071,depth-.075,'sheet',0,-Q,0xdfebf3,2);
   for(const s of sides){
    const x=s*hw;
    p.label(x+s*.002,y-.095,z,depth-.089,.105,'stripe',s*Q);
    p.b(x-.025*s,y-.021,z,.05,.044,depth-.04,alloy,2);
    p.b(x-.025*s,y-.17,z,.05,.024,depth-.047,trim);
    for(let j=0;j<=Math.floor(depth/.64);j++){
     const zz=z-depth/2+.11+(depth-.22)*j/Math.max(1,Math.floor(depth/.64));
     p.b(x+s*.008,y-.092,zz,.025,.15,.049,trim);
     p.cyl(x+s*.022,y-.08,zz,.013,.012,alloy,3,0,Q,6);
    }
    p.label(0,y-.09,z+s*(depth/2+.001),w-.065,.104,'stripe',s>0?0:PI);
    p.b(x*.68,y-.18,z,.085,.054,depth-.08,black,2);
   }
  }
  if(split||tiered){
   slab(0,hd/2,hd-.019,p)
   if(split){
    const wing=new Parts()
    slab(0,-hd/2,hd-.019,wing)
    node.userData.wing=wing.make(node,'Hinged foredeck')
   }else slab(.4,-hd/2,hd-.019,p)
   p.cyl(0,-.105,0,.068,w*.97,metal,2,0,Q,12);
   if(tiered){p.b(0,.07,-hd/2,w-.16,.35,hd-.05,trim,2);p.label(0,.11,-.022,w-.3,.088,'marker')}
  }else slab(0,0,d,p);
  for(const side of sides){
   p.b(side*(hw-.16),-.098,hd+.01,.17,.113,.038,black,0,.015);
   p.b(side*(hw-.16),-.095,hd+.033,.127,.063,.016,red,5,.008);
   p.b(side*(hw-.047),-.087,hd-.029,.077,.167,.067,alloy,2,.012);
   if(platform===5)p.b(side*w*.33,-.206,0,.093,.116,d-.03,chrome,3);
  }
  if(platform===4||platform===8)for(const s of sides){
   p.rod(s*w*.29,-.405,-hd*.4,s*w*.29,-.184,hd*.41,.051,amber,1);
   p.rod(s*w*.29,-.31,-hd*.06,s*w*.29,-.16,hd*.5,.035,chrome,3);
  }
 }
 p.make(node,'Load table');
}

// Folded sheet metal with rounded corners and different sections down the waist.
function press(p,x,sections,r,c,k=1){
 const g=new T.BufferGeometry(),pos=[],idx=[],uv=[];
 for(let s=0;s<sections.length;s++){
  const [y,w,front,rear]=sections[s],rad=Math.min(w*.4,r,(rear-front)*.45);
  for(let j=0;j<4;j++){
   const cx=x+(j===1||j===2?-1:1)*(w/2-rad),cz=j<2?rear-rad:front+rad;
   for(let i=0;i<4;i++){
    const a=Q*(j+i/3),n=pos.length/3;
    pos.push(cx+rad*Math.cos(a),y,cz+rad*Math.sin(a));uv.push(0,0);
    if(s){const m=i===3&&j===3?n-15:n+1;idx.push(n-16,n,m,m,m-16,n-16)}
   }
  }
  if(s===0||s===sections.length-1)for(let i=2;i<16;i++){
   let a=s*16;
   if(s===0)idx.push(a,a+i-1,a+i);else idx.push(a,a+i,a+i-1);
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();p.add(g,0,0,0,1,1,1,c,k);
}
function glaze(p,points){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex([0,1,2,2,3,0]);
 g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));g.computeVertexNormals();p.add(g,0,0,0,1,1,1,0xffffff);
}

export function makeVehicle(index=0,options={}){
 workshopMaterials();
 const v={...fleet[index],platform:0,lights:false,...options},id=index;
 const {paint,w,d,cab,track,wheelbase,height,lights}=v, r=Math.min(v.r,(height-.165)/2),wd=Math.min(.47,r*.77);
 simple=!!options.lod;
 const root=new T.Group();root.name=v.name;
 const chassis=new Parts(),glass=new Parts(),lamps=new Parts(),data=root.userData;
 let body=chassis;
 const hd=d*.5, hw=w*.5, mx=track*.5,half=cab*.5,heavy=id>=5,industrial=id===9||id===11,open=id===1||id===4,
  bonnet=[0,0,0,1.06,0,0,.71,1.21,0,0,1.02,0][id],tractor=id===10,
  offset=id===4?.45:tractor?.84:.37,
  rear=-hd-offset, cabLen=[1.32,1.32,1.53,1.84,1.52,1.82,1.77,1.96,1.89,1.42,1.90,1.7][id],base=rear-cabLen, nose=base-bonnet,
  cx=industrial?-cab*.24:tractor?-cab*.19:0, cw=industrial?1.44:tractor?1.68:cab, sw=cw*.5,
  floor=[.48,.4,.56,.61,.48,.77,.67,.89,.98,.93,1.28,1.14][id],
  waist=[1.14,1,1.29,1.33,1.22,1.73,1.49,1.73,1.91,1.65,2.09,1.92][id],
  top=[1.96,1.85,2.15,2.15,2.24,2.83,2.39,2.86,2.98,2.73,3.27,3.04][id],
  rake=[.31,.22,.19,.46,.09,.18,.3,.31,.1,.08,.1,.14][id], aFrame=base+.065, upright=aFrame+rake,back=rear-.078,
  midY=(waist+top)/2,foot=floor+.09,side=sw-.043,
  bumperY=r+.076,headZ=nose-.016,
  axleBack=hd-Math.max(.43,r*1.53),axleFront=Math.max(nose+r*1.36,
   nose+[.649,.65,.757,.853,.705,.947,.929,1.106,1.215,.921,1.337,1.131][id]-(wheelbase-fleet[index].wheelbase)*.47),
  wheels=data.wheels=[], axleCount=[2,2,2,2,2,2,2,3,3,4,3,6][id];
 data.radius=r;
 const hinge=-hd-.42,frontParts=tractor?new Parts():chassis,cabGroup=tractor?assembly(root,'Articulation ring',0,0,hinge):root;
 data.deck=assembly(root,'Bed carrier',0,height);buildDeck(data.deck,v);
 data.eye=new V(cx-(cw>1.55?cw*.21:.235),waist+Math.min(.438,(top-waist)*.55),rear-.394);
 data.hood=new V(0,waist+.205,nose+.10);
 data.front=nose-.14;data.cabHeight=top;
 // Box-section chassis, full floating axles and differentials.
 const rail=mx*.61,railY=height-.314,railNose=tractor?hinge:nose,railZ=(hd+railNose)*.5;
 body.b(0,railY,railZ,rail*1.92,.17,hd-railNose-.1,black);
 for(const s of sides){
  body.b(s*rail,railY,railZ,.115,.224,hd-railNose-.18,trim,2);
  if(!simple){
   body.b(s*(mx-.031),height-.241,axleBack,wd+.071,.062,r*2.112,trim,0,.018);
   body.rod(s*(mx-.024),r*1.58,axleBack-r*1.03,s*(mx-.024),height-.239,axleBack-r*.82,.024,alloy,2);
   body.rod(s*(mx-.024),r*1.58,axleBack+r*1.03,s*(mx-.024),height-.239,axleBack+r*.82,.024,alloy,2);
  }
  body.b(s*rail,railY-.102,railZ,.124,.038,hd-railNose-.18,metal,2);
  const tx=s*(mx-wd*.24),tz=-hd*.61,td=Math.min(.9,hd*.67);
  if(heavy){
   body.cyl(tx,railY-.042,tz,.212,td,alloy,2,Q,0,20);
   for(const t of sides)body.cyl(tx,railY-.042,tz+t*td*.34,.223,.052,trim,2,Q,0,20);
   body.b(tx,railY-.26,tz,.32,.04,td+.16,alloy,2);
  }else{
   body.b(tx,railY-.021,tz,.29,.284,td,trim,0,.036);
   body.b(tx+s*.148,railY-.021,tz,.022,.218,td-.09,metal,2,.009);
   for(let i=-1;i<=1;i++)body.b(tx+s*.162,railY+.045*i,tz,.01,.016,td-.19,black);
  }
 }
 const wheelGeo=buildWheel(r,wd,paint,heavy);
 const template=wheelGeo.make(new T.Group(),'Pneumatic tyre');
 const axleZ=[axleFront,axleBack];
 if(axleCount===3)axleZ.push(axleBack-r*2.25);
 if(axleCount>=4)for(let i=1;i<axleCount-1;i++)axleZ.push(axleBack-i*wheelbase/(axleCount-1));
 for(const [a,z]of axleZ.entries()){
  body=a===0?frontParts:chassis;
  body.cyl(0,r,z,r*.184,track,trim,2,0,Q);
  body.cyl(0,r,z,r*.31,r*.87,black,0,Q);
  for(const s of sides){
   const x=s*mx,pivot=assembly(root,a===0?'Steering knuckle':'Driven hub',x,r,z);
   pivot.rotation.order='YXZ';pivot.userData.steer=a===0?1:industrial&&a===1?-.55:0;
   const wheel=template.clone();wheel.rotation.y=s>0?0:PI;pivot.add(wheel);wheels.push(pivot);
   body.rod(s*rail,railY+.04,z-.14,s*mx*.72,r,z,.04,metal,2);
   body.rod(s*rail,railY+.064,z+.11,s*mx*.71,r,z+.02,.032,paint,1);
   if(a===1||a===0){
    body.b(x,r*.735,z+r*1.102,wd*1.16,r*.99,.036,rubber,4,0,-.069);
    body.b(x,r*.39,z+r*1.129,wd*.76,.033,.014,alloy,2);
   }
  }
 }
 body=chassis;
 // Rear cross-member, tow ball, split LED clusters, recovery shackles.
 const bar=hd+.019,barY=height-.329,bw=Math.min(w,track+wd*1.22);
 body.b(0,barY,bar,bw,.239,.163,trim,0,.03);
 body.b(0,barY-.114,bar,.96*bw,.036,.149,alloy,2,.009);
 body.b(0,barY+.094,bar+.064,bw-.08,.036,.041,paint,1);
 body.b(0,barY-.018,bar+.09,.375,.142,.032,black);
 body.label(0,barY-.012,bar+.107,.35,.114,'plate');
 body.b(0,barY-.157,bar+.046,.096,.072,.259,trim,2);
 body.cyl(0,barY-.127,bar+.151,.031,.06,chrome,3);
 for(const s of sides){
  const x=s*bw*.36,z=bar+.093,len=Math.min(.455,bw*.227);
  body.b(x,barY,bar+.081,len+.038,.153,.051,black,0,.014);
  body.b(x,barY,z+.016,len,.115,.028,red,5,.011);
  body.b(x+s*len*.35,barY,z+.034,len*.24,.108,.012,amber,5);
  body.b(x-s*len*.391,barY,z+.034,len*.162,.108,.012,ivory,1);
  for(let j=0;j<3;j++)lamps.b(x,barY+(j-1)*.033,z+.039,len*.401,.021,.006,red,7);
  body.b(s*.281,barY-.011,bar+.072,.061,.115,.062,metal,2);
  body.cyl(s*.281,barY-.05,bar+.108,.014,.079,chrome,3,0,Q);
  if(id===6||heavy){
   body.add(cached('link',()=>new T.TorusGeometry(.058,.013,5,14)),s*.281,barY-.107,bar+.108,1,1.2,1,red,1);
  }
 }
 body=frontParts;
 if(tractor){
  body.b(0,railY,(nose+hinge)*.5,rail*1.62,.212,hinge-nose,trim,2);
  data.joint={cabGroup,origin:hinge,eye:data.eye.clone(),hood:data.hood.clone(),frontZ:axleFront,halfTrack:mx};
 }
 // Door sills and rocker steps. Open cabs expose the battery housing.
 const bodyBottom=Math.max(2*r+.017,floor+.07),cabMid=(base+rear)*.5;
 if(id!==1&&id!==4){
  press(body,cx,[[bodyBottom-.07,cw-.12,base+.06,rear-.025],[bodyBottom,cw-.004,base,rear],[waist-.21,cw,base,rear],
    [waist-.195,cw-.028,base+.002,rear-.003],[waist-.161,cw-.027,base+.005,rear-.003],[waist-.15,cw,base+.01,rear],
    [waist-.027,cw-.026,base+.038,rear-.008],[waist,cw-.063,base+.068,rear-.028]],.096,paint);
  body.b(cx,bodyBottom-.154,cabMid,cw*.76,.278,cabLen-.09,paint,1,.035);
 }else{
  body.b(0,foot,cabMid,cw-.035,.138,cabLen,trim,0,.026);
  body.b(0,waist-.34,rear-.265,cw-.063,.45,.565,paint,1,.052);
  body.b(0,waist-.235,base+.167,cw,.426,.33,paint,1,.069,-.096);
 }
 // Distinct front ends: long-bonnet tractors, short forward control trucks, open carts.
 const fullWidth=industrial||tractor?cab:cw,front=industrial||tractor?Math.max(waist-.153,bodyBottom+.39):waist;
 if(bonnet||industrial||tractor){
  const end=industrial||tractor?rear-.01:base+.134;
  press(body,0,[[bodyBottom-.016,fullWidth-.049,nose+.04,end],[bodyBottom+.021,fullWidth,nose,end],
   [front-.197,fullWidth,nose,end],[front-.129,fullWidth-.059,nose+.028,end],[front-.114,fullWidth-.121,nose+.06,end],
   [front-.068,fullWidth-.128,nose+.119,end],[front-.033,fullWidth-.151,nose+.19,end]],.085,paint);
  if(bonnet){
   body.b(0,front-.05,nose+bonnet*.58,fullWidth*.7,.096,bonnet*.91,paint,1,.047,.036);
   for(const s of sides)body.b(s*fullWidth*.288,front-.004,nose+bonnet*.618,.023,.025,bonnet*.68,metal,2,0,.039);
  }
 }
 body.b(0,(bumperY+bodyBottom)*.5,nose+.114,fullWidth-.15,bodyBottom-bumperY+.13,.23,paint,1,.056);
 const bull=id===8||tractor,classic=id===7||id===3;
 body.b(0,bumperY,nose-.055,fullWidth+.033,.225,.189,classic?alloy:trim,classic?2:0,.044);
 body.b(0,bumperY-.111,nose-.045,fullWidth-.024,.038,.175,alloy,2,.015);
 body.b(0,bumperY+.038,nose-.16,fullWidth*.51,.099,.03,black);
 body.label(0,bumperY+.049,nose-.176,fullWidth*.476,.062,'grille',PI);
 body.label(0,bumperY-.046,nose-.176,.341,.11,'plate',PI);
 const lampY=front-.272,grH=classic?.39:industrial||bull?.328:id===0?.135:.24,grY=lampY-(classic?.061:.032);
 body.b(0,grY,headZ+.005,fullWidth*.52,grH+.032,.072,classic?alloy:trim,classic?2:0,.027);
 body.label(0,grY,headZ-.032,fullWidth*.49,grH,'grille',PI);
 if(classic||heavy||id===2){
  for(let i=0;i<4;i++)body.b(0,grY+(i-1.5)*grH*.231,headZ-.037,fullWidth*.486,.013,.013,alloy,2);
 }
 body.b(0,grY+.01,headZ-.05,.156,.047,.022,chrome,3,.008);
 body.b(0,grY+.01,headZ-.064,.102,.022,.01,black);
 if(!open){
  const intakeY=(lampY+bumperY)*.5,intakeH=Math.max(.056,(lampY-bumperY)*.224);
  body.b(0,intakeY,nose-.009,fullWidth*.674,intakeH+.019,.039,trim,0,.015);
  body.label(0,intakeY,nose-.03,fullWidth*.663,intakeH,'grille',PI);
  for(const t of [-.21,.21])body.b(t*fullWidth,intakeY,nose-.032,.024,intakeH,.018,metal,2);
 }
 for(const s of sides){
  const x=s*fullWidth*.372,lw=fullWidth*.193,lh=heavy?.225:.184;
  body.b(x,lampY,headZ,lw+.021,lh+.03,.081,black,0,.025);
  body.b(x,lampY,headZ-.039,lw,lh,.036,alloy,2,.016);
  body.b(x+s*lw*.365,lampY,headZ-.065,lw*.194,lh*.9,.022,amber,5,.011);
  if(id===0||id===1||id===8||id===4){
   const xx=x-s*lw*.101;
   body.cyl(xx,lampY,headZ-.063,lh*.477,.039,chrome,3,Q,0,20);
   body.cyl(xx,lampY,headZ-.085,lh*.388,.014,ivory,lights?7:6,Q,0,20);
  }else{
   body.b(x-s*lw*.111,lampY,headZ-.072,lw*.687,lh*.732,.04,ivory,lights?7:5,.019);
   body.b(x-s*lw*.11,lampY+.009,headZ-.092,lw*.74,.022,.013,blue,6);
  }
  body.b(x,bumperY,nose-.142,.19,.103,.044,black,0,.018);
  body.b(x,bumperY,nose-.165,.125,.063,.02,lights?ivory:alloy,lights?6:3,.006);
  const doorX=cx+s*sw,zz=rear-.195;
  if(!open){
   for(const z of [base+.137,zz+.069])body.b(doorX,waist-.242,z,.009,.42,.009,trim);
   body.b(doorX,waist-.116,zz-.051,.028,.062,.167,black,0,.013);
   body.b(doorX+s*.016,waist-.103,zz-.05,.019,.022,.136,alloy,2);
   body.label(doorX+s*.006,waist-.312,cabMid,.401,.103,'side',s*Q);
  }else{
   body.rod(doorX,foot+.043,base+.255,doorX,foot+.043,rear-.123,.038,alloy,2);
   body.rod(doorX,waist+.018,rear-.1,doorX,waist+.018,rear-.49,.022,black);
   body.rod(doorX,waist+.018,rear-.49,doorX,waist-.152,rear-.49,.022,black);
  }
  const sillZ=rear-.298;
  body.b(doorX-s*.073,foot-.072,sillZ,.237,.071,.536,metal,2,.015);
  if(!open){
   body.b(doorX-s*.033,bodyBottom+.044,cabMid,.068,.033,cabLen-.217,trim,2);
   body.b(doorX-s*.024,bodyBottom-.047,sillZ,.068,.192,.411,paint,1,.029);
  }
  if(bonnet){
   const xx=s*fullWidth*.5;
   for(let j=0;j<4;j++)body.b(xx,front-.238,base-.173-j*.065,.016,.099,.026,trim,0,0,-.289);
   body.b(xx,front-.173,nose+bonnet*.5,.014,.017,bonnet-.18,trim);
  }
  body.b(doorX-s*.073,foot-.026,sillZ,.205,.027,.49,black,4);
  if(heavy)body.b(doorX-s*.073,foot-.243,sillZ,.233,.043,.498,alloy,2);
  const ax=s*mx;
  if(!industrial){
   // Rolled wheel arch with raised lip, rubber mudguard and inner liner.
   const line=[[r*1.14,.84],[r*.95,1.61],[r*.68,2.041],[-r*.71,2.041],[-r*.99,1.63],[-r*1.17,.92]];
   for(let j=1;j<line.length;j++){
    const [z0,h0]=line[j-1],[z1,h1]=line[j],len=Math.hypot(z1-z0,(h1-h0)*r),xz=ax+s*.054;
    const angle=Math.atan2((h1-h0)*r,z0-z1);
    body.b(xz,(h1+h0)*r*.5,axleFront+(z1+z0)*.5,wd+.071,.069,len+.031,classic||tractor?trim:paint,1,0,angle);
    body.b(xz+s*(wd*.5+.036),(h1+h0)*r*.5,axleFront+(z1+z0)*.5,.022,.051,len+.025,trim,0,0,angle);
   }
  }
 }
 // Upholstery, steering column, dash, interior grab handles and switches.
 const bench=id===1?0xd0b797:seat,seatY=waist-.23;
 for(const s of sides){
  const x=cx+s*Math.abs(data.eye.x-cx),zz=rear-.275,wide=Math.min(.595,cw*.352);
  body.b(x,seatY-.06,zz-.088,wide,.142,.502,bench,4,.06);
  body.b(x,seatY+.218,zz+.092,wide,.56,.148,bench,4,.069,.145);
  body.b(x,seatY+.273,zz+.035,wide*.763,.366,.064,id===1?ivory:trim,4,.029,.145);
  if(id!==1&&id!==4){
   for(const t of sides)body.cyl(x+t*.076,seatY+.54,zz+.126,.012,.131,chrome,3);
   body.b(x,seatY+.623,zz+.142,.265,.165,.106,seat,4,.046,.11);
  }
  body.b(x-s*wide*.45,seatY+.061,zz+.036,.039,.084,.065,red,0,.009);
 }
 if(!open){
  body.b(cx,waist+.003,cabMid,cw-.105,.016,cabLen-.129,seat,4);
  body.b(cx,waist+.008,back-.032,cw-.125,.021,.109,black,4);
  body.b(cx,top-.055,((back+upright)*.5),cw-.158,.029,back-upright,trim,4);
 }
 body.b(cx,waist-.062,base+.248,cw-.105,.231,.348,trim,0,.042);
 body.b(data.eye.x,waist+.052,base+.299,.414,.088,.208,black,0,.037);
 for(let i=-1;i<=1;i++)body.b(cx+.074*i,waist+.06,base+.258,.06,.011,.097,black,4);
 body.b(cx,waist+.064,base+.367,.205,.019,.012,alloy,2);
 body.b(cx,waist-.087,base+.34,.235,.143,.057,black,0,.017);
 body.b(cx,waist-.078,base+.376,.185,.091,.013,0x225065,5);
 body.label(data.eye.x,waist+.027,base+.426,.356,.139,'instrument',0,-.17);
 for(let i=0;i<5;i++)body.b(cx+(i-2)*.042,waist-.151,base+.38,.03,.016,.014,i===2?red:alloy,1);
 body.rod(cx,seatY-.186,cabMid,cx,seatY+.105,cabMid+.079,.021,metal,2);
 body.cyl(cx,seatY+.109,cabMid+.079,.037,.054,trim,0);
 const sx=data.eye.x,sy=waist+.071,sz=base+.515;
 body.rod(sx,sy-.13,base+.26,sx,sy,sz,.036,black);
 if(!simple){
 const steering=assembly(cabGroup,'Tilt column',sx,sy,sz-(tractor?hinge:0));steering.rotation.x=-.64;
 const ring=new Parts();ring.add(cached('steer',()=>new T.TorusGeometry(.171,.015,6,24)),0,0,0,1,1,1,black,4);
 ring.b(0,0,0,.104,.073,.052,trim,0,.015);ring.b(0,0,.029,.063,.023,.012,alloy,2);
 for(const t of [[-.16,.034],[.16,.034],[0,-.16]])ring.rod(0,0,0,t[0],t[1],0,.016,black);
 data.steering=ring.make(steering,'Steering wheel');
 }

 // Narrow glasshouse, lapped weather seals and swept A-pillars.
 if(id!==4)glaze(glass,[[cx-side,waist,aFrame],[cx-side+.045,top,upright],[cx+side-.045,top,upright],[cx+side,waist,aFrame]]);
 if(!open)glaze(glass,[[cx-side+.045,top,back],[cx-side,waist,back],[cx+side,waist,back],[cx+side-.045,top,back]]);
 for(const s of sides){
  const x=cx+s*side,t=x-s*.045,xx=x+s*.19,zz=aFrame+.156;
  if(!open){
   const panes=[[x,waist,aFrame],[x,waist,back],[t,top,back],[t,top,upright]];
   glaze(glass,s===1?panes.reverse():panes);
  }
  body.rod(x,waist-.062,aFrame-.015,t,top+.019,upright+.001,open?.033:.057,open?trim:paint,open?0:1);
  body.rod(x-s*.043,waist,aFrame-.021,t-s*.041,top,upright-.015,.022,black);
  body.rod(x,waist-.04,back,t,top,back,open?.033:.058,open?trim:paint,open?0:1);
  if(!open){
   body.b(x-s*.021,midY,back,.099,top-waist+.039,.122,paint,1,.017,0,0,s*.046);
   body.rod(x,waist+.015,back-.097,t,top,back-.097,.014,black);
   body.rod(x,waist+.01,aFrame,x,waist+.01,back,.021,black);
   body.rod(t,top-.031,upright,t,top-.031,back,.021,black);
   body.rod(x,waist+.008,aFrame+.068,t,top,upright+.068,.023,black);
   body.rod(x-s*.221,waist+.016,aFrame-.034,x-s*.438,waist+.136,aFrame+rake*.132-.044,.012,black);
   body.rod(x-s*.221,waist+.016,aFrame-.034,x-s*.221,waist-.041,aFrame,.019,trim);
   body.rod(x-s*.079,waist+.142,aFrame+rake*.14-.045,x-s*.579,waist+.135,aFrame+rake*.132-.044,.012,black);
  }
  body.rod(x,waist+.045,zz,xx,waist+.137,zz-.005,.022,trim);
  body.b(xx,waist+.204,zz-.024,.156,heavy?.321:.213,.092,trim,0,.036,0,-s*.204);
  body.b(xx,waist+.204,zz+.022,.119,heavy?.273:.173,.012,0x98b8c8,3,0,0,-s*.204);
  body.b(xx,waist+.192,zz-.074,.126,.019,.012,amber,5,0,0,-s*.204);
 }
 body.rod(cx-side,waist+.014,aFrame,cx+side,waist+.014,aFrame,.023,black);
 if(!open){
  body.rod(cx-side,waist+.013,back,cx+side,waist+.013,back,.024,trim);
  body.rod(cx-side,top-.035,back,cx+side,top-.035,back,.023,black);
  body.rod(cx-side,top-.035,upright,cx+side,top-.035,upright,.021,black);
 }
 const roofZ=(back+upright)*.5,roofD=back-upright+(id===1?.484:.219);
 if(id===4){
  for(let i=-3;i<=3;i++)body.b(cx+i*.246,top,roofZ,.107,.074,roofD,trim,2,.018);
  for(const t of [upright,back])body.b(cx,top,t,cw,.109,.089,trim,0);
 }else{
  const tw=cw+(id===1?.137:-.032);
  body.b(cx,top-.012,roofZ,tw+.005,.075,roofD+.008,trim,0,.021);
  body.b(cx,top+.03,roofZ,tw,.109,roofD,id===1?ivory:paint,1,.052);
  for(let i=-2;i<=2;i++)body.b(cx+i*tw*.17,top+.088,roofZ,.039,.022,roofD*.79,id===1?ivory:paint,1,.01);
  body.b(cx,top+.038,back+.097,.34,.061,.034,trim,0,.01);
  body.b(cx,top+.038,back+.117,.295,.035,.017,red,5,.008);
  if(!tractor)lamps.b(cx,top+.038,back+.129,.282,.027,.007,red,7);
  if(heavy||id===0||lights){
   for(const m of [-.405,-.24,0,.24,.405]){
    body.b(cx+m*cw,top+.076,upright-.014,.088,.056,.096,trim,0,.014);
    body.b(cx+m*cw,top+.08,upright-.064,.065,.038,.033,amber,6,.009);
   }
  }
 }
 if(lights||id===6){
  body.b(cx,top+.145,roofZ-.162,cw*.91,.094,.163,trim,0,.024);
  for(let i=0;i<10;i++){
   let x=cx+cw*(i-4.5)*.084;
   body.b(x,top+.15,roofZ-.25,cw*.072,.058,.032,id===6&&Math.abs(i-4.5)>2?amber:ivory,7,.009);
   if(id===6)body.b(x,top+.15,roofZ-.065,cw*.068,.061,.036,amber,6,.01);
  }
 }else if(id!==1&&id!==3){
  const x=cx+cw*.334;
  body.cyl(x,top+.125,roofZ+.114,.083,.08,trim,2);
  body.cyl(x,top+.212,roofZ+.114,.061,.109,amber,6,0,0,16);
  body.cyl(x,top+.277,roofZ+.114,.053,.018,ivory,5);
 }
 // Manufacturer-specific hardware.
 if(id===4){
  for(const s of sides){
   const x=s*.53;
   body.b(x,1.49,-hd-.214,.118,2.611,.178,trim,2);
   body.b(x,1.65,-hd-.115,.075,2.588,.051,metal,2);
   body.cyl(x*.71,1.013,-hd-.223,.049,1.352,paint,1);
   body.cyl(x*.71,2.141,-hd-.223,.031,1.574,chrome,3);
   body.b(x,.864,-hd-.078,.062,.559,.071,black);
   body.b(x,height-.185,-hd*.21,.15,.072,d*.87,alloy,2);
  }
  body.b(0,2.811,-hd-.204,1.196,.133,.162,trim,2);
  body.label(0,2.811,-hd-.116,1.156,.087,'stripe');
  const carriage=simple?body:new Parts();
  for(let j=0;j<5;j++)carriage.b(0,.844+j*.141,-hd-.106,1.31,.041,.046,trim,2);
  for(const s of sides){
   carriage.b(.614*s,1.124,-hd-.106,.066,.633,.065,metal,2);
   carriage.cyl(.505*s,1.112,-hd-.168,.091,.175,alloy,2,Q,0,12);
  }
  if(!simple)data.carriage=carriage.make(root,'Lift carriage');
 }
 if(id===5){
  press(body,0,[[top+.035,cw-.016,upright+.01,rear],[top+.159,cw-.044,upright+.138,rear],[top+.464,cw-.098,rear-.52,rear],[top+.487,cw-.177,rear-.34,rear]],.091,paint);
  body.label(0,top+.253,rear+.003,1.103,.224,'brand');
 }
 if(id===6){
  for(const s of sides){
   const x=s*hw*.86;
   body.b(x,height-.273,-hd*.724,.237,.217,.192,black,0,.014);
   body.cyl(x,height-.481,-hd*.724,.063,.285,chrome,3);
   body.b(x,height-.617,-hd*.724,.235,.055,.203,metal,2);
   body.rod(x,height-.29,-hd*.79,x*.861,height+.27,-hd-.123,.067,paint,1);
  }
 }
 if(id===7||id===8||tractor){
  for(const s of sides){
   const x=s*(half-.089),z=rear+.115;
   body.cyl(x,waist,z,.091,top+.321,metal,2,0,0,16);
   body.cyl(x,waist-.204,z,.125,1.103,alloy,2,0,0,16);
   body.cyl(x,top+.264,z,.092,.63,chrome,3,0,0,16);
   body.cyl(x,top+.58,z,.076,.014,black,0,0,0,16);
   for(let j=0;j<6;j++)body.cyl(x,waist-.634+j*.177,z,.128,.021,trim);
  }
 }
 if(bull){
  for(const s of sides)body.rod(s*.707,bumperY-.026,nose-.203,s*.707,lampY+.189,nose-.232,.052,trim,2);
  for(let j=0;j<3;j++)body.rod(-half,bumperY+.217+j*.226,nose-.237,half,bumperY+.217+j*.226,nose-.237,.039,trim,2);
  body.rod(0,waist,aFrame-.009,0,top,upright,.036,paint,1);
 }
 if(industrial||tractor){
  const bx=cx+sw+.082,bw=half-bx-.112,bz=rear-cabLen*.41;
  body.b(bx+bw*.5,waist+.16,bz,bw,.5,cabLen*.735,paint,1,.044);
  body.label(bx+bw*.5,waist+.186,bz-cabLen*.368,bw*.94,.308,'grille',PI);
  body.label(bx+bw*.5,waist+.173,bz+cabLen*.368,bw*.91,.135,'stripe');
  for(let j=0;j<6;j++)body.b(bx+bw,waist+.047+.047*j,bz,.032,.024,cabLen*.646,trim);
  for(let j=0;j<3;j++)body.cyl(bx+.059+bw*.07+j*bw*.4,waist+.34,base+.067,.022,.918,amber,1);
  body.rod(bx,waist+.792,base+.067,half-.061,waist+.792,base+.067,.026,amber,1);
  if(id===11){
   for(const s of sides){
    body.b(s*mx,height-.285,-hd+.197,.38,.134,.309,paint,1);
    body.label(s*mx,waist-.139,nose-.028,.447,.143,'marker',PI);
   }
  }
 }
 if(tractor){
  chassis.cyl(0,railY,-hd-.42,.409,.558,trim,2);
  for(const t of sides)body.rod(.722*t,railY+.031,-hd,.578*t,railY+.048,rear,.136,chrome,3);
 }
 // Active dampers extend high-visibility control pods out from under the deck.
 if(!simple){
  data.stabilizers=[];data.travel=0;
  for(const s of sides){
   const pod=new Parts(),large=v.g?.(12),len=large?.388:.248,zz=hd*.075;
   pod.b(s*(hw-.191),height-.284,zz,.298,.097,.117,chrome,3);
   pod.b(s*(hw-.288),height-.284,zz,.285,.142,.16,trim,2,.015);
   pod.b(s*(hw-.067),height-.294,zz,.121,.191,len,paint,1,.024);
   pod.label(s*(hw-.003),height-.272,zz,len*.831,.089,'small',s*Q);
   pod.cyl(s*(hw-.064),height-.396,zz,.071,.048,metal,2);
   pod.b(s*(hw-.066),height-.268,zz+len*.5,.086,.057,.013,0x53f9de,6);
   const part=pod.make(root,'Active damper');part.userData.dir=s;data.stabilizers.push(part);
  }
  if(v.g?.(8)){
   body.b(0,bumperY-.022,nose-.217,fullWidth*.71,.235,.17,metal,2,.026);
   for(let j=-4;j<=4;j++)body.b(j*fullWidth*.07,bumperY-.014,nose-.316,.037,.223,.064,trim,0,.014);
  }
 }
 if(tractor){
  chassis.make(root,'Hauler frame');
  body.make(cabGroup,'Articulated tractor').position.z=-hinge;
  glass.make(cabGroup,'Storm glass',windows).position.z=-hinge;
 }else{
  body.make(root,'Chassis, cab and fittings');
  glass.make(root,'Storm glass',windows);
 }
 data.brake=lamps.make(root,'Brake strips');if(data.brake)data.brake.visible=false;
 addCrane(root,v,hd,waist);
 simple=false;
 moveCrane(root,0,0,0,0);
 return root;
}

function addCrane(model,v,hd,waist){
 const {cab,height,paint,id}=v,baseY=Math.max(height+.119,waist-.121),x=-cab*.334,z=-hd-(id===4?.376:.174);
 if(simple){
  const p=new Parts();
  p.cyl(x,(height+baseY)*.5-.064,z,.147,baseY-height+.176,trim,2,0,0,12);
  p.b(0,baseY+.048,z,cab*.72,.139,.142,paint,1);p.label(0,baseY+.048,z+.076,cab*.673,.093,'stripe');
  p.b(x+cab*.658,baseY+.049,z,.155,.174,.147,black);
  model.userData.boom={fold:p.make(model,'Stowed boom'),origin:new V(x,baseY,z),rest:new V(x+cab*.658,baseY+.108,z)};
  return;
 }
 const foot=new Parts();
 foot.cyl(x,(height+baseY)*.5-.064,z,.147,baseY-height+.176,trim,2,0,0,16);
 foot.cyl(x,baseY-.066,z,.138,.06,paint,1,0,0,16);
 foot.cyl(x,baseY-.043,z,.106,.043,metal,2,0,0,16);
 foot.make(model,'Slewing bearing');
 const orange=0xf37414;
 function link(name,color,ram){
  const p=new Parts();
  p.b(.475,0,0,.95,.125,.112,color,1,.018);
  p.b(.931,0,0,.138,.151,.139,black,0,.014);
  p.b(.965,0,0,.066,.113,.124,alloy,2);
  p.b(.071,0,0,.14,.169,.14,trim,0,.018);
  p.cyl(.077,0,0,.043,.153,alloy,2,Q);
  p.cyl(.077,0,0,.022,.161,black,2,Q);
  p.label(.438,0,.059,.508,.082,'warning');
  p.label(.438,0,-.059,.508,.082,'warning',PI);
  if(ram){
   p.rod(.12,-.024,0,.59,-.107,0,.028,trim,2);
   p.rod(.57,-.107,0,.893,-.044,0,.018,chrome,3);
  }else p.b(.772,0,0,.173,.127,.115,metal,2);
  return p.make(model,name);
 }
 const a=link('Luffing boom',paint,true),b=link('Knuckle boom',orange,false);
 const cable=new Parts();cable.cyl(0,.5,0,.009,1,metal,2,0,0,7);
 const head=new Parts();head.b(0,.095,0,.172,.113,.134,black,0,.019);
 head.label(0,.095,.069,.144,.075,'small');
 head.cyl(0,.024,0,.123,.049,alloy,2,0,0,14);
 head.cyl(0,.012,0,.088,.032,trim,2,0,0,14);
 model.userData.boom={a,b,cable:cable.make(model,'Winch line'),head:head.make(model,'Pickup magnet'),
  origin:new V(x,baseY,z),rest:new V(x+cab*.658,baseY+.108,z)};
}
const unitX=new V(1,0,0),vec=new V(),target=new V(),pivot=new V(),tip=new V();
function stretch(link,from,to){
 vec.subVectors(to,from);
 link.position.copy(from);link.scale.x=Math.max(.001,vec.length());
 link.quaternion.setFromUnitVectors(unitX,vec.normalize());
}
// The turret slews in XZ. The elbow rises first, then pays out the cable.
export function moveCrane(model,x,y,z,t){
 const {a,b,cable,head,origin,rest,fold}=model.userData.boom;
 if(fold){
  if(t>0){
   let link=model.userData.boom.link;
   if(!link){
    const p=new Parts();p.b(.5,0,0,1,.099,.104,amber,1);p.label(.5,0,.054,.94,.074,'stripe');
    model.userData.boom.link=link=p.make(model,'Telescoping beam');
   }
   link.visible=true;target.set(x,y,z).lerpVectors(rest,target,t);
   target.y+=Math.sin(t*PI)*.591;stretch(link,origin,target);fold.visible=false;
  }else{fold.visible=true;if(model.userData.boom.link)model.userData.boom.link.visible=false}
  return;
 }
 t=Math.max(0,Math.min(1,t||0));const f=t*t*(3-2*t);
 target.set(x,y,z).lerpVectors(rest,target,f);
 const lift=Math.sin(PI*t)*.58;
 if(model.userData.carriage)model.userData.carriage.position.y=f*Math.max(0,Math.min(1.236,target.y-.864));
 tip.copy(target);tip.y=Math.max(origin.y+.31,target.y+.195)+lift+f*.42;
 pivot.lerpVectors(origin,tip,.412);
 pivot.y=Math.max(pivot.y+.27,origin.y+.419)+lift+f*(.676+.23*Math.max(0,tip.y-origin.y));
 stretch(a,origin,pivot);stretch(b,pivot,tip);
 head.position.copy(target);
 cable.position.copy(target);cable.scale.y=Math.max(.01,tip.y-target.y);
}
export function driveVehicle(model,steer=0,braking=false,deltaSpin=0,state=null){
 const data=model.userData,{wheels,brake,steering,radius,stabilizers}=data;
 if(brake)brake.visible=Boolean(braking);
 if(steering)steering.rotation.z=steer*2.8;
 if(data.joint){
  const {cabGroup,origin,eye,hood,frontZ,halfTrack}=data.joint;
  const angle=Math.max(-.278,Math.min(.278,steer*.76)),co=Math.cos(angle),si=Math.sin(angle);
  cabGroup.rotation.y=angle;
  const swivel=(v,x,z)=>{v.x=x*co+(z-origin)*si;v.z=origin+(z-origin)*co-x*si};
  swivel(data.eye,eye.x,eye.z);swivel(data.hood,hood.x,hood.z);
  swivel(wheels[0].position,-halfTrack,frontZ);swivel(wheels[1].position,halfTrack,frontZ);
 }
 const ride=state?.ride||0,roll=state?.roll||0,pitch=state?.pitch||0;
 for(const w of wheels){
  w.rotation.x=(w.rotation.x+deltaSpin)%TAU;
  w.rotation.y=w.userData.steer*(data.joint?data.joint.cabGroup.rotation.y:steer);
  const rise=state?.flip?0:-ride-roll*w.position.x+pitch*w.position.z;
  w.position.y=radius+Math.max(-radius*.35,Math.min(.157,rise));
 }
 if(stabilizers){
  data.travel+=((state?.stab?1:0)-data.travel)*.18;
  for(const pod of stabilizers)pod.position.x=pod.userData.dir*data.travel*.272;
 }
}
