// Moving Tower • streamed roadside scenery. Meters, +Y up, station increases toward -Z.
import * as T from './vendor/three.module.js';

const {sin,cos,abs,PI,pow,max,min,floor}=Math;
const TAU=PI*2, WHITE=0xffffff;
function random(seed) {
  let x=seed|0;
  return ()=>{x=x+0x6d2b79f5|0;let y=Math.imul(x^(x>>>15),1|x);y^=y+Math.imul(y^(y>>>7),61|y);return ((y^(y>>>14))>>>0)/4294967296};
}
function canvas(w,h=w){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  return c.getContext('2d');
}
function texture(ctx,wrap=false){
  const m=new T.CanvasTexture(ctx.canvas);m.colorSpace=T.SRGBColorSpace;
  if(wrap)m.wrapS=m.wrapT=T.RepeatWrapping;
  m.anisotropy=4;
  return m;
}
const signs=['PACIFIC','HAUS','FRESH','ATELIER','MERCADO','SOUTH PIER','HORIZON','NORTHSTAR','ORBIT','GROCER','ARCADE','MOTORS','FURNITURE','STORAGE','PARK','NEON','CINEMA','GARDEN','SALVAGE','TICKETS','COFFEE','MARKET','SKYLINE','Nº  48','NO. 01','LOADING','BAY  03','BOARDWALK','GALLERY','COAST','FARM','PIAZZA'];
let lastSheet,lastSurface;
function architecture(seed,night) {
  if(lastSheet?.night===night)return texture(lastSheet.ctx);
  // A shared trim sheet keeps all structures, props and foliage in one draw per sector.
  const ctx=canvas(2048),R=random(70049),shade=night?'#e9bd72':'#4f6b7a';
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const bg=c=>rect(0,0,256,256,c);
  const grad=(...colors)=>{const g=ctx.createLinearGradient(0,0,15,256);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g};
  const poly=(c,...points)=>{ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);ctx.fill()};
  const disc=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()};
  const text=(txt,sz,c,y=130)=>{ctx.fillStyle=c;ctx.font='900 '+sz+'px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,128,y,226)};
  const noise=(n,t,s=1)=>{for(let i=0;i<n;i++)rect(256*R(),256*R(),s,s,'rgba(13,8,12,'+R()*t+')')};
  for(let k=0;k<64;k++){
    ctx.save();ctx.translate(k%8*256,floor(k/8)*256);ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip();
    bg('#fff');
    if(k===1){bg('#cdd6a8');noise(8500,.32,2);for(let i=0;i<7500;i++)rect(256*R(),256*R(),1,3,R()<.6?'#708455aa':'#ebecb988')}
    if(k===2){bg('#d9d7d2');noise(12000,.16,1.4);rect(0,0,4,256,'#797969');rect(1,0,2,256,'#fff9')}
    if(k===3||k===7||k===14){
      bg(grad('#1b2830',shade,night?'#ae7535':'#a5c4ca','#445456','#394448'));
      poly('#ffffff18',0,0,125,0,45,256,0,256);poly('#fbffff14',132,0,157,0,77,256,52,256);
      if(k===3){
        for(let x=0;x<256;x+=128)for(let j=0;j<20;j++)rect(x,0,4+j*1.2,256,'#24293a0c');
        for(const x of [0,64,128,192,256]){rect(x-5,0,10,256,'#15221e5c');rect(x-4,0,6,256,'#ebe5dc')}
        for(const y of [0,61,122,188,256]){rect(0,y-4,256,9,'#12182c88');rect(0,y-4,256,6,'#ebe5dc')}
        rect(0,0,256,16,'#0003');
      }
      if(k===14){
        bg('#754130');for(let x=16;x<220;x+=112)for(let y=12;y<245;y+=115){
          rect(x,y,105,108,'#bd8663');rect(x,y,103,106,'#362320');rect(x+4,y+3,95,103,y<20?shade:'#955538');
          if(y<20)rect(x+46,y+3,5,103,'#69342a')
        }
        disc(225,146,9,'#39271b');disc(228,144,8,'#d6b47b');
      }
    }
    if(k===4){
      bg('#bbb8b3');for(let y=0;y<256;y+=51)for(let x=4;x<250;x+=63){
        rect(x,y+2,60,48,'#fcf6e9');rect(x+4,y+6,52,40,'#787875');rect(x+6,y+10,48,36,y?'#dedad4':shade);
      }
      rect(0,0,256,16,'#0002');noise(2800,.07)
    }
    if(k===5||k===6||k===9||k===12){
      bg('#817b79');const dy=[5,6,12].includes(k)?16:256;
      for(let y=0;y<256;y+=dy){
        const dx=k===9?12:k===5?256:32;
        for(let x=y/16%2&&k!==5?-dx/2:0;x<256;x+=dx) {
          const f=floor((k===5?247:230)-R()*(k===5?6:49));
          rect(x,y,dx-1,dy-1,'rgb('+f+','+f+','+f+')');
          if(k===9){rect(x,y,5,256,'#84878a');rect(x,y,1.7,256,'#feffff')}
          if(k===6){rect(x,y+14,dx,2,'#515151');rect(x,y+2,dx,1,'#fff6')}
          if(k===5){rect(x,y,dx,2,'#aca99e');rect(x,y+13,dx,2,'#faf8ef')}
        }
      }noise(3900,.15)
    }
    if(k===8||k===13){
      bg(k===8?'#bbc1cb':'#273243');
      for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=24){
        rect(x,y,23,30,'#0005');rect(x+1,y+3,21,23,k===13?(R()<.3?'#ffce86':'#1a2538'):(R()<.4?'#384155':'#556e81'));
        rect(x+2,y+18,20,8,'#fff2');
      }
    }
    if(k===10){
      bg('#40392f');for(let y=0;y<256;y+=64){
        for(let x=0;x<256;){const w=6+floor(R()*12),h=32+floor(R()*24);
          rect(x,y+60-h,w-2,h,'hsl('+floor(R()*360)+',58%,52%)');rect(x,y+64-h,w-2,5,'#fff9');rect(x,y+56,w-2,3,'#0005');x+=w}
        rect(0,y+60,256,4,'#ede2ca')
      }
    }
    if(k===11){bg('#fcbd2b');for(let i=-256;i<256;i+=64)poly('#171e22',i,0,i+32,0,i+96,256,i+64,256)}
    if(k===15){bg('#e9e6d7');for(let i=0;i<256;i+=64)rect(i,0,32,256,'#df382a')}
    if(k===16||k===18) {
      if(k===16)ctx.clearRect(0,0,256,256);else bg('#514e36');
      for(let i=0;i<(k===16?1370:2300);i++){
        const a=R()*TAU,d=R()**.57*(100+11*sin(9*a)+9*sin(7*a)+7*R());
        const x=k===16?128+cos(a)*d:R()*256,y=k===16?128+sin(a)*d:R()*256,l=floor(38+R()*135+i/37);
        ctx.fillStyle='rgb('+l+','+l+','+l+')';ctx.beginPath();ctx.ellipse(x,y,2+R()*4,3+R()*6,a,0,TAU);ctx.fill();
      }
    }
    if(k===17) {
      ctx.clearRect(0,0,256,256);rect(123,0,10,256,'#dddcb8');
      for(let i=-22;i<256;i+=3)for(const side of [-1,1]){
        const x=128+side*(74+52*R()),y=i-20-R()*14;
        poly('hsl(52,18%,'+floor(39+61*R())+'%)',128,i,x,y,x,y+R()*4,128,i+6)
      }
    }
    if(k===19){bg('#474340');for(let y=0;y<256;y+=13)rect(0,y,256,9,'#8d8781');noise(3000,.16)}
    if(k===20){bg('#575757');disc(128,128,125,'#212122');disc(128,128,111,'#71716f');for(let j=0;j<15;j++)rect(55,j*11+48,148,6,'#272625')}
    if(k===21){bg('#d7bb91');noise(11000,.36,2);noise(2000,.1,3)}
    if(k===22){bg('#cacac4');for(let i=0;i<1200;i++){const x=R()*256,y=R()*256;poly('#382b2510',x,y,x+5,y+R()*30,x+R()*24,y+30)}noise(8400,.18)}
    if(k===23){bg('#47aab9');for(let j=0;j<1400;j++)rect(R()*256,R()*256,1+R()*42,1+2*R(),R()<.6?'#1254802b':'#dcfcf93a')}
    if(k===56||k===57){
      bg('#272226');
      const fills=['#db6947','#66964e','#e7a327','#3b869d','#a43931','#f1c88b'];
      for(let row=0;row<4;row++){
        const y=64*row;
        for(let z=0;z<20;z++){
          const x=z*13,fill=fills[(row*2+floor(z/5))%6];
          const h=38+8*(row%2);
          if(k===56){
            rect(x+4,y+8,5,15,'#908b7f');rect(x+3,y+9,7,5,fill);
            rect(x+1,y+20,11,39,fill);rect(x+2,y+25,9,20,'#ebe7cc');
            rect(x+3,y+28,6,6,fill);rect(x+2,y+21,1,36,'#fffc')
          }else{
            rect(x,y+57-h,12,h,fill);rect(x+1,y+57-h,2,h,'#fff4');
            rect(x+1,y+61-h,9,12,'#fcf4d8');rect(x+4,y+69-h,6,3,'#354131');
            rect(x+2,y+48,9,6,'#412c27')
          }
        }
        rect(0,y+58,256,5,'#ece3cd');
        for(let k=0;k<6;k++)rect(8+k*42,y+59,14,4,'#eeb440');
      }
    }
    if(k===58){
      bg('#323e2d');
      for(let j=0;j<6;j++)for(let z=0;z<12;z++){
        const x=z*22+R()*4,y=j*43;
        const color=['#fab31e','#e7621d','#af2920','#8eb636'][floor(z/3)];
        for(let k=0;k<4;k++){disc(x,y+11*k,8+3*R(),color);disc(x-3,y+11*k-4,2.5,'#fff6')}
      }
    }
    if(k>=24&&k<56){
      const h=['#213241','#bd432e','#217960','#433b63','#c68b2e','#29719a','#17242b','#3c2642'][k%8];
      bg(h);rect(7,8,242,240,'#fffa');rect(9,12,238,232,h);text(signs[k-24],91,'#fffae4');
      rect(87,200,82,5,'#ffffff88');rect(87,55,82,5,'#ffffff88')
    }
    ctx.restore()
  }
  lastSheet={night,ctx};return texture(ctx);
}
function asphalt(seed,inside,snow,wet,soil,arena){
  const key=[inside,snow,wet,soil,arena].join();
  if(lastSurface?.key===key)return texture(lastSurface.ctx,true);
  const ctx=canvas(1024),R=random(41319),image=ctx.createImageData(1024,1024),p=image.data;
  const tone=inside?[188,185,171]:snow?[142,147,161]:soil?[159,134,101]:[90,90,93];
  for(let y=0;y<1024;y++)for(let x=0;x<1024;x++){
    const q=4*(1024*y+x),u=x/1024,track=arena?0:abs(((u*4+.5)%1)-.5),patch=sin(.017*x+4*sin(.01227*y))*sin(y*.006136+sin(x*.05));
    const tire=inside?0:14*Math.exp(-((track-.24)**2)/.004);
    let n=(R()+R()+R()-1.5)*(inside?7:soil?32:47)+patch*(inside?2:7)-tire;
    if(inside&&(x%128<2||y%128<2))n-=20;
    if(!arena)n+=pow(abs(2*u-1),16)*(snow?70:soil?4:-13);
    if(!inside&&R()<.04)n+=34;
    for(let i=0;i<3;i++)p[q+i]=(tone[i]+n)*(wet?.74:1);p[q+3]=255;
  }
  ctx.putImageData(image,0,0);
  if(!inside){
    for(let j=0;j<7;j++){
      let x=R()*950,y=R()*950;ctx.beginPath();ctx.moveTo(x,y);
      for(let i=0;i<23;i++){x+=R()*10-4;y+=R()*10-1;ctx.lineTo(x,y)}
      ctx.lineWidth=1.5;ctx.strokeStyle=soil?'#c5b49245':'#1817164a';ctx.stroke()
    }
    for(let k=0;k<2;k++){const x=k?912:112;ctx.fillStyle='#25272a9a';ctx.fillRect(x-11,434,22,38);ctx.fillStyle='#90929588';for(let i=0;i<7;i++)ctx.fillRect(x-10,436+i*5,20,2)}
  }
  lastSurface={key,ctx};return texture(ctx,true);
}

const cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(.5,0);
const cone=new T.CylinderGeometry(.01,.5,1,9),column=new T.CylinderGeometry(.5,.5,1,9);
const limb=new T.CylinderGeometry(.44,.5,1,5,1,true);
const tmp=new T.Matrix4(),point=new T.Vector3(),normal=new T.Vector3(),nmat=new T.Matrix3(),cA=new T.Vector3(),cB=new T.Vector3();
const colorCache=new Map();
function tint(c){
  if(!colorCache.has(c))colorCache.set(c,new T.Color(c));
  return colorCache.get(c)
}
const putUV=(array,k,u,v)=>{
  array.push(((k&7)+.019+.962*u)/8,1-((k>>3)+.981-.962*v)/8)
};
function batch(){
  const p=[],n=[],c=[],uv=[],ix=[];
  const origin=new T.Matrix4();
  function setFrame(x=0,y=0,z=0,a=0){origin.makeRotationY(a);origin.setPosition(x,y,z)}
  // Local +Z faces the viewer standing on the highway.
  function object(g,x,y,z,w,h,d,color,k=0,ax=0,ay=0,az=0){
    const m=tmp; m.makeRotationFromEuler(new T.Euler(ax,ay,az,'YXZ'));m.scale(point.set(w,h,d));m.setPosition(x,y,z);m.premultiply(origin);
    nmat.getNormalMatrix(m);
    const a=g.attributes,count=a.position.count,b=p.length/3,col=tint(color);
    for(let i=0;i<count;i++){
      point.fromBufferAttribute(a.position,i).applyMatrix4(m);
      normal.fromBufferAttribute(a.normal,i).applyNormalMatrix(nmat);
      p.push(point.x,point.y,point.z);n.push(normal.x,normal.y,normal.z);
      let f=(.915+.16*a.position.getY(i))*(normal.y<-.6?.75:1);
      c.push(col.r*f,col.g*f,col.b*f);putUV(uv,k,a.uv.getX(i),a.uv.getY(i));
    }
    if(g.index){const v=g.index.array;for(let i=0;i<v.length;i++)ix.push(v[i]+b)}
    else for(let i=0;i<count;i++)ix.push(i+b)
  }
  function quad(a,b,d,e,color=WHITE,k=0,v=0,w=1) {
    const offset=p.length/3;
    cA.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);cB.set(e[0]-a[0],e[1]-a[1],e[2]-a[2]);
    normal.crossVectors(cA,cB).normalize().transformDirection(origin);
    const col=tint(color);let i=0;
    for(const q of [a,b,d,e]){
      point.fromArray(q).applyMatrix4(origin);
      p.push(point.x,point.y,point.z);n.push(normal.x,normal.y,normal.z);
      const f=q[3]??1;
      c.push(col.r*f,col.g*f,col.b*f);
      const u=i===1||i===2?1:0,t=i<2?v:w;
      if(k>=0)putUV(uv,k,u,t);else uv.push(u,t);
      i++
    }
    ix.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
  }
  function beam(a,b,r,color,k=0){
    const v=point.fromArray(b).sub(normal.fromArray(a)),len=v.length();
    const rot=new T.Quaternion().setFromUnitVectors(cA.set(0,1,0),v.normalize()),e=new T.Euler().setFromQuaternion(rot,'YXZ');
    object(limb,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,color,k,e.x,e.y,e.z)
  }
  function geometry(){
    const g=new T.BufferGeometry();
    for(const [key,data,count] of [['position',p,3],['normal',n,3],['color',c,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,count));
    g.setIndex(ix);g.computeBoundingSphere();
    return g
  }
  return {object,quad,beam,setFrame,box:(...a)=>object(cube,...a),cyl:(...a)=>object(column,...a),stone:(...a)=>object(rock,...a),geometry,count:()=>ix.length};
}
function treeModel(kind,R,quality){
  const m=batch(),{object,cyl,quad,beam,stone}=m,far=quality<0;
  if(kind==='palm'){
    const bark=0x8d6245;
    let top=[0,0,0];
    for(let j=0;j<7;j++){
      const end=[.018*j*j,1.3*(j+1),-.05*j];
      beam(top,end,.4-j*.024,bark,19);
      if(!far)object(limb,...end,.435-j*.026,.14,.435-j*.026,0x8b765d);
      top=end
    }
    stone(...top,1,.89,.95,0x73542a,18);
    const fronds=far?10:quality>1?26:19,segments=far?4:7;
    for(let i=0;i<fronds;i++){
      const a=i*2.4,up=i/fronds,r=3+R()*1.9-up*1.2,col=up<.12?0xa2974a:up<.4?0x588137:up<.7?0x7d9b45:0x9cb84a;
      const frond=(t,side)=>{
        const rad=t*r,off=side*(.07+.56*sin(t*PI)**.69);
        return [top[0]+cos(a)*rad-sin(a)*off,top[1]+t*(2.45*up-.7)+sin(PI*t)*1.12-1.45*t*t,top[2]+sin(a)*rad+cos(a)*off,.62+.64*t]
      };
      for(let j=0;j<segments;j++)quad(frond(j/segments,-1),frond(j/segments,1),frond((j+1)/segments,1),frond((j+1)/segments,-1),col,17,j/segments,(j+1)/segments)
    }
    if(!far&&quality>1)for(let i=0;i<7;i++)stone(top[0]+sin(i)*.35,top[1]-.4,top[2]+cos(i)*.35,.3,.56,.37,0x715026)
  } else if(kind==='pine'||kind==='snow'){
    cyl(0,3.6,0,.48,9,.48,0x6b5040,19);
    for(let j=0;j<6;j++){
      const d=5-j*.65;
      object(cone,0,2+j*1.35,0,d,3.4,d,0x427253,18,0,j);
      if(kind==='snow')object(cone,0,2.45+j*1.35,0,d*.97,2.8,d*.97,0xf1f3ff,0,0,j);
      if(!far)for(let l=0;l<9;l++){
        const a=2.4*l+j*.5,r=d*.23;
        const x=cos(a)*r,z=sin(a)*r,y=1.09+j*1.35+R()*.4,dx=-sin(a)*d*.2,dz=cos(a)*d*.2;
        quad([x*2-dx,y,z*2-dz,.7],[x*2+dx,y,z*2+dz,.7],[x+dx,y+1,z+dz],[x-dx,y+1,z-dz],kind==='snow'?0xeef7ff:0x8eaf7b,16)
      }
    }
  } else {
    const warm=kind==='autumn',shade=warm?[0xd4672f,0xeb7d29,0xffb639]:[0x577c35,0x7bab44,0x9ec453];
    cyl(0,1,0,.54,4,.54,0x715544,19);
    for(let i=0;i<11;i++){
      let a=i*2.43,r=2.2*(1-i/12),x=cos(a)*r,y=3.5+i*.31,z=sin(a)*r;
      beam([0,1.6+i*.1,0],[x,y,z],.22-i*.009,0x6b563e);
      
      for(let j=0;j<(far?5:quality>1?27:18);j++) {
        const u=R()*TAU,t=R()*2-1,size=(far?2.42:1.54)+R()*.76;
        const arm=.9*(1-t*t);const x0=x+cos(u)*arm,z0=z+sin(u)*arm,y0=y+1.3*t;
        const off=size*.5,dx=cos(u)*off,dz=sin(u)*off,c=shade[min(2,floor(R()*1.8+.57*(t+1)))];
        const tilt=R()*1.86-.36;
        quad([x0+dz,y0-off,z0-dx,.48],[x0-dz,y0-off,z0+dx,.48],[x0-dz+dx*tilt,y0+off,z0+dx+dz*tilt,1.29],[x0+dz+dx*tilt,y0+off,z0-dx+dz*tilt,1.29],c,16)
      }
    }
  }
  return m.geometry()
}

