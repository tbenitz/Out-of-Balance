// Dimensions in cm at authoring time. Cargo faces down +Z, with the origin at the hull center.
import * as T from './vendor/three.module.js'
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js'

const categories=['Household furniture','Appliances','Office equipment','Industrial equipment','Vehicles and vehicle parts','Sporting equipment','Containers and packaging','Outdoor equipment','Construction materials','Musical equipment','Retail equipment','Oversized novelty objects']
const properties={wood:[.62,.12],fabric:[.83,.07],glass:[.35,.09],metal:[.52,.13],rubber:[1.12,.54],plastic:[.56,.19],cardboard:[.67,.08],stone:[.62,.06],ceramic:[.38,.14]}
export const catalog=[]
function add(category,rows){
 for(const line of rows.trim().split('\n')){
  let [key,w,h,d,mass,mat,...label]=line.split(' '),[kind,k]=key.split('.'),v=+k||0
  const fragile=mat.endsWith('!'),material=mat.replace('!',''),[friction,bounce]=properties[material]
  let shape=['drum','reel','bottle','pot','bucket','stool','can','lamp','cake','cone','roll','hydrant','tin'].includes(kind)?'cylinder':kind==='ball'?'sphere':kind==='tire'?'wheel':'box'
  let id=catalog.length
  catalog.push({id,name:label.join(' '),category:categories[category],w:w/100,h:h/100,d:d/100,mass:+mass,value:5*Math.round((28+Math.sqrt(+mass)*12+22*fragile+((23*id)%45)+([1,2,3,4,9].includes(category)?110:0))/5),material,friction,bounce,shape,fragile,kind,v})
 }
}
add(6,`
box 68 49 55 13 cardboard Packing box
crate 102 71 86 49 wood Wooden crate
case 72 52 32 17 plastic Suitcase`)
add(1,`
oven 56 33 42 17 metal! Microwave
wash 65 91 68 69 metal Washing machine
fridge 83 181 78 102 metal Refrigerator`)
add(0,`
sofa 194 86 87 68 fabric Sofa
bed 148 29 201 24 fabric Mattress`)
add(4,'bike 208 117 78 190 metal Motorcycle')
add(9,'piano 152 101 183 313 wood! Grand piano')
add(0,`
sofa.1 138 82 86 49 fabric Loveseat
sofa.2 92 97 92 34 fabric Club chair
sofa.3 104 111 144 61 fabric Recliner
sofa.4 244 81 155 112 fabric Sectional sofa
sofa.5 225 86 88 79 fabric Chesterfield
sofa.6 187 72 74 36 fabric Chaise longue
sofa.7 88 44 62 14 fabric Ottoman
seat 49 92 55 8 wood Dining chair
seat.1 71 84 64 12 wood Captain chair
seat.2 64 114 114 15 wood Rocking chair
seat.3 163 89 62 25 wood Windsor bench
stool 41 76 41 8 metal Bar stool
stool.1 53 44 53 7 wood Piano stool
table 192 76 93 43 wood Dining table
table.1 111 42 63 18 glass! Glass coffee table
table.2 80 71 80 15 wood Pedestal table
table.3 49 54 47 8 wood End table
table.4 160 84 43 23 wood Console table
table.5 101 158 54 41 glass! Vanity
cab 88 183 35 45 wood Bookshelf
cab.1 173 76 47 71 wood Credenza
cab.2 114 208 66 89 wood Wardrobe
cab.3 84 177 41 50 glass! Glass cabinet
cab.4 88 121 42 56 wood Tallboy
cab.5 146 95 56 73 wood Dresser
cab.6 54 58 43 14 wood Nightstand
cab.7 180 54 42 32 wood Media stand
cab.8 97 200 48 63 wood China hutch
cab.9 143 141 38 52 wood Cube divider
bed.1 104 104 205 58 wood Single bed
bed.2 156 122 220 96 wood Queen bed
bed.3 107 178 210 102 wood Bunk bed
bed.4 99 117 156 38 wood Baby crib
bed.5 90 14 196 12 fabric Foam topper
lamp 48 171 48 11 glass! Floor lamp
lamp.1 36 66 36 6 ceramic! Table lamp
chest 113 58 57 33 wood Blanket chest
seat.7 94 88 87 27 fabric Wingback chair`)
add(1,`
fridge.1 91 182 84 147 metal French door fridge
fridge.2 51 81 57 29 metal Mini fridge
fridge.3 148 92 75 66 metal Chest freezer
fridge.4 63 165 67 72 metal Icebox
wash.1 68 97 73 54 metal Tumble dryer
wash.2 64 112 72 74 metal Top load washer
wash.3 69 188 73 127 metal Stacked laundry
oven.1 76 93 69 87 metal! Gas range
oven.2 61 87 61 43 metal Dishwasher
oven.3 43 25 31 6 metal! Toaster oven
oven.4 34 34 34 7 plastic Air fryer
oven.5 79 87 72 86 glass! Electric oven
vent 87 69 34 43 metal Air conditioner
vent.1 54 74 39 34 metal Dehumidifier
vent.2 82 51 43 51 metal Window AC
vend 96 185 89 285 metal Cold drink machine
cool 38 119 38 23 plastic Water cooler
cool.1 44 103 38 26 metal Espresso tower
screen 135 84 26 19 glass! Flatscreen TV
screen.1 61 52 53 31 glass! Tube TV
fan 48 148 46 7 metal Pedestal fan
fan.1 36 48 28 4 plastic Desk fan
stand 41 42 27 11 metal Stand mixer
stand.1 21 44 21 4 glass! Blender
stand.2 23 35 25 5 plastic Coffee brewer
vac 32 122 36 9 plastic Upright vacuum
drum.3 62 154 62 87 metal Water heater`)
add(2,`
chair 72 112 70 16 plastic Task chair
chair.1 78 127 77 25 fabric Executive chair
chair.2 62 62 62 9 plastic Drafting stool
desk 123 76 60 26 wood Writing desk
desk.1 172 78 81 72 wood Executive desk
desk.2 153 119 76 42 metal Standing desk
desk.3 182 124 96 88 wood Reception desk
file 43 134 62 46 metal Filing cabinet
file.1 105 73 53 59 metal Lateral file
file.2 37 56 52 19 metal Pedestal drawers
file.3 95 183 48 91 metal Locker bank
printer 52 29 45 12 plastic Laser printer
printer.1 77 125 71 137 plastic Copier
printer.2 140 113 68 76 plastic Plotter
printer.3 41 65 32 15 plastic Paper shredder
screen.2 64 49 23 6 glass! LCD monitor
screen.3 44 43 48 16 glass! CRT monitor
computer 23 47 46 13 metal Desktop tower
computer.1 60 202 99 165 metal Server rack
computer.2 42 12 30 5 metal! Projector
safe 67 89 65 286 metal Office safe
board 178 186 67 39 metal Whiteboard
board.1 81 167 54 12 plastic Flip chart
cart.1 84 109 54 22 metal Mail trolley
case.1 49 36 13 7 fabric Briefcase`)
add(3,`
drum 59 89 59 176 metal Oil barrel
drum.1 61 103 61 258 plastic Water tank
drum.2 44 68 44 53 metal Chemical drum
bottle 26 153 26 58 metal Oxygen cylinder
bottle.1 36 63 36 27 metal Propane tank
bottle.2 20 60 20 12 metal Fire extinguisher
tank 122 116 101 895 plastic Bulk water tote
tank.1 174 125 105 632 metal Fuel reservoir
reel 95 68 95 78 wood Cable spool
reel.1 55 41 55 55 metal Wire reel
motor 83 62 58 158 metal Electric motor
motor.1 103 96 67 216 metal Diesel engine
motor.2 99 72 52 108 metal Air compressor
motor.3 73 69 55 73 metal Portable generator
motor.4 86 62 46 41 metal Water pump
machine 132 174 76 477 metal Hydraulic press
machine.1 75 173 64 103 metal Drill press
machine.2 157 118 72 309 metal Lathe
machine.3 117 99 83 121 metal Table saw
machine.4 210 146 79 225 metal Conveyor
vent.3 113 119 89 141 metal Chiller
vent.4 49 75 38 31 metal Welder
vent.5 130 189 89 320 metal Power transformer
fan.2 110 126 54 49 metal Shop fan
file.4 118 104 62 103 metal Rolling tool chest
rack 196 214 79 109 metal Warehouse rack
box.4 105 67 76 67 metal Flight case
chest.1 72 36 38 19 metal Toolbox
lamp.2 61 139 61 13 metal Beacon tower
lift 70 131 156 67 metal Pallet jack`)
add(4,`
bike.1 179 106 64 14 metal Bicycle
bike.2 181 119 69 19 metal Mountain bike
bike.3 166 111 61 95 metal Motor scooter
bike.4 215 127 87 243 metal Chopper
bike.5 198 132 72 114 metal Dirt bike
car 297 146 155 812 metal City car
car.1 366 158 166 1195 metal Hatchback
car.2 427 121 184 1330 metal Sports car
car.3 461 192 192 1925 metal Pickup
car.4 435 239 197 2240 metal Delivery van
buggy 231 178 118 381 metal Golf cart
buggy.1 157 116 94 184 metal Lawn tractor
buggy.2 118 108 64 81 metal Mobility scooter
buggy.3 182 111 119 241 metal Quad bike
buggy.4 174 59 118 97 metal Go-kart
buggy.5 245 195 118 2340 metal Forklift
tire 21 65 65 11 rubber Car tire
tire.1 37 105 105 76 rubber Truck wheel
tire.2 48 151 151 158 rubber Tractor tire
tire.3 19 49 49 9 metal Alloy rim
motor.5 73 80 78 196 metal V8 engine
box.5 32 24 21 18 plastic Car battery
vent.6 87 54 11 16 metal Radiator
seat.4 59 112 67 21 fabric Bucket seat`)
add(5,`
ball 22 22 22 7 plastic Bowling ball
ball.1 25 25 25 0.62 rubber Basketball
ball.2 22 22 22 0.44 plastic Soccer ball
ball.3 68 68 68 3 rubber Yoga ball
ball.4 41 41 41 1 plastic Beach ball
drum.4 41 120 41 52 fabric Punching bag
dumb 42 23 23 25 metal Dumbbell
dumb.1 220 45 45 110 metal Barbell
bench 152 111 74 44 metal Weight bench
bench.1 187 135 85 96 metal Treadmill
cycle 119 141 61 53 metal Spin bike
table.6 224 85 127 337 wood Pool table
table.7 274 91 153 89 wood Table tennis
board.2 125 290 157 68 plastic Portable hoop
board.3 183 124 76 41 metal Hockey goal
board.4 95 161 55 32 metal Archery target
deck 83 14 22 3 wood Skateboard
deck.1 172 17 29 5 plastic Snowboard
deck.2 239 13 61 11 plastic Surfboard
case.2 87 43 39 16 fabric Duffel bag`)
add(6,`
box.1 109 61 64 28 cardboard Large carton
box.2 63 133 59 31 cardboard Wardrobe carton
box.3 119 90 15 18 cardboard Mirror pack
box.6 39 29 29 9 cardboard Book box
box.7 87 42 64 16 cardboard Fragile parcel
box.8 94 16 63 12 cardboard Flat pack
crate.1 67 34 43 17 wood Fruit crate
crate.2 131 101 105 108 wood Export crate
crate.3 91 71 69 52 wood Wine crate
crate.4 118 42 39 31 wood Long crate
crate.5 107 94 86 48 wood Produce bin
case.3 44 65 30 13 plastic Cabin bag
case.4 58 86 36 27 plastic Spinner luggage
case.5 94 55 53 36 fabric Steamer trunk
bucket 31 36 31 19 plastic Paint bucket
bucket.1 53 74 53 13 metal Trash can
bucket.2 42 35 42 6 metal Wash tub
bin 66 44 51 18 plastic Storage tote
bin.1 52 106 68 37 plastic Wheelie bin
bin.2 44 32 35 14 plastic Milk crate
bin.3 89 52 56 43 plastic Ice cooler
bin.4 68 46 52 9 plastic Laundry basket
bin.5 192 136 103 216 metal Dumpster
container 244 259 606 2190 metal Shipping container
container.1 244 289 299 1430 metal Mini container
container.2 244 132 460 1108 metal Open freight bin
tank.2 52 51 23 22 plastic Jerry can`)
add(7,`
seat.5 84 96 94 19 wood Adirondack chair
seat.6 167 94 62 59 wood Park bench
table.8 174 81 152 84 wood Picnic table
bench.2 181 71 66 13 fabric Sun lounger
pot 46 39 46 21 ceramic! Terracotta pot
pot.1 76 68 76 61 stone Garden urn
pot.2 81 131 81 37 ceramic! Potted shrub
pot.3 93 89 93 88 stone Bird bath
pot.4 107 153 107 140 stone Garden fountain
drum.5 62 87 62 19 metal Kettle grill
table.9 142 116 64 53 metal Barbecue
cart.2 145 67 64 29 metal Wheelbarrow
cart.3 154 113 62 41 metal Lawn mower
cart.4 117 74 54 16 metal Garden wagon
vac.1 63 107 72 31 plastic Pressure washer
vac.2 96 109 61 58 metal Snow blower
rack.1 93 170 49 46 wood Plant stand
shed 189 228 185 197 wood Garden shed
shed.1 127 115 107 57 wood Doghouse
shed.2 147 133 169 12 fabric Ridge tent
boat 267 52 141 79 plastic Rowboat
boat.1 362 38 72 21 plastic Kayak
hydrant 45 91 45 81 metal Fire hydrant
lamp.3 73 205 73 24 metal Patio heater
chest.2 134 78 68 32 plastic Deck box`)
add(8,`
pallet 122 14 102 23 wood Pallet
pallet.1 119 88 101 447 wood Stacked lumber
pallet.2 106 86 89 642 stone Brick pallet
pallet.3 105 71 86 436 stone Cinder blocks
pallet.4 122 72 105 492 fabric Cement sacks
pallet.5 244 39 122 271 wood Plywood stack
pallet.6 109 56 85 263 stone Paving slabs
pipe 163 85 85 492 stone Culvert
pipe.1 249 69 68 261 metal Pipe bundle
pipe.2 306 35 35 113 metal Drain pipe
beam 323 36 28 171 metal Steel girder
beam.1 271 43 54 213 metal Rebar bundle
beam.2 293 51 63 117 wood Timber bundle
beam.3 257 41 33 56 wood Extension ladder
beam.4 190 33 81 76 metal Scaffold section
cone 43 76 43 6 rubber Traffic cone
barrier 216 84 58 930 stone Concrete barrier
barrier.1 174 91 68 34 wood Road barricade
barrier.2 123 83 44 62 plastic Water barrier
barrier.3 105 81 59 19 wood Sawhorse
roll 57 113 57 35 fabric Insulation roll
roll.1 81 162 81 146 metal Chain link roll
motor.6 141 124 84 93 metal Cement mixer
file.5 153 76 73 97 metal Job site box
shed.3 114 228 119 94 plastic Portable toilet`)
add(9,`
piano.1 151 129 64 218 wood! Upright piano
piano.2 138 21 41 19 plastic! Synthesizer
piano.3 129 97 59 28 metal! Stage keyboard
horn 43 55 34 15 wood! Studio speaker
horn.1 94 139 65 86 metal PA cabinet
horn.2 66 61 31 23 wood Guitar amp
horn.3 86 45 44 17 plastic Boombox
guitar 104 42 15 4 wood! Acoustic guitar
guitar.1 98 34 8 5 wood! Electric guitar
guitar.2 149 57 35 12 wood! Cello
guitar.3 183 69 48 23 wood! Double bass
tin 41 20 41 4 metal Snare drum
tin.1 63 57 63 12 wood Bass drum
tin.2 34 74 34 7 wood Conga`)
add(10,`
cart 106 105 65 27 metal Shopping cart
bin.6 48 28 34 7 plastic Shopping basket
rack.2 127 202 57 89 metal Store shelving
rack.3 184 164 63 35 metal Clothes rail
rack.4 147 132 89 62 wood Fruit display
desk.4 204 103 84 128 metal Checkout belt
printer.4 44 49 42 13 plastic Cash register
cool.2 53 147 58 43 metal Gumball machine
vend.1 115 192 93 311 glass! Snack machine
vend.2 96 161 78 217 metal ATM
fridge.5 164 111 76 110 glass! Ice cream freezer
fridge.6 121 205 76 212 glass! Beverage cooler
cab.10 152 108 63 91 glass! Jewelry counter
board.5 71 123 61 13 wood Sandwich board
table.10 146 201 83 74 wood Market stall`)
add(11,`
bear 173 194 119 39 fabric Giant teddy bear
bear.1 141 219 123 43 fabric Oversized bunny
bear.2 185 182 114 51 fabric Plush panda
ball.5 180 180 180 32 rubber Giant tennis ball
ball.6 225 225 225 46 plastic Parade globe
ball.7 169 169 169 174 glass! Disco ball
cake 164 172 164 117 plastic Wedding cake
cake.1 184 134 184 89 fabric Giant hamburger
cake.2 161 69 161 64 plastic Glazed donut
vend.3 102 205 95 167 metal Arcade cabinet
vend.4 136 209 109 201 glass! Claw machine
pot.5 197 103 197 239 plastic Hot tub
cone.1 144 271 144 84 plastic Ice cream sculpture
cone.2 199 248 199 135 plastic Rocket statue
shed.4 238 246 199 191 wood Carnival booth
duck 202 182 219 62 rubber Giant rubber duck
dice 155 155 155 35 fabric Foam die
dice.1 188 204 188 77 cardboard Giant gift
boat.2 254 135 135 99 plastic Pirate ship ride
tin.3 153 201 153 145 metal Giant soda can`)

