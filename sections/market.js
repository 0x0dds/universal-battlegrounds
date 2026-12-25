// Ninefold Market: a night market where nine copies of one street landed on top of each other.
const PI=Math.PI,W=PI/2,E=-PI/2;
// houses: [part, x, z, turn, scale, thing]. Fronts sit exactly on the street line.
const HOUSES=[['HouseA',-13,4.3,W,1,'housea'],['HouseB',-13,-4,W,.89,'houseb'],['HouseD',-13,-23.5,W,1,'housed'],['HouseC',-13,-33,W,1,'housec'],
  ['HouseC',13,4.3,E,1,'housec'],['HouseD',13,-4.7,E,1,'housed'],['HouseA',13,-13.7,E,1,'housea'],['HouseB',13,-33,E,1,'houseb'],
  ['HouseC',-26,-41.5,W,.78,'housec'],['HouseB',-26,-62.6,W,.78,'houseb'],['HouseD',-17.5,-66,0,1,'housed'],['HouseA',17.5,-66,0,1,'housea']];
const RACKS=[[-9.9,10,PI],[-3.3,10.4,PI],[3.3,10.2,PI],[9.9,10,PI],[-23,-10.8,W],[-23,-17.2,W],[23,-20.8,E],[23,-26.4,E],[-24,-37.6,PI],[24,-37.6,PI],[26,-39.2,E],[26,-64.8,E],[-24.4,-66,0],[24.4,-66,0],[-13,-78.4,W],[13,-78.4,E],[-24.2,-7.7,PI]];
// stalls: [awning, x, z, turn, goods, thing, scale, sideways]
const STALLS=[['StallB',-10.2,-1.7,W,'Weather','weather',1],['StallA',10.2,-7,E,'Arms','arms',.95],['StallC',10.2,2.2,E,'Drone','drone',.8,-1.3],['StallB',10.2,-15.9,E,'Keys','keys',.95],['StallA',-10.2,-21.4,W,'Soup','soup',.95,-.7],
  ['StallC',-20.5,-62.6,0,'Masks','masks',.82],['StallB',-14.2,-62.8,0,'Jars','jars',1.05],['StallA',13.4,-62.8,0,'Books','books',1],['StallC',-10.3,-71.4,W,'Mush','mush',1.05,-1],['StallB',10.3,-71,E,'Clocks','clocks',.74]];
const box=(x,z,hx,hz,h=30)=>({x,z,hx,hz,h});
const LAMPS=[[-7.6,-9.2,0],[7.6,-11.4,0],[-7.6,-26.6,0],[-15.4,-57.2,W],[14.6,-57.6,W],[6.6,-40.6,0],[-6.6,-67.4,0],[6.6,-67.4,0]];
const boxes=[...HOUSES.map(([,x,z,r,k])=>r?box(x+(x<0?-4.5:4.5)*k,z,4.5*k,4.55*k):box(x,z-4.5,4.55,4.5)),...RACKS.map(([x,z,r])=>Math.abs(Math.sin(r))>.5?box(x+(x<0?-.8:.8),z,.9,3.3):box(x,z+(r?.8:-.8),3.3,.9)),
  ...STALLS.map(([,x,z,r])=>r?box(x,z,1.45,2.4,4):box(x,z,2.4,1.45,4)),...LAMPS.map(([x,z])=>box(x,z,.4,.4,5.4)),
  box(0,8.2,4.4,.7,9),box(-11.4,-30.6,2.2,2.7,9),box(12.2,-31.4,2.3,2.3,9),box(-30.5,-52,4.6,7.1),box(31,-52,5,10.2),box(24.9,-52,1,6.6,1.2),
  box(-9.1,-85,4.4,2.8),box(9.1,-85,4.4,2.8),box(0,-84.4,5,.8),box(-4.2,-82.6,1.1,.9,9),box(4.2,-82.6,1.1,.9,9),
  box(-6.5,-50.2,2.5,1.5,9),box(9,-55,2.5,2.5,2),box(19,-41.8,3.6,2.7,8),box(-21.2,-13.4,1.6,2.6,9),box(-17.8,-15.4,.7,.6,1.5),box(20.6,-23.3,.9,1.9,4),box(17.6,-27.2,1.9,.6,3),box(14.3,-26.9,.6,.6,2.6),
  box(7.3,-77.2,.9,.9,4),box(20.4,-63.9,1.6,1.2,5),box(-14.6,-42.6,1.4,.9,4),box(-14.4,-17.7,.8,.8,1),
  box(-11.4,-16.9,.75,.75,1.4),box(14.8,-19.6,1.2,.7,1.4),box(3.4,-45.7,1.2,.7,1.2),box(9,-50.2,1.5,.6,1.6),box(-23.4,-46.6,.7,.7,1.5),box(-23.3,-57.3,1.1,1.1,1.5),box(-10.8,-76.6,.9,1.6,1.8),box(10.8,-24.9,1.0,1.2,1.4)];
