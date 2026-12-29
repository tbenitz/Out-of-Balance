export const routes=['Suburban Moving Day','Furniture Superstore','Supermarket Sweep','Container Terminal','Mountain Delivery','Shopping Mall Mayhem','Scrapyard Madness','Winter Wonderland','Construction Chaos','Coastal Cruise','Carnival Craze','Downtown Delivery','Farm Frenzy','Parking Garage Panic','Neon Night Run']
export const terrain=['Neighborhood hills','Showroom aisles','Shelf slalom','Container cranes','Steep switchbacks','Indoor boulevard','Scrap & gravel','Frozen asphalt','Work zone','Ocean crosswinds','Fairground turns','Low bridges','Muddy lanes','Concrete ramps','Night circuit']
export const modes=['Maximum Tower','Cargo Grand Prix','Moving Day','Fragile Delivery','Avalanche Arena','Endless Highway','Extreme Mountain Delivery','Precision Stacker','Everything Must Go','Free-Play Sandbox']
export const goals=['Deliver the tallest tower you can. Extra height multiplies your score.','Beat the other trucks across the line with cargo on your deck.','Deliver a packing box, a crate and a suitcase together.','Bring three fragile pieces across the line intact.','Hold the tallest load when the 90-second clock expires. Ram rivals to shake cargo loose.','Keep rolling on a never-ending road. Bank your run from Pause.','Survive switchbacks and gusts with at least three pieces.','Stack the target height and hold it steady for three seconds. Each round adds a metre.','Deliver at least eight finds from the aisles.','All rigs and gear unlocked. Press X for the cargo catalog. Bank the run from Pause.']
export const platforms=['Standard','Wide','Long','Turntable','Hydraulic tilt','Extendable','Split deck','Low profile','Isolated','Two levels']
export const powers=['Sticky Cargo','Super Suspension','Featherweight','Gravity Boost','Emergency Stabilizer','Wind Shield','Turbo Truck','Slow Motion','Cargo Magnet','Instant Platform','Auto Level','Shock Absorber','Protective Foam','Recovery Hook','Quick Rebuild','Elastic Straps','Phantom Clearance','Emergency Brake','Double Cargo Value','Second Chance']
export const weather=['Route default','Sunny','Overcast','Rain','Thunderstorm','Snow','Blizzard','Fog','Strong winds','Sunrise','Sunset','Night']
export const cameras=['Chase','Driver','Hood','Side','Inspection','Overhead','Cinema','Free']
export const gear=['Engine','Transmission','Tires','Suspension','Brakes','Steering','Wheelbase','Axle width','Ballast','Auto level','Crane reach','Straps','Stabilizers','Work lights']
export const keys={go:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',brake:'Space',pickup:'KeyE',power:'KeyQ',recover:'KeyF',stack:'KeyB',rotate:'KeyR',orient:'KeyT',camera:'KeyC',stabilize:'ShiftLeft',spawn:'KeyX',reset:'KeyV',deck:'KeyG',strap:'KeyZ',pip:'KeyP'}
export const labels=['Accelerate','Brake / reverse','Left','Right','Handbrake','Collect / release','Use boost','Recover cargo','Place / move','Turn cargo','Tip cargo','Camera','Stabilize','Catalog','Reset truck','Deck controls','Strap','Top camera']
export const defaults={route:0,mode:0,truck:0,platform:0,paint:'#ffad0a',gear:[],seed:4071,weather:0,quality:1,solver:8,assist:0,gravity:9.81,friction:1,mass:1,bounce:1,limit:60,wind:1,damage:1,health:1,road:1,density:1,stiff:1,wide:1,long:1,rivals:3,arcade:true,stability:1,sound:.55,penalty:1,keys,autoRes:true}
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t
export function rng(seed){let t=seed|0;return ()=>{t=(Math.imul(t,1664525)+1013904223)>>>0;return t/4294967296}}
export function course(o){
 const mode=o.mode,location=mode===6?4:mode===8&&![1,2,5].includes(o.route)?2:o.route,arena=mode===4||mode===7
 const random=rng(o.seed+location*97),k=location,weather=o.weather||[1,2,2,10,1,1,2,5,9,8,10,1,1,2,11][k]
 const length=arena?40:mode===5||mode===9?Infinity:Math.round((k===4?620:340)+random()*110),width=arena?40:[1,2,5,13].includes(k)?6.5:k===4?7:8
 const a=random()*6,b=random()*6,f=k===4?.038:.025,slope=k===4?.165:k===13?.115:[1,2,3,5,11].includes(k)?0:.023,amp=([4,7,9].includes(k)?17:k===0?9:12)*o.road
 const path=s=>arena?0:amp*(Math.sin(f*s+a)-Math.sin(a)+.31*(Math.sin(f*1.85*s+b)-Math.sin(b)))*Math.min(1,Math.max(0,s/65))**2
 const grade=s=>arena?0:slope*(Math.sin(.042*s+b)-Math.sin(b))/.042
 const wind=([8,4,6].includes(weather)?12:k===9||k===4?6:1.2)*o.wind
 return {location,weather,night:weather===11||k===14&&o.weather===0,wet:weather===3||weather===4,ice:k===7||weather===6,arena,length,width,path,grade,wind,seed:o.seed,quality:o.quality}
}
export function config(o,fleet){
 const base=fleet[o.truck],p=o.platform,g=i=>o.gear.includes(i)
 const w=base.w*o.wide*([1,5].includes(p)?1.38:1),d=p===3?w:base.d*o.long*(p===2?1.43:1)
 return {...base,paint:o.paint,platform:p,w,d,height:base.height*(p===7?.85:1),track:base.track*(g(7)?1.17:1),wheelbase:base.wheelbase*(g(6)?1.15:1),mass:base.mass*(g(8)?1.28:1),speed:base.speed*(g(1)?1.16:1),power:base.power*(g(0)?1.32:1),grip:base.grip*(g(2)?1.24:1),lights:g(13),g}
}