// A shared surface atlas keeps a complete item (including its badges and metalwork)
// to one indexed draw. The smaller atlas packs independent finish values in G/B.
const P=0,M=1,G=2,W=3,K=4,F=5,R=6,V=7,L=8,H=9,U=10,Y=11,A=12,N=13,TAG=14,J=15
const white=0xfffffb, cream=0xffedcb, steel=0xc6d0d7, iron=0x586271, dark=0x272c32, tyre=0x212328,
 black=0x10161f, blue=0x1874b9, navy=0x143058, teal=0x139693, mint=0x76d0c2, brick=0xb33728, red=0xe93123,
 gold=0xf0b94c, tan=0xe2ae69, oak=0xb8753d, walnut=0x764227, lemon=0xffd028, orange=0xf4681c, sky=0x7bdafa, green=0x509541, pink=0xe8718f, purple=0x6948a3
const sides=[-1,1], pi=Math.PI, q=pi/2
let surface
function material(){
 if(surface)return surface
 const mat=surface=new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.54})
 mat.name='Cargo · mixed surfaces'
 if(typeof document==='undefined')return mat
 let seed=681
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>0)/4294967296
 const canvas=document.createElement('canvas'); canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const grain=document.createElement('canvas'); grain.width=grain.height=128
 const gc=grain.getContext('2d'), pixels=gc.createImageData(128,128)
 for(let j=0;j<pixels.data.length;j+=4){pixels.data[j]=53;pixels.data[j+1]=32;pixels.data[j+2]=24;pixels.data[j+3]=rand()*40}
 gc.putImageData(pixels,0,0)
 const orm=document.createElement('canvas');orm.width=orm.height=64
 const p=orm.getContext('2d')
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const text=(s,x,y,size,c='#181c24')=>{ctx.fillStyle=c;ctx.font='900 '+size+'px sans-serif';ctx.fillText(s,x,y)}
 const finish=[[.42,.18],[.29,.84],[.19,.43],[.68,0],[.92,0],[.91,0],[.76,0],[.74,.34],[.57,0],[.54,0],[.26,.13],[.49,.14],[.37,.22],[.31,.1],[.8,0],[.36,.2]]
 finish.forEach(([rough,metal],i)=>{
  let x=(i%4),y=i>>2
  p.fillStyle='rgb(0,'+Math.round(255*rough)+','+Math.round(255*metal)+')'
  p.fillRect(16*x,16*y,16,16)
  ctx.save();ctx.translate(x*256,y*256);ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip()
  rect(0,0,256,256,'#fafafa')
  const wash=(a,b,c,d,colors)=>{const g=ctx.createLinearGradient(a,b,c,d);colors.forEach(([k,col])=>g.addColorStop(k,col));rect(0,0,256,256,g)}
  if(i===M){
   wash(0,0,256,0,[[0,'#ddd'],[.15,'#fff'],[.5,'#e8e8e8'],[.78,'white'],[1,'#ddd']])
   for(let j=0;j<460;j++)rect(rand()*200-80,rand()*256,rand()*204,.7,'rgba(20,16,8,.055)')
  }
  if(i===G)wash(121,0,222,255,[[0,'#93bdd7'],[.24,'#427495'],[.245,'#a2cbdf'],[.31,'#5486a0'],[.55,'#23445c'],[.57,'#345a71'],[1,'#10243d']])
  if(i===W||i===K||i===F||i===R){
   ctx.drawImage(grain,0,0,256,256)
   if(i===W)for(let j=0;j<135;j++){
    ctx.strokeStyle='rgba(56,23,1,'+(rand()*.2)+')';ctx.lineWidth=rand()*2
    let y=rand()*256;ctx.beginPath();ctx.moveTo(-4,y);ctx.bezierCurveTo(97,y+Math.sin(y*.12)*8,174,y+Math.cos(y*.19)*8,260,y+3);ctx.stroke()
   }
   if(i===F)for(let j=0;j<=256;j+=4){rect(j,0,1,256,'#1112');rect(0,j,256,1,'#1112')}
   if(i===K)for(let j=0;j<256;j+=6)rect(j,0,1,256,'#0001')
   if(i===R)for(let j=0;j<256;j+=32)rect(0,j,256,2,'#0001')
  }
  if(i===V){
   rect(0,0,256,256,'#a2a7a9')
   for(let j=4;j<256;j+=13){rect(4,j,248,8,'#15151b');rect(4,j+9,248,2,'#fff')}
  }
  if(i===L||i===H){
   rect(10,10,236,68,i===H?'#cc2510':'#162134')
   text(i===H?'FRAGILE':'PRIORITY',21,60,i===H?47:43,'#fff')
   text(i===H?'HANDLE WITH CARE':'TO   /   SUNSET  DEPOT',15,108,18)
   text(i===H?'↑   ↑   ↑':'8  3  5   /    A',18,159,39)
   for(let j=17;j<241;){let w=rand()*5+1;rect(j,176,w,52,'#121a25');j+=w+rand()*4+1}
   text('  0 8 3 7 2 0 1 8 6 7 0 0 1 0 9',16,245,13)
  }
  if(i===U){
   rect(0,0,256,256,'#10151c')
   text('10:37',24,103,76,'#80eae8');rect(24,126,207,3,'#fff8')
   for(let j=0;j<6;j++)rect(j*36+24,155,27,34,j?'#8295a4':'#fe513b')
   rect(24,205,96,9,'#bfcfd8')
  }
  if(i===Y){rect(0,0,256,256,'#ffc32c');ctx.rotate(-.54);for(let j=-8;j<8;j++)rect(j*65,-128,30,558,'#272b30')}
  if(i===A){
   rect(0,0,256,256,'#ed3d25')
   ctx.rotate(-.18);text('Fizz',-13,175,117,'#fff');text('S P A R K L I N G',1,211,19,'#fff2b4')
   for(let j=0;j<44;j++){ctx.beginPath();ctx.arc(rand()*226,rand()*251,rand()*5+1,0,2*pi);ctx.strokeStyle='#fff9';ctx.stroke()}
  }
  if(i===N){
   for(let k=0;k<14;k++)rect(18*k+3,0,2,256,'#201815')
   for(let k=0;k<14;k++)if(![0,3].includes(k%7))rect(18*k-2,0,12,151,'#101017')
  }
  if(i===TAG){
   rect(0,0,256,256,'#d7b48c');text('↑ ↑',16,143,123);rect(16,165,224,9,'#1d1b15');text('THIS SIDE UP',17,219,31)
  }
  if(i===J){
   rect(0,0,256,256,'#192332')
   for(let j=0;j<6;j++)for(let k=0;k<5;k++){
    rect(k*50+7,j*42+8,37,31,['#fc5e2f','#ffc32a','#3dc6aa','#477ac0','#af4787'][(k^j)%5])
    rect(k*50+10,j*42+15,28,7,'#fde8d5');rect(k*50+10,j*42+25,19,2,'white')
   }
  }
  ctx.restore()
 })
 mat.map=new T.CanvasTexture(canvas);mat.map.colorSpace=T.SRGBColorSpace
 mat.roughnessMap=mat.metalnessMap=new T.CanvasTexture(orm)
 mat.roughness=mat.metalness=1
 return mat
}