let glow,needle,floats=[],timers={};
const every=(k,dt,s)=>{timers[k]=(timers[k]??Math.random()*s)-dt;if(timers[k]>0)return false;timers[k]=s;return true};
const STEAM=[0x6d6894,0x847eab],VENTS=[[0,-10],[-2.4,-36.4],[3.4,-70]];
export default {
  id:'market',name:'Ninefold Market',world:'Ligaria',files:['market','market_smith','market_courier','market_seller','market_guard'],
  quest:'Look around, talk to people, and find the north gate.',
  intro:[['Axel','Same street. Nine times. And there’s still nowhere to sit.'],['Axel','Right. Find someone who’ll tell me where I am.']],
  stage:{rects:[{cx:0,hx:13,z0:-83.4,z1:12},{cx:0,hx:26,z0:-66,z1:-38},{cx:-17.8,hx:5.2,z0:-19,z1:-8},{cx:17.8,hx:5.2,z0:-28.4,z1:-18.2}],plats:[],props:[],boxes,bound:120,cz:-38,top:30,sea:-16,start:{x:0,z:1.4,yaw:PI},rad:.55,slow:.78},
  lights:[[0,2.4,3.6,0x7dffcf,18],[-6.7,2.7,-3.6,0xffb060,26],[6.7,2.7,4,0xffb060,26],[6.7,2.7,-5,0xffa050,26],[-7.6,4.6,-9.2,0xffb868,50],[7.6,4.6,-11.4,0xffb868,50],[-18.6,2.4,-13.4,0xff6a28,80],[-15,3.6,-10.4,0xffb060,24],[17.4,3.4,-23.2,0xa874ff,60],[6.7,2.7,-14,0xffa050,26],[-6.7,2.7,-19.4,0xff9a48,26],[-7.6,4.6,-26.6,0xffb868,50],[2,7.6,-29.4,0xffb060,70],[5,6,-32.6,0xffb060,40],
    [6.6,4.6,-40.6,0xffb868,54],[-12.6,3.6,-45.4,0xffb060,26],[-6.5,1.6,-44.6,0x7dffcf,22],[-23,3.8,-52,0xff9a3c,80],[22.6,4.6,-52,0xffc890,64],[9,3,-52.4,0x6fe6ff,40],[14.6,3,-42,0xb8ff3c,34],[-15.4,4.6,-57.2,0xffb868,54],[14.6,4.6,-57.6,0xffb868,54],[-17.4,3.4,-60.4,0xa874ff,30],[19.6,2.2,-61.6,0xffb060,34],[-6.6,4.6,-67.4,0xffb868,50],[6.6,4.6,-67.4,0xffb868,50],[-6.7,2.7,-73.4,0xffa050,26],[6.7,2.7,-69,0xffa050,26],[0,6,-79.5,0x8fd8ff,60]],
  mood:{a:[.44,.2,.2],b:[.075,.1,.24],c:[.014,.022,.085],sc:[.82,.86,1],sd:[-.27,.36,-.86],h:[0x8a9adc,0x4e3040,.95],s:[0xb4c4ff,1.75],p:[-20,46,30],f:0x232447,fr:[34,300],cl:0,fl:0,st:.9},
  clouds:false,
  build({put,THREE,G}){
    floats=[];
    for(const z of[5,-10,-25,-40,-55,-70,-85,-100])for(const x of[-7.5,7.5])put('Pave',x,z,((z*3+x)|0)%2?PI:0,1,0,{shadow:false,ink:false});
    for(const[x,z]of[[-22.5,-10],[-22.5,-25],[22.5,-25],[-22.5,-40],[22.5,-40],[-22.5,-55],[22.5,-55],[-22.5,-70],[22.5,-70]])put('Pave',x,z,W,1,0,{shadow:false,ink:false});
    for(const[n,x,z,r,k,t]of HOUSES)put(n,x,z,r,k,0,{thing:t});for(const[x,z,r]of RACKS)put('RackWall',x,z,r,1,0,{thing:'racks'});
    for(const[n,x,z,r,g,t,k,d=0]of STALLS){put(n,x,z,r);const s=Math.sin(r),c=Math.cos(r);put(g,x+s*.2+c*d,z+c*.2-s*d,r,k,1.2,{thing:t})}
    // the way in, the giant, and the big fronts
    put('Portal',0,8.2,PI,1,0,{thing:'portal'});glow=put('PortalGlow',0,8.1,PI,.95,3.5,{thing:'portal',ink:false,shadow:false});
    put('Giant',0,-31,0,1,0,{thing:'giant'});put('Tavern',-26,-52,W,1,0,{thing:'tavern'});put('TavernSign',-24,-47.8,W,1.15,7.4,{thing:'tavernsign'});
    put('Guild',26,-52,E,1,0,{thing:'guild'});[['BannerV','bannerv',-48],['BannerW','bannerw',-52],['BannerN','bannern',-56]].forEach(([n,t,z])=>put(n,24.75,z,E,.96,10.3,{thing:t}));
    put('Gauge',-6.5,-50.2,0,1,0,{thing:'gauge'});needle=put('Needle',-6.5,-49.55,0,1,6.2,{thing:'gauge'});put('PitStairs',18.2,-41.8,E,1,0,{thing:'pitstairs'});put('Fountain',9,-55,0,1,0,{thing:'fountain'});
    put('Gate',0,-82.6,0,1,0,{thing:'gate'});for(const[x,z,k]of[[-4.6,-95,1.7],[4.2,-99,2],[-1.4,-109,2.4],[7,-111,2.2],[-8,-106,2]])put('GlassTree',x,z,x,k,0,{shadow:false});
    // forge nook and spell nook
    put('Forge',-20.9,-13.4,W,1,0,{thing:'forge'});put('Anvil',-17.8,-15.4,.5,1,0,{thing:'anvil'});put('Coal',-14.4,-17.7,.6,.95,0,{thing:'coal'});
    put('Loom',20.6,-23.3,E,1,0,{thing:'loom'});put('Cloth',17.6,-27.2,0,1,0,{thing:'cloth'});put('Barrel',14.3,-26.9,0,.8,0,{});put('Bolt',14.3,-26.9,.3,.72,1.22,{thing:'bolt'});
    // street clutter
    for(const[x,z,r]of LAMPS)put('LampPost',x,z,r,1,0,{thing:'lamp'});
    put('LanternLine',0,-8.6,0,1,11.2,{shadow:false});put('LanternLine',0,-18.6,0,1,10.6,{shadow:false});put('LanternLine',0,-72,0,1,10.4,{shadow:false});put('LanternLine',-13,-60,.35,1,10,{shadow:false});put('Washing',0,-13.6,0,1,13.6,{thing:'washing'});
    put('Barrel',-11.4,-16.9,.4,1,0,{thing:'barrel'});put('Barrel',-23.4,-46.6,2,1,0,{thing:'barrel'});put('Barrel',-24.2,-58,1,1,0,{thing:'barrel'});put('Barrel',-22.7,-57,3,.9,0,{thing:'barrel'});
    put('Crates',14.4,-19.5,PI-.1,1,0,{thing:'crates'});put('Crates',10.8,-24.4,E,1,0,{thing:'crates'});put('WireCat',10.75,-24.6,E+.3,1,2.1,{thing:'cat'});put('Parcels',3.4,-45.7,.2,1,0,{thing:'parcels'});put('Bench',9,-50.2,0,1,0,{thing:'bench'});
    put('Notice',-14.6,-42.6,.45,1,0,{thing:'notice'});put('Shrine',20.4,-64.2,0,1,0,{thing:'shrine'});put('Cart',-10.8,-77,W,.95,0,{thing:'cart'});put('Sentry',7.3,-77.6,-.25,1,0,{thing:'sentry'});put('TinyDoor',12.95,-74.4,E,1,0,{thing:'tinydoor'});
    for(const[x,z]of VENTS)put('Grate',x,z,x,1,0,{thing:'grate',shadow:false});
    put('Sign1',-11.7,-7.4,W,1,5.4,{thing:'sign1'});put('Sign2',11.7,-10.6,E,1,5.4,{thing:'sign2'});put('Sign3',11.7,-18,E,1,5.2,{thing:'sign3'});put('Sign2',-11.7,-26.9,W,1,5.4,{thing:'sign2'});put('Sign1',11.7,-68.6,E,1,5.4,{thing:'sign1'});
    for(const[n,x,z,r]of[['Minder1',-11.2,-1.4,W],['Minder2',11.3,-6.4,E],['Minder1',11.2,2.6,E],['Minder2',-11.2,-20.4,W],['Minder1',-13.8,-63.7,0],['Minder2',13,-63.7,0],['Minder2',-11.2,-71,W],['Minder1',11.3,-71.6,E]])floats.push(put(n,x,z,r,1,0,{thing:n==='Minder1'?'minder1':'minder2'}));
    // far off: dead machine-cities, and one more copy of the street that never finished falling
    for(const[x,z,r,k]of[[-40,-210,.1,2.1],[70,-190,-.3,1.8],[-150,-80,1.2,2],[150,-60,-1.2,2.1],[-20,150,PI,2]])put('Skyline',x,z,r,k,-8,{shadow:false,ink:false});
    const up=(n,x,z,r,k,y)=>{put(n,x,z,r,k,y,{shadow:false}).rotation.z=PI};for(const x of[-6,24,54])up('Pave',x,-140,0,2,74);[['HouseA',46],['HouseB',30],['HouseD',14],['HouseC',-2]].forEach(([n,x])=>up(n,x,-146,0,1.5,72));
    // the second moon, cracked down one side
    const cv=document.createElement('canvas');cv.width=cv.height=256;const q=cv.getContext('2d');q.fillStyle='#e58a72';q.beginPath();q.arc(128,128,112,0,7);q.fill();q.fillStyle='#b9605f';for(const[a,b,r]of[[92,96,22],[160,150,30],[120,190,14],[176,82,12],[70,150,13],[136,60,9]]){q.beginPath();q.arc(a,b,r,0,7);q.fill()}
    q.globalCompositeOperation='destination-out';q.lineWidth=9;q.beginPath();q.moveTo(196,0);q.lineTo(176,58);q.lineTo(206,96);q.lineTo(186,140);q.lineTo(256,190);q.stroke();
    const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const moon=new THREE.Mesh(new THREE.CircleGeometry(27,40),new THREE.MeshBasicMaterial({map:tx,transparent:true,fog:false,depthWrite:false}));moon.position.set(255,205,-385);moon.lookAt(0,0,-30);G.add(moon);G.updateMatrixWorld(true);
  },
  update({dt,t,focus,bits}){
    if(!glow)return;glow.rotation.z-=dt*.9;const d=Math.hypot(focus.x+6.5,focus.z+47),k=Math.max(0,Math.min(1,(13-d)/9)),f=.06+.34*k+Math.sin(t*(2+k*9))*.012*(1+k*2),a=PI*1.17-f*PI*1.34;needle.rotation.z+=(a-PI/2-needle.rotation.z)*Math.min(1,dt*2.2);
    floats.forEach((g,i)=>{g.position.y=Math.abs(Math.sin(t*.9+i))*.05;g.rotation.z=Math.sin(t*.7+i*2)*.03});
    const near=(x,z,r=34)=>Math.abs(x-focus.x)<r&&Math.abs(z-focus.z)<r,R=Math.random;
    VENTS.forEach(([x,z],i)=>{if(near(x,z)&&!near(x,z,4.5)&&every('v'+i,dt,.2))bits({x:x+R()-.5,y:.3,z:z+R()-.5},1,STEAM,{sp:.5,up:2.2,size:.2,g:-.6,life:1.6})});
    if(near(-10,-21)&&every('soup',dt,.22))bits({x:-9.9,y:2.5,z:-20.7},1,STEAM,{sp:.3,up:1.4,size:.2,g:-.4,life:1.2});
    if(near(-20,-13)&&every('forge',dt,.2))bits({x:-19.8,y:1.6,z:-13.4+(R()-.5)*2},1,[0xffb23c,0xff7a2a,0xfff0a0],{sp:1.2,up:3.4,size:.11,g:2,life:.9});
    if(near(-20,-13)&&every('anvil',dt,2.6))bits({x:-17.8,y:1.7,z:-15.4},9,[0xffb23c,0xfff0a0],{sp:4,up:3,size:.09,g:12,life:.5});
    if(near(20,-23)&&every('loom',dt,.3))bits({x:20,y:1.4+R()*2,z:-23.3+(R()-.5)*2.4},1,[0xb07bff,0x7dffcf],{sp:.5,up:.8,size:.1,g:-.8,life:1.6});
    if(near(0,7,26)&&every('door',dt,.14)){const q=R()*6.28;bits({x:Math.cos(q)*2.5,y:3.5+Math.sin(q)*2.5,z:7.8},1,[0x7dffcf,0x6fe6ff],{sp:.8,up:.4,vz:-1.6,size:.12,g:0,life:1.2})}
    if(near(9,-55)&&every('fount',dt,.12))bits({x:9,y:4.1,z:-55},1,[0x6fe6ff,0xd8fbff],{sp:1.6,up:2.4,size:.13,g:9,life:.9});
  },
  things:{
    portal:{name:'The Way Back',text:'Nine pieces of arch, no two from the same arch. Covey is on the other side.',use:['Touch it','It’s warm. It hums the way the fridge at home hums.']},
    giant:{name:'The Lodger',text:'A war machine that tripped over the market and never got up. Rent for the hut on its back is reasonable.',use:['Wave at it','The eye moved. I’m going to walk a little faster now.']},
    housea:{name:'The Green Door',text:'Somebody painted this door green. In nine realities, somebody painted this door green.',use:['Knock','Nine knocks came back. I only did one.']},
    houseb:{name:'Three Bedrooms, Stacked',text:'The same bedroom from three realities, one on top of another. The middle one has the best wallpaper.'},
    housec:{name:'Dish House',text:'The dish on the roof still listens for orders. The last one was “hold”. So it holds.'},
    housed:{name:'The Leaning Lodgings',text:'The fourth version was built by someone with one short leg. Rooms by the night, floors by request.'},
    racks:{name:'Dead Servers',text:'This wall used to know everything. Now it keeps the wind off, and the ivy likes the warmth.',use:['Press a button','One light went from red to green. I hope that was a good one.']},
    tavern:{name:'The Ninth Cup',text:'The front door is a turbine. Closing time is whenever someone finds the switch.',use:['Try the door','Locked until the band stops. The band is a machine. It could be a while.']},
    tavernsign:{name:'Three Cups, Painted',text:'There were nine cups on the sign. Six of them are on other versions of the sign.'},
    guild:{name:'Hall of the Three Lines',text:'Vanguard, Warlock and Necromancer share one roof and one kettle. The kettle causes most of the arguments.',use:['Read the plaque','“All welcome. Wipe your boots. Sign the wall if you come back.”']},
    bannerv:{name:'Vanguard Banner',text:'A blade, point up, for Ember. Vanguards do a bit of everything and apologise for the door later.'},
    bannerw:{name:'Warlock Banner',text:'A staff with a sword at the wrong end, under a frost star. Which end is the wrong one depends on the Warlock.'},
    bannern:{name:'Necromancer Banner',text:'A hand coming up through a ring, for Storm. Below it, a gun. Nobody will explain the gun.',use:['Look again','No, it’s definitely a gun. They can raise the dead and they brought a gun.']},
    gauge:{name:'Public Mojo Gauge',text:'Stand on the brass plate and it tells the whole square how much Mojo you have. Privacy costs extra.',use:['Read the dial','It wobbled, thought about it, and pointed at “developing”. Rude, but fair.']},
    pitstairs:{name:'Stairs to the Pit',text:'The Game Master’s back entrance. The steps get darker as they go, and someone down there is already laughing.'},
    fountain:{name:'Coolant Fountain',text:'It kept a very large computer from overheating. It now does the same for pigeons.',use:['Make a wish','I wished for a sandwich. Aim low, that’s the trick.']},
    gate:{name:'North Gate',text:'Past here is the Glass Orchard. The scratches are all on the outside, and they start well above head height.'},
    weather:{name:'Bottled Weather',text:'Nine small climates, corked. The violet ones are storms and are not to be opened indoors.',use:['Shake a bottle','It thundered at me. In a very small voice.']},
    arms:{name:'Second-Hand Arms',text:'Robot arms, mostly right ones. “As new” means it still waves when you walk past. Fitting is extra.',use:['Shake a hand','Firm grip. Very firm. Excuse me. Hello? Let go.']},
    drone:{name:'Tin Lark',text:'It sings one song, the start-up chime of a machine nobody has seen for two thousand years.',use:['Whistle back','It stopped and looked at me. I think I just told it to update.']},
    keys:{name:'Nine Keys, One Lock',text:'All nine open the green door. Each time it is a different kitchen.'},
    soup:{name:'Old Soup',text:'It has been simmering since before the calendar was fixed. The eyeball is a radish. Probably.',use:['Taste it','Leeks, copper, and somebody else’s childhood. Seven out of ten.']},
    masks:{name:'Spare Faces',text:'For anyone who met themselves in the next layer and found it awkward.',use:['Try one on','Now I’m someone called Gerald. He owes money. Taking it off.']},
    jars:{name:'Second-Hand Shadows',text:'One careful owner each. The lids stay on, because they go home if you let them.'},
    books:{name:'Books of the Nine Layers',text:'The same novel nine times. In one the butler did it. In another the butler is the sea.',use:['Read a page','“Chapter one. It rained.” The next copy just says “Ow.”']},
    mush:{name:'Lamp Mushrooms',text:'They glow when they are lonely. Buy two and you will need a candle.'},
    clocks:{name:'Nine Right Times',text:'Every clock here is correct. Ask which layer you are in before you complain.',use:['Ask the time','It’s ten past four, half past nine, and spring.']},
    forge:{name:'Grist’s Forge',text:'The chimney was a missile silo. It draws beautifully.'},
    anvil:{name:'Anvil',text:'A lump of somebody’s space station, worn smooth in the middle. Orla says it rings in F.',use:['Tap it','F. Definitely F.']},
    coal:{name:'Ember Coal',text:'Lights itself, burns for a year, sulks in the rain. Do not pocket it.'},
    loom:{name:'Spell Loom',text:'The pattern is a sentence and the sentence is a fireball. Maud ties a knot where the full stop should be.'},
    cloth:{name:'Spells by the Metre',text:'Hush, Haste, Mend, Chill and Mild Alarm. Cut to length, no returns once spoken.',use:['Feel the cloth','Soft. My hand is invisible now. No, it’s back.']},
    bolt:{name:'Frozen Lightning',text:'One bolt, caught in the first winter after the end of the world. It is still trying to land.',use:['Tap the glass','It tapped back.']},
    lamp:{name:'Chain Lantern',text:'Chained so it won’t wander. The old street lights used to follow people home.'},
    washing:{name:'Someone’s Washing',text:'It belongs to all nine neighbours. They take turns being annoyed about it.'},
    barrel:{name:'Barrel',text:'Stamped “oil” in one alphabet and “pickles” in another. Both are true.'},
    crates:{name:'Crates',text:'This way up, says one side. So does the opposite side.'},
    cat:{name:'Wire Cat',text:'Fully mechanical, fully uninterested. It has worked out how to be asleep and disappointed at once.',use:['Stroke it','It purred, then sent me a bill.']},
    parcels:{name:'Pell’s Parcels',text:'One is addressed to “Axel, probably”. The rest are ticking, but politely.',use:['Take yours','A pair of dry socks. No note. Best thing that’s happened all day.']},
    bench:{name:'Bench',text:'Carved with names from nine realities. “P + M” is on there four times.',use:['Sit down','If I sit, I’ll sleep. If I sleep, I’ll wake up somewhere worse.']},
    notice:{name:'Notice Board',text:'Lost: one Tuesday. Found: one Tuesday, slightly used. Wanted: anyone back from the Orchard with both eyebrows.',use:['Read the small one','“Room to let. Must not mind gravity.”']},
    shrine:{name:'Shrine of the Last Machine',text:'It gave out drinks for coins. People leave candles, and now and then it still drops a can.',use:['Press for a drink','Clunk. “Lemon flavour”. Best before two thousand years ago.']},
    cart:{name:'Fruit Cart',text:'The red ones are apples. The yellow ones only think so.'},
    sentry:{name:'Sentry Box',text:'Built for a guard twice the height of the one they hired. There is a very small mug inside.'},
    tinydoor:{name:'Very Small Door',text:'The green door, tenth copy, knee high. The people in the walls say theirs is the original.',use:['Knock with one finger','“Not today,” said a voice about the size of a pea.']},
    grate:{name:'Steam Grate',text:'The dead city breathes out every few seconds. Nobody has told it the news.'},
    sign1:{name:'Shop Sign',text:'Three letters from an alphabet with one surviving reader. She says it means “shop”.'},
    sign2:{name:'Shop Sign',text:'It says “repairs” in the third layer and “bakery” in the sixth. They do a good loaf.'},
    sign3:{name:'Maud’s Sign',text:'Spells, cut and finished. The last letter is a threat.'},
    minder1:{name:'Stall Minder',text:'Rented by the hour, asleep by the minute. One eye is on you. The other is off.',use:['Ask the price','“Yes,” he said. Then he went back to sleep.']},
    minder2:{name:'Stall Minder',text:'She will haggle in any currency, including buttons, favours and gossip.',use:['Haggle','I started at five. She started at my boots. I’m leaving.']}
  },
  people:[
    {id:'market_smith',name:'Orla Grist',about:'Smith. Her right arm is a forge. Her left arm is for tea.',x:-15.8,z:-12,yaw:1.35,height:2.75,scale:1.06,big:true,lines:['Mind the arm. It’s eleven hundred degrees and it’s had a long day.',
      ['This is Ligaria. The whole world, not just the street.','Two thousand years ago the machines got clever, the sky folded up, and everything that ever might have been fell in here.'],
      ['You like the arm? That’s a graft. I do steel ones.','Bring me enough Mojo and I’ll fit you something. You’ll barely miss the old bit.'],
      ['You walked out of the Battleground? With that weapon?','Then it isn’t a weapon yet. Keep hitting things. It’ll wake up.'],
      'Humans, cyborgs, wizards. All of them bring me bent swords, and all of them say they were just sitting there.']},
    {id:'market_courier',name:'Pell Harrow',about:'Courier. Entirely human, and tired of proving it.',x:5.6,z:-46.4,yaw:-.35,height:2.55,lines:['Axel? Sign here. And here. And here, but in the other reality.',
      ['Nine layers, see. Nine worlds had this same street, and when it all folded, they landed in a pile.','I deliver to the green door nine times a day. Only one of them tips.'],
      ['The Game Master’s been running that hallway for years. He showed one hundred and twelve people out before you.','I know because I carried the bags.'],
      'So you’re a hundred and thirteen, and you’re still here. People are going to stare. I’d charge them.',
      'North gate goes to the Glass Orchard. I don’t deliver there. I had a colleague who did.']},
    {id:'market_seller',name:'Maud the Measure',about:'Sells spells by the metre. People ask what is in the hood once.',x:16.6,z:-22.4,yaw:-1.35,height:2.55,lines:['Hush, Haste or Mend? Two metres is plenty. Three and your furniture joins in.',
      ['Magic was always here, dear. In one of the nine, anyway.','The others had wires. Now everybody has a bit of both, and nothing works the first time.'],
      ['Orla will offer you a steel graft. Lovely work, if you don’t mind the rust.','Mine are sewn. A little magic under the skin, small stitches, and it only sings when it’s cold.'],
      'Covey is where the fold came down softest. You can still get a decent night’s sleep there. Ligaria is what it landed on.',
      ['Going to the Orchard? Then buy the Hush.','The trees are glass, and they ring. You want to worry about what the ringing wakes up.']]},
    {id:'market_guard',name:'Sergeant Thimble',about:'Guard of the North Gate. Waist high, and very much by the book.',x:3.7,z:-74.4,yaw:-.2,height:2,scale:1.02,lines:['HALT. Thank you. That was very good halting.',
      ['State your business. Louder. I’m down here.','Leaving by the north gate? Then I must read you the warning. The warning is: don’t.'],
      ['The Glass Orchard is dangerous, citizen. Sharp fruit. Worse gardeners.','Keep to the path, and if you hear a tree ring, be somewhere else.'],
      ['Nobody has passed this gate without my permission in forty years.','They step over me. It’s not the same thing.'],
      'You beat the doorman at the Battleground? One hundred and twelve didn’t. I have saluted you. It was quick. You missed it.']}
  ],
  exits:[{x:0,z:6,r:3.4,label:'Out to the Shatterlands',to:'wilds'},{x:0,z:-80,r:3.6,label:'Leave for the Glass Orchard',to:'orchard'},{x:13,z:-41.8,r:3.2,label:'Down to the Pit',to:'pit'}]
}