function mountainGeometry(seed,location){
  const R=random(seed),N=200,rings=7,vertices=[],colors=[],indices=[],rough=[];
  const alpine=[4,7].includes(location),snow=location===7,coast=location===9;
  for(let i=0;i<N;i++){
    let a=i*TAU/N;
    let h=(alpine?31:13)+9*sin(5*a+.7)+5*sin(a*12-.7)+4*sin(20*a)+R()*4;
    if(alpine)h=h*1.55;
    if(coast&&cos(a)>.12)h=-12;
    rough.push(h)
  }
  for(let j=0;j<=rings;j++)for(let i=0;i<N;i++){
    const a=i*TAU/N,t=j/rings;
    const d=80+t*58+R()*6+sin(a*7)*9;
    let h=-38+pow(t,.75)*(rough[i]+38)+(j===rings?0:R()*4);
    vertices.push(d*cos(a),h,d*sin(a));
    const color=tint(h>47||snow&&h>21?0xfafcff:h>32?0x9e9287:h>13?0x697751:0x4c6041);
    const f=.68+R()*.35;
    colors.push(color.r*f,color.g*f,color.b*f);
    if(j<rings){
      const a=j*N+i,b=j*N+(i+1)%N;
      indices.push(a,b,b+N,a,b+N,a+N)
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
  return g
}

function bearing(x,s,side,d,grade,path){
  return [path(s)+side*(x+d),grade(s),-s,-side*PI/2]
}
const BONE=0xf8f1de,IRON=0x363f43,YELLOW=0xffb623,CYAN=0x06edff,ORANGE=0xf16427,RED=0xb22d2f;
function house(a,R,stories,garage,modern=false){
  const {box,quad,cyl,stone}=a;
  const wall=[0xe3c5a6,0xe3c98f,0xb9cfc3,0x839cae,0xe8dfcb,0xb7b199,0xbcc8cd,0xe0af82][floor(R()*8)];
  const roof=[0x634c41,0x505761,0x8d4331,0x49474b,0x765856][floor(R()*5)];
  const w=11.5+R()*2,h=stories*3.12;
  box(0,h/2-.5,-4,w,h+1,8,wall,modern?12:5);
  box(0,.05,-4,w+.1,.65,8.1,0xb2ada4,12);
  function gable(x,y,z,width,height,depth){
    const X=width/2,D=depth/2,ang=Math.atan2(height,X);
    if(modern){box(x,y+.15,z,width+.39,.4,depth+.45,IRON,6);return}
    for(const s of [-1,1]){
      const l=Math.hypot(X,height)+.4;
      box(x+s*X/2,y+height/2,z,l,.21,depth+.6,roof,6,0,0,-s*ang);
      box(x+s*X/2,y+height/2-.12,z+D+.29,l,.2,.14,BONE,0,0,0,-s*ang);
      quad([x-X,y,z+s*D],[x+X,y,z+s*D],[x,y+height,z+s*D],[x,y+height,z+s*D],wall,5);
    }
    box(x,y,z+D+.04,width+.2,.18,.18,BONE);
    box(x,y+height*.4,z+D+.05,1,.76,.07,BONE);
    box(x,y+height*.4,z+D+.10,.83,.63,.07,0x544d43,19)
  }
  gable(0,h,-4,w,2.1,8);
  box(-w*.32,h+.74,-5.2,.94,2.8,1.06,0x96583d,12);box(-w*.32,h+2.14,-5.2,1.07,.23,1.23,0xe3e2d3);
  function window(x,y,z,width=1.6){
    box(x,y,z+.08,width+.25,1.83,.14,BONE);
    box(x,y,z+.17,width,1.56,.08,WHITE,3);
    box(x,y-.89,z+.18,width+.38,.14,.39,BONE);
    if(!modern)for(const side of [-1,1])box(x+side*(width/2+.36),y,z+.08,.42,1.67,.18,0x455765,19)
  }
  for(let i=0;i<stories;i++){
    if(i||!garage){window(1.6,1.82+i*3.12,0);window(4.58,1.82+i*3.12,0)}
    window(-4.3,1.82+i*3.12,0,1.79);
    if(i)window(-1.35,1.82+i*3.12,0,1.35)
  }
  if(garage){
    box(3,1.44,-.36,5.5,3.48,2.95,wall,modern?12:5);
    gable(3,3.18,-.36,5.58,1.2,2.98);
    box(3,1.48,1.17,4.9,2.79,.16,BONE);
    box(3,1.38,1.25,4.64,2.64,.07,WHITE,4)
  }
  box(-1.3,1.5,.11,1.6,2.51,.2,BONE);box(-1.3,1.45,.24,1.29,2.44,.12,wall,14);
  box(-1.3,.19,1,3.16,.42,2,0xccc4b1,2);box(-1.3,.1,2.17,3.31,.21,.34,0xd9d6ca);
  for(const x of [-2.65,.06]){cyl(x,1.6,1.71,.19,2.75,.19,BONE);box(x,.67,1.71,.37,.83,.37,BONE)}
  box(-1.3,2.96,1,3.35,.26,2.15,BONE);box(-1.3,3.11,1,3.55,.17,2.37,roof,6,.1);
  for(let i=0;i<7;i++)stone(-5.9+i*.51,.48,1.04,.92+.34*R(),.89+R()*.43,1.22,0x578439,18)
}
function streetlamp(a,light,h=7.5){
  const {cyl,box,beam}=a;
  cyl(0,h*.5,0,.13,h,.13,IRON);cyl(0,.38,0,.28,1.1,.28,IRON);cyl(0,.05,0,.52,.22,.52,IRON);
  beam([0,h-.7,0],[0,h,.8],.105,IRON);beam([0,h,.8],[0,h,1.45],.105,IRON);
  box(0,h,1.81,.54,.15,1.12,IRON);light.box(0,h-.09,1.81,.47,.07,1.02,0xffedbd)
}
function guardrail(a,h=.75,span=6){
  const {box}=a;
  for(let i=0;i<3;i++)box((i-1)*span/3,h*.46,0,.13,h+.25,.16,0x787d7d);
  box(0,h,.1,span,.32,.18,0xbdc2c1);box(0,h,.2,span,.065,.03,0x828b90);
  box(0,h,.23,.17,.12,.018,YELLOW)
}
function container(a,x,y,z,R,w=8){
  const {box}=a,paint=[0xba4534,0x177775,0x327299,0x37658c,0xb73125,0xdda63f,0xd6d9c4][floor(R()*7)];
  box(x,y+1.46,z,w,2.9,2.55,paint,9);
  for(const s of [-1,1]){
    box(x+s*(w/2-.06),y+1.46,z,.15,2.92,2.62,paint);
    box(x,y+1.46+s*1.36,z,w,.15,2.63,paint)
  }
  box(x-w*.23,y+1.83,z+1.29,w*.31,.84,.05,WHITE,[24,29,30,31][floor(R()*4)]);
  box(x+w*.4,y+2.37,z+1.29,.54,.26,.05,0xf6ebc6)
}
function canopy(a,x,y,z,width,angle,tint=WHITE){
  a.box(x,y,z,width,.22,1.82,tint,15,angle);
  a.box(x,y-.37,z+.84,width,.36,.12,tint,15)
}
function crane(a,h){
  const {box,beam}=a;
  for(const x of [-1.05,1.05])box(x,h/2,0,.23,h,.23,YELLOW);
  for(let j=0;j<h;j+=2.5){
    box(0,j,0,2.25,.13,.2,YELLOW);
    beam([j%5?-1.05:1.05,j,0],[j%5?1.05:-1.05,j+2.5,0],.17,YELLOW)
  }
  for(const s of [0,1])box(3,h+s*1.25,0,21,.21,1.43,YELLOW);
  for(let x=-7;x<13;x+=1.5)beam([x,h,0],[x+1,h+1.2,0],.14,YELLOW);
  box(-5.83,h-.45,0,3,1.52,2.12,0x595b59);box(1.21,h-1.12,0,1.81,2.05,1.94,YELLOW);
  box(1.26,h-.9,1,1.49,1.1,.14,WHITE,7);box(10,h-4,0,.04,8,.04,IRON);
  box(10,h-8,0,1,.72,.7,WHITE,11)
}
function parked(a,R,far=false){
  const {box,cyl,quad,beam}=a,col=[0xb12d22,0xc6cfd3,0xd2b682,0x37586b,0x32343a][floor(R()*5)];
  const glass=0x71919b,rubber=0x161718,hub=0xbbc6c7;
  if(far){
    box(0,.63,0,1.83,.71,4.26,col);box(0,1.24,-.4,1.62,.55,2.29,glass,7);box(0,1.53,-.4,1.67,.09,2.41,col);
    for(const s of [-1,1]){
      a.object(limb,0,.34,1.36*s,.67,1.92,.67,rubber,0,0,0,PI/2);
      box(.65*s,.74,2.15,.44,.18,.07,BONE)
    }
    return;
  }
  box(0,.56,0,1.83,.54,4.26,col);
  box(0,.83,-.86,1.83,.36,2.46,col);
  box(0,.87,1.17,1.79,.24,1.85,col,0,.055);
  box(0,.97,-1.74,1.75,.17,.81,col);
  box(0,.46,0,1.86,.09,4.28,IRON);
  box(0,1.52,-.43,1.51,.12,1.71,col);
  quad([-.84,.96,1.18],[.84,.96,1.18],[.73,1.5,.42],[-.73,1.5,.42],glass,7);
  quad([.85,.95,-1.84],[-.85,.95,-1.84],[-.73,1.5,-1.28],[.73,1.5,-1.28],glass,7);
  box(0,.66,2.14,1.03,.29,.08,IRON,19);
  box(0,.53,2.19,.49,.16,.035,BONE);
  box(0,.66,-2.15,.41,.16,.04,BONE);
  for(const s of [-1,1]){
    quad([s*.86,.96,1.17],[s*.86,.96,-1.84],[s*.74,1.51,-1.28],[s*.74,1.51,.42],glass,7);
    beam([s*.86,.94,1.17],[s*.74,1.53,.42],.086,col);
    beam([s*.86,.94,-1.84],[s*.74,1.53,-1.28],.13,col);
    beam([s*.86,.96,-.32],[s*.74,1.51,-.39],.083,rubber);
    box(s*.96,1.05,.72,.21,.11,.17,col);
    for(const f of [0,1])box(.92*s,.85,.06-f*1.03,.037,.042,.18,hub);
    box(.69*s,.76,2.14,.36,.18,.094,0xe2e7d9);
    box(.72*s,.78,-2.14,.34,.18,.094,RED);
    box(.74*s,.41,2.14,.26,.062,.07,BONE);
    for(const w of [-1,1]){
      cyl(.83*s,.34,1.36*w,.67,.28,.67,rubber,0,0,0,PI/2);
      cyl(.98*s,.34,1.36*w,.43,.038,.43,hub,0,0,0,PI/2);
      cyl(1.01*s,.34,1.36*w,.21,.022,.21,IRON,0,0,0,PI/2)
    }
  }
}
function furniture(a,R,mode){
  const {box,cyl,stone}=a;
  const col=[0xb4744e,0x457179,0x66886e,0xe2b357,0x956e48][floor(R()*5)];
  if(mode===0){
    box(0,.23,0,3,.25,1.25,col);box(0,.77,-.5,3,1,.37,col,0,-.11);
    for(let i=-1;i<=1;i++)box(i*.88,.48,.07,.85,.3,.98,col);
    for(const i of [-1,1])box(i*1.4,.68,0,.3,.65,1.12,col);
    box(.75,.92,-.13,.58,.56,.27,0xf4e9d2,0,-.34,0,-.14)
  }else if(mode===1){
    for(const i of [-1,1])for(const s of [-1,1])box(i*1.19,.46,s*.49,.13,.88,.13,col);
    box(0,.96,0,2.74,.15,1.41,col);
    cyl(0,1.24,0,.22,.51,.22,0x5aa9a0);stone(0,1.63,0,.6,.4,.6,0xa4c72b,18)
  }else{
    box(0,1.44,0,2.42,2.85,.74,col);box(0,1.44,.38,2.19,2.61,.09,WHITE,10)
  }
}
function wheel(mat) {
  const m=batch(),{beam}=m;
  for(let j=0;j<22;j++){
    const a=j/22*TAU,b=(j+1)/22*TAU;
    const radial=(a,r,z)=>[sin(a)*r,cos(a)*r,z];
    for(const s of [-1,1]){
      const t=s*.7;
      beam(radial(a,13,t),radial(b,13,t),.33,BONE);
      beam(radial(a,11.7,t),radial(b,11.7,t),.26,RED);
      beam(radial(a,13,t),radial(b,11.7,t),.12,RED);
      beam(radial(a,1,t),radial(b,13,t),.12,BONE);
    }
    beam(radial(a,13,-.92),radial(a,13,.92),.13,IRON)
  }
  m.cyl(0,0,0,3,2.4,3,YELLOW,0,PI/2);
  const rim=new T.Mesh(m.geometry(),mat);
  const pod=batch();
  pod.box(0,-1.23,0,1.78,.56,1.72,WHITE);
  pod.box(0,-.56,0,1.71,.82,1.62,0xbed4ec,7);
  pod.box(0,-.11,0,1.9,.18,1.83,WHITE);
  for(const s of [-1,1])pod.box(.76*s,-.69,0,.1,1.29,1.74,WHITE);
  const cabins=new T.InstancedMesh(pod.geometry(),mat,22);
  const matrix=new T.Matrix4();
  for(let i=0;i<22;i++)cabins.setColorAt(i,tint([0xe05449,0xfeba49,0x227d88,0xd1e5cf][i%4]));
  function turn(t){
    rim.rotation.z=t;
    for(let i=0;i<22;i++){
      const a=i/22*TAU-t;
      matrix.makeRotationY(rim.rotation.y);matrix.multiply(tmp.makeTranslation(sin(a)*13,cos(a)*13,0));
      cabins.setMatrixAt(i,matrix)
    }
    cabins.instanceMatrix.needsUpdate=true
  }
  return {rim,cabins,turn}
}
function makeSector(ctx,index) {
  const {location:L,seed,quality:Q,arena,width:W,path,grade,night,wet,inside,soil,snow,materials,models}=ctx;
  const R=random(Math.imul(index+4312,7919)^seed^L*701),s0=index*48,s1=s0+48;
  const group=new T.Group(),a=batch(),road=batch(),light=batch(),shadows=batch(),plants=new Map(),spin=[],lod=[];
  const {box,cyl,stone,beam}=a,city=L===11||L===14,coast=L===9,hills=L===4||snow;
  function band(m,s,t,x,r,y,h,color,k=0,u=0,v=1) {
    const start=path(s),end=path(t),Y=grade(s),Z=grade(t);
    m.quad([start+x,Y+y,-s],[start+r,Y+h,-s],[end+r,Z+h,-t],[end+x,Z+y,-t],color,k,u,v)
  }
  function shadow(x,s,w,d,h=.03){
    shadows.quad([x-w,grade(s-d)+h,d-s],[x+w,grade(s-d)+h,d-s],[x+w,grade(s+d)+h,-s-d],[x-w,grade(s+d)+h,-s-d],WHITE,-1)
  }
  let currentFrame;
  function place(s,side,d=0,hd=0){
    const p=bearing(W,s,side,d,grade,path);p[1]+=hd;
    a.setFrame(...p);light.setFrame(...p);currentFrame=p
  }
  function clear(s,side,span){
    return max(0,...[-1,-.5,.5,1].map(m=>side*(path(s+m*span)-path(s))))
  }
  function car(){
    const variant=floor(R()*4),key='auto'+variant;
    if(!models[key]){
      for(const far of [false,true]){
        const model=batch();
        parked(model,()=>(variant+.25)/5,far);
        models[key+(far?'Far':'')]=model.geometry()
      }
    }
    if(!plants.has(key))plants.set(key,[]);
    const [x,y,z,a]=currentFrame;
    const transform=new T.Matrix4().makeRotationY(a);
    transform.setPosition(x,y,z);plants.get(key).push(transform)
  }
  function plant(kind,s,side,d,size=1){
    if(!models[kind])models[kind]=treeModel(kind,random(seed+kind.charCodeAt(0)),Q);
    if(!models[kind+'Far'])models[kind+'Far']=treeModel(kind,random(seed+kind.charCodeAt(0)),-1);
    if(!plants.has(kind))plants.set(kind,[]);
    const x=path(s)+side*(W+d),h=grade(s);
    const m=new T.Matrix4().makeRotationY(R()*TAU).scale(new T.Vector3(size,size*(.85+R()*.35),size));
    m.setPosition(x,h-.19,-s);plants.get(kind).push(m);
    if(d<13)shadow(x,s,size*3.7,size*3.3,.126)
  }
  // Road surface and verges share the samples used by the suspension.
  for(let s=s0;s<s1;s+=2){
    const t=s+2,driving=arena?40:W,lanes=!arena&&![1,2,5,12].includes(L);
    band(road,s,t,-driving,driving,0,0,WHITE,-1,s/16,t/16);
    if(!arena&&!inside&&![3,6,8,10,12].includes(L)){
      for(const d of [-1,1])band(a,s,t,d*.145-.05,d*.145+.05,.009,.009,snow?0xf0cf79:0xf0b938)
    }
    if(!arena&&inside&&!(s%6)){
      for(const d of [-1,1])band(a,s,t,d*(W-1.5)-.046,d*(W-1.5)+.046,.009,.009,L===13?YELLOW:0x9d8366)
    }
    for(const side of [-1,1]){
      const x=W*side;
      const strip=(l,r,y,h,col,k=0,u=0,v=1)=>band(a,s,t,x+l*side,x+r*side,y,h,col,k,u,v);
      if(lanes){
        strip(-.58,-.46,.008,.008,soil?0xe4d7aa:0xe6e0ce);
        if(L===14)band(light,s,t,x-side*.94,x-side*.81,.009,.009,side===1?0xff3884:0x37daea);
        if(s%8===0&&!hills&&!soil)strip(-W*.49,-W*.49+.12,.007,.007,0xe3e0d2)
      }
      if(!arena&&!soil&&!inside&&!hills){
        strip(-.31,0,.004,.004,0x777775,2);
        strip(0,.035,.003,.145,0xbfbeb8);strip(.035,.25,.145,.148,0xe2ddd1,2);
        strip(.25,2.65,.147,.15,(L===0||coast)?0xf4ead9:0xd2cec2,2)
      }
      if(inside){
        strip(0,17,.001,.001,0xdedaca,2);
        if(!arena){
          const ceiling=L===13?13.5:16;
          if(side===1)band(a,s,t,-W-16,W+16,ceiling,ceiling,0xe7e7e6,19,(s-s0)/48,(t-s0)/48);
          strip(15.66,15.66,-.5,ceiling+.5,0x676c70,2);
          strip(10.8,10.8,10,ceiling,0x8696ac,3);
          strip(10.6,10.6,9.8,10.2,0x4c5d60);
          if(!(s%6)){
            strip(-W*.48,-W*.48+.25,ceiling-.41,ceiling-.41,0xfff8d3);
            band(light,s,t,x*.43-.14,x*.43+.14,ceiling-.42,ceiling-.42,0xfffadd)
          }
        }
      }else if(coast&&side===1){
        strip(2.58,7,.1,-1.6,0xfbd9ac,21);
        strip(7,17,-1.6,-1.6,0xcef9ee,23,0,1);
        strip(17,145,-1.6,-1.6,0x71c2d5,23,0,1);
        if(s%6===0)strip(8,8.45,-1.57,-1.57,0xdaf5e8)
      }else{
        const ground=snow?0xeaedff:soil||L===3?0xd3c4aa:city?0xb7b8b5:L===12?0xb7b15d:hills?0x979d53:0x93be5b;
        const tile=soil||L===3?21:city?2:snow?0:1;
        const verge=hills||soil?0:2.6;
        const phase=(s%8+8)%8;
        strip(verge,verge+10,hills||soil?-.002:.095,.01,ground,tile,phase/8,(phase+2)/8);
        strip(verge+10,verge+47,.01,.45,ground,tile);
        strip(verge+47,110,.45,1,ground,tile)
      }
    }
  }
  if(inside&&!arena){
    // Close the end of a delivery hall beyond the gantry and the starting grid.
    for(const end of [-36,ctx.length+42])if(end>=s0&&end<s1){
      a.setFrame(path(end),grade(end),-end);box(0,8,0,50,17,.5,0xa1a09c,5);
      box(0,3.5,-Math.sign(end+1)*.38,11,7,.37,0x696f73,19);
    }
  }
  if(arena){
    a.setFrame();
    for(let j=0;j<32;j++){
      const theta=j/32*PI+index*PI;
      const rad=39.3;
      a.setFrame(sin(theta)*rad,0,cos(theta)*rad,theta+PI);
      box(0,.67,0,4.04,1.4,.56,j%2?0x373737:YELLOW);
      box(0,.66,.3,3.8,.83,.08,WHITE,11);
      box(0,1.37,0,4.01,.09,.71,0xd7dee3);
      if(j%4===0){
        cyl(0,3.21,0,.087,6.5,.087,0xa7a79f);
        box(0,5.62,.09,1.55,2.24,.055,j%8===0?YELLOW:0x2b6a86,11)
      }
      if(abs(cos(theta))>.63){
        for(let row=0;row<8;row++){
          box(0,row*.58+.71,-2-row*.93,4.46+row*.12,1.55,1.16,0x777e80,2);
          box(0,row*.58+1.51,-2-row*.93,4.38+row*.12,.21,.68,row%3?0x414e56:0xe6af31)
        }
        box(0,5.1,-9.22,.18,10.3,.23,IRON);
        box(0,10.48,-5.31,5.34,.36,9.15,WHITE,15,.11)
      }
    }
  }
  for(const side of [-1,1]){
    for(let s=s0+3;s<s1;s+=6){
      if(hills||coast&&side===1){
        if(side===1||snow){
          const tangent=-side*PI/2+Math.atan2(-(path(s+3)-path(s-3)),6);
          a.setFrame(path(s)+side*(W+1.6+clear(s,side,3)*.45),grade(s)+.15,-s,tangent);
          guardrail(a,.76,6.4);
        }
        if(hills){
          for(let i=0;i<3;i++){
            const sc=s+i*2,d=(side===-1?6:10)+R()*12;
            place(sc,side,d+clear(sc,side,6));
            stone(0,side===-1?2:-.03,0,6+R()*4,(side===-1?10:4)+R()*7,5+R()*4,snow?0xc4cbd1:0x877367,22,R()*.4,R()*.58);
          }
          plant(snow?'snow':'pine',s,side,4+R()*5,.58+.54*R());
          plant(snow?'snow':'pine',s+2,side,12+R()*13,1+R()*.78)
        }
      }
      if(!inside&&!hills&&!soil&&L!==12&&s-s0===15){
        place(s,side,1.96,.12);streetlamp(a,light,city?9:7.3)
      }
      if((L===0||coast)&&s-s0===39){
        place(s,side,1.87,.09);
        cyl(0,.47,0,.29,.81,.29,RED);cyl(0,.94,0,.37,.14,.37,RED);
        cyl(0,.67,0,.17,.65,.17,RED,0,0,0,PI/2);
        cyl(0,.52,0,.31,.07,.31,WHITE)
      }
    }
    for(let j=0;j<2;j++){
      const s=s0+12+j*24;
      const gap=clear(s,side,9);
      if(L===0||coast&&side===-1){
        const d=9.7+R()*1.1+gap;
        place(s,side,d);house(a,R,R()<.44?1:2,true,R()<.18);
        shadow(path(s)+side*(W+d+2),s,6,9,.112);
        // Walk and driveway extend from the sidewalk to the actual garage.
        const offset=side*3;
        const surf=(x,s0,p,f)=>[path(s0)+side*(W+x),grade(s0)+p,-s0,f];
        a.setFrame();
        for(const [mid,w,z] of [[s-offset,2.25,1],[s+1.3*side,.91,2]]){
          const p=surf(2.45,mid+w,.165,1.16),q=surf(2.45,mid-w,.165,1.1);
          const endX=path(s)+side*(W+d-z);
          a.quad(p,q,[endX,grade(s)+.13,w-mid,.66],[endX,grade(s)+.13,-mid-w,.66],0xede0cb,2)
        }
        // Planting strip and clipped hedge.
        place(s+side*5.64,side,4.8);
        box(0,.63,0,4.57,1.16,.87,0x508237,18);
        for(let k=0;k<8;k++){
          const px=k*.45-1.7;
          stone(px,.39,.68,.49,.64,.53,0x88a942,16);
          if(Q>0)stone(px,.73,.78,.23,.18,.22,k%2?0xec6080:0xffcd52)
        }
        place(s+side*1.3,side,2.68);
        box(0,.6,0,.13,1.29,.14,BONE);
        box(0,1.29,0,.39,.34,.59,0x334648);
        box(.24,1.41,.03,.061,.3,.051,RED);
        box(.24,1.52,.15,.063,.13,.22,RED);
        plant('palm',s-side*7.7,side,3.17,.79+R()*.63);
        if(R()>.32)plant('palm',s+side*7.2,side,6.56,.86+R()*.5);
        plant('broad',s+side*9,side,10.3,.8+R()*.52);
        if(Q>0)plant('broad',s-side*6.8,side,22,1.38+R()*.62);
        if(!coast&&R()<.58){
          const carS=s-side*3;place(carS,side,d-3.48,.14);car();
          shadow(path(carS)+side*(W+d-3.48),carS,3.5,1.68,.19)
        }
        if(!coast){
          place(s+side*10.3,side,4.03);
          for(let k=0;k<11;k++){box(k*.46-2.14,.69,0,.25,1.32,.09,BONE);a.object(cone,k*.46-2.14,1.41,0,.29,.18,.16,BONE)}
          box(0,.62,-.08,4.98,.16,.1,BONE)
        }
      }else if(coast){
        place(s,side,3.9);
        if(j===0)plant('palm',s,side,2.4,1.14);
        for(let i=0;i<2;i++){
          place(s+i*7,side,4.2,-.4);
          cyl(0,1,0,.042,2,.042,BONE);
          a.object(cone,0,2.15,0,2.8,.71,2.8,i?0xff9b51:0xeaddbb,15)
        }
        if(j===1){
          place(s,side,34,-1.35);
          box(0,.08,0,7,.86,2.45,BONE);cyl(0,6,0,.12,12,.12,BONE);
          a.quad([0,.9,0],[4,.95,0],[.2,10,0],[0,10,0],BONE);
          a.quad([-2,.95,0],[-.35,1,0],[-.35,9,0],[-.35,9,0],ORANGE)
        }
      }else if(L===3){
        for(let k=0;k<3;k++){
          const sp=s+(k-1)*8,d=5.16+clear(sp,side,4.3);
          place(sp,side,d);
          const count=1+floor(R()*3);
          for(let f=0;f<count;f++)container(a,0,2.92*f,0,R,7.9);
          place(sp,side,d+4);for(let f=0;f<4;f++)container(a,0,f*2.92,0,R,7.9)
        }
        if(j===1){place(s,side,15+gap);crane(a,22.5)}
        for(let i=0;i<3;i++){place(s+i*4,side,2.41);box(0,.49,0,2.21,.78,.51,WHITE,11)}
      }else if(city){
        for(let k=0;k<2;k++){
          const sp=s+(k-.5)*12,d=5.6+clear(sp,side,6),h=11+R()*32;
          place(sp,side,d);const wall=[0xaca7a4,0x786b5c,0x897970,0x7b8d98][floor(4*R())];
          box(0,h/2-.5,-6,11.8,h+1,12,wall,12);
          for(let y=4.65;y<h-3;y+=10){
            const height=min(10,h-y);
            box(0,y+height*.5,-5.8,11.03,height-.51,11.98,WHITE,night?13:8)
          }
          box(0,h+.26,-6,12.21,.59,12.33,0x707981);box(-1,h+1,-5,4.11,2.43,4.38,IRON,19);
          box(0,2.15,.05,10.84,3.66,.38,WHITE,7);
          for(let w=-5;w<=5;w+=2.5)box(w,2.1,.34,.17,4,.27,IRON);
          const neon=L===14?[0xff3193,0x41fdf2,0xf8ce46,0xc177ff][floor(R()*4)]:0xffe4ad;
          light.box(0,4.64,.31,10.8,1.63,.37,WHITE,24+floor(R()*32));
          if(L===14){
            light.box(5,9.3,1.18,.57,7.54,2.46,neon);light.box(0,6.13,.31,11.92,.14,.5,neon);
            for(const t of [-1,1])light.box(t*5.72,h*.49,.26,.16,h,.38,neon)
          }else canopy(a,0,3.56,1.12,10.8,.21);
          place(sp,side,d+25);box(0,h*.71,-8,14,h*1.5,16,WHITE,night?13:8)
        }
        if(j===1)plant('broad',s,side,2.84,.85)
      }else if(L===12){
        place(s,side,5.85+gap);
        for(let k=-5;k<=5;k++)box(k*2.11,.71,0,.19,1.89,.16,0x86593b);
        for(let i=0;i<2;i++)box(0,.64+i*.63,0,23.9,.18,.18,0xb38a5b);
        if(j===0&&side===1){
          place(s,side,14+gap);box(0,3,-4,11.5,6.5,10,0xbc392c,5);
          for(const k of [-1,1]){
            box(k*2.9,7.85,-4,7,.26,11,0x4b5a55,6,0,0,-k*.52);
            box(k*1.95,2.2,1.13,3.8,4.45,.26,0xba3b2e,5);
            box(k*1.91,2.19,1.36,5.65,.18,.12,BONE,0,0,0,k*.84)
          }
          a.quad([-5.7,6,1],[5.7,6,1],[0,9.5,1],[0,9.5,1],0xac3828,5);
          box(0,6.28,1.22,3.4,1.77,.14,WHITE,54);
          cyl(9,6,-5,5.2,12.6,5.2,0xd3c8af,9);a.object(cone,9,13,-5,5.5,2,5.5,0x774331)
        }else {
          for(let k=-2;k<=2;k++){
            place(s+k*4,side,7.5+R()*5);
            cyl(0,1,0,2.39,2.24,2.39,0xd9a341,1,PI/2)
          }
        }
        plant('broad',s+8,side,4,.95);
        plant('autumn',s-8,side,21,1.5);
        for(let k=0;k<12;k++){
          place(s,side,21+k*1.49);box(0,.25,0,24,.89,1.02,k%2?0xb5bd52:0x849f3f,18)
        }
      }else if(L===6||L===8){
        for(let k=-2;k<=2;k++){
          const sp=s+k*4.65;place(sp,side,6+clear(sp,side,5));
          if(L===6){
            for(let i=0;i<2;i++){place(sp+i*.28,side,6+clear(sp,side,5),i*1.57);car()}
            for(let i=0;i<4;i++)cyl(-1.32,0+i*.42,1.59,.9,.41,.9,0x262828,19);
          }else {
            box(0,.6,.2,3.3,1,1.56,0xbf8c55,5);box(.41,1.72,.15,2.27,1.51,1.32,0xbaa78e,12);
            for(let i=0;i<5;i++)cyl(i*.57-1.1,2.73,.26,.46,3.3,.46,0x686767,0,PI/2)
          }
          place(sp,side,12);stone(0,1,0,9,4+R()*5,8,L===6?0x736861:0xc9a77f,22,.16,R())
        }
        place(s,side,12+gap);
        if(j===0)crane(a,20);
        if(L===8){
          for(let n=0;n<5;n++){
            box(0,n*4,-7,22,.3,11,0xa09b8c,2);
            for(let k=-2;k<=2;k++)box(k*5,2+n*4,-1.8,.55,4,.55,0xaea798)
          }
        }else{
          box(0,5.4,-5,20,10.9,9,0x8e7163,9);box(0,7.77,0,11,2.11,.33,WHITE,42)
        }
      }else if(L===10){
        for(let i=-1;i<=1;i++){
          const sp=s+i*8;place(sp,side,5.37+clear(sp,side,3.85));
          box(0,.61,0,7.28,1.34,3.8,WHITE,15);box(0,1.32,0,7.47,.23,4.13,YELLOW);
          box(0,2.28,-1.82,7.24,2.09,.17,0xb45442,10);box(0,3.47,1.94,6,1.04,.15,WHITE,[43,34,26][i+1]);
          for(const p of [-1,1])box(p*3.47,2.36,1.76,.14,2.62,.11,RED);
          a.object(cone,0,4.25,0,9.13,2.22,6.31,WHITE,15);
          for(let k=0;k<11;k++)light.box(k*.67-3.31,3.98,1.83,.16,.14,.18,k%2?YELLOW:0xfffabc)
        }
        if(j===0&&side===-1){
          const x=path(s)+side*(W+13+gap),y=grade(s)+15;
          a.setFrame(x,y,-s,.83);
          for(const k of [-1,1])beam([k*6,-15,.7],[0,0,.7],.55,RED);
          const {rim,cabins,turn}=wheel(materials.structure);
          rim.position.set(x,y,-s);rim.rotation.y=.83;rim.castShadow=true;
          cabins.position.copy(rim.position);cabins.userData.localGeometry=true;cabins.castShadow=true;
          group.add(rim,cabins);spin.push(turn)
        }else{
          place(s,side,14+gap);cyl(0,4,0,14,8,14,WHITE,15);a.object(cone,0,11,0,17,6,17,WHITE,15)
        }
      }else if(inside){
        for(let i=-1;i<=1;i++){
          const sp=s+i*8;place(sp,side,3+clear(sp,side,4));
          if(L===13){
            box(0,6.61,-12.4,10,14,.52,0x858577,2);
            for(let k=-1;k<=1;k++){
              place(sp+k*2.45,side,4.3+clear(sp,side,4));
              if(R()<.83)car()
            }
            place(sp,side,2.63+clear(sp,side,4));
            box(0,6.51,-3,.83,13.4,1.28,0xaeafa8,2);box(0,1.49,-3,1.02,1.88,1.45,WHITE,11);
            box(0,3.78,-2.21,.86,1.01,.16,WHITE,38)
          }else{
            box(0,4.9,-9.5,8.5,10,.68,L===5?0xe9d6bc:0xb8babc,2);
            if(L===2){
              for(const k of [-1,1])box(k*3.84,2.42,0,.19,4.9,2.41,IRON);
              box(0,2.3,-.04,7.56,4.54,2.07,WHITE,i===1?56:57);
              if(i===-1){
                box(0,.63,1.33,6.89,1.22,1.04,0x61402f,5);
                box(0,1.42,1.39,6.74,.23,.97,WHITE,58,.31);
                for(let n=-1;n<=1;n++)box(1.78*n,1.25,1.92,.69,.24,.065,YELLOW)
              }
              for(let row=0;row<5;row++)box(0,.06+row*1.14,1,.11+7.46,.14,.44,row%2?YELLOW:BONE);
              light.box(0,5.5,.25,6.58,1.39,.28,WHITE,[26,28,33,45,44][floor(5*R())]);
              box(0,7.26,-2.5,7.85,3.66,2.5,0xbf9467,9);
            }else if(L===1){
              box(0,1.9,-1.6,7.91,4.03,.27,0xdabf9e,5);
              box(0,.11,-.16,7.83,.21,3.38,BONE);box(0,.226,.11,4.24,.013,1.96,[0x873f31,0x4f746f,0x625745][i+1],12);
              place(sp,side,3+clear(sp,side,4),.235);furniture(a,R,i+1);
              for(let z of [-2,2]){cyl(z,6.26,0,.041,4.83,.041,IRON);a.object(cone,z,4.13,0,1.26,.72,1.26,0x504942);light.cyl(z,3.77,0,.98,.039,.98,0xffe8bd)}
              light.box(0,4.51,-.55,5.57,1.24,.23,WHITE,[25,27,36][i+1])
            }else{
              box(0,2.6,-1.21,7.72,5.63,.29,WHITE,7);
              box(0,7.9,-.86,7.72,4.54,.31,WHITE,3);
              box(0,5.34,.09,8.24,.38,2.46,BONE);
              for(const k of [-1,1])box(k*3.8,6.3,-.62,.51,13,.74,BONE);
              light.box(0,4.57,.13,6.93,1.32,.12,WHITE,24+floor(R()*32));
              canopy(a,0,3.58,.31,6.38,.32)
            }
          }
        }
        place(s,side,2.43+gap);
        if(!arena){
          box(0,7.84,0,.55,L===13?12:16,.55,0xe7dfcf);
          box(0,12.74,0,.95,.69,2*W+8,0xc3c1bc,2)
        }
        if(L===5)plant('palm',s,side,2.22,.81)
      }
    }
  }
  function add(m,mat,cast=false){
    if(!m.count())return;
    const mesh=new T.Mesh(m.geometry(),mat);mesh.castShadow=cast;mesh.receiveShadow=true;group.add(mesh)
  }
  add(road,materials.road);add(a,materials.structure,true);
  add(light,materials.light);add(shadows,materials.shadow);
  for(const [kind,items] of plants){
    const mesh=new T.InstancedMesh(models[kind],materials.structure,items.length);
    items.forEach((m,i)=>mesh.setMatrixAt(i,m));
    mesh.instanceMatrix.needsUpdate=true;
    mesh.castShadow=Q>=1;mesh.receiveShadow=true;
    lod.push([mesh,models[kind],models[kind+'Far']]);
    group.add(mesh)
  }
  function dispose(){
    group.removeFromParent();
    group.children.forEach(obj=>{if(obj.isInstancedMesh)obj.dispose();if(!obj.isInstancedMesh||obj.userData.localGeometry)obj.geometry.dispose()})
  }
  function setDetail(close){
    for(const [mesh,near,far] of lod)mesh.geometry=close?near:far
  }
  return {group,spin,dispose,setDetail};
}
export function buildWorld(scene,{location=0,seed=4071,width=8,length=450,path=()=>0,grade=()=>0,quality=1,night=false,wet=false,arena=false}={}){
  const inside=[1,2,5,13].includes(location),soil=[6,8,12].includes(location),snow=location===7;
  const sheet=architecture(seed,night),surface=asphalt(seed,inside,snow,wet,soil,arena);
  const ctx=canvas(64),g=ctx.createRadialGradient(32,32,1,32,32,32);
  g.addColorStop(0,'#0807208f');g.addColorStop(.5,'#03031044');g.addColorStop(1,'#08062000');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  const shadow=texture(ctx);
  if(quality===0){sheet.anisotropy=1;surface.anisotropy=2}
  const materials={
    structure:quality===0?new T.MeshLambertMaterial({map:sheet,vertexColors:true,side:T.DoubleSide,alphaTest:.45}):new T.MeshStandardMaterial({map:sheet,roughness:.83,vertexColors:true,side:T.DoubleSide,alphaTest:.45}),
    road:new T.MeshStandardMaterial({map:surface,roughness:wet?.27:inside?.49:.87,metalness:wet?.15:.03,side:T.DoubleSide,bumpMap:quality>0?surface:null,bumpScale:wet?.04:.086}),
    light:new T.MeshBasicMaterial({map:sheet,side:T.DoubleSide,vertexColors:true}),
    shadow:new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false,side:T.DoubleSide}),
    hills:new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true})
  };
  // Artificial fill keeps enclosed aisles legible when a roof blocks direct light.
  const fill=inside?new T.HemisphereLight(0xfffbf0,0xb2a993,night?.9:1.2):null;
  if(fill)scene.add(fill);
  const ridge=inside?null:new T.Mesh(mountainGeometry(seed,location),materials.hills);
  if(ridge)scene.add(ridge);
  const sectors=new Map(),models={},opts={location,seed,width,length,path,grade,quality,night,wet,inside,snow,soil,arena,materials,models};
  function update(s,time=0){
    if(ridge)ridge.position.set(path(s),grade(s),-s);
    const start=arena?-1:max(-2,floor((s-46)/48)),end=arena?0:min(floor((length+62)/48),floor((s+[112,150,173,185,213][quality])/48));
    for(const [index,q] of sectors){
      if(index<start-1||index>end+1){q.dispose();sectors.delete(index)}else q.group.visible=index>=start&&index<=end;
    }
    for(let index=start;index<=end;index++){
      if(!sectors.has(index)){
        const q=makeSector(opts,index);sectors.set(index,q);scene.add(q.group);
      }
      const sector=sectors.get(index);sector.group.visible=true;sector.setDetail(abs(index*48+24-s)<[34,58,80,100,150][quality]);
      for(const turn of sector.spin)turn(time*.085+index*.42)
    }
  }
  function dispose(){
    for(const q of sectors.values())q.dispose();
    sectors.clear();
    if(fill)fill.removeFromParent();
    if(ridge){ridge.removeFromParent();ridge.geometry.dispose()}
    for(const item of Object.values(models))item.dispose();
    for(const item of Object.values(materials))item.dispose();
    sheet.dispose();surface.dispose();shadow.dispose()
  }
  update(0);
  return {update,dispose}
}