const memo=new Map(), templates=new Map()
function proto(key,build){
 if(!templates.has(key))templates.set(key,build())
 return templates.get(key)
}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,16,10),stud=new T.SphereGeometry(.5,7,5)
const bevel=proto('bevel',()=>new RoundedBoxGeometry(1,1,1,1,.11))
const V3=(...a)=>new T.Vector3(...a)
const tmp=V3(),m=new T.Matrix4(),nm=new T.Matrix3(),rot=new T.Quaternion(),color=new T.Color(),offset=V3(),scale=V3()
function buildHull(item){
 const {kind:k,v}=item
 const vertices=[],normals=[],colors=[],uv=[],index=[]
 function piece(geo,x,y,z,w,h,d,c,t=P,rx=0,ry=0,rz=0){
  const a=geo.attributes,base=vertices.length/3
  if(rx?.isQuaternion)rot.copy(rx)
  else rot.setFromEuler(new T.Euler(rx,ry,rz))
  m.compose(offset.set(x,y,z),rot,scale.set(w,h,d));nm.getNormalMatrix(m)
  color.setHex(c)
  const u=(t%4)*.25+.008,vt=(3-(t>>2))*.25+.008
  for(let j=0;j<a.position.count;j++){
   tmp.fromBufferAttribute(a.position,j).applyMatrix4(m)
   vertices.push(tmp.x,tmp.y,tmp.z)
   const shade=.8+.2*Math.min(1,Math.max(0,tmp.y))
   tmp.fromBufferAttribute(a.normal,j).applyNormalMatrix(nm)
   normals.push(tmp.x,tmp.y,tmp.z)
   colors.push(color.r*shade,color.g*shade,color.b*shade)
   uv.push(u+a.uv.getX(j)*.234,vt+a.uv.getY(j)*.234)
  }
  const n=geo.index
  if(n)for(let j=0;j<n.count;j++)index.push(base+n.array[j])
  else for(let j=0;j<a.position.count;j++)index.push(base+j)
 }
 // Authoring space is one unit across each axis, floor at y=0. Normalize to the rated
 // dimensions only after measuring the complete silhouette, including trim.
 function b(x,y,z,w,h,d,c,t=P,r=0,rx=0,ry=0,rz=0){
  let g=cube
  if(r)g=proto([w,h,d,r].join(','),()=>new RoundedBoxGeometry(w,h,d,1,r))
  piece(g,x,y,z,r?1:w,r?1:h,r?1:d,c,t,rx,ry,rz)
 }
 const pad=(x,y,z,w,h,d,c,t=F,rx=0,ry=0,rz=0)=>piece(bevel,x,y,z,w,h,d,c,t,rx,ry,rz)
 const o=(x,y,z,w,h,d,c,t=P,rx=0,ry=0,rz=0)=>piece(Math.max(w,h,d)<.2?stud:sphere,x,y,z,w,h,d,c,t,rx,ry,rz)
 function cy(x,y,z,w,h,d,c,t=P,axis='y',taper=1,n=20){
  const g=proto('c'+taper+':'+n,()=>new T.CylinderGeometry(.5*taper,.5,1,n))
  if(axis==='y')piece(g,x,y,z,w,h,d,c,t)
  else if(axis==='x')piece(g,x,y,z,h,w,d,c,t,0,0,-q)
  else piece(g,x,y,z,w,d,h,c,t,q)
 }
 function ring(x,y,z,w,h,d,c,t=P,axis='z',th=.15){
  const g=proto('r'+th,()=>new T.TorusGeometry(.5-th/2,th/2,6,24))
  if(axis==='z')piece(g,x,y,z,w,h,d/th,c,t)
  else if(axis==='y')piece(g,x,y,z,w,d,h/th,c,t,-q)
  else piece(g,x,y,z,d,h,w/th,c,t,0,q)
 }
 function rod(x,y,z,X,Y,Z,r,c,t=M,box=0){
  let axis=V3(X-x,Y-y,Z-z),len=axis.length()
  const rotation=new T.Quaternion().setFromUnitVectors(V3(0,1,0),axis.normalize())
  const g=box?cube:proto('tube',()=>new T.CylinderGeometry(.5,.5,1,8))
  piece(g,(x+X)/2,(y+Y)/2,(z+Z)/2,r,len,box||r,c,t,rotation)
 }
 function poly(points,z,w,c,t=P,rx=0){
  const shape=new T.Shape(points.map(p=>new T.Vector2(...p)))
  const g=new T.ExtrudeGeometry(shape,{depth:w,bevelSize:.009,bevelThickness:.009,bevelSegments:1})
  const uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,Math.abs(uv.getX(i)),Math.abs(uv.getY(i)))
  piece(g,0,0,z,1,1,1,c,t,rx)
 }
 const bars=(n,spacing,fn)=>{for(let j=0;j<n;j++)fn((j-(n-1)/2)*spacing,j)}
 const front=(x,y,z,w,h,tex,c=white)=>b(x,y,z,w,h,.006,c,tex)
 const legs=(x,y,z,th,c=walnut,t=W)=>{for(let s of sides)for(let r of sides)b(s*x,y/2,r*z,th,y,th,c,t)}
 const feet=(height=.054)=>legs(.391,height,.354,.097,tyre,R)
 const pull=(x,y,z,w,h=.026,c=steel)=>b(x,y,z,w,h,.042,c,M,.01)
 function knobs(n,x,y,z,r=.057){
  bars(n,r*1.5,(n,i)=>{cy(x+n,y,z,r,r,.031,steel,M,'z');b(x+n,y+r*.25,z+.018,.007,r*.3,.004,black)})
 }
 function grille(x,y,z,w,h){front(x,y,z,w,h,V,iron)}
 function label(x,y,z,w,h,t=L){front(x,y,z,w,h,t)}
 function fasten(x,y,z){cy(x,y,z,.018,.018,.008,iron,M,'z',1,6)}
 const button=(x,y,z,c=red)=>cy(x,y,z,.032,.03,.016,c,P,'z')
 const plinth=(y=.052)=>b(0,y/2,0,.91,y,.86,dark,M)
 const hue=[teal,red,orange,purple,blue,green,brick,navy,gold,mint][(item.id*3)%10]
 function wheel(x,y,z,w,h,d,spokes=false){
  ring(x,y,z,w,h,d,tyre,R,'z',spokes?.085:.218)
  if(spokes){
   for(let j=0;j<8;j++){
    let ax=Math.cos(j*pi/8)*w*.43,ay=Math.sin(j*pi/8)*h*.43
    rod(x+ax,y+ay,z,x-ax,y-ay,z,.009,steel)
   }
   ring(x,y,z,w*.85,h*.85,d*.42,steel,M,'z',.04)
   cy(x,y,z,w*.15,h*.15,d*1.26,iron,M,'z')
  } else {
   cy(x,y,z,w*.624,h*.624,d*.86,iron,M,'z')
   for(let a of sides){
    cy(x,y,z+a*d*.44,w*.501,h*.501,d*.08,steel,M,'z')
    cy(x,y,z+a*d*.5,w*.19,h*.19,d*.1,iron,M,'z')
   }
  }
 }
 function axle(x,y,z,w,h,d){for(let a of sides)wheel(x,y,a*z,w,h,d)}
 function handle(x,y,z,w,h,d,c=dark){
  for(let a of sides)b(x+a*w*.46,y+h/2,z,w*.08,h,d,c,M)
  b(x,y+h,z,w,.048,d*1.1,c,R,.014)
 }
 function light(x,y,z,r,c=white){cy(x,y,z,r,r,.04,iron,M,'z');cy(x,y,z+.024,r*.82,r*.82,.027,c,P,'z')}

 // Packaging, travel and freight.
 if(k==='box'){
  if(v===4||v===5){
   const bat=v===5
   b(0,.46,0,.97,.92,.97,bat?dark:navy,bat?P:R,.032)
   b(0,.868,0,1,.08,1,bat?black:steel,M,.015)
   if(bat){
    for(let a of sides){cy(.36*a,.966,-.31,.128,.128,.15,a<0?iron:red,M);b(.36*a,.91,-.31,.167,.062,.19,a<0?black:red)}
    front(0,.443,.49,.78,.47,Y)
    handle(0,.85,0,.55,.12,.096)
   }else{
    for(let a of sides)for(let s of sides){
     b(.475*s,.483,.475*a,.061,.964,.061,steel,M)
     b(.48*s,.481+.447*a,0,.05,.058,.98,steel,M)
     b(0,.481+.447*a,.48*s,1,.058,.05,steel,M)
     b(.31*s,.804,.493*a,.108,.17,.041,steel,M,.013)
    }
    b(0,.487,.496,.312,.178,.033,black,R);pull(0,.495,.517,.267)
    label(-.292,.339,.493,.146,.203)
   }
  } else {
   const paper=[0xe2ad70,0xd7985a,0xb97747,0xe4bb85,0,0,0xbc8351,0xf5dfb4,0xd9a567][v]
   b(0,.5,0,.997,.99,.997,paper,K,.012)
   b(0,.99,0,.008,.012,.991,walnut)
   const n=v===1||v===2||v===8?2:1
   bars(n,.58,x=>{
    b(x,.997,0,.129,.006,1.002,v===7?red:0xd7994b,P)
    for(let a of sides)b(x,.865,.501*a,.128,.264,.005,v===7?red:0xc99254,P)
   })
   for(let a of sides){
    b(0,.037,.501*a,.991,.024,.004,oak,K)
    b(.501*a,.034,0,.004,.018,.994,oak,K)
    b(.501*a,.49,.23,.004,.27,.263,white,TAG)
    b(.501*a,.776,0,.008,.068,.285,walnut,K,.025)
   }
   label(.244,.459,.502,.32,.409,v===7?H:L)
   label(-.32,.249,.502,.206,.248,TAG)
   b(-.27,.999,.15,.212,.006,.311,white,L)
   if(v===3||v===7)b(0,.66,0,1.014,.078,1.015,brick)
   if(v===6){b(0,.823,0,1.017,.111,1.016,cream,K);label(-.202,.821,.513,.265,.081,L)}
   if(v===2){b(0,.518,-.498,.159,.211,.022,tan,K);b(0,.519,-.509,.061,.646,.015,oak,K)}
   if(v===8)for(let a of sides)for(let s of sides)b(a*.466,.5,s*.459,.083,.999,.086,walnut,K)
  }
 }else if(k==='crate'){
  const c=[tan,0xeac98d,0xb4794e,oak,0xe9bd7b,0xd89853][v]
  b(0,.45,0,.86,.753,.85,walnut,W)
  const count=[6,4,8,5,3,6][v]
  for(let a of sides){
   bars(count,.85/count,(p,j)=>{
    const wood=j%2?c:0xd99d61
    b(0,.5+p,.451*a,.905,.79/count,.057,wood,W)
    b(.451*a,.5+p,0,.057,.791/count,.905,wood,W)
   })
   bars(count,.874/count,p=>b(p,.5+.453*a,0,.84/count,.056,.982,c,W))
   for(let s of sides){
    b(.454*s,.5,.454*a,.101,.997,.102,c,W)
    b(0,.5+.451*a,.473*s,.981,.09,.066,c,W)
    b(.47*a,.5+.45*s,0,.076,.096,.971,c,W)
    fasten(.449*a,.5+.404*s,.51)
    if(v===2||v===4)b(.329*s,.5,0,.039,1.016,1.026,iron,M)
   }
   if(![1,4,5].includes(v)){
    b(0,.5,a*.496,.09,1.165,.042,c,W,0,0,0,a*.765)
    b(a*.494,.5,0,.04,1.139,.09,c,W,0,a*.77)
   }
   if(v===1||v===5)b(0,.823,a*.488,.31,.069,.025,walnut,W,.022)
  }
  if(v===2)for(let a of sides)b(0,.5,.515*a,.09,1.146,.032,oak,W,0,0,0,.76*a)
  if(v===1||v===5){
   b(0,.989,0,.809,.049,.81,walnut,W)
   bars(5,.154,(x,i)=>bars(4,.191,(z,j)=>o(x,1.032+Math.sin(i*2+j)*.042,z,.156,.242,.177,[green,red,orange,gold][(i+j)%4])))
  }
  label(.202,.667,.525,.247,.308,v===3?H:L)
 }else if(k==='case'||k==='chest'){
  let traveler=k==='case',soft=traveler&&v===2,metal=k==='chest'&&v===1
  let c=traveler?[0xef5b2a,walnut,navy,mint,0xcf3b35,oak][v]:[oak,red,iron][v]
  const trim=traveler&&v===5?gold:steel
  const t=traveler?(soft?F:P):v===0?W:P
  b(0,.463,0,.975,.827,.984,c,t,soft?.203:.066)
  if(traveler){
   b(0,.459,0,1,.868,.083,dark,R,.038)
   b(0,.459,0,1.005,.88,.021,trim,M,.006)
   if(v===4){
    for(let a of sides)for(let s of sides)b(.414*a,.456+s*.339,0,.161,.157,1.012,dark,R,.042)
    b(-.127,.639,.492,.372,.122,.037,cream,F,.02,0,0,.16)
    b(-.127,.639,.517,.311,.064,.033,brick,F,.011,0,0,.16)
   }
   if(v===0||v>=3){
    bars(v===4?9:6,v===4?.091:.13,x=>{for(let s of sides)b(x,.463,.491*s,.044,.569+(v===3?x*.362:0),.035,c,P,.017)})
   }
   if(v===1||v===2||v===5)for(let a of sides){
    b(.312*a,.471,0,.082,.849,1.015,walnut,R,.028)
    b(.312*a,.611,.515,.097,.11,.032,gold,M,.01)
   }
   if(soft){pad(0,.418,.472,.681,.475,.195,blue,F);pull(0,.514,.576,.395,.029,steel)}
   if(v===3||v===4){for(let a of sides)b(.187*a,.944,0,.029,.229,.075,steel,M);b(0,1.06,0,.427,.049,.099,dark,R,.022)}
   else handle(0,.874,0,.292,.087,.167)
   for(let a of sides)axle(.375*a,.046,.334,.082,.11,.178)
   label(.236,.327,.522,.169,.211)
  }else{
   b(0,.792,0,1,.064,1,dark,R)
   b(0,.883,0,1,.182,1,c,t,.041)
   for(let a of sides){
    b(.326*a,.79,.52,.091,.214,.061,trim,M,.013)
    b(a*.491,.568,0,.047,.069,.398,trim,M)
    if(!v)b(a*.449,.477,0,.067,.871,1.002,walnut,W)
   }
   if(metal)handle(0,.974,0,.361,.129,.115)
   if(v===2)bars(7,.089,y=>b(0,.44+y,.493,.882,.067,.031,iron))
  }
 }else if(k==='bin'||k==='container'){
  const big=k==='container',lidded=big?v<2:[0,1,3,5].includes(v),c=big?[0xce4224,blue,teal][v]:[blue,green,red,orange,mint,0x26716d,red][v]
  b(0,.053,0,1,.106,1,c)
  for(let a of sides){
   b(a*.446,.491,0,.071,.886,.945,c)
   b(0,.491,a*.446,.927,.886,.071,c)
   b(a*.474,.928,0,.059,.079,1,c)
   b(0,.928,a*.474,1,.079,.059,c)
   for(let s of sides)b(.456*s,.493,.456*a,.095,.983,.095,c)
   if(big){
    bars(v===1?9:14,v===1?.092:.058,z=>b(.483*a,.5,z,.029,.785,.039,c))
    for(let s of sides){
     b(.222*s,.499,.478*a,.43,.799,.041,c)
     b(.277*s,.49,.503*a,.019,.833,.026,steel,M)
     b(.182*s,.376,.524*a,.201,.028,.028,iron,M)
     b(.039*s,.492,.505*a,.019,.813,.024,steel,M)
    }
    if(v!==2)label(.153,.698,.509,.143,.112)
   }else if(v===2||v===4||v===6){
    b(0,.49,.483*a,.816,.723,.018,dark)
    bars(10,.078,x=>b(x,.491,.5*a,.039,.761,.042,c));bars(v===4?8:4,v===4?.093:.185,y=>b(0,.49+y,.5*a,.82,.038,.042,c))
    if(v===6)rod(-.42,.916,.373*a,.408,1.047,.371*a,.044,iron)
   }else{
    b(0,.822,.485*a,.414,.108,.079,v===3?white:dark,P,.022)
    if(v===5||v===1)axle(.372*a,.007,.379,.203,.143,.12)
   }
  }
  if(lidded)b(0,.968,0,1.026,.094,1.023,v===3?white:v===5&&!big?dark:c,P,.019)
  if(!big&&v===5)front(0,.495,.49,.56,.216,Y)
 }else if(k==='tank'){
  if(v===2){
   b(0,.422,0,.98,.837,1,0xb83924,P,.085)
   handle(.06,.83,0,.547,.146,.266)
   cy(-.395,.862,0,.183,.13,.33,dark,R)
   for(let a of sides)b(0,.45,.495,.059,.818,.055,brick,P,.015,0,0,a*.79)
   label(0,.431,.53,.201,.242)
  }else{
   b(0,.506,0,.93,.856,.93,v?orange:0xd9e5e8,P,v?.27:.069)
   b(0,.049,0,1,.095,1,iron,M)
   for(let s of sides){
    bars(v?2:8,v?.598:.128,x=>{
     b(x,.529,.478*s,.022,.841,.028,steel,M)
     b(.478*s,.529,x,.028,.841,.022,steel,M)
    })
    bars(4,.252,y=>{b(0,.519+y,.483*s,.978,.022,.022,steel,M);b(.483*s,.519+y,0,.022,.022,.978,steel,M)})
   }
   cy(0,.948,0,.204,.103,.204,red);cy(0,.179,.501,.131,.12,.119,black,P,'z')
   label(-.201,.561,.496,.192,.238)
  }

 // Appliances and shop equipment.
 }else if(k==='fridge'){
  const freezer=v===3||v===5
  const retro=v===0||v===4,c=[0xce3326,steel,white,white,mint,sky,iron][v],tex=v===1?M:P
  plinth(.061)
  b(0,.512,-.076,.975,.966,.836,c,tex,retro?.084:.019)
  b(0,.506,.354,.935,.924,.054,dark,R)
  if(freezer){
   b(0,.478,.412,.978,.851,.179,c,P,.028)
   b(0,.926,0,.992,.034,1,dark,R)
   b(0,.97,0,1,.061,1,c,P,.022)
   if(v===5)for(let a of sides)b(.239*a,1,0,.456,.011,.88,sky,G)
   pull(0,.924,.528,.224,.041);grille(.313,.209,.506,.249,.164)
  }else{
   const door=(x,y,w,h)=>{
    b(x,y,.431,w,h,retro?.228:.193,c,tex,retro?.066:.018)
    if(v===6)front(x,y,.532,w*.819,h*.86,J)
   }
   if(v===1||v===6){
    for(let a of sides){
     door(a*.246,v===1?.639:.519,.482,v===1?.714:.938)
     pull(a*.071,.607,.552,.029,.353)
    }
    if(v===1){
     door(0,.16,.975,.221);pull(0,.231,.55,.723)
     b(-.286,.532,.543,.229,.213,.046,black,R,.016)
     front(-.286,.578,.571,.176,.064,U);pull(-.286,.449,.573,.191,.015)
    }
   }else{
    if(!v||v===4){
     door(0,.839,.981,.306);door(0,.355,.981,.641)
     for(let y of [.611,.756])pull(-.208,y,.558,.373,.027)
     for(let a of [.108,.55,.773,.911])b(.483,a,.387,.04,.057,.113,steel,M,.016)
     b(.247,.845,.549,.219,.052,.02,steel,M,.023)
     for(let a of [-.039,0,.039])b(.242+a,.845,.564,.019,.033,.01,iron,M,.005,0,0,-.401)
     if(!v){
      b(.222,.483,.553,.233,.119,.008,cream,K,0,0,0,-.163)
      for(let a of [-.015,0,.015])b(.224,.469+a,.558,.148,.003,.009,0x644635,K,0,0,0,-.163)
      cy(.192,.531,.565,.061,.027,.015,blue,P,'z')
      cy(-.159,.926,.566,.111,.05,.016,lemon,P,'z')
     }else{
      for(let x of [-.341,.346])b(x,.049,.314,.088,.095,.176,iron,M,.022)
      for(let a of [.286,.381,.476])b(.176,a,.561,.242,.008,.019,steel,M)
     }
    }else{
     door(0,.509,.979,.961);pull(-.276,.911,.541,.339,.048)
    }
   }
  }
  grille(.169,.198,-.499,.443,.178)
 }else if(k==='wash'){
  const dryer=v===1,top=v===2
  feet(.042)
  bars(v===3?2:1,.956,j=>{
   const y=(v===3?.962:.491)+j-.5,c=dryer?steel:white
   b(0,.507+y,-.027,.979,.941,.916,c,dryer?M:P,.03)
   b(0,.451+y,.433,.947,.723,.058,c,P,.013)
   b(0,.883+y,top?-.369:.443,.962,.153,.089,c,P,.021)
   if(top){
    b(0,1.024,-.401,.99,.216,.171,white,P,.043)
    knobs(4,0,1.056,-.309,.115)
    b(0,.976,.072,.889,.029,.685,black,R,.013)
    b(0,.992,.072,.837,.024,.631,iron,G,.011)
    pull(0,.969,.431,.338,.021)
   }else{
    cy(0,.467+y,.474,.751,.553,.08,dark,R,'z')
    cy(0,.467+y,.511,.658,.493,.078,steel,M,'z')
    ring(0,.467+y,.551,.637,.476,.047,dryer?dark:steel,M,'z',.106)
    cy(0,.467+y,.549,.542,.392,.043,iron,G,'z')
    o(-.063,.49+y,.563,.369,.217,.047,steel,G)
    b(.304,.465+y,.571,.061,.151,.044,white,P,.018)
    knobs(1,0,.882+y,.506,.102)
    front(.274,.882+y,.495,.279,.079,U)
    b(-.297,.883+y,.487,.339,.106,.022,iron,M,.009)
    pull(-.297,.891+y,.498,.318,.076,white)
    if(dryer)grille(0,.163+y,.468,.683,.082)
    else cy(.321,.139+y,.469,.144,.109,.015,steel,P,'z')
   }
   grille(-.239,.25+y,-.49,.367,.214)
  })
 }else if(k==='oven'){
  const micro=v===0,gas=v===1,toast=v===3
  feet()
  const c=toast?red:micro?dark:v===4?navy:steel
  b(0,.519,-.051,.978,.939,.879,c,micro?P:M,v===4?.164:.039)
  b(0,.514,.398,.961,.9,.061,black,R,.017)
  if(v===4){
   pad(0,.39,.422,.937,.556,.274,dark,P)
   b(0,.414,.571,.16,.392,.101,steel,M,.042)
   front(0,.791,.438,.452,.15,U)
  }else if(v===2){
   b(0,.459,.459,.969,.816,.11,steel,M,.026)
   pull(0,.798,.531,.715,.039);front(.232,.902,.438,.335,.061,U)
  }else{
   const thin=micro||toast, x=thin?-.111:0
   b(x,thin?.519:.443,.438,thin?.738:.946,thin?.872:.635,.084,dark,M,.024)
   b(x,thin?.515:.445,.482,thin?.61:.799,thin?.626:.45,.012,iron,G,.004)
   if(thin){
    pull(.206,.509,.514,.031,.638)
    if(toast)bars(3,.233,y=>knobs(1,.361,.506+y,.437,.123))
    else {front(.369,.752,.437,.169,.189,U);bars(3,.058,u=>bars(4,.093,l=>b(.371+u,.428+l,.447,.039,.06,.025,steel,M)))}
   }else{
    b(0,.87,.438,.951,.159,.08,steel,M)
    for(let a of sides)knobs(2,.311*a,.861,.494,.109)
    front(0,.868,.487,.201,.088,U)
    pull(0,.727,.527,.856,.039)
    b(0,.992,0,.949,.022,.921,black,R)
    for(let s of sides)for(let a of sides){
     cy(.217*s,1.008,.214*a,.316,.015,.276,gas?iron:brick,M)
     cy(.217*s,1.022,.214*a,gas?.161:.293,.016,gas?.141:.251,dark,M)
     if(gas)for(let r of [0,q])b(.217*s,1.041,.214*a,.362,.046,.022,dark,M,0,0,r)
    }
   }
   grille(-.294,.545,-.495,.307,.517)
  }
 }else if(k==='vent'||k==='computer'||k==='safe'){
  const pc=k==='computer',safe=k==='safe',ac=k==='vent',c=pc||safe?dark:[white,white,cream,blue,orange,iron,steel][v]
  feet()
  b(0,.519,-.026,.971,.946,.909,c,safe?M:P,.031)
  if(safe){
   b(0,.531,.462,.834,.819,.101,black,M,.021)
   b(0,.531,.513,.793,.779,.058,iron,M,.011)
   cy(0,.536,.564,.324,.263,.067,steel,M,'z');cy(0,.536,.607,.219,.19,.036,dark,R,'z')
   for(let a of sides)b(.423,.526+.236*a,.53,.067,.134,.124,steel,M)
   pull(-.273,.483,.581,.038,.314)
  }else if(pc){
   grille(0,.505,.438,.878,.863)
   if(v===1)bars(11,.082,y=>{
    b(0,.505+y,.45,.869,.069,.046,iron,M)
    grille(-.151,.505+y,.481,.488,.059)
    button(.32,.505+y,.484,mint)
   })
   if(!v){bars(2,.104,y=>b(0,.794+y,.451,.845,.081,.062,dark));light(.217,.589,.473,.14,sky)}
   if(v===2){cy(-.188,.536,.48,.407,.776,.224,steel,M,'z');cy(-.188,.536,.6,.341,.647,.059,steel,G,'z');front(.221,.519,.457,.328,.688,V)}
  }else if(ac){
   grille(0,.449,.44,.871,.702)
   if(!v||v===3){
    cy(-.073,.47,.467,.741,.805,.063,steel,M,'z')
    cy(-.073,.47,.502,.699,.751,.025,dark,R,'z')
    for(let i=0;i<4;i++){let a=pi*i/2;o(-.073+.143*Math.cos(a),.47+.151*Math.sin(a),.526,.29,.166,.049,iron,M,0,0,a+.631)}
    cy(-.073,.47,.569,.124,.143,.04,steel,M,'z')
    for(let r of [.633,.456,.28])ring(-.073,.47,.577,r,1.07*r,.019,steel,M,'z',.031)
   }
   if(v===1)handle(0,.978,0,.375,.107,.093)
   if(v===4||v===2)knobs(3,0,.863,.458,.11)
   if(v===4)handle(0,.967,0,.597,.17,.147)
   if(v===5||v===6)bars(13,.068,x=>b(x,.471,.49,.027,.807,.249,steel,M))
   if(v!==6)front(.28,.878,.445,.236,.076,U)
  }
 }else if(k==='vend'){
  const arcade=v===3,claw=v===4,atm=v===2
  plinth(.066)
  if(arcade){
   const shape=[[-.46,.05],[.34,.05],[.34,.377],[.5,.45],[.5,.51],[.269,.571],[.17,.838],[.384,.903],[.384,.994],[-.46,.994]]
   // Side panels share the stepped shape of a full size upright cabinet.
   const outline=new T.Shape(shape.map(([z,y])=>new T.Vector2(-z,y)))
   const g=new T.ExtrudeGeometry(outline,{depth:.052,bevelEnabled:false})
   for(let a of sides)piece(g,.432*a-.026,0,0,1,1,1,red,P,0,q)
   b(0,.492,-.17,.839,.921,.593,navy)
   b(0,.261,.214,.838,.431,.227,dark)
   b(0,.699,.187,.841,.336,.106,black,R,0,-.268)
   b(0,.696,.246,.701,.247,.023,white,J,0,-.268)
   b(0,.497,.296,.865,.071,.452,lemon)
   for(let a of sides){
    cy(a*.264,.555,.372,.026,.086,.026,steel,M);o(a*.264,.594,.372,.064,.04,.064,red)
    cy(a*.144,.537,.387,.084,.027,.084,blue)
   }
   front(0,.276,.339,.178,.107,U)
   b(0,.928,.208,.853,.092,.302,white,Y)
  }else{
   b(0,.516,-.015,.955,.952,.955,claw?red:atm?navy:v?dark:brick,P,.023)
   if(!v)front(-.098,.534,.475,.692,.848,A)
   else if(atm){
    b(0,.703,.484,.823,.433,.102,steel,M,.025)
    front(0,.728,.547,.619,.279,U)
    b(0,.473,.561,.697,.061,.245,iron,M)
    pull(-.121,.317,.492,.493,.054,dark)
   }else{
    b(claw?0:-.079,.637,.49,claw?.868:.737,.626,.069,black,R)
    front(claw?0:-.079,.631,.532,claw?.802:.691,.569,claw?G:J)
    b(0,.18,.474,.65,.111,.066,dark,M,.022)
    if(claw){
     b(0,.361,.528,.769,.071,.206,gold)
     cy(-.208,.417,.617,.034,.077,.041,steel,M);o(-.208,.459,.617,.079,.049,.082,red)
     rod(.119,.904,.55,.119,.764,.55,.015,steel)
     for(let a of sides)rod(.119,.772,.55,.119+a*.097,.686,.55,.027,steel)
    }
   }
   if(!claw&&!atm){
    b(.343,.539,.495,.174,.876,.077,dark)
    front(.344,.793,.539,.133,.129,U)
    bars(8,.053,(y,i)=>b(.344,.512+y,.541,.119,.033,.019,[white,red,mint,orange][i%4]))
    grille(.342,.191,.537,.119,.116)
   }
  }
 }else if(k==='cool'||k==='stand'||k==='vac'){
  if(k==='cool'){
   cy(0,.046,0,.979,.091,.955,iron,M)
   cy(0,.32,0,v===2?.627:.904,.551,v===2?.627:.904,v===2?red:white)
   if(v===2){o(0,.767,0,1,.462,1,white,J);cy(0,.981,0,.521,.069,.521,red);pull(0,.415,.354,.308,.114)}
   else{
    b(0,.446,.304,.581,.232,.288,dark,R,.037)
    for(let a of sides)b(.126*a,.525,.469,.087,.065,.132,a===1?blue:red)
    cy(0,.749,0,.377,.296,.377,steel,M)
    if(!v){cy(0,.822,0,.767,.319,.767,sky);o(0,.737,0,.778,.26,.778,sky);for(let y of [.754,.912])cy(0,y,0,.791,.047,.791,blue)}
    else{b(0,.755,0,.901,.491,.934,steel,M,.079);front(0,.736,.473,.546,.118,U)}
   }
  }else if(k==='stand'){
   pad(0,.099,0,.896,.196,.902,v===1?iron:red,P)
   if(!v){b(-.274,.494,0,.277,.79,.67,red,P,.126);pad(0,.816,0,.985,.332,.734,red,P);cy(.168,.394,0,.327,.408,.46,steel,M,'y',1.698);cy(.168,.641,0,.075,.241,.106,iron,M)}
   else{
    b(0,.31,-.378,.771,.494,.149,iron,M)
    cy(0,v===1?.602:.445,0,.563,v===1?.662:.455,.563,steel,G,'y',v===1?1.391:1)
    cy(0,v===1?.938:.693,0,.802,.087,.781,dark)
    if(v===2)b(0,.825,0,.959,.342,.884,iron,P,.054)
    ring(.352,.529,0,.371,.372,.102,dark,R)
   }
  }else{
   b(0,.118,.111,.982,.151,.788,[blue,red,orange][v],P,.046)
   axle(0,.123,.314,.492,.245,.318)
   b(0,.678,-.279,.134,.581,.161,iron,M,0,-.319)
   b(0,.928,-.367,.674,.058,.118,dark,R,.026)
   if(v===2){
    cy(0,.511,.138,.317,.667,.361,black);b(0,.841,.222,.316,.109,.503,dark)
    b(0,.247,.329,1,.407,.337,orange,P,.044)
    b(0,.211,.491,.872,.296,.037,dark,M)
    cy(0,.187,.543,.887,.081,.097,iron,M,'x')
    for(let a of sides)for(let j=0;j<3;j++)ring((.099+j*.105)*a,.194,.544,.047,.231,.342,steel,M,'x',.152)
   }
   else {
    pad(0,.424,0,v?.749:.527,.531,.459,v?red:blue,P,-.206)
    if(v){
     ring(.361,.496,.182,.467,.369,.092,dark,R,'z',.117)
     cy(-.362,.547,.213,.092,.786,.079,iron,M)
     b(-.361,.816,.211,.136,.151,.146,dark,R,.031)
     light(0,.606,.21,.166,white)
    }else {b(0,.384,.244,.363,.283,.107,steel,G,.046);pull(0,.517,.298,.191,.042,dark)}
   }
  }

 // Upholstery, cabinetry and other furnishings.
 }else if(k==='sofa'||k==='seat'&&(v===4||v===7)){
  let chair=k==='seat',c=chair?(v===4?dark:green):[0x109789,0xe68e3e,0xcf5133,walnut,blue,0x83332c,mint,0xc28147][v]
  let n=chair||[2,3,7].includes(v)?1:v===1?2:3
  let side=chair?.15:.215/n+.013,foot=!chair&&v===7,section=!chair&&v===4,lounge=!chair&&v===6,open=!chair&&v===3
  let width=(1-2*side)/n,seatH=foot?.731:.421,seatD=section?.657:open?.62:1,z=seatD*.5-.5
  for(let a of sides)for(let s of sides)b(a*.386,.097,z+s*seatD*.369,.057,.194,.081,walnut,W,0,.119*s,0,-.16*a)
  b(0,seatH*.511,z,.957,seatH*.48,seatD*.889,c,F,.045)
  if(!foot)b(0,.596,z-seatD*.366,.957,.658,seatD*.229,c,F,.067,-.087)
  bars(n,width,(x,i)=>{
   const deep=section&&i===0?.341:0
   b(x,seatH*.911,z+.036+deep/2,width-.005,seatH*.432,seatD*.764+deep,c,F,.062)
   b(x,seatH*1.02,z+.036+deep/2,width-.002,.015,seatD*.771+deep,c,F,.007)
   if(!foot){
    pad(x,lounge?.643:.726,z-seatD*.225,width-.006,lounge?.323:.54,seatD*.258,c,F,-.203)
    if(!chair&&v===5)for(let y of [.621,.762,.896])bars(4,.057,x0=>o(x+x0,y,-.086-(y-.722)*.205,.014,.036,.027,walnut))
    else if(!chair)bars(2,width*.338,u=>o(x+u,.778,z-seatD*.094,.024,.051,.019,dark))
   }
  })
  for(let a of sides){
   if(lounge&&a>0)continue
   const armH=foot?.709:chair?.561:.683
   b(a*(.5-side/2),armH*.649,z,side,armH*.73,seatD*.936,c,F,Math.min(side*.37,.072))
   if(!foot&&!chair&&(v===5||v===2))cy(a*(.5-side/2),armH,z,side*1.16,.21,seatD*.978,c,F,'z')
   if(chair&&v===7)pad(a*.391,.774,-.295,.184,.393,.398,c,F)
   if(!v||lounge)pad(a*.308,.641,.039,.167,.327,.288,a<0?gold:cream,F,-.29,a*.417,-.225*a)
  }
  if(foot)pad(0,.841,0,1,.312,.95,c,F)
  if(open){pad(0,.302,.347,.849,.156,.334,c,F,.313);for(let a of sides)rod(.24*a,.249,.126,.29*a,.201,.352,.057,iron)}
  if(chair&&v===4)pad(0,.994,-.378,.468,.239,.19,dark,R)
 }else if(k==='bed'){
  const topper=v===5,frame=!!v&&!topper,bunk=v===3,crib=v===4
  if(frame){
   legs(.453,1,.462,.074,v===2?walnut:oak)
   b(0,.602,-.461,.894,.729,.077,v===2?walnut:oak,W,.022)
   b(0,.246,.456,.916,.369,.079,oak,W)
   if(crib||bunk){
    for(let a of sides){
     b(.461*a,.951,0,.053,.068,.968,tan,W)
     if(crib)bars(10,.084,z=>b(.461*a,.601,z,.03,.682,.032,oak,W))
    }
    if(bunk){
     for(let x of [.18,.399])b(x,.507,.505,.043,.964,.033,oak,W)
     bars(6,.136,y=>b(.29,.49+y,.508,.26,.028,.03,tan,W))
    }
   }
  }
  const h=bunk?.092:frame?.181:1,d=frame?.886:.99,w=frame?.916:.993
  bars(bunk?2:1,.519,o0=>{
   let y=(bunk?.495:frame?.352:.499)+o0
   if(frame)b(0,y-h*.736,0,.988,h*.63,.943,oak,W,.019)
   b(0,y,0,w,h,d,0xf3eddb,F,Math.min(h*.339,.09))
   for(let a of sides)b(0,y+a*h*.38,0,w*1.006,h*.037,d*1.005,topper?cream:0xadc6cc,F,.01)
   if(frame){
    pad(0,y+h*.541,.102,w*.998,h*.219,d*.75,hue,F)
    pad(0,y+h*.664,-.177,w*.996,h*.155,.115,white,F)
    bars(v===2?2:1,.429,x=>pad(x,y+h*.804,-.303,v===2?.381:.579,h*.625,.212,white,F))
   }else{
    bars(5,.167,x=>bars(6,.143,z=>o(x,1,z,.023,.019,.021,0xbbaf9c)))
    b(0,.487,0,1,.088,1,blue,F,.032)
    label(.294,.531,.511,.151,.287)
   }
  })
 }else if(k==='seat'||k==='chair'||k==='stool'){
  const office=k==='chair',stool=k==='stool',wood=!office&&!stool,bench=v===3||v===6
  const c=office?[blue,walnut,dark][v]:stool?brick:v===5?mint:oak,y=stool||office&&v===2?.926:office?.417:.478
  if(office||stool){
   cy(0,y*.521,0,.098,y*.922,.098,steel,M)
   cy(0,y*.301,0,.173,y*.417,.173,iron,M)
   if(stool){
    cy(0,.036,0,.824,.06,.824,steel,M,'y',.78);ring(0,.311,0,.747,.049,.747,steel,M,'y',.068)
   }else for(let i=0;i<5;i++){
    let x=.412*Math.cos(i*2*pi/5),z=.412*Math.sin(i*2*pi/5)
    rod(0,.145,0,x,.081,z,.065,iron);cy(x,.046,z,.113,.091,.086,tyre,R,'z')
   }
  }else{
   for(let a of sides)for(let s of sides){
    rod(.416*a,.03,.313*s,.342*a,y,.261*s,bench?.042:.067,v===6?iron:c,W,.071)
    if(v===2)b(.387*a,.043,0,.071,.072,1,c,W,.024)
   }
   if(!bench)for(let a of sides)b(.378*a,.211,0,.051,.056,.626,c,W)
  }
  if(stool||office&&v===2)cy(0,y,0,.998,.142,.986,c,F)
  else{
   if(office)pad(0,y,0,.798,.114,.788,c,F)
   else bars(v===5?6:4,v===5?.139:.187,z=>b(0,y,z,.968,.073,v===5?.124:.177,c,W,.016))
   for(let a of sides){
    b(.378*a,.726,-.367,.059,.533,.067,wood?c:iron,W,.014,-.168)
    if(v!==0||office){
     b(.446*a,.55,.097,.064,.213,.074,office?iron:c,W)
     b(.446*a,.659,-.035,.117,.062,.681,office?dark:c,wood?W:R,.029)
    }
   }
   if(office){pad(0,.689,-.3,.771,.419,.164,c,F,-.173);if(v===1)pad(0,.938,-.344,.499,.161,.177,c,F)}
   else if(v===6)bars(4,.105,y=>b(0,.774+y,-.373,.961,.081,.066,c,W,.016,-.11))
   else{
    let n=bench?12:v===5?6:4
    bars(n,.741/n,x=>b(x,.745,-.354,(v===5?.66:.324)/n,.429,.054,c,W,.01,-.161))
    b(0,.95,-.392,.941,.086,.081,c,W,.022)
   }
  }
 }else if(k==='table'||k==='desk'){
  const desk=k==='desk',pool=!desk&&v===6,ping=!desk&&v===7,picnic=!desk&&v===8,grill=!desk&&v===9,market=!desk&&v===10,mirror=!desk&&v===5
  let y=mirror?.468:market?.409:grill?.571:desk&&v===3?.61:ping?.843:picnic?.896:.922
  let c=desk?v===2?white:walnut:v===1?steel:v===2?cream:pool?walnut:ping?navy:grill?dark:oak
  const mat=!desk&&v===1?G:grill?M:W
  if(!desk&&v===2){
   cy(0,.044,0,.695,.088,.695,oak,W,'y',.61)
   cy(0,.471,0,.181,.844,.181,c,W,'y',.69);cy(0,y,0,1,.13,1,c,W)
  }else if(picnic){
   for(let a of sides){
    for(let s of sides)rod(.338*a,.026,.439*s,.338*a,.849,-.226*s,.061,walnut,W,.081)
    b(0,.517,.44*a,1,.081,.158,tan,W);b(.337*a,.452,0,.052,.094,.962,c,W)
   }
   bars(5,.109,z=>b(0,y,z,1,.089,.099,tan,W))
  }else{
   if(desk&&v===2)for(let a of sides){b(.41*a,.039,0,.076,.068,.786,iron,M);b(.41*a,.469,0,.067,.844,.109,steel,M)}
   else legs(.399,y,.374,pool?.114:.063,grill?iron:c,grill?M:W)
   b(0,y,0,1,.088,1,c,mat,.019)
   if(desk&&v===4){
    b(0,.453,0,.93,.81,.833,iron,M,.017)
    b(-.128,.979,0,.714,.031,.818,black,R)
    for(let a of sides)b(-.129,1.001,.396*a,.711,.059,.048,steel,M)
    b(.379,1.035,0,.167,.133,.566,white,P,.021)
    b(.416,1.141,-.143,.105,.176,.054,dark)
    b(.41,1.223,-.143,.161,.119,.068,iron,M)
    front(.408,1.224,-.102,.136,.084,U)
    bars(4,.039,x=>b(.368+x,1.109,.131,.029,.019,.127,dark))
   }else if(desk||v===3||mirror){
    bars(desk&&v===1?2:1,.618,x=>{
     const xx=x||(desk?.316:0),n=desk&&v===1?3:1
     bars(n,.249,(j,i)=>{
      const yy=y-(mirror?.093:.158)-i*.249
      b(xx,yy,0,desk?.314:.81,mirror?.104:.229,.818,c,W,.011);pull(xx,yy,.419,.12,.029)
     })
    })
    if(desk&&v===3){b(0,.524,-.418,.978,.905,.071,walnut,W);b(0,.978,-.343,1,.069,.317,white)}
   }
   if(mirror){b(0,.735,-.38,.769,.513,.074,walnut,W,.029);front(0,.739,-.337,.689,.441,G)}
   if(pool){
    b(0,.958,0,.909,.042,.86,teal,F)
    for(let a of sides)bars(3,.442,x=>cy(x,.979,a*.423,.053,.028,.092,black))
    for(let i=0;i<5;i++)o(.19+i%2*.024,.999,(i-2)*.047,.024,.067,.044,[white,red,blue,gold,orange][i])
   }
   if(ping){b(0,.94,0,.012,.151,1,cream,F);b(0,.887,0,1,.009,.018,white)}
   if(market){
    for(let a of sides)b(.44*a,.699,-.312,.034,.578,.071,c,W)
    bars(9,.116,(x,i)=>b(x,.916,0,.116,.088,1.014,i%2?cream:red,F,0,.143))
   }
   if(grill){
    pad(0,.775,0,.798,.38,.946,iron,M)
    b(0,.571,.471,.819,.179,.091,steel,M)
    knobs(4,0,.584,.536,.091);pull(0,.787,.494,.476)
    axle(.354,.102,.386,.165,.203,.089)
   }
  }
 }else if(k==='cab'||k==='file'||k==='rack'){
  let file=k==='file',rack=k==='rack',glass=k==='cab'&&[3,8,10].includes(v),drawer=file||(!rack&&[1,4,5,6,7].includes(v))
  const c=file?[iron,mint,cream,blue,brick,orange][v]:rack?iron:[tan,walnut,oak,walnut,cream,oak,mint,walnut,oak,cream,iron][v],t=file||rack?M:W
  let n=file?[4,2,3,1,7,1][v]:rack?[4,3,5,1,3][v]:[5,2,1,4,5,3,2,2,4,3,2][v]
  let cols=file?(v===3?3:1):v===1&&!rack?3:v===9?4:v===5||v===2&&!rack?2:1
  if(file&&v===4)for(let a of sides)axle(.377*a,.035,.402,.087,.098,.084)
  for(let a of sides){
   b(.47*a,.514,-.418,.055,.961,.098,c,t)
   b(.47*a,.514,.427,.055,.961,.088,c,t)
   if(!rack)b(.468*a,.508,0,.057,.974,.887,c,t)
   else if(v===3)rod(.47*a,.034,-.422,.47*a,.977,.429,.029,steel)
  }
  if(!rack)b(0,.511,-.459,.955,.945,.054,c,t)
  for(let i=0;i<=n;i++)b(0,.075+.893*i/n,0,1,.037,.964,rack?v===1||v===4?oak:orange:c,rack&&(v===1||v===4)?W:t)
  if(rack&&v===3){
   rod(-.496,.959,0,.496,.959,0,.027,steel)
   bars(8,.108,(x,i)=>{b(x,.757,0,.077,.343,.492,[navy,cream,teal,gold][i%4],F,.021);b(x,.925,0,.012,.063,.021,steel)})
  }else bars(cols,.89/cols,x=>bars(n,.894/n,(u,j)=>{
   const y=.521+u,w=.869/cols,h=.886/n
   if(drawer||glass||k==='cab'&&v===2){
    b(x,y,.457,w,h-.009,.047,c,t,.009)
    if(glass)front(x,y,.487,w-.071,h-.036,G)
    else if(file&&v===3){grille(x,.841,.487,.181,.071);pull(x+.078,.456,.495,.032,.084)}
    else if(v===2&&k==='cab')pull(x+Math.sign(x)*-.149,.514,.489,.025,.153)
    else{pull(x,y,.495,w*.31,Math.min(.032,h*.21),file?dark:steel);if(file&&v===0)front(x,y+.053,.487,.241,.036,L)}
   }else if(rack&&v===1){
    bars(3,.282,(px,i)=>{
     cy(px,y-.078,.007,.127,.117,.238,(i+j)%2?0xc56842:cream,K,'y',1.354,12)
     cy(px,y-.026,.007,.183,.027,.343,oak,W,'y',1,12)
     for(let a of sides)o(px+a*.04,y+.031,.035,.093,.112,.159,a===1?green:0x296b4b,F,0,0,-.603*a)
     o(px,y+.059,-.064,.112,.123,.185,(j+i)%2?green:0x65ab4b,F,-.46)
    })
   }else if(k==='cab'&&v===0||rack&&v!==3){
    const count=rack?6:9
    bars(count,w*.901/count,(p,i)=>{
     const size=h*(.623+.2*Math.sin(i+2*j)),cl=[teal,tan,cream,brick,mint,gold][(i+j)%6]
     if(rack&&v===4){
      o(x+p,y-h*.22,.165,.13,.13,.182,(i+j)%2?red:green)
      o(x+p,y-h*.197,-.137,.127,.127,.183,(i+j)%2?orange:lemon)
      b(x+p,y-h*.33,.349,.14,.069,.038,tan,W)
     }
     else if(rack&&v===0){
      b(x+p,y-h*.421+size/2,.1,w*.941/count,size,.681,cl,K)
      front(x+p,y-.018,.446,.087,.073,L)
     }
     else {b(x+p,y-h*.421+size/2,.1,w*.807/count,size,.52,cl,K);b(x+p,y-h*.287,.364,w*.668/count,.017,.011,cream)}
    })
   }else if(cols>1)b(x+w/2,y,0,.026,h,.92,c,W)
  }))
 }else if(k==='lamp'){
  cy(0,.031,0,.678,.064,.678,v===2?orange:iron,M,'y',.873)
  cy(0,.411,0,v===2?.193:.084,.741,v===2?.193:.084,v===2?orange:steel,M)
  if(v===1)o(0,.304,0,.582,.494,.582,blue)
  if(v===2){for(let a of sides)rod(0,.218,0,a*.469,.029,0,.037,dark);cy(0,.802,0,.491,.309,.491,orange);o(0,.942,0,.486,.114,.486,lemon)}
  else if(v===3){cy(0,.308,0,.431,.575,.431,steel,M);cy(0,.849,0,.362,.201,.362,orange,V);cy(0,.957,0,.996,.086,.996,steel,M,'y',.163)}
  else {cy(0,.808,0,.996,.369,.996,cream,F,'y',.629);cy(0,.636,0,1,.019,1,tan,W)}

 // Instruments and sound equipment.
 }else if(k==='piano'){
  let c=v===1?walnut:black,t=v===1?W:P
  if(v===0){
   const corners=[[-.472,.312],[-.473,-.281],[-.438,-.394],[-.35,-.478],[-.221,-.493],[-.101,-.469],[.041,-.338],[.164,-.187],[.224,-.139],[.384,-.091],[.446,-.036],[.477,.059],[.477,.312]]
   const body=new T.Shape(corners.map(([x,z])=>new T.Vector2(x,-z)))
   for(let [y,h,cl] of [[.677,.264,c],[.943,.014,gold],[.958,.039,c]]){
    const g=new T.ExtrudeGeometry(body,{depth:h,bevelThickness:.004,bevelSize:.008,bevelSegments:2})
    g.deleteAttribute('uv');g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2))
    piece(g,0,y,0,1,1,1,cl,t,-q)
   }
   for(let [x,z] of [[-.387,.284],[.387,.284],[-.203,-.359]]){
    cy(x,.037,z,.064,.071,.068,gold,M)
    cy(x,.379,z,.034,.627,.034,c,t,'y',2.16,8)
    b(x,.662,z,.093,.063,.091,c)
   }
   for(let a of sides)b(.051*a,.425,.149,.024,.519,.037,c)
   b(0,.149,.194,.192,.061,.076,c)
   bars(3,.046,x=>b(x,.095,.243,.018,.024,.094,gold,M))
  }else if(v===1){
   b(0,.509,-.187,.972,.957,.583,c,W,.031)
   b(0,.983,-.184,1,.037,.632,walnut,W)
   b(0,.219,.031,.929,.412,.482,walnut,W)
   for(let a of sides)b(.441*a,.292,.367,.052,.507,.091,oak,W)
   bars(3,.046,x=>b(x,.061,.322,.027,.025,.137,gold,M))
  }else{
   if(v===3)for(let a of sides)for(let s of sides)rod(.412*a,0,.378*s,-.412*a,.79,.378*s,.037,iron)
   b(0,v===2?.555:.857,-.139,.987,v===2?.71:.277,.723,dark,P,.047)
   b(0,v===2?.237:.811,.192,.989,v===2?.241:.149,.514,dark,P,.034)
   b(0,v===2?.916:1,-.168,.209,.021,.32,white,U)
   for(let a of sides)bars(7,.031,(x,i)=>cy(x+a*.283,v===2?.94:1.008,-.101,.022,v===2?.115:.034,.061,[red,white,steel,iron][i%4],M))
   if(v===2)for(let a of sides)b(a*.263,.917,-.336,.381,.016,.213,iron,V)
  }
  let y=[.603,.516,.396,.844][v]
  b(0,y,.326,1,.149,.337,c,t,.019)
  bars(3,.296,x=>b(x,y+.087,.381,.296,.021,.216,white,N))
  // Individual keys give a clear pattern even at the sharpest viewing angle.
  bars(28,.0315,(x,i)=>{if(i%7!==2&&i%7!==6)b(x+.0157,y+.115,.331,.018,.032,.105,black)})
  for(let a of sides)b(.472*a,y+.094,.362,.055,.102,.258,c,t,.011)
  if(v<=1)b(0,y+.168,.318,.126,.024,.013,gold,M)
 }else if(k==='horn'){
  b(0,.486,0,.969,.917,.91,v===2?oak:dark,v===2?W:R,.043)
  grille(0,.487,.459,.89,.84)
  let n=[1,2,1,2][v],r=[.689,.552,.708,.397][v]
  bars(n,v===3?.509:.402,(u,i)=>{
   let x=v===3?u:0,y=v===3?.456:v===1?.451+u:.378
   cy(x,y,.481,r,r*item.w/item.h,.051,iron,M,'z')
   ring(x,y,.522,r*.951,r*.951*item.w/item.h,.027,black,R,'z')
   cy(x,y,.512,r*.721,r*.721*item.w/item.h,.05,dark,R,'z',.421)
   o(x,y,.536,r*.311,r*.311*item.w/item.h,.04,v===3?gold:iron,M)
  })
  if(!v)light(0,.786,.49,.143,dark)
  if(v===2||v===3){knobs(6,0,.851,.49,.068);handle(0,.933,0,.56,.131,.132)}
  if(v===3){
   front(0,.483,.537,.158,.267,U);front(0,.724,.499,.497,.071,U)
   rod(.336,.897,-.298,.46,1.35,-.33,.012,steel)
  }
  feet()
 }else if(k==='tin'){
  if(v===3){
   cy(0,.5,0,1,.91,1,white,A)
   for(let a of sides)cy(0,.505+a*.454,0,.942,.091,.942,steel,M)
   ring(0,1.002,0,.923,.026,.923,steel,M,'y',.061);ring(0,1.009,0,.168,.024,.319,iron,M,'y',.224)
  }else{
   cy(0,.497,0,v===2?.621:.949,.891,v===2?.621:.949,v?oak:red,v?W:M,'y',v===2?1.55:1)
   for(let a of sides)cy(0,.498+a*.43,0,v===2&&a<0?.668:1,.125,v===2&&a<0?.668:1,steel,M)
   cy(0,.996,0,.921,.014,.921,cream,F)
   for(let j=0;j<10;j++){
    const x=Math.cos(j*pi/5)*.48,z=Math.sin(j*pi/5)*.48
    rod(x*(v===2?.751:1),v===2?.341:.125,z*(v===2?.751:1),x,.909,z,.033,steel)
   }
  }
 }else if(k==='guitar'){
  const acoustic=v!==1,c=v===1?red:v===2?oak:v===3?walnut:tan
  for(let [x,w,h] of [[-.313,.37,.966],[-.119,.266,.772]]){o(x,.49,0,w,h,.756,c,W);cy(x,.498,.179,w*.98,h*.948,.381,c,W,'z')}
  b(.169,.498,.237,.626,.167,.202,walnut,W,.026)
  b(.451,.497,.249,.142,.241,.21,c,W,.053)
  if(acoustic){cy(-.141,.494,.378,.132,.311,.021,black,P,'z');ring(-.141,.494,.399,.146,.372,.021,cream,W,'z',.074)}
  else bars(2,.079,x=>b(x-.167,.511,.381,.046,.263,.038,white))
  b(-.347,.499,.381,.053,.301,.037,walnut,W)
  bars(12,.039,x=>b(.143+x,.5,.343,.004,.147,.018,steel,M))
  bars(v>=2?4:6,.022,y=>rod(-.341,.498+y,.412,.443,.498+y,.389,.004,steel))
  for(let a of sides)bars(3,.039,x=>cy(.447+x,.496+.131*a,.261,.023,.095,.046,steel,M))
  if(v>=2)rod(-.449,.493,0,-.64,.493,0,.022,steel)
 }else if(k==='bike'||k==='cycle'){
  const pedal=k==='cycle'||v===1||v===2,station=k==='cycle',scoot=v===3,chop=v===4,dirt=v===5
  const c=station?red:[0xe8361c,teal,gold,mint,black,orange][v],wx=pedal?.36:chop?.286:.318,wy=wx*item.w/item.h
  const height=wy*.5,z=pedal?.088:.171,frontX=chop?.36:.325
  if(!station)wheel(-.321,height,0,wx,wy,pedal?.106:.348,pedal||dirt)
  wheel(frontX,height,0,wx,wy,pedal?.089:.281,pedal||dirt)
  if(station){b(0,.081,0,1,.082,.137,dark,M);for(let a of sides)b(.407*a,.041,0,.068,.081,1,steel,M)}
  for(let a of sides){
   rod(-.321,height,a*z,-.035,.295,z*a,pedal?.022:.042,iron)
   rod(frontX,height,a*z,.163,.833,a*z,pedal?.018:.038,steel)
   rod(frontX,height,a*z,frontX-.071,.514,a*z,pedal?.021:.042,iron)
   rod(.16,.811,a*z,.116,.924,.442*a,.021,steel)
   rod(.116,.924,.331*a,.116,.924,.5*a,.047,dark,R)
  }
  rod(-.131,.699,0,-.037,.275,0,.031,c,P)
  rod(-.026,.255,0,.178,.702,0,.034,c,P)
  if(pedal){
   rod(-.321,height,0,-.13,.713,0,.017,c,P)
   rod(-.121,.657,0,.179,.707,0,.025,c,P)
   rod(-.131,.679,0,-.147,.823,0,.018,iron)
   pad(-.157,.819,0,.139,.069,.241,black,R)
   cy(-.037,.292,0,.116,.179,.114,iron,M,'z')
   for(let a of sides){rod(-.038,.295,.112*a,-.038+.071*a,.296+.051*a,.132*a,.019,steel);b(-.038+.071*a,.295+.051*a,.241*a,.043,.027,.189,dark,R)}
   if(v===2){
    pad(-.327,.616,0,.218,.023,.157,gold,P,0,0,.132)
    rod(.271,.477,0,.221,.659,0,.051,iron)
    rod(-.138,.564,0,.078,.497,0,.031,iron)
    cy(.074,.489,0,.053,.061,.089,red,P,'z')
   }
  }else{
   pad(-.193,.683,0,.298,.133,.502,black,R,0,0,-.109)
   if(scoot){o(-.229,.491,0,.396,.324,.637,c);b(.141,.563,0,.081,.644,.584,c,P,.031,0,0,-.263)}
   else{
    o(.03,.682,0,.294,.272,.614,c,P,0,0,.179)
    cy(.064,.817,0,.074,.031,.181,steel,M)
    for(let a of sides){
     b(-.029,.443,.155*a,.209,.262,.217,iron,M,.043,0,0,.38*a)
     for(let j=0;j<4;j++)b(-.031,.376+j*.043,.165*a,.226,.022,.264,steel,M)
     rod(-.359,.351,.286*a,-.111,.22,.299*a,.069,steel)
     rod(-.113,.223,.298*a,.076,.367,.241*a,.044,steel)
     cy(-.04,.36,.288*a,.121,.211,.08,dark,M,'z')
    }
    pad(-.331,.636,0,.211,.044,.382,c,P,0,0,.247)
    if(chop){
     rod(-.251,.697,0,-.39,.983,0,.023,steel)
     pad(-.371,.917,0,.041,.189,.417,black,R,0,0,.52)
     for(let a of sides)rod(-.409,.253,.361*a,-.067,.227,.361*a,.091,steel)
    }
    if(dirt){
     b(.251,.749,0,.039,.242,.389,white,P,.017,0,0,.153)
     b(-.036,.646,.319,.128,.153,.027,white,P,.012,0,0,-.211)
     b(-.036,.646,.334,.023,.119,.018,black)
    }
   }
   cy(.238,.778,0,.082,.198,.29,iron,M,'x');cy(.284,.778,0,.033,.164,.233,cream,P,'x')
   pad(.316,height*2.037,0,.211,.051,.34,c,P,0,0,-.122)
   for(let a of sides){
    rod(.144,.888,.282*a,.173,.992,.421*a,.015,iron)
    o(.174,.993,.428*a,.038,.087,.142,dark)
   }
  }


 // Games, sporting goods and parade floats.
 }else if(k==='ball'){
  const c=[0x643099,0xe87421,white,blue,lemon,0xceef37,0x277fc6,steel][v]
  o(0,.5,0,1,1,1,c,v===7?M:v===1||v===5?R:P)
  if(!v)for(let [x,y,z] of [[-.121,.582,.48],[.052,.591,.49],[-.036,.428,.49]])o(x,y,z,.104,.106,.048,black)
  if(v===1||v===5){
   const line=v===1?black:white
   if(v===1){ring(0,.5,0,1.016,1.016,.027,line,R,'z',.032);ring(0,.5,0,1.016,.026,1.016,line,R,'y',.03)}
   for(let a of sides)ring(.292*a,.5,0,.034,.849,.849,line,R,'x',.039)
  }
  if(v===2){
   for(let a of sides)for(let j=0;j<5;j++){
    const theta=j*2*pi/5+a*.337
    let x=.394*Math.sin(theta),z=.394*Math.cos(theta),y=.294*a
    const g=proto('patch',()=>new T.CylinderGeometry(.133,.133,.011,5))
    piece(g,x,.5+y,z,1,1,1,black,R,new T.Quaternion().setFromUnitVectors(V3(0,1,0),V3(x,y,z).normalize()))
   }
   for(let a of sides)cy(0,.5+.488*a,0,.249,.041,.249,black,R,'y',1,5)
  }
  if(v===3||v===7)bars(v===7?13:7,v===7?.067:.11,y=>{
   const r=2*Math.sqrt(.25-y*y)
   ring(0,.5+y,0,r,.015,r,v===7?iron:navy,M,'y',.019)
  })
  if(v===4){
   for(let j=0;j<8;j++)piece(new T.SphereGeometry(.506,8,12,j*pi/4,pi/4),0,.5,0,1,1,1,[red,white,sky,orange][j%4])
   cy(0,.994,0,.307,.027,.307,white)
  }
  if(v===6){
   for(let j=0;j<15;j++){
    const a=j*2*pi/7,y=Math.sin(j*1.159)*.327,r=Math.sqrt(.224-y*y)
    o(Math.cos(a)*r,.5+y,Math.sin(a)*r,.179,.224,.099,j%2?green:0x95ac4c,K,0,Math.PI/2-a,-.412)
   }
   for(let a of sides)o(0,.506+a*.457,0,.459,.096,.429,white)
  }
  if(v===7)for(let j=0;j<12;j++)piece(proto('globe',()=>new T.TorusGeometry(.5,.005,3,18)),0,.5,0,1,1,1,iron,M,0,j*pi/12)
 }else if(k==='board'){
  const hoop=v===2,goal=v===3,target=v===4,easel=v===1||v===5
  if(hoop){
   b(0,.049,0,.667,.092,.984,dark,R,.034)
   cy(0,.493,-.241,.089,.967,.071,iron,M)
   b(0,.861,-.141,1,.279,.049,white)
   b(0,.801,-.11,.461,.129,.034,red);b(0,.809,-.09,.414,.111,.026,white)
   ring(0,.739,.147,.41,.013,.389,orange,P,'y',.051)
   for(let j=0;j<10;j++){
    const x=.186*Math.cos(j*pi/5),z=.185*Math.sin(j*pi/5)
    rod(x,.739,.147+z,x*.719,.594,.147+z*.719,.01,white)
   }
  }else if(goal){
   for(let a of sides){
    rod(.478*a,.012,.446,.478*a,.966,.446,.04,red)
    rod(.478*a,.022,-.461,.478*a,.966,.446,.027,iron)
    rod(.478*a,.022,-.461,.478*a,.024,.446,.03,red)
   }
   rod(-.493,.973,.446,.493,.973,.446,.041,red)
   bars(11,.083,x=>rod(x,.011,-.449,x,.958,.434,.009,white))
   bars(7,.123,y=>rod(-.461,.483+y,y-.027,.461,.483+y,y-.027,.008,white))
  }else if(target){
   for(let a of sides)rod(.357*a,0,.419,.029*a,.871,0,.061,oak,W)
   rod(0,0,-.438,0,.847,0,.057,oak,W)
   for(let j=0;j<5;j++){let r=1-j*.184;cy(0,.696,.092+j*.057,r,r*.584,.098,[white,dark,blue,red,lemon][j],P,'z')}
  }else{
   for(let a of sides)for(let s of sides)rod(.431*a,.01,.46*s,.431*a,.963,easel?0:.012,.041,v===5?oak:iron)
   b(0,.572,.222,.972,.821,.077,v===5?oak:steel,v===5?W:M,0,.317)
   b(0,.572,.269,.907,.764,.017,v===5?dark:white,P,0,.317)
   bars(5,.087,(y,j)=>b(0,.602+y,.298+y*.313,[.6,.364,.581,.707,.492][j],.024,.014,v===5?cream:j===4?red:blue))
   if(!v)for(let a of sides)axle(.429*a,.031,.417,.073,.077,.137)
  }
 }else if(k==='dumb'){
  cy(0,.5,0,1,.123,.123,steel,M,'x')
  for(let a of sides){
   cy(a*.344,.5,0,v?.143:.176,.998,.998,v?blue:tyre,R,'x',1,v?18:8)
   cy(a*.424,.5,0,.041,.598,.598,iron,M,'x')
   cy(a*.441,.5,0,.042,.242,.242,steel,M,'x')
  }
 }else if(k==='bench'){
  if(!v){
   pad(0,.42,0,1,.147,.579,red,F)
   for(let a of sides){
    b(.369*a,.201,0,.077,.386,.146,steel,M)
    b(.369*a,.031,0,.101,.051,1,steel,M)
    b(-.317,.516,.43*a,.048,.934,.089,iron,M)
   }
   rod(-.287,.88,-.52,-.287,.88,.52,.04,steel)
  }else if(v===1){
   pad(0,.113,0,.961,.163,.968,iron,P)
   b(0,.201,0,.919,.063,.741,black,R)
   for(let a of sides){
    rod(.339,.161,a*.403,.229,.891,a*.411,.058,steel)
    rod(.227,.846,a*.419,.019,.719,a*.418,.044,dark)
   }
   b(.237,.918,0,.154,.134,.882,dark,P,.027)
   b(.175,.936,0,.028,.087,.46,white,U)
  }else{
   for(let a of sides){
    b(-.081,.277,.449*a,.831,.067,.071,iron,M)
    rod(.121,.265,.431*a,.412,.961,.431*a,.051,iron)
    for(let s of sides)rod(.167*s,0,.427*a,.126*s,.251,.417*a,.049,steel)
   }
   bars(7,.081,x=>b(x-.16,.324,0,.068,.061,.818,tan,W))
   pad(.289,.651,0,.433,.081,.862,teal,F,0,0,1.146)
  }
 }else if(k==='deck'){
  const c=[orange,blue,cream][v]
  if(!v)for(let a of sides)axle(.329*a,.211,.398,.086,.421,.178)
  if(v===2){o(0,.572,0,1,.639,.994,c);b(0,.896,0,.812,.042,.106,orange);b(-.349,.224,0,.076,.441,.061,blue)}
  else{
   b(0,.591,0,.834,.217,.978,c,P,.079)
   for(let a of sides)b(.434*a,.676,0,.152,.189,.942,c,P,.058,0,0,.901*a)
   if(v===1)for(let a of sides)b(.187*a,.811,0,.089,.411,.701,black,R,.043,0,.266*a)
   else b(0,.706,0,.836,.068,.951,dark,R)
  }
 }else if(k==='bear'||k==='duck'){
  if(k==='bear'){
   let c=v===2?white:v?cream:0xc18343,d=v===2?black:c
   o(0,.379,0,.62,.598,.719,c,F)
   o(0,.362,.278,.399,.391,.316,cream,F)
   for(let a of sides){
    o(.361*a,.381,.063,.231,.412,.349,d,F,0,0,.388*a)
    o(.209*a,.133,.243,.341,.269,.54,d,F)
    o(.207*a,.131,.457,.211,.196,.113,cream,F)
    o(.219*a,.903,-.065,.196,v===1?.529:.197,.198,d,F,0,0,-.273*a)
    o(.219*a,.912,.013,.138,v===1?.427:.122,.086,v===2?black:pink,F,0,0,-.271*a)
   }
   o(0,.709,0,.643,.471,.732,c,F)
   o(0,.657,.326,.352,.184,.246,cream,F);o(0,.702,.443,.118,.071,.071,black)
   for(let a of sides){
    if(v===2)o(.124*a,.751,.317,.169,.166,.097,black,F)
    o(.118*a,.749,.346,.069,.067,.071,black);o(.131*a,.766,.374,.023,.023,.019,white)
    o(.053*a,.511,.312,.129,.086,.091,red,F,0,0,.479*a)
   }
  }else{
   o(0,.332,0,.981,.632,.883,lemon);o(0,.707,.139,.656,.62,.609,lemon)
   o(0,.683,.429,.499,.109,.264,orange);o(0,.629,.42,.443,.086,.212,orange)
   for(let a of sides){o(.407*a,.343,0,.226,.353,.596,gold,P,-.319);o(.187*a,.776,.383,.067,.076,.061,black);o(.197*a,.788,.409,.016,.021,.021,white)}
   o(0,.448,-.384,.414,.239,.403,lemon,P,.509)
  }
 }else if(k==='cake'){
  if(!v){
   for(let j=0;j<3;j++){
    const w=1-j*.229
    cy(0,.149+j*.277,0,w,.288,w,cream,F)
    cy(0,.073+j*.277,0,w+.013,.057,w+.013,pink,F)
    ring(0,.286+j*.277,0,w+.021,.064,w+.021,white,P,'y',.071)
   }
   for(let a of sides)o(.067*a,.916,0,.143,.199,.139,red,P,0,0,-a*.619)
  }else if(v===1){
   o(0,.239,0,.959,.441,.971,tan,K)
   cy(0,.386,0,.969,.184,.969,walnut,K)
   b(0,.493,0,.836,.051,.826,lemon,P,.023,0,.321)
   cy(0,.546,0,.916,.071,.916,red)
   for(let j=0;j<11;j++)o(.394*Math.cos(j*2*pi/11),.607,.394*Math.sin(j*2*pi/11),.259,.161,.263,green)
   o(0,.743,0,.952,.527,.961,tan,K)
   for(let j=0;j<12;j++)o(.237*Math.cos(j*pi/6),.973,.238*Math.sin(j*pi/6),.047,.031,.031,cream)
  }else{
   ring(0,.403,0,1,.806,1,tan,P,'y',.349)
   ring(0,.624,0,.974,.713,.974,pink,P,'y',.336)
   for(let j=0;j<22;j++)b(.317*Math.cos(j*.286),.981,.317*Math.sin(j*.286),.063,.037,.019,[teal,lemon,white,red][j%4],P,.009,0,j)
  }
 }else if(k==='dice'){
  b(0,.494,0,.98,.98,.98,v?red:cream,v?K:F,v?.024:.081)
  if(!v){
   for(let a of sides){
    for(let s of sides)for(let r of sides)cy(.249*s,.491+.247*r,.488*a,.166,.166,.023,black,P,'z')
    if(a<0)cy(0,.491,.488*a,.166,.166,.023,black,P,'z')
    cy(0,.494+.489*a,0,.166,.024,.166,black)
    if(a>0)for(let s of sides)cy(.254*s,.982,.254*s,.166,.023,.166,black)
    for(let s of sides)cy(.489*a,.494+.251*s,.252*s,.021,.166,.166,black,P,'x')
    if(a<0)for(let s of sides)for(let r of sides)cy(.489*a,.494+.254*s,r*.247,.023,.166,.166,black,P,'x')
   }
  }else{
   b(0,.498,0,.193,1.014,1.015,gold,F)
   b(0,.497,0,1.009,1.018,.193,gold,F)
   for(let a of sides)ring(.151*a,1.121,0,.375,.239,.121,gold,F)
  }


 // Outdoor furniture, garden objects and small structures.
 }else if(k==='pot'){
  if(v===5){
   cy(0,.428,0,.868,.84,.868,oak,W,'y',1.109)
   for(let y of [.103,.709])cy(0,y,0,.966,.067,.966,iron,M)
   ring(0,.899,0,1,.199,1,cream,P,'y',.139)
   cy(0,.897,0,.738,.015,.738,0x4ab9c7)
   for(let j=0;j<12;j++)o(.244*Math.cos(j*2*pi/12),.912,.244*Math.sin(j*2*pi/12),.042,.029,.042,sky)
  }else if(v===3||v===4){
   cy(0,.048,0,.73,.094,.73,0xabaaaa,K,'y',.741)
   cy(0,.479,0,.229,.809,.229,0xb7aea0,K,'y',.676)
   let tiers=v===4?3:1
   bars(tiers,.262,(y,i)=>{
    const h=y+(tiers>1?.647:.879),w=1-i*.273
    cy(0,h,0,w*.538,.134,w*.538,0xd2c6b6,K,'y',1.818)
    ring(0,h+.079,0,w,.071,w,0xc7beb1,K,'y',.082)
    cy(0,h+.069,0,w*.831,.014,w*.831,sky)
   })
  }else{
   const h=v===2?.388:.958,c=v===1?cream:0xd16e45
   cy(0,h*.474,0,.646,h*.901,.646,c,K,'y',1.37)
   if(v===1){o(0,.461,0,.988,.583,.988,cream,P);cy(0,.782,0,.594,.223,.594,tan,P,'y',.96)}
   cy(0,h*.927,0,.973,h*.18,.973,c,P)
   cy(0,h*1.023,0,.808,.014,.808,walnut,K)
   if(v===2){
    cy(0,.563,0,.097,.45,.097,walnut,W)
    o(0,.801,0,.793,.394,.792,green,F)
    for(let j=0;j<7;j++){let a=j*pi*2/7;o(.29*Math.cos(a),.744+.073*Math.sin(a*3),.299*Math.sin(a),.403,.214,.404,j%2?0x679657:0x488041,F)}
   }
  }
 }else if(k==='shed'){
  const booth=v===4,tent=v===2,portable=v===3
  if(portable){
   b(0,.483,0,.959,.931,.952,teal,P,.086)
   b(0,.953,0,1,.119,1,white,P,.057)
   b(0,.464,.469,.774,.846,.079,iron,M,.029)
   b(0,.466,.495,.744,.822,.047,teal,P,.021)
   grille(0,.814,.522,.527,.055)
   pull(.264,.449,.539,.046,.086)
   for(let a of sides)bars(4,.204,z=>b(a*.474,.442,z,.046,.784,.123,teal,P,.019))
  }else{
   const pitch=tent?.929:booth?.21:.316,y=1-pitch
   if(!tent){
    b(0,y/2,0,.917,y,.89,booth?red:v?brick:0xbd8348,W)
    if(booth){
     b(0,.544,.449,.763,.369,.058,navy)
     b(0,.36,.499,.987,.044,.211,cream,W)
     bars(6,.148,(x,i)=>b(x,.154,.456,.078,.268,.022,cream))
     bars(4,.161,(x,i)=>o(x,.402,.52,.126,.121,.146,[teal,orange,pink,lemon][i]))
    }else{
     bars(9,.093,x=>b(x,y*.478,.448,.081,y*.926,.043,v?brick:oak,W))
     b(0,y*.468,.482,v?.437:.584,y*.898,.034,v?black:tan,W)
     if(v)cy(0,y*.728,.49,.442,.344,.033,black,P,'z')
     else{
      b(0,y*.449,.504,.016,.606,.021,walnut,W)
      for(let a of sides){b(.158*a,y*.434,.511,.391,.038,.034,walnut,W,0,0,0,a*.907);b(.451*a,.366,.464,.043,.742,.077,cream,W)}
     }
    }
   }
   poly([[-.469,y],[.469,y],[0,1]],-.441,.891,tent?orange:booth?lemon:tan,tent?F:W)
   if(tent)poly([[-.243,.083],[.168,.083],[0,.763]],.464,.023,navy,F)
   for(let a of sides){
    b(.253*a,1-pitch*.511,0,Math.hypot(.546,pitch),.049,1,tent?orange:booth?red:iron,tent?F:V,0,0,0,-a*Math.atan2(pitch,.507))
    if(tent)rod(0,.988,a*.487,.46,.066,a*.487,.023,dark)
   }
  }
 }else if(k==='boat'){
  const c=v===2?walnut:v===1?orange:mint
  poly([[-.487,.901],[-.348,.083],[.319,.083],[.489,.891],[.341,.621],[-.347,.621]],-.288,.576,c,W)
  for(let a of sides){
   b(0,.431,.381*a,.714,.514,.175,c,W,.078)
   b(0,.711,.412*a,.754,.084,.091,v===1?lemon:cream,W,.031)
   b(a*.388,.478,0,.128,.766,.714,c,W,.064,0,0,-.313*a)
  }
  if(v===1){
   o(0,.719,0,.981,.322,.961,orange)
   o(0,.829,0,.339,.179,.663,dark,R)
  }else{
   bars(3,.214,x=>b(x,.522,0,.074,.068,.747,tan,W))
   if(v===2){
    b(0,1.113,0,.032,1.771,.051,walnut,W)
    b(.037,1.49,0,.233,.717,.058,cream,F,.021)
    b(.096,1.927,0,.231,.151,.041,red,F)
    for(let a of sides)bars(4,.146,x=>cy(x,.411,.469*a,.076,.142,.044,black,P,'z'))
   }
  }
 }else if(k==='pallet'){
  for(let a of sides)bars(3,.402,x=>b(x,.082,.401*a,.149,.109,.121,oak,W))
  bars(3,.402,x=>b(x,.036,0,.132,.067,1,tan,W))
  bars(7,.144,z=>b(0,.146,z,1,.066,.116,tan,W))
  if(v){
   let cols=[1,1,4,3,2,1,2][v],rows=[1,6,7,4,4,7,4][v],depth=[1,6,2,2,1,1,2][v]
   bars(rows,.789/rows,(y,i)=>bars(cols,.953/cols,(x,j)=>bars(depth,.966/depth,(z,l)=>{
    const c=[oak,i%2?tan:oak,(i+j+l)%2?brick:0xbd6035,0xaaa59b,cream,tan,0x90867a][v]
    const detail=[0,W,K,K,F,W,K][v]
    if(v===4)pad(x,.576+y,z,.479,.209,.925,c,detail,.052*(j-i%2))
    else b(x,.576+y,z,.939/cols,.733/rows,.942/depth,c,detail)
    if(v===3&&i===rows-1)for(let a of sides)b(x+a*.066,.972,z,.09,.015,.309,dark,R)
   })))
   for(let a of sides)b(.318*a,.55,0,.033,.878,1,iron,M)
  }
 }else if(k==='beam'||k==='pipe'){
  if(k==='pipe'||v===1){
   let n=v===1?3:1,c=k==='beam'?iron:v===2?steel:0xbaaf9e
   bars(n,.322,y=>bars(n,.322,z=>{
    const r=.989/n
    cy(0,.501+y,z,.981,r,r,c,v?M:K,'x',1,n===1?24:12)
    for(let a of sides)cy(.494*a,.501+y,z,.016,r*.767,r*.767,black,P,'x',1,n===1?24:12)
   }))
   if(v===1)for(let a of sides)b(a*.334,.501,0,.027,1,1,iron,M)
  }else if(!v){
   for(let a of sides)b(0,.499+a*.437,0,1,.125,1,iron,M)
   b(0,.5,0,1,.882,.111,iron,M)
  }else if(v===2){
   bars(3,.323,y=>bars(3,.326,(z,j)=>b(0,.5+y,z,1,.295,.312,j%2?oak:tan,W)))
   for(let a of sides)b(.284*a,.49,0,.034,1,1,iron,M)
  }else{
   for(let a of sides)b(0,.499,.437*a,1,.791,.119,v===3?orange:blue,M)
   bars(v===3?9:4,v===3?.106:.291,x=>b(x,.509,0,.026,.243,.861,steel,M))
   if(v===4)for(let a of sides)rod(-.433,.561,.399*a,.433,.561,-.399*a,.033,steel)
  }
 }else if(k==='barrier'||k==='cone'){
  if(k==='cone'){
   if(!v){
    b(0,.059,0,1,.112,1,dark,R,.052)
    cy(0,.539,0,.791,.922,.791,orange,P,'y',.173)
    cy(0,.573,0,.519,.141,.519,white,P,'y',.809)
    cy(0,.808,0,.323,.108,.323,white,P,'y',.769)
    cy(0,1.004,0,.103,.011,.103,black,R)
   }else if(v===1){
    cy(0,.352,0,.044,.664,.044,0xeeab54,K,'y',17.74)
    for(let y of [.298,.449,.566,.641])cy(0,y,0,y*1.066,.026,y*1.066,tan,W)
    o(0,.753,0,.984,.486,.984,pink,F)
    o(.049,.937,-.059,.249,.147,.252,red)
   }else{
    cy(0,.484,0,.559,.671,.559,white)
    cy(0,.877,0,.598,.317,.598,red,P,'y',.039)
    light(0,.561,.261,.191,sky)
    for(let a of sides)b(.314*a,.192,0,.217,.412,.181,red,P,.05,0,0,.411*a)
    cy(0,.067,0,.471,.138,.471,iron,M)
   }
  }else if(v===1||v===3){
   for(let a of sides)for(let s of sides)rod(.367*a,.041,.41*s,.361*a,.91,0,.059,oak,W,.091)
   b(0,.822,0,1,v===1?.269:.169,.23,v===1?white:tan,v===1?Y:W)
   if(v===1)for(let a of sides)light(.36*a,1.027,.037,.122,orange)
  }else{
   const c=v===2?orange:0xbcb8b0
   b(0,.181,0,.994,.362,1,c,K,.032);b(0,.577,0,1,.838,.502,c,K,.046)
   b(0,.391,0,1,.159,.711,c,K,.064)
   if(v===2)for(let a of sides)b(.317*a,.611,0,.152,.811,.594,white)
   else for(let a of sides)b(.236*a,.066,0,.126,.147,1.014,dark,R)
  }


 // Drums, power tools and industrial machinery.
 }else if(k==='drum'||k==='bucket'||k==='bottle'||k==='hydrant'||k==='reel'||k==='roll'){
  if(k==='drum'){
   let c=[0x2774b0,blue,red,white,brick,dark][v]
   if(v===5){
    o(0,.604,0,.979,.631,.979,dark,M)
    cy(0,.653,0,1,.033,1,steel,M)
    handle(0,.912,0,.391,.086,.104)
    for(let i=0;i<3;i++)rod(.384*Math.cos(i*2*pi/3),0,.387*Math.sin(i*2*pi/3),.233*Math.cos(i*2*pi/3),.398,.233*Math.sin(i*2*pi/3),.046,steel)
   }else{
    cy(0,.489,0,.944,.948,.944,c,v===4?F:P)
    for(let y of [.036,.329,.66,.964])cy(0,y,0,1,.047,1,v===4?dark:v===1?blue:v===3?iron:steel,v===4?R:M)
    if(!v||v===2){cy(0,.498,0,.955,.274,.955,white);label(0,.499,.483,.25,.176,Y);cy(.233,.996,0,.111,.036,.111,iron,M)}
    if(v===1||v===3)cy(0,.988,0,.49,.079,.49,black)
    if(v===1){cy(0,.14,.461,.142,.113,.181,steel,M,'z');pull(0,.177,.551,.219,.042,red)}
    if(v===2){handle(0,.948,-.185,.441,.117,.091,iron);cy(.257,.991,.153,.146,.087,.146,lemon)}
    if(v===3){b(0,.362,.477,.371,.209,.109,iron,P,.039);front(0,.39,.543,.249,.064,U)}
    if(v===4)for(let a of sides)rod(.417*a,.963,0,0,1.052,0,.045,dark)
   }
  }else if(k==='bucket'){
   cy(0,.455,0,.752,.893,.752,v?steel:white,v?M:P,'y',1.249)
   cy(0,.894,0,1,.061,1,v?steel:blue,M)
   cy(0,.936,0,.918,.041,.918,v===2?iron:v===1?steel:blue)
   if(v===1){handle(0,.947,0,.256,.068,.065);bars(11,.065,x=>b(x,.451,Math.sqrt(.421*.421-x*x),.026,.768,.046,steel,M))}
   if(!v){cy(0,.481,0,.888,.412,.888,blue);label(0,.454,.455,.292,.271,L)}
   for(let a of sides)ring(.478*a,.617,0,.068,.263,.396,iron,M,'x')
  }else if(k==='bottle'||k==='hydrant'){
   const fire=k==='hydrant',c=fire||v===2?red:v?white:teal,w=fire?.541:.867
   cy(0,.394,0,w,.694,w,c);o(0,.729,0,w,.252,w,c)
   cy(0,.063,0,w*1.108,.109,w*1.108,iron,M)
   cy(0,.881,0,w*.344,.217,w*.344,gold,M)
   if(fire){
    cy(0,.554,0,1,.253,.38,red,P,'x')
    for(let a of sides)cy(.459*a,.551,0,.082,.312,.487,iron,M,'x',1,8)
    cy(0,.751,0,.707,.104,.707,red);cy(0,.897,0,.659,.197,.659,red,P,'y',.42)
    cy(0,.559,.279,.394,.246,.221,iron,M,'z')
   }else{
    cy(0,.982,0,.408,.061,.408,red)
    if(v===1)handle(0,.784,0,.616,.198,.211,steel)
    if(v===2){b(.198,.934,0,.772,.051,.2,black);rod(-.184,.887,0,-.516,.697,0,.073,black);rod(-.516,.697,0,-.513,.377,0,.082,dark)}
    label(0,.509,w*.509,.312,.237,v===2?L:Y)
   }
  }else if(k==='reel'||k==='roll'){
   const end=k==='reel'
   cy(0,.49,0,end?.735:.981,.947,end?.735:.981,v?iron:end?red:cream,v?V:R)
   bars(end?14:9,end?.061:.11,y=>cy(0,.496+y,0,end?.772:.997,end?.039:.017,end?.772:.997,v?steel:end?dark:tan,v?M:K))
   for(let y of [.029,.965])cy(0,y,0,1,.071,1,v?iron:end?oak:cream,v?M:W)
   cy(0,1,0,.263,.027,.263,walnut,W);cy(0,1.016,0,.184,.02,.184,black)
   if(!end)label(0,.496,.506,.332,.22)
  }
 }else if(k==='motor'){
  const generator=v===3,mixer=v===6,compressor=v===2,pump=v===4,engine=v===1||v===5
  if(mixer){
   axle(-.288,.161,.387,.266,.288,.147)
   for(let a of sides){rod(-.301,.139,.364*a,.262,.571,.364*a,.053,iron);rod(.376,.012,.342*a,.227,.569,.363*a,.067,iron)}
   o(0,.667,0,.749,.617,.906,orange,P,0,0,-.545)
   b(-.053,.694,0,.568,.584,.957,orange,P,.24,0,0,-.603)
   ring(.024,.664,0,.794,.123,.943,iron,M,'y')
   cy(-.249,.873,0,.482,.186,.694,orange);cy(-.249,.972,0,.406,.021,.602,dark)
   ring(.233,.532,.492,.263,.318,.068,iron,M)
  }else{
   if(generator||pump)for(let a of sides){
    for(let s of sides){
     rod(.446*a,.017,.449*s,.446*a,.971,.449*s,.046,iron)
     rod(.446*a,.495+.454*s,-.469,.446*a,.495+.454*s,.469,.048,iron)
     rod(-.467,.495+.454*s,.449*a,.467,.495+.454*s,.449*a,.048,iron)
    }
   }
   if(compressor){
    cy(0,.28,0,.756,.434,.688,red,P,'x')
    for(let a of sides)o(a*.369,.279,0,.23,.435,.693,red)
    axle(.309,.069,.329,.166,.206,.156)
    handle(-.34,.417,0,.16,.457,.096,iron)
   }else b(0,.083,0,.959,.143,.917,iron,M,.022)
   let y=compressor?.714:.514,c=engine?iron:pump?teal:blue
   cy(0,y,0,.683,compressor?.317:.641,.72,c,P,'x')
   bars(8,.068,x=>cy(x,y,0,.043,compressor?.398:.729,.787,c,M,'x',1,12))
   cy(.371,y,0,.114,compressor?.349:.668,.712,iron,M,'x')
   cy(.461,y,0,.154,.166,.203,steel,M,'x')
   if(!compressor&&!engine)b(-.109,.819,0,.412,.286,.558,generator?orange:c,P,.04)
   if(generator)front(-.038,.579,.428,.535,.339,U)
   if(pump)cy(.157,.771,0,.361,.425,.433,steel,M)
   if(engine){
    for(let a of sides){
     b(0,.753,a*.237,.914,.383,.376,v===1?orange:red,P,.041,.361*a)
     bars(4,.195,x=>{rod(x,.742,a*.364,x,.486,a*.463,.076,steel);rod(x,.486,a*.463,x,.329,a*.344,.069,steel)})
    }
    cy(0,.957,0,.424,.113,.474,dark,V)
   }
   if(compressor)light(.231,.8,.362,.135,white)
  }
 }else if(k==='machine'){
  const c=[red,blue,teal,orange,iron][v]
  for(let a of sides){
   b(.409*a,.017,0,.075,.034,.906,iron,M)
   b(.409*a,v===0?.469:.191,0,.064,v===0?.912:.373,.211,c)
  }
  if(v===0||v===1){
   if(!v)b(0,.919,0,.983,.156,.362,red)
   else {cy(-.283,.491,-.216,.093,.982,.129,steel,M);b(-.126,.907,-.091,.546,.146,.473,blue,P,.047)}
   b(0,.303,0,.957,.094,.699,iron,M)
   cy(0,.71,0,v?.116:.181,.326,v?.164:.237,steel,M)
   cy(0,.541,0,v?.052:.342,.125,v?.063:.461,dark,M)
   if(v)rod(.117,.82,.126,.34,.707,.316,.021,iron)
   else front(0,.922,.189,.696,.072,Y)
  }else if(v===2){
   b(0,.339,0,.954,.186,.817,c)
   for(let a of sides)b(.366*a,.607,0,.204,.641,.782,c,P,.038)
   cy(0,.749,0,.691,.097,.148,steel,M,'x')
   cy(-.246,.749,0,.106,.276,.431,iron,M,'x')
   b(.064,.511,0,.171,.189,1,iron,M)
   ring(.067,.51,.522,.194,.247,.057,steel,M)
  }else if(v===3){
   b(0,.497,0,.913,.573,.864,orange)
   b(0,.786,0,1,.087,1,steel,M)
   cy(0,.802,0,.362,.371,.031,iron,M,'z')
   b(0,.859,.341,1,.114,.031,dark,M)
   front(.162,.529,.443,.286,.144,U)
  }else{
   for(let a of sides)b(0,.441,.431*a,1,.192,.081,orange)
   bars(12,.079,x=>cy(x,.518,0,.069,.141,.851,steel,M,'z'))
   for(let a of sides)b(.419*a,.206,0,.026,.422,.829,iron,M)
  }


 // Vehicles and running gear
 }else if(k==='car'||k==='buggy'){
  const full=k==='car',truck=full&&v===3,van=full&&v===4,sport=full&&v===2,cart=!full&&!v,tractor=!full&&v===1,quad=!full&&v===3,kart=!full&&v===4,fork=!full&&v===5
  const c=full?[lemon,blue,red,green,white][v]:[cream,green,red,orange,blue,lemon][v]
  const th=kart?.217:full?.164:.18,r=full?.174:kart?.179:.221,h=Math.min(.441,r*item.w/item.h)
  b(0,h*.679,0,.889,h*.588,.796,tyre,R,.043)
  if(full){
   const y=van?.487:truck?.538:sport?.66:.583
   b(0,y-.157,0,.991,.325,.946,c,P,.073)
   const outline=van?[[-.464,.421],[-.46,.953],[.229,.953],[.365,.507]]:truck?[[-.121,.491],[-.117,.939],[.102,.939],[.283,.491]]:sport?[[-.363,.605],[-.134,.974],[.061,.974],[.321,.605]]:[[-.429,.529],[-.333,.952],[.109,.952],[.334,.529]]
   poly(outline,-.399,.798,steel,G)
   for(let a of sides){
    const z=.413*a
    for(let i of [0,2,3]){
     let start=outline[i],end=outline[(i+1)%4]
     rod(start[0],start[1],z,end[0],end[1],z,i===3?.013:.029,c,P,.033)
    }
    rod(truck?-.01:-.136,y,z,truck?-.028:-.112,.946,z,.022,dark,P,.027)
    b(.207,y+.106,.481*a,.062,.047,.062,c,P,.016)
    b(-.062,y-.046,.478*a,.057,.023,.011,steel,M)
    b(.465,y-.072,.316*a,.072,.089,.212,cream,P,.027)
    b(-.485,y-.061,.349*a,.033,.109,.123,red,P,.012)
   }
   b((outline[1][0]+outline[2][0])*.5,.97,0,outline[2][0]-outline[1][0]+.027,.051,.861,c,P,.022)
   if(van)b(-.182,.722,0,.576,.54,.893,white,P,.033)
   if(truck){
    b(-.3,.517,0,.381,.091,.89,dark)
    for(let a of sides)b(-.307,.581,.424*a,.366,.124,.061,c)
   }
   b(.493,y-.161,0,.019,.119,.411,dark,V)
   b(.497,y-.257,0,.039,.051,.871,iron,M,.014)
  }else{
   b(0,.316,0,.869,.161,.878,c,P,.042)
   pad(-.136,.476,0,.293,.123,.704,black,R)
   if(!quad&&!kart)pad(-.279,.615,0,.099,.321,.729,black,R,0,0,.14)
   if(cart||fork){
    for(let a of sides)for(let s of sides)b(s*.293,.692,a*.401,.025,.624,.036,dark,M)
    b(0,.99,0,.756,.059,.966,fork?dark:cream,P,.026)
    if(cart)b(.297,.74,0,.011,.364,.767,steel,G)
   }
   if(fork){
    for(let a of sides){
     b(.417,.513,.272*a,.074,.987,.076,iron,M)
     b(.612,.072,.262*a,.476,.031,.073,iron,M)
    }
    b(.442,.227,0,.061,.159,.746,dark,M)
    b(-.371,.384,0,.218,.368,.821,c,P,.046)
   }else {
    b(.277,.451,0,.334,kart?.098:tractor?.407:.238,cart?.948:.698,c,P,.044)
    if(tractor){b(.449,.424,0,.026,.211,.558,dark,V);cy(.226,.74,-.244,.036,.337,.071,dark,M)}
    for(let a of sides)b(.426,.511,.238*a,.061,.069,.166,cream)
   }
   if(v===2){
    rod(.307,.422,0,.139,.829,0,.058,iron)
    rod(.136,.826,-.348,.136,.826,.348,.053,dark,R)
    for(let s of sides){
     rod(-.214,.523,s*.393,-.211,.677,s*.393,.03,iron)
     pad(-.137,.683,s*.393,.223,.055,.08,black,R)
    }
    b(.274,.729,0,.169,.168,.469,iron,V,.027)
   }else{
    rod(.143,.404,0,.042,.662,0,.037,iron)
    if(quad)rod(.036,.673,-.367,.036,.673,.367,.037,dark)
    else ring(.044,.657,0,.099,.148,.274,dark,R,'x')
   }
  }
  for(let a of sides)axle(.309*a,h/2,.431,r*(a<0&&tractor?1.36:1),h*(a<0&&tractor?1.36:1),th)
 }else if(k==='tire'){
  const rimOnly=v===3,r=rimOnly?.949:v===2?.419:.614
  if(!rimOnly){
   ring(0,.5,0,.921,1,1,tyre,R,'x',v===2?.32:.235)
   const count=v===2?21:34
   for(let j=0;j<count;j++){
    let a=j*pi*2/count
    b(0,.5+.48*Math.cos(a),.48*Math.sin(a),.798,.048,v===2?.102:.062,dark,R,0,a,j%2?-.121:.121)
   }
  }
  if(v){
   cy(0,.5,0,.821,r,r,v===2?gold:iron,M,'x')
   for(let a of sides){
    ring(.409*a,.5,0,.056,r,r,steel,M,'x',.081)
    cy(.441*a,.5,0,.069,r*.227,r*.227,steel,M,'x')
    for(let j=0;j<6;j++){
     let theta=j*pi/3
     cy(.42*a,.5+r*.285*Math.cos(theta),r*.285*Math.sin(theta),.037,r*.138,r*.139,dark,P,'x',1,8)
    }
   }
  }else for(let a of sides)ring(.426*a,.5,0,.086,.709,.709,iron,R,'x',.044)
 }else if(k==='cart'||k==='lift'){
  if(k==='lift'){
   for(let a of sides){
    b(.362*a,.084,.051,.203,.095,.904,orange)
    wheel(.36*a,.051,.381,.113,.098,.103)
   }
   b(0,.164,-.311,.928,.262,.239,orange,P,.038)
   cy(0,.514,-.4,.101,.627,.072,iron,M)
   ring(0,.88,-.4,.599,.237,.059,dark,R)
   cy(0,.061,-.42,.408,.129,.147,dark,R,'x')
  }else if(v===0||v===1||v===4){
   for(let a of sides){
    axle(.341*a,.073,.357,.143,.138,.117)
    b(0,.144,a*.346,.781,.043,.064,steel,M)
    rod(-.359,.152,.344*a,-.411,.933,.427*a,.032,iron)
    if(v!==4){
     bars(11,.079,x=>b(x,.641,a*.427,.014,.416,.029,steel,M))
     bars(5,.103,y=>b(0,.648+y,a*.427,.851,.016,.026,steel,M))
     if(!v)b(.419*a,.651,0,.023,.377,.828,steel,V)
    }else b(0,.409,.433*a,.971,.274,.049,red)
   }
   b(0,.425,0,.871,.048,.876,v===4?red:iron,M)
   if(v===1)b(0,.231,0,.853,.057,.852,navy)
   rod(-.409,.927,-.48,-.409,.927,.48,v===4?.041:.062,v===4?black:red)
  }else{
   const mower=v===3
   for(let a of sides){
    rod(.344,.207,.381*a,-.234,.231,.371*a,.046,iron)
    rod(-.233,.225,.371*a,-.451,.877,.389*a,.049,iron)
    if(mower)axle(.265*a,.17,.394,.166,.332,.157)
    else rod(-.169,.039,.271*a,-.072,.221,.339*a,.032,iron)
   }
   if(mower){
    rod(-.455,.871,-.393,-.455,.871,.393,.064,black)
    b(0,.213,0,.663,.157,.913,red,P,.066)
    pad(.013,.364,0,.341,.235,.563,dark,P)
    cy(.047,.485,0,.249,.056,.402,iron,V)
    b(-.266,.347,0,.219,.251,.696,black,F,.045)
   }else{
    wheel(.371,.201,0,.199,.402,.291)
    b(.073,.371,0,.562,.319,.7,green,P,.081)
    b(.073,.559,0,.721,.119,.961,green,P,.041)
    b(.073,.616,0,.661,.026,.879,iron)
   }
  }
 }else if(k==='screen'||k==='printer'){
  const tube=k==='screen'&&v%2===1
  if(k==='screen'){
   const c=v>=2?(tube?cream:iron):dark
   b(0,.047,0,.573,.062,.911,c,P,.016)
   b(0,.187,0,.091,.281,.17,iron,M)
   b(0,.573,0,1,.847,tube?.921:.228,c,P,.047)
   b(0,.576,tube?.469:.114,.956,.786,.047,black,P,.021)
   b(0,.579,tube?.496:.149,.911,.739,.022,steel,G,.009)
   button(.435,.176,tube?.499:.143,mint)
   grille(-.187,.402,tube?-.463:-.117,.379,.293)
  }else{
   const plot=v===2,register=v===4,short=v===0
   let y=short?.185:plot?.721:register?.449:.612
   if(plot){
    for(let a of sides){b(.402*a,.409,0,.032,.762,.071,iron,M);b(.402*a,.031,0,.051,.066,.771,iron,M)}
    cy(0,.566,0,.778,.141,.249,white,K,'x')
   }else{
    b(0,y*.5,0,.883,y,.879,v===3?dark:white,P,.026)
    if(v===1||register)bars(v===1?3:1,.192,y=>{b(0,.328+y,.439,.824,.169,.044,steel);pull(0,.337+y,.467,.363,.042,dark)})
   }
   if(!register){
    b(0,(1+y)/2,0,.978,1-y,.963,v===3?iron:cream,P,.052)
    b(0,.784,.486,.739,.102,.049,dark)
    if(v!==3)b(0,.74,.584,.697,.018,.221,white)
    b(0,.99,0,.842,.033,v===3?.048:.71,dark)
    front(.317,.887,.494,.217,.097,U)
   }else{
    b(0,.64,-.258,.807,.417,.367,iron,P,.039)
    front(0,.688,-.059,.697,.186,U)
    b(0,.467,.172,.786,.047,.528,white,V)
    b(-.281,.858,-.327,.117,.244,.142,dark)
    b(-.276,.969,-.298,.388,.106,.093,black)
   }
  }
 }else if(k==='fan'){
  const y=[.786,.643,.562][v],diam=[.409,.692,.861][v]
  cy(0,.031,0,.944,.054,.911,iron,M)
  cy(0,y*.526,0,.093,y,.131,steel,M)
  cy(0,y,-.21,.358,diam*.342,.399,dark)
  ring(0,y,.094,.989,diam,.451,v===2?orange:steel,M)
  for(let j=0;j<5;j++){
   let a=j*2*pi/5
   o(.233*Math.cos(a),y+diam*.222*Math.sin(a),.091,.356,diam*.263,.096,v?dark:blue,M,0,0,a+.078)
  }
  for(let j=0;j<10;j++){
   const x=.479*Math.cos(j*pi/10),z=.486*diam*Math.sin(j*pi/10)
   rod(-x,y-z,.343,x,y+z,.343,.012,steel)
  }
  for(let f of [.389,.624,.862])ring(0,y,.346,f,diam*f,.019,steel,M,'z',.019)
  cy(0,y,.331,.21,diam*.21,.098,iron,M,'z')

 }else{throw new Error('Missing cargo model '+item.name)}
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 mesh.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mesh.setIndex(index)
 mesh.computeBoundingBox()
 const center=mesh.boundingBox.getCenter(V3()),size=mesh.boundingBox.getSize(V3())
 mesh.translate(-center.x,-center.y,-center.z)
 mesh.scale(item.w/size.x,item.h/size.y,item.d/size.z)
 mesh.computeBoundingSphere()
 mesh.name=item.name
 return mesh
}

export function makeCargo(item){
 if(typeof item==='number')item=catalog[item]
 if(!memo.has(item.id))memo.set(item.id,buildHull(item))
 const model=new T.Mesh(memo.get(item.id),material())
 model.castShadow=model.receiveShadow=true
 model.name=item.name
 return model
}

// Compound support surfaces. Box center, full extents and mass share are normalized
// to the item's frame. Keep gaps beneath seats, instruments and narrow wheelbases.
for(const item of catalog){
 const {kind:k,v}=item
 let parts
 if(k==='sofa'&&v!==7||k==='seat'&&(v===4||v===7)){
  const y=k==='sofa'&&!v?.48:.5
  parts=[
   [0,(y-1)/2,0,.959,y,.91,.52],
   [0,y/2,-.327,.95,1-y,.296,.34],
   ...sides.map(a=>[.436*a,.075,.089,.127,.19,.698,.07])
  ]
 }else if(k==='seat'||k==='chair'&&v!==2){
  parts=[[0,-.079,0,.939,.132,.86,.37],[0,.236,-.342,.871,.528,.146,.27]]
  if(k==='chair'){
   parts.push([0,-.246,0,.166,.246,.166,.21],[0,-.435,0,.817,.13,.848,.15])
  }else for(let a of sides)for(let b of sides)parts.push([.386*a,-.322,.343*b,.099,.356,.109,.09])
 }else if(k==='piano'&&!v){
  parts=[[0,.303,-.07,.927,.394,.703,.547],[0,.132,.372,.998,.157,.248,.15]]
  for(let [x,z] of [[-.387,.284],[.387,.284],[-.203,-.359]])parts.push([x,-.197,z,.093,.606,.093,.101])
 }else if(k==='piano'&&v===1){
  parts=[[0,0,-.167,.973,1,.641,.739],[0,.036,.32,.998,.191,.326,.167]]
  for(let a of sides)parts.push([a*.413,-.232,.345,.086,.536,.098,.047])
 }else if(k==='bike'||k==='cycle'){
  const width=k==='cycle'||[1,2].includes(v)?.149:.337
  parts=[[-.321,-.256,0,.189,.488,width,.155],[.317,-.256,0,.182,.488,width,.155],[-.037,.017,0,.578,.417,width*1.54,.622],[.148,.357,0,.104,.286,.946,.068]]
 }else if(k==='car'||k==='buggy'){
  let truck=k==='car'&&v===3
  parts=[[0,-.089,0,.978,.376,.924,.578],[truck?.058:-.067,.3,0,truck?.39:.591,.4,.774,.218]]
  for(let a of sides)for(let s of sides)parts.push([a*.311,-.39,s*.409,.168,.22,.166,.051])
 }else if(k==='table'&&v<8&&v!==2||k==='desk'&&v!==4){
  let y=k==='table'&&v===5?.471:k==='desk'&&v===3?.663:.89
  parts=[[0,y-.445,0,1,.11,1,.58]]
  for(let a of sides)for(let b of sides)parts.push([a*.395,(y-1)/2,b*.371,.092,y,.089,.105])
  if(y<.8){parts[0][6]-=.23;parts.push([0,y/2,-.379,.801,1-y,.113,.23])}
 }else if(k==='screen'&&!(v%2)){
  parts=[[0,-.442,0,.579,.116,.907,.266],[0,-.291,0,.149,.187,.213,.092],[0,.093,0,1,.814,.269,.642]]
 }else if(k==='bear'||k==='duck'){
  parts=[[0,-.18,0,.873,.64,.827,.636],[0,.32,.032,.607,.36,.653,.364]]
 }else if(k==='guitar'){
  parts=[[-.219,0,0,.562,.969,.983,.76],[.277,0,.14,.445,.192,.299,.24]]
 }
 if(parts)item.parts=parts
}
