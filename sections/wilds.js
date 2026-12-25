// The Shatterlands: the open world of Ligaria. The ground, chasms and mesas are drawn here from the same map that says where you can stand.
import ORCHARD from './orchard.js';
const PI=Math.PI,W=PI/2,R=Math.random,H=Math.hypot,O='wilds_';
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const nz=(x,z)=>Math.sin(x*.071+z*.043)*.5+Math.sin(x*.163-z*.129+1.7)*.3+Math.sin(z*.31+x*.27+4)*.2;       // soft noise, -1 to 1
const seg=(L,x,z)=>{let q=1e9;for(let i=1;i<L.length;i++){const[a,b]=L[i-1],[c,d]=L[i],k=(c-a)**2+(d-b)**2,u=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/k));q=Math.min(q,H(x-a-u*(c-a),z-b-u*(d-b)))}return q};

// ---------------------------------------------------------------- the map
const REG={crater:[0,84,31],battle:[-86,54,43],moor:[-80,-60,46],camp:[22,-6,30],drown:[84,-76,45],swords:[88,52,42]};
const RIFTS=[[[-142,10],[-100,2],[-60,-6],[-28,18],[10,30],[44,26],[70,4],[100,-12],[142,-20]],[[-30,-142],[-34,-100],[-44,-68]],[[46,142],[44,104],[40,78]]],RW=[6,5,5];
const PATHS=[[[0,90],[0,42],[0,12],[14,0],[18,-30],[5,-70],[0,-116]],[[-6,78],[-40,66],[-70,50],[-80,20],[-80,-22],[-114,-34]],[[10,-12],[-20,-34],[-56,-42],[-82,-54]],[[24,-12],[50,-40],[76,-60],[84,-70]],[[6,78],[26,60],[60,52],[88,48],[104,76]],[[88,48],[106,24]],[[100,30],[100,-32],[88,-60]],[[0,90],[-12,108],[-24,112]],[[-80,-22],[-82,-54]]];
const BRIDGES=[['ScrapBridge',0,26.6,3.2,14.8,'scrapbridge'],['ArmBridge',-80,-2,3.3,15.6,'armbridge'],['SwordBridge',100,-11,3.1,15.4,'swordbridge']];
const MESAS=[[-46,98,10,8,5],[-49,101,6,5,10],[26,112,8,6,5],[-114,84,8,12,7],[-116,88,5,6,12.5],[62,106,10,8,5.5],[65,109,6,5,11],[56,-6,8,6,5],[58,-8,5,4,10],[-13,-60,8,9,5.5],[-12,-64,5,5,11],[34,-88,10,8,5.5],[37,-91,6,5,11],[-106,-104,10,8,6],[-110,-107,6,5,12],[-60,-106,8,7,5.5],[114,-40,7,8,6],[46,43,7,5,5],[-38,42,9,6,5],[-41,41,5,4,10],[118,-100,6,9,7],[-52,72,5,4,4.5],[30,24,0,0,0]].filter(m=>m[4]);
const S=4,N=33,cell=(i,j)=>[(i+.5)*S,(j+.5)*S];
const solid=(x,z)=>{const e=Math.max(Math.abs(x),Math.abs(z));if(e>122+6*nz(x*2.3,z*2.3)||H(x,z)>160)return false;return!RIFTS.some((r,k)=>seg(r,x,z)<RW[k]+1.6*nz(x*3,z*3))};
const GRID=new Set(),key=(i,j)=>i*1000+j;for(let i=-N;i<N;i++)for(let j=-N;j<N;j++)if(solid(...cell(i,j)))GRID.add(key(i,j));
const rects=(()=>{const out=[],open=new Map();for(let j=-N;j<=N;j++){const runs=new Set();let a=null;for(let i=-N;i<=N;i++){const on=j<N&&GRID.has(key(i,j));if(on&&a===null)a=i;if(!on&&a!==null){runs.add(a+','+i);a=null}}
  for(const[k,j0]of[...open])if(!runs.has(k)){const[p,q]=k.split(',').map(Number);out.push({cx:(p+q)/2*S,hx:(q-p)/2*S+.05,z0:j0*S-.05,z1:j*S+.05});open.delete(k)}for(const k of runs)if(!open.has(k))open.set(k,j)}
  for(const[,x,z,hx,hz]of BRIDGES)out.push({cx:x,hx,z0:z-hz,z1:z+hz});return out})();
const region=(x,z)=>{let b=null,q=1+.16*nz(x*2,z*2);for(const k in REG){const[a,c,r]=REG[k],d=H(x-a,z-c)/r;if(d<q){q=d;b=k}}return b||'waste'};

// ---------------------------------------------------------------- what stands where: [part, x, z, turn, scale, height, thing, always drawn]
const BOX={Dome:[...Array(9)].map((_,i)=>[Math.cos(PI+i*PI/8)*24,-Math.sin(PI+i*PI/8)*24,1.5,1.5,6]),SkyShard:[[0,0,4.6,1,7]],Upthrust:[[0,0,5.8,1.3,4.6]],Seats:[0,1,2,3].map(j=>[0,-j*1.3,4.5,.7,.95+.8*j]),Board:[[0,0,5,.7,8]],
  Knight:[[5,6,2.4,4.6,11],[-5,-6,2.2,5.8,5],[0,-3,5,3.2,30],[0,11.2,1.9,.9,18]],Hand:[[0,-.6,3.6,3.2,14]],Helm:[[0,0,4.9,4.9,9]],Engine:[[0,0,5.4,7.4,7.4]],Petrified:[[.6,-1.8,5.6,2.6,3.2]],Standard:[[0,0,.6,.6,10]],Chain:[[0,0,2,2,30]],Moorstone:[[0,0,3.8,.8,6]],
  Walker:[[15.5,13,2.6,2.6,4],[-15.5,13,2.6,2.6,4],[15.5,-13,2.6,2.6,4],[-15.5,-13,2.6,2.6,4]],TentA:[[0,0,2.5,2.5,3.4]],TentB:[[0,0,2.5,2.5,3.4]],Wagon:[[0,0,1.8,3.1,5]],Fire:[[0,0,1.2,1.2,1]],Crates:[[-.2,0,2.2,.8,1.2]],Mast:[[0,0,.4,.4,13]],
  Nave:[[10,0,3.8,3.8,26],[-10,0,3.8,3.8,26],[0,-1,6.6,2.4,20]],NaveArch:[[11,0,1.5,1.5,8],[-11,0,1.5,1.5,8],[17,0,1.1,1.1,4.5],[-17,0,1.1,1.1,4.5]],Spire:[[0,0,3.3,3.3,12]],BigBell:[[0,0,4,4,6]],Diver:[[0,0,1.3,1.3,6]],Boat:[[0,0,2.5,1.1,1.1]],
  SwordA:[[0,0,1.9,.9,17]],SwordB:[[0,0,1.5,.8,15]],SwordC:[[0,0,2.6,.9,9]],Spear:[[0,0,.4,.4,19]],Axe:[[0,0,.8,.8,12]],
  NineGate:[[9.4,0,4.4,3.4,20],[-9.4,0,4.4,3.4,20],[5.9,0,1,1.7,8],[-5.9,0,1,1.7,8]],GlassGate:[[4.5,0,.6,.6,5],[-4.5,0,.6,.6,5],[9,0,2.8,.6,3],[-9,0,2.8,.6,3]],
  HollowGate:[...[0,1,2,3,4,5].map(i=>[0,6.6-1.1*i,4.4-.15*i,.8,.55*(i+1)]),[0,-2,6,3,3.3],[8.4,-2,1.2,1.2,4],[-8.4,-2,1.2,1.2,5],[4.2,-1.4,1,1.1,10],[-4.2,-1.4,1,1.1,12],[8.4,3.6,.5,.5,3],[-8.4,3.6,.5,.5,3]],PitHead:[[0,0,5.4,5.4,1.6],[5,0,.6,.6,8],[-5,0,.6,.6,8]],
  CoveyDoor:[[0,-1.4,1.7,.5,6],[4.2,-2.6,1.9,.15,1.6],[-4.2,-2.6,1.9,.15,1.6],[3.4,-1.1,1.3,.6,1.3],[-3.4,-1.1,1.3,.6,1.3],[-4.6,2.4,.35,.6,2.2],[5.4,1.6,.2,.2,6]],
  Train:[[0,0,2.8,3.4,14]],Ferris:[[0,-.8,9,1.5,3],[7,-2.6,.6,.6,4],[-7,-2.6,.6,.6,4]],Ribs:[...[0,1,2,3,4,5,6].flatMap(i=>[1,-1].map(s=>[s*(5.6-Math.abs(i-2.6)*.35)*.9,12.4-i*4,.55,.55,6])),[0,18,2.2,4,4]],Dish:[[0,0,3,3,2.4]],Stairs:[[0,0,.6,.6,15]],
  ClockFace:[[0,0,5,.9,8]],Statue:[[0,0,1.5,1.5,6]],Signpost:[[0,0,.2,.2,4]],Waystone:[[0,0,1.2,1.2,5]],DeadTree:[[.2,0,.7,.7,5]],RockA:[[0,0,2.1,1.9,2]],Needle:[[0,0,2,2,11]]};
const L=true,P=[
  // Fallpoint
  ['Dome',0,84,0,1,0,'dome',L],['SkyShard',-15,62,.5,1,0,'shard',L],['SkyShard',14,56,-.7,1.15,0,'shard',L],['SkyShard',28,82,1.2,.9,0,'shard'],['SkyShard',-27,82,-1,.95,0,'shard'],['SkyShard',-12,43,.2,.8,0,'shard'],['SkyShard',9,14,-.3,.7,0,'shard'],['Seats',-14,76,.7,1,0,'seats'],['Board',17,66,-.5,1,0,'board'],
  ['Upthrust',-24,68,.8,1.1,0,'upthrust'],['Upthrust',25,70,-.8,1.1,0,'upthrust'],['Upthrust',-29,97,1.9,1.1,0,'upthrust'],['Upthrust',30,95,-1.9,1.1,0,'upthrust'],['Upthrust',10,112,PI,1,0,'upthrust'],
  // The Long Argument
  ['Knight',-92,64,.5,1,0,'knight',L],['Hand',-104,30,-.4,1,0,'hand',L],['Helm',-68,34,-.6,1,0,'helm',L],['Engine',-60,60,-1.1,1,0,'engine',L],['Engine',-100,96,.7,1,0,'engine',L],
  ['Petrified',-80,42,.3,1,0,'petrified'],['Petrified',-72,72,2.8,1,0,'petrified'],['Petrified',-112,56,1.3,1,0,'petrified'],['Petrified',-94,20,-.3,1,0,'petrified'],...[[-76,58],[-98,48],[-86,30],[-64,46],[-88,84],[-110,42],[-76,96]].map(([x,z],i)=>['Standard',x,z,i*1.7,1+.1*(i%3),0,'standard']),
  // The Untethered Moor
  ['TowerDown',-88,-72,.3,1,9,'towerdown',L],['TowerDown',-58,-60,1.4,.62,14,'towerdown',L],['TowerDown',-112,-84,2.2,.8,16,'towerdown',L],['Chain',-88,-84,.4,1,0,'chain',L],['Chain',-104,-76,1.1,1,0,'chain',L],
  ['Isle',-74,-68,0,1.05,4,'isle'],['Isle',-66,-74,1,.95,8,'isle'],['Isle',-72,-82,2,1,12,'isle'],['Isle',-80,-88,3,.85,16,'isle'],['Isle',-98,-52,1,1,5,'isle'],['Isle',-106,-60,2,.8,9,'isle'],['Isle',-60,-36,2,.6,15,'isle',L],['Isle',-120,-50,.4,1.4,22,'isle',L],['Isle',-50,-86,2.4,1.5,24,'isle',L],['Isle',-92,-112,1,1.7,20,'isle',L],
  ['Moorstone',-70,-50,.5,1,0,'moorstone'],['Moorstone',-94,-42,-.4,1.1,0,'moorstone'],['Moorstone',-62,-90,1.2,1,0,'moorstone'],
  // Walker's Rest
  ['Walker',24,-6,.25,1,0,'walker',L],['Fire',21,2,0,1,0,'fire'],['TentA',12,8,.4,1,0,'tenta'],['TentB',31,9,-.5,1.1,0,'tentb'],['TentA',38,-2,-1.2,.95,0,'tenta'],['TentB',8,-18,.9,1,0,'tentb'],['TentA',32,-24,-2.4,1.05,0,'tenta'],['Wagon',28,-12,1.9,1,0,'wagon'],['Wagon',4,-8,-.9,1,0,'wagon'],['Wagon',44,-20,.7,1,0,'wagon'],['Crates',15,-10,.3,1,0,'crates'],['Crates',27,3,-1.2,1,0,'crates'],['Crates',37,-13,2,1,0,'crates'],['Mast',22,-22,0,1,0,'mast'],
  // Low Vespers
  ['Nave',86,-98,0,1,0,'nave',L],['NaveArch',86,-86,0,1,0,'navearch',L],['NaveArch',86,-76,0,1,0,'navearch',L],['NaveArch',86,-66,0,.92,0,'navearch',L],['Spire',58,-78,.2,1,0,'spire',L],['Spire',112,-78,.5,1.15,0,'spire',L],['Spire',106,-112,.1,.8,0,'spire',L],['BigBell',70,-88,.6,1,0,'bell'],['Diver',72,-70,.7,1,0,'diver'],['Diver',101,-68,-.6,1,0,'diver'],
  ['Candles',80,-71,0,1,0,'candles'],['Candles',93,-82,1,1.1,0,'candles'],['Candles',64,-68,2,1,0,'candles'],['Candles',84,-90,3,1,0,'candles'],['Boat',64,-60,.4,1,0,'boat'],['Boat',98,-90,1.4,1,0,'boat'],['Boat',104,-56,2.5,1,0,'boat'],
  // The Grudge Wood
  ...[['A',84,62,.2,1.25],['A',70,44,1,.8],['A',104,50,-.5,.95],['A',92,34,.7,.7],['A',76,84,1.4,1],['A',62,66,-.3,.6],['A',116,60,.4,.8],['A',96,94,.2,.7],['B',78,52,.4,1],['B',96,60,-1,.9],['B',66,58,2.2,.7],['B',108,38,.2,.75],['B',88,74,-.4,1.1],['B',112,78,1,.8],['C',74,36,.3,1],['C',98,42,-.6,.8],['C',90,84,.5,1.1],['C',58,42,-.2,.7],['C',114,96,.7,1]].map(([k,x,z,r,s])=>['Sword'+k,x,z,r,s,0,{A:'sworda',B:'swordb',C:'swordc'}[k],s>.9]),
  ...[[82,40],[70,72],[104,66],[92,56],[118,46],[84,96]].map(([x,z],i)=>['Spear',x,z,i*1.9,.9+.1*(i%3),0,'spear',i<2]),['Axe',72,62,.4,1,0,'axe',L],['Axe',100,82,-.9,.8,0,'axe'],['Axe',86,24,.9,.9,0,'axe'],
  // bridges and ways out
  ...BRIDGES.map(([n,x,z,,,t])=>[n,x,z,0,1,.07,t,L]),['NineGate',0,-116,0,1,0,'ninegate',L],['GlassGate',111,18,-1.1,1,0,'glassgate',L],['HollowGate',-115,-36,1.35,1,0,'hollowgate',L],['PitHead',107,86,-.6,1,0,'pithead',L],['CoveyDoor',-24,112,.35,1,0,'coveydoor',L],
  // lost pieces of other places
  ['Train',-22,-14,.6,1,0,'train',L],['Ferris',-32,-76,.55,1,0,'ferris',L],['Ribs',14,-54,.18,1,0,'ribs',L],['Dish',60,-28,-.7,1,0,'dish',L],['Stairs',-44,8,0,1,0,'stairs',L],['ClockFace',-46,-22,.5,1,0,'clock',L],['Statue',38,-50,-.5,1,0,'statue'],['Statue',-22,56,.8,1,0,'statue'],['Dish',-84,112,.4,.8,0,'dish'],['Train',40,-112,-.9,.9,0,'train'],
  ['Signpost',4.6,45,.3,1,0,'signpost'],['Signpost',9,-22,-.4,1,0,'signpost'],['Signpost',-74,24,.6,1,0,'signpost'],['Signpost',91.5,43.5,1,1,0,'signpost'],['Signpost',-73,-26,.2,1,0,'signpost'],['Signpost',95,-34,0,1,0,'signpost'],
  ...[[-5,50],[-34,60],[34,52],[-6,-84],[-34,-46],[56,-52],[-86,-30],[106,-30],[-6,-104],[6,-104]].map(([x,z],i)=>['Waystone',x,z,i,1,0,'waystone']),
  ...[[-20,30],[20,44],[-52,30],[-32,-54],[46,-66],[24,-72],[-10,-36],[52,60],[-56,108],[36,60],[-70,-104],[118,2],[62,-112],[-112,8],[14,100],[-18,-108]].map(([x,z],i)=>['DeadTree',x,z,i*2.3,.85+.12*(i%4),0,'deadtree']),
  ...[[-52,50],[38,34],[-30,-30],[48,-78],[-4,-44],[72,20],[-60,18],[22,-104],[-120,64],[118,70],[-48,-48],[60,86],[-14,100],[34,-34],[-96,-24],[76,-40],[-70,10],[10,-96]].map(([x,z],i)=>['RockA',x,z,i*1.3,.7+.25*(i%4),0,null]),
  ...[[-60,30],[40,-66],[-26,-60],[118,-62],[-120,20],[52,78],[-90,-20],[-66,-120],[24,-116],[66,-46],[-104,110],[84,112]].map(([x,z],i)=>['Needle',x,z,i*1.9,.8+.2*(i%3),0,'needle',i%2])
];
const onMesa=(x,z)=>MESAS.some(m=>Math.abs(x-m[0])<m[2]+1.5&&Math.abs(z-m[1])<m[3]+1.5);
const PLACED=P.filter(([n,x,z])=>!/^(RockA|DeadTree|Needle|Standard|Spear|Waystone)$/.test(n)||!onMesa(x,z)&&[[-1,0],[1,0],[0,-1],[0,1],[0,0]].every(([a,b])=>GRID.has(key(Math.floor((x+a*2)/S),Math.floor((z+b*2)/S)))));
const boxes=[...MESAS.map(([x,z,hx,hz,h])=>({x,z,hx,hz,h})),...PLACED.flatMap(([n,x,z,r,k,y])=>y?[]:(BOX[n]||[]).map(([a,b,hx,hz,h])=>{const c=Math.cos(r),s=Math.sin(r),q=n==='Stairs'?0:1;return{x:x+(a*c+b*s)*k,z:z+(b*c-a*s)*k,hx:(Math.abs(c)*hx+Math.abs(s)*hz)*k*(q?.94:1),hz:(Math.abs(s)*hx+Math.abs(c)*hz)*k*(q?.94:1),h:h*k}}))];
const plats=[...PLACED.filter(p=>p[0]==='Isle').map(([,x,z,,k,y])=>({x,z,r:3.9*k,y:y+.03*k})),...[...Array(9)].map((_,j)=>{const i=j*3+1,a=i*.52;return{x:-44+Math.cos(a)*1.9,z:8-Math.sin(a)*1.9,r:1.5,y:.5+i*.58}})];
const MARK=[[0,84,'Fallpoint'],[-86,54,'The Long Argument'],[-84,-66,'The Untethered Moor'],[22,-6,'Walker’s Rest'],[86,-84,'Low Vespers'],[86,56,'The Grudge Wood'],[0,-114,'Ninefold Market'],[111,18,'The Glass Orchard'],[-115,-36,'The Hollow'],[107,86,'The Pit'],[-24,112,'Covey'],[-32,-76,'The Half Wheel']];
const foe=(e,x,z,k,el=null)=>[e,x,z,k,el];
export default {
  id:'wilds',name:'The Shatterlands',world:'Ligaria',files:['wilds','wilds_mismatch','wilds_piper','wilds_quill','wilds_gantry','wilds_low','wilds_tamsin','orchard_gleaner','orchard_moth','orchard_frame'],
  quest:'Find somebody who can tell you where you landed.',
  intro:[['Axel','…Ow. Again.'],['Axel','The sky’s on the ground. There’s another sky behind it. That one’s ripped.'],['The Game Master','You LEFT! Through the CEILING! Nobody has ever left through the ceiling!'],['Axel','He threw me.'],['The Game Master','He shows people out, dear boy. Mind the edges. Ligaria has a great many edges.']],
  stage:{rects,plats,props:[],boxes,bound:200,cz:0,top:60,sea:-13,start:{x:0,z:91,yaw:PI},rad:.6,slow:.95},
  lights:[[0,5,84,0xff7a5a,60],[-9,9,97,0xffb070,150],[9,9,97,0xff9ab0,150],[-14,4,70,0xff9a6a,40],[21,2.2,2,0xff9a3c,60],[18,8,-12,0xffb050,60],[34,6,2,0xffb050,40],[30,4,-18,0xffb050,40],[8,4,-14,0xffa050,34],[0,6,-110,0xffb050,80],[-9,5,-108,0xff8a5a,50],[9,5,-108,0x6df5dc,50],[111,6,20,0x6df5dc,60],[104,5,16,0xff8ab0,40],
    [-112,8,-36,0xb48bff,80],[-106,3,-33,0xb48bff,40],[107,4,86,0xff5a3c,70],[-24,5,113,0xffc060,60],[0,3.6,14,0x6df5dc,30],[0,3.6,38,0xffb050,30],[86,3,-88,0x6df5dc,60],[80,2,-71,0xffb050,40],[93,2,-82,0xffb050,40],[64,2,-68,0xffb050,34],[-92,16,60,0xb48bff,40],[84,8,62,0xff7a5a,50],[-88,14,-72,0xffb050,60],[-32,8,-72,0xffb050,60],[60,4,-26,0x9dff6a,30],[100,2,-11,0xff6a4a,40],[88,6,74,0xff7a5a,40]],
  mood:{a:[.36,.5,.36],b:[.07,.2,.23],c:[.02,.035,.09],sc:[.72,.85,.66],sd:[-.42,.36,-.83],h:[0x9ac0b4,0x46384a,.95],s:[0xe6f2c8,1.95],p:[-30,46,-34],f:0x3f6660,fr:[45,215],cl:0,fl:0,st:.8},
  clouds:false,
  markers:MARK.map(([x,z,name])=>({x,z,name})),
  build({put,G,THREE,scene}){
    const C=h=>new THREE.Color(h),cols=a=>a.map(C),me=this;this.cull=[];
    const PALS={crater:cols([0x6a6272,0x595262,0x7a7080]),battle:cols([0x96604a,0x85523f,0xa56e54]),moor:cols([0x7466a6,0x655797,0x8576b6]),camp:cols([0xb48f5e,0xa58252,0xc39e6c]),drown:cols([0x1f5a64,0x184a56,0x2b6f76]),swords:cols([0x464c5c,0x3b4150,0x525968]),waste:cols([0x6f8068,0x61725c,0x7f9078])},
      PATH=cols([0xcfc2a2,0xbdb092,0xdccfb0]),DARK=C(0x16122a),ROCK=cols([0x5a4a66,0x4b3d58,0x6b5a76,0x3d3150]),VEIN=C(0x3fa89a),GRASS={battle:cols([0xc87a3a,0x9a4a34]),moor:cols([0xb48ad8,0x8f5fc0]),camp:cols([0xd8b060,0xa88a40]),drown:cols([0x3f9a7a,0x2f7a6a]),swords:cols([0xb03a48,0x7a2438]),waste:cols([0x8fb060,0x5f8a58]),crater:cols([0xff8a5a,0x8a4a5a])};
    class Buf{constructor(){this.p=[];this.n=[];this.s=[];this.c=[];this.m=[]}
      face(v,c,mt=0,sn=null){const[a,b,d]=v,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=H(...n)||1;for(let i=1;i<v.length-1;i++)for(const q of[0,i,i+1]){this.p.push(...v[q]);this.n.push(n[0]/l,n[1]/l,n[2]/l);this.s.push(...(sn?sn[q]:[n[0]/l,n[1]/l,n[2]/l]));this.c.push(c.r,c.g,c.b);this.m.push(mt)}}
      geo(){const g=new THREE.BufferGeometry(),f=(n,a,k)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k));f('position',this.p,3);f('normal',this.n,3);f('sn',this.s,3);f('color',this.c,3);f('mt',this.m,1);return g}}
    const rg=rnd(7),J={},jv=(i,j)=>J[key(i,j)]??=[i*S+(rg()-.5)*1.3,j*S+(rg()-.5)*1.3],tuft=(b,x,z,y,h,w,c,r)=>{const a=r()*6,t=[x+(r()-.5)*h*.6,y+h,z+(r()-.5)*h*.6];for(let k=0;k<3;k++){const p=a+k*2.1,q=p+2.1;b.face([[x+Math.cos(q)*w,y,z+Math.sin(q)*w],[x+Math.cos(p)*w,y,z+Math.sin(p)*w],t],c)}};
    // the plates of the ground, in chunks so that only what you face is drawn
    const CH=11;for(let ci=-N;ci<N;ci+=CH)for(let cj=-N;cj<N;cj+=CH){const b=new Buf(),r=rnd(ci*77+cj*13+5);
      for(let i=ci;i<ci+CH;i++)for(let j=cj;j<cj+CH;j++){if(!GRID.has(key(i,j)))continue;const[x,z]=cell(i,j),q=[jv(i,j+1),jv(i+1,j+1),jv(i+1,j),jv(i,j)],reg=region(x,z),pd=Math.min(...PATHS.map(p=>seg(p,x,z)));
        b.face(q.map(([a,c])=>[a,-.07,c]),DARK);const pave=pd<2.6+.8*nz(x*4,z*4),K=pave?PATH:PALS[reg],wet=reg==='drown'&&!pave;
        let parts=[q];if(r()<.4){const u=.35+r()*.3,m=(a,c,k)=>[a[0]+(c[0]-a[0])*k,a[1]+(c[1]-a[1])*k];parts=r()<.5?[[q[0],m(q[0],q[1],u),m(q[3],q[2],1-u),q[3]],[m(q[0],q[1],u),q[1],q[2],m(q[3],q[2],1-u)]]:[[q[0],q[1],m(q[1],q[2],u),m(q[0],q[3],1-u)],[m(q[0],q[3],1-u),m(q[1],q[2],u),q[2],q[3]]]}
        for(const s of parts){const cx=s.reduce((a,p)=>a+p[0],0)/4,cz=s.reduce((a,p)=>a+p[1],0)/4,y=wet?-.04:(r()-.5)*.07,o=wet?.99:.95,dc=reg==='crater'?Math.min(1,H(cx,cz-84)/26):1,c=K[r()*3|0].clone().multiplyScalar(dc<1&&!pave?.45+.55*dc:1);b.face(s.map(([a,d])=>[cx+(a-cx)*o,y,cz+(d-cz)*o]),c,wet?1:0)}
        if(!pave&&!onMesa(x,z)){const n=(reg==='swords'||reg==='moor'?.75:reg==='crater'?.15:.4);if(r()<n)for(let k=0;k<4;k++)tuft(b,x+(r()-.5)*3.4,z+(r()-.5)*3.4,0,.35+r()*(reg==='swords'?.9:.6),.1+r()*.08,GRASS[reg][r()*2|0],r)}
        for(const[di,dj,A,B]of[[0,1,0,1],[1,0,1,2],[0,-1,2,3],[-1,0,3,0]])if(!GRID.has(key(i+di,j+dj))){let a=q[A],c=q[B],y0=0;const nx=di*.7,nZ=dj*.7;for(let k=0;k<4;k++){const y1=-[1.6,4.2,8,15][k],o=[.3,-.5,.2,-1.4][k],a2=[q[A][0]+nx*o+(r()-.5)*.3,q[A][1]+nZ*o],c2=[q[B][0]+nx*o,q[B][1]+nZ*o+(r()-.5)*.3];b.face([[c[0],y0,c[1]],[a[0],y0,a[1]],[a2[0],y1,a2[1]],[c2[0],y1,c2[1]]].reverse(),k===2&&r()<.16?VEIN:ROCK[(k+(r()*2|0))%4]);a=a2;c=c2;y0=y1}}}
      if(b.p.length){const m=new THREE.Mesh(b.geo(),scene.mat);m.receiveShadow=true;G.add(m)}}
    // mesas: banded blocks you can jump on
    const mr=rnd(21);for(const[x,z,hx,hz,h]of MESAS){const b=new Buf(),reg=region(x,z),K=PALS[reg],cn=[[-1,1],[1,1],[1,-1],[-1,-1]],lv=[0,h*.34,h*.7,h],out=[.5,.05,.3,-.05],pt=(c,k,u,d)=>{const e=out[k]+(u>0&&u<1?(mr()-.5)*.5:0);return[x+(c[0]*(1-u)+d[0]*u)*(hx+e),lv[k],z+(c[1]*(1-u)+d[1]*u)*(hz+e)]};
      for(let f=0;f<4;f++){const c=cn[f],d=cn[(f+1)%4],n=Math.max(2,Math.round((c[0]===d[0]?hz:hx)/2.2)),row=lv.map((_,k)=>[...Array(n+1)].map((_,i)=>pt(c,k,i/n,d)));for(let k=0;k<3;k++)for(let i=0;i<n;i++){const v=[row[k][i],row[k][i+1],row[k+1][i+1],row[k+1][i]];b.face(v,ROCK[(k*2+(mr()*2|0))%4],0,v.map(p=>{const a=p[0]-x,e=p[2]-z,l=H(a,e)||1;return[a/l*.8,p[1]>h-.1?.6:0,e/l*.8]}))}}
      const nx=Math.round(hx/1.6),nZ=Math.round(hz/1.6);b.face([[x-hx,h-.06,z+hz],[x+hx,h-.06,z+hz],[x+hx,h-.06,z-hz],[x-hx,h-.06,z-hz]],DARK,0,cn.map(([a,c])=>[a*.6,.5,c*.6]));for(let i=0;i<nx;i++)for(let j=0;j<nZ;j++){const a0=x-hx+2*hx*i/nx+.08,a1=a0+2*hx/nx-.16,c0=z-hz+2*hz*j/nZ+.08,c1=c0+2*hz/nZ-.16;b.face([[a0,h,c1],[a1,h,c1],[a1,h,c0],[a0,h,c0]],K[mr()*3|0]);if(mr()<.35)for(let k=0;k<3;k++)tuft(b,a0+mr()*(a1-a0),c0+mr()*(c1-c0),h,.3+mr()*.6,.11,GRASS[reg][mr()*2|0],mr)}
      const p={body:b.geo()};scene.inked(scene.put(G,p,0,0,0),p)}
    // the glow down in the cracks, and the mist beyond the edge
    const mist=this.mist=new THREE.Mesh(new THREE.PlaneGeometry(1100,1100),new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 p;varying float d;void main(){p=position.xy;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
      fragmentShader:`varying vec2 p;varying float d;uniform float t;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 q=p*.07;float a=n(q+t*.05)*.55+n(q*2.3-t*.08)*.3+n(q*5.1+t*.1)*.15;float in_=1.-smoothstep(100.,140.,max(abs(p.x),abs(p.y)));vec3 c=mix(vec3(.05,.03,.12),vec3(.34,.1,.42),smoothstep(.3,.7,a));c=mix(c,vec3(1.1,.42,.3),smoothstep(.62,.74,a)*in_);c=mix(c,vec3(.13,.24,.22),(1.-in_)*.85);c=mix(c,vec3(.36,.5,.36),smoothstep(120.,480.,d)*.9);gl_FragColor=vec4(c,1.);}`}));mist.rotation.x=-W;mist.position.y=-14.5;G.add(mist);
    // everything placed by hand
    const self=n=>{const m=new THREE.MeshBasicMaterial({vertexColors:true,fog:false});return m};
    for(const[n,x,z,r,k,y,t,far]of PLACED){const g=put(O+n,x,z,r,k,y,t?{thing:t}:{});g.userData.far=far?(/^(Knight|TowerDown|Walker|Nave|Ferris|NineGate|Dome)$/.test(n)?999:/^(Sword.|Axe|NaveArch|SkyShard|Engine|Isle|Chain|Dish|Train|Spire)$/.test(n)?128:165):/^(RockA|DeadTree|Signpost|Crates|Candles|Boat|Standard|Waystone|Spear|Fire|Diver|Statue|Moorstone|Upthrust)$/.test(n)?72:98;g.userData.at=[x,z];this.cull.push(g);if(n==='Spire'){g.rotation.z=k>1?-.16:.12;g.position.y=-1}if(n==='TowerDown'){g.rotation.x=.05;(this.towers??=[]).push(g)}if(n==='Nave')g.rotation.z=.035;if(n==='SwordA'||n==='SwordB')g.rotation.z=.12*Math.sin(x)}
    // the purple door back into the Hollow
    {const a=1.35,q=new THREE.Mesh(new THREE.CircleGeometry(3.3,28),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:this.mist.material.uniforms.t},vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;void main(){float r=length(u)*2.,a=atan(u.y,u.x),w=step(.5,.5+.5*sin(a*3.+r*8.-t*2.));vec3 c=mix(vec3(.1,.03,.26),vec3(.45,.24,.95),w);c=mix(c,vec3(.95,.8,1.3),smoothstep(.35,.05,r));gl_FragColor=vec4(c,1.);}'}));q.scale.set(1,1.35,1);q.position.set(-115-1.4*Math.sin(a),7.6,-36-1.4*Math.cos(a));q.rotation.y=a;G.add(q)}
    // sky furniture rides along with you: the tear, the second moon. The city stays put
    const sky=this.sky=new THREE.Group();G.add(sky);const m2=put(O+'Moon2',0,0,0,1,0,{ink:false,shadow:false});m2.children[0].material=self();m2.removeFromParent();sky.add(m2);m2.position.set(300,190,-330);m2.lookAt(0,0,0);m2.children[0].material.color.setScalar(.8);
    const dir=(az,el,d)=>[Math.sin(az)*Math.cos(el)*d,Math.sin(el)*d,-Math.cos(az)*Math.cos(el)*d],tr=rnd(5),tear=(a0,e0,a1,e1,n,w,d)=>{const E=[],F=[],GL=[],pts=[];for(let i=0;i<=n;i++){const u=i/n,j=i&&i<n?(tr()-.5)*w*2.4:0;pts.push([a0+(a1-a0)*u,e0+(e1-e0)*u+j,w*Math.sin(PI*Math.min(1,u*.96+.02))*(.6+tr()*.8)])}
        const v=[],c=[],add=(p,k)=>{v.push(...p);c.push(...k)},col=[[1,.86,.6],[1,.42,.26],[.5,.12,.3],[.1,.13,.2]];for(let i=0;i<n;i++)for(const s of[1,-1])for(let b=0;b<3;b++){const o=[0,.34,.62,1][b],o2=[0,.34,.62,1][b+1],q=(p,k)=>dir(p[0],p[1]+s*p[2]*k,d);const A=q(pts[i],o),B=q(pts[i+1],o),X=q(pts[i],o2),Y=q(pts[i+1],o2);for(const[z,k]of[[A,b],[B,b],[Y,b],[A,b],[Y,b],[X,b]])add(z,col[k])}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;sky.add(m)};
    tear(-1.25,.5,.75,.86,26,.075,540);tear(-.35,.68,-.62,.98,9,.03,538);tear(.15,.76,.42,.5,10,.03,538);tear(-.85,.58,-1.05,.36,8,.024,538);tear(1.7,.7,3.1,.55,18,.05,540);tear(2.4,.62,2.2,.34,8,.022,538);
    const city=put(O+'Skyline',0,-400,0,1.6,-30,{ink:false,shadow:false});city.children[0].material=self();for(const[x,z,r,k]of[[-470,60,W,.8],[460,120,-W,.72],[60,480,PI,.6]]){const c=put(O+'Skyline',x,z,r,k,-30,{ink:false,shadow:false});c.children[0].material=self();c.children[0].material.color.setScalar(1.5)}
    // debris hanging off the edge of the map
    for(const[n,x,z,r,k,y]of[['Isle',-160,20,0,4,14],['Isle',165,-50,1,5,30],['Isle',150,90,2,3,8],['Isle',-150,-120,2,5,34],['Isle',40,170,1,4,20],['TowerDown',-168,-40,.4,1.6,20],['TowerDown',160,-130,1,1.5,10],['Isle',60,-165,1,3.4,22],['Isle',-70,-170,2,3,6],['TowerDown',-60,176,.2,1.2,8]])put(O+n,x,z,r,k,y,{shadow:false});
  },
  update({scene,dt,t,focus,bits}){
    this.mist.material.uniforms.t.value=t;this.sky.position.set(focus.x,0,focus.z);
    if((this.ct=(this.ct||0)-dt)<0){this.ct=.3;for(const g of this.cull)g.visible=H(g.userData.at[0]-focus.x,g.userData.at[1]-focus.z)<g.userData.far}
    this.towers?.forEach((g,i)=>g.rotation.y+=dt*.02*(i%2?1:-1));
    const r=region(focus.x,focus.z),K={crater:[0xff8a5a,0xffd0a0],battle:[0xd08a5a,0xb48bff],moor:[0xc79bff,0xe8d8ff],camp:[0xffc070,0xffe0a0],drown:[0x6df5dc,0xd0fff0],swords:[0xff6a5a,0x9a8a9a],waste:[0xb8d890,0xfff0c0]}[r],up=r==='moor'?2.2:r==='crater'?1.4:.5;
    if(R()<.55)bits({x:focus.x+(R()-.5)*44,y:R()*6,z:focus.z+(R()-.5)*44},1,K,{sp:.8,up,size:.1,g:-.8,life:2.6});
    if(R()<.35){const a=focus.x+(R()-.5)*60,b=focus.z+(R()-.5)*60;if(!GRID.has(key(Math.floor(a/S),Math.floor(b/S))))bits({x:a,y:-9,z:b},1,[0xff8a5a,0xc77bff],{sp:.6,up:4,size:.16,g:-1.6,life:2.6})}
    if(H(focus.x-21,focus.z-2)<40&&R()<.4)bits({x:21+(R()-.5),y:1.2,z:2+(R()-.5)},1,[0xffb23c,0xff7a2a],{sp:.5,up:3,size:.1,g:-1,life:1.2});
    this.flap(t,scene);
  },
  flap(t,s){const m=this.models.orchard_moth;if(!m)return;const L=m.wingL.body,Q=m.wingR.body,seen=this.seen??=new WeakMap();for(const r of s.s.children){let w=seen.get(r);if(!w){w=[];if(r!==s.env.wilds)r.traverse(o=>{if(o.isMesh&&o.castShadow&&(o.geometry===L||o.geometry===Q))w.push([o.parent,o.geometry===L?1:-1])});seen.set(r,w)}for(const[g,k]of w)g.rotation.y=k*(-.15+Math.sin(t*15+r.id)*.5)}},
  things:{
    dome:{name:'Broken sky-dome',text:'The arena had a painted sky. You went through it. The stars are the size of dinner plates and they’re still plugged in.',use:['Look up at the hole','I’m not climbing back up that.']},
    shard:{name:'Piece of sky',text:'Sunset, slightly chipped. The back says “this side in”.'},
    seats:{name:'Arena seats',text:'Four rows of velvet, fallen in one piece. Somebody left a cushion and half a sandwich.',use:['Sit down','Best view I’ve had all day.']},
    board:{name:'Scoreboard',text:'It reads 113 to nothing. You’re the one with nothing.',use:['Hit it','Still nothing.']},
    upthrust:{name:'Crater rim',text:'The ground stood up to see what had landed.'},
    knight:{name:'The Kneeling Giant',text:'He stopped to catch his breath, and stone caught him first. His eyes are still on.',use:['Knock on his boot','Solid. Something in there sighed.']},
    hand:{name:'The Other Giant',text:'Only the hand made it out. It could be asking for help, or for the bill.'},
    helm:{name:'Empty helm',text:'Big enough to sleep in. The light in the grille says somebody does.',use:['Say hello','It said hello back, but later.']},
    engine:{name:'War engine',text:'Half trebuchet, half tank. Two worlds agreed on one thing, and it was this.'},
    petrified:{name:'Stone company',text:'Six soldiers, mid-charge for two thousand years. The one at the back is clearly walking.'},
    standard:{name:'War banner',text:'Nobody alive knows whose. It gets saluted twice a year, to be safe.'},
    towerdown:{name:'Upside-down tower',text:'It fell up. The people inside have moved all the furniture to the ceiling and say it’s roomier.'},
    isle:{name:'Loose ground',text:'It never came down. It holds your weight and seems pleased about it.'},
    chain:{name:'Mooring chain',text:'Holds the sky to the moor. One link is newer than the rest, and nobody likes to talk about it.'},
    moorstone:{name:'Three stones',text:'Two are standing. The middle one thinks it’s better than that.'},
    walker:{name:'The Walker',text:'It carried a city’s worth of people out of the flash. Then it sat down, and they never had the heart to move out.',use:['Pat its foot','Good job, big guy.']},
    tenta:{name:'Red tent',text:'Smells of onions and engine oil. In a good way.'},
    tentb:{name:'Green tent',text:'The sign says “knock”. It’s a tent.',use:['Knock','Fump.']},
    wagon:{name:'Walking wagon',text:'The back half rolls. The front half has opinions.'},
    fire:{name:'Camp fire',text:'The stew has been going since before the camp. They only ever add to it.',use:['Taste it','Every meal I’ve ever had, at once.']},
    crates:{name:'Supply crates',text:'Beans, bolts, one jar labelled “not beans”.'},
    mast:{name:'Radio mast',text:'It picks up nine stations. Eight of them are the same man, at different ages.'},
    nave:{name:'Low Vespers Cathedral',text:'It sank up to the knees and carried on with the service. The doors open inward, which is a shame, given the water.'},
    navearch:{name:'Drowned nave',text:'The roof went first. The hymns stayed.'},
    spire:{name:'Loose steeple',text:'It used to belong to something. It’s doing fine on its own.'},
    bell:{name:'Fallen bell',text:'Rings by itself when it rains upward. So, Tuesdays.',use:['Tap it','I felt that in my teeth.']},
    candles:{name:'Floating candles',text:'One for everybody who never arrived. The wax hasn’t gone down in centuries.'},
    diver:{name:'Saint of the Deep End',text:'Patron of plumbers, pearl divers and people who said “it can’t be that deep”.'},
    boat:{name:'Pew boat',text:'Used to be a pew. Seats six, if everyone’s forgiven each other.'},
    sworda:{name:'Giant’s broadsword',text:'Stuck in the ground after an argument. The argument is still going, just slowly.',use:['Pull it out','…No.']},
    swordb:{name:'Giant’s sabre',text:'The grip is worn smooth. Whoever held this practiced more than they won.'},
    swordc:{name:'Snapped blade',text:'Somebody hung a cloak on it and never came back. The cloak is dry-cleaned every spring.'},
    spear:{name:'Standing spear',text:'It’s a grave marker, a flagpole and a warning. Mostly a warning.'},
    axe:{name:'Double axe',text:'One side rusts. The other side refuses.'},
    scrapbridge:{name:'Scrap Bridge',text:'Plates from nine ships and a bakery. It creaks in the bakery part.'},
    armbridge:{name:'Arm’s Length',text:'A stone giant reached across the gap for somebody. People have been walking over the gesture ever since.'},
    swordbridge:{name:'The Flat of the Blade',text:'Laid down as a peace offering. It’s the most useful thing that sword ever did.'},
    ninegate:{name:'Ninefold Gate',text:'Nine lanterns, one for each copy of the street behind it. Somebody in there knows what everything is worth.'},
    glassgate:{name:'Glass gate',text:'Two glass trees, leaning in to listen. The orchard is on the other side.'},
    hollowgate:{name:'Gate of the Hollow',text:'The stairs go up. The Hollow is down. The gate has never seen the problem.',use:['Listen at the door','Someone in there is polishing a lantern.']},
    pithead:{name:'The Pit',text:'No lessons, no doors, no bottom. The chain comes up empty and a little bit warm.'},
    coveydoor:{name:'Somebody’s front door',text:'White fence, porch light, a mat that says welcome. No house. It opens onto Covey if you wipe your feet.',use:['Ring the bell','Four notes. I know those four notes.']},
    train:{name:'Metro car',text:'Next stop: straight down. The lights are still on and the seats are still taken.'},
    ferris:{name:'The Half Wheel',text:'The other half is in another world, going round. This half waves when it passes.',use:['Wave back','That’s a long way to come for a wave.']},
    ribs:{name:'Something’s ribs',text:'The road goes in at the shoulders and out at the hips. Nobody has worked out what it was, but it was polite enough to lie down.'},
    dish:{name:'Listening dish',text:'Pointed at the tear in the sky since the day it opened. It has heard one word. The word was “oops”.'},
    stairs:{name:'Stairs to somewhere',text:'The building left. The stairs were told to wait here.'},
    clock:{name:'Town clock',text:'Thirteen hours. It’s right more often than you’d like.'},
    statue:{name:'Office robot, saluting',text:'It’s been told the flag is coming back. It has cleared its calendar.'},
    signpost:{name:'Signpost',text:'Four arms, five directions. The blank one is Covey, because nobody could spell it.'},
    waystone:{name:'Waystone',text:'Travellers touch it for luck. The luck is worn nearly through.',use:['Touch it','Warm. Okay, I feel a bit lucky.']},
    deadtree:{name:'Wishing tree',text:'Rags tied on for wishes. One is a parking ticket.'},
    needle:{name:'Needle rock',text:'Another world’s mountain, but only the pointy bit.'}},
  people:[
    {id:'wilds_quill',name:'Quill Marrable',about:'Map-maker. One good leg, one tripod. Redraws everything on Mondays.',x:3.4,z:66,yaw:.1,height:2.7,scale:1.04,glow:0x6df5dc,lines:[
      ['You came through the ceiling! I’ve got you down as “weather”.','Quill Marrable. I draw this place. It keeps moving, so I’m never out of work.'],
      ['These are the Shatterlands. When the worlds folded up, the bits that didn’t fit landed here.','North over the Scrap Bridge is the camp. Look for the dead walker. You can’t miss it, it’s got a chimney.'],
      ['Stay on the pale stones and you’ll mostly be left alone.','Mostly is the best I can do. It says so on all my maps.'],
      ['That weapon of yours is asleep. See how it doesn’t glow?','Follow the road to the far north. Orla Grist has a forge in Ninefold Market. She’ll tell you what you’re carrying.'],
      ['West there’s a gate with purple light in it. That’s the Hollow. It’s where they threw you out of.','I’d go anywhere else first.'],
      'If you find a flat bit with nothing on it, tell me. I’d like to retire there.']},
    {id:'wilds_gantry',name:'Mother Gantry',about:'Runs the camp. Lifts things. Mostly wagons, sometimes people who argue.',x:15.6,z:.6,yaw:.35,height:3,scale:1.06,big:true,glow:0xffb23c,lines:[
      ['Another one out of the sky. Sit. Eat. Don’t ask what’s in it.','The Walker’s feet are the walls. Inside them, nobody fights.'],
      ['You lost to the Usher, then. Tall fellow, candles on his head.','Everybody loses to the Usher. You’re the first who got a second go.'],
      ['He’s still in there, in the Hollow, tidying up after you.','A weapon like yours wakes up when it beats something that beat it. That’s him, love.'],
      ['Get your strength up before you go back in.','Mojo’s all over this place, in everything that’s rude to you.'],
      ['Straight north is the market. Ask for Orla. Tell her Gantry sent you and she’ll only charge you double.'],
      'We had a sky once with only the one crack in it. You young people don’t know.']},
    {id:'wilds_low',name:'Brother Low',about:'Monk of Low Vespers. Took a vow of silence. It ran out.',x:70.6,z:-52.6,yaw:-.6,height:2.75,scale:1.03,glow:0x6df5dc,lines:[
      ['Peace on you. Mind the puddles. Some of them are the roof.','I am Brother Low. The helmet is for prayer. And for the leak.'],
      ['The Pipers were our choir. They went down with the organ and came up as part of it.','When one goes quiet and leans back, it’s about to sing at you in a straight line. Step sideways.'],
      ['The elements go round in a ring here, like a hymn.','Ember beats frost, frost beats storm, storm beats ember. We used to sing it to the children. It had hand movements.'],
      ['The doorkeeper of the Hollow came to us for his candles.','He carries one for every guest he has shown out. There is a new one. I’m sorry. It’s quite a small one.'],
      ['When your weapon wakes, and it will, you’ll know its element.','Then go to the glass orchard in the east. The Keeper there has been waiting for somebody worth his time.'],
      'I kept silent for forty years. I’d saved up so much, and it was nearly all about the damp.']},
    {id:'wilds_tamsin',name:'Tamsin Fell',about:'Keeper of the Grudge Wood. Polishes every blade in it, tallest first.',x:81,z:45.4,yaw:-.5,height:2.75,scale:1.03,glow:0xff7a5a,lines:[
      ['Careful what you lean on. They’re all sharp and they all remember.','I’m Tamsin. I look after the swords nobody came back for.'],
      ['Every one of these was the end of an argument between giants.','They’d put it down here, walk off, and be too proud to come back for it. Big family.'],
      ['You’ve got the look of someone who’s lost recently. It’s in the shoulders.','The Usher, was it? Go back and beat him. Nothing heals a blade like winning with it.'],
      ['East of here is the gate to the Glass Orchard. Pretty place. Don’t eat anything.','I’d wait till your weapon’s awake. The gardener’s part tractor.'],
      ['Down past the big axe there’s a hole with a chain in it. That’s the Pit.','They come at you until you stop. I go on my birthday.'],
      ['The market’s clear across the map, up north. Orla Grist, the smith. She can read a weapon like a letter.'],
      'That one over there with the cloak on it? Mine. No, I’m not ready to talk about it.']}],
  exits:[{x:0,z:-114,r:5,label:'Enter Ninefold Market',to:'market'},{x:110.4,z:18.4,r:4.4,label:'Enter the Glass Orchard',to:'orchard'},{x:-112,z:-35.4,r:5.4,label:'Climb back into the Hollow',to:'hollow'},{x:107,z:86,r:8.6,label:'Drop into the Pit',to:'pit'},{x:-23.4,z:113.4,r:3.6,label:'Walk home to Covey',to:'covey'}],
  enemies:{gleaner:ORCHARD.enemies.gleaner,lampmoth:ORCHARD.enemies.lampmoth,coldframe:ORCHARD.enemies.coldframe,
    mismatch:{model:'wilds_mismatch',name:'Mismatch',line:'Some assembly regretted.',stats:{Power:56,Defense:50,Speed:60,Energy:52},pas:{name:'',text:'',kind:'hit',pow:0},color:'#3f8f9a',glow:0x6df5dc,scale:1.08,height:2.9,hp:500,atk:.64,moves:['wildsLurch','wildsSpill'],brain:{react:.46,block:.08,follow:.06,aggro:.46}},
    piper:{model:'wilds_piper',name:'Piper',line:'He only knows the one note.',stats:{Power:52,Defense:46,Speed:40,Energy:80},pas:{name:'',text:'',kind:'hit',pow:0},color:'#2f5f68',glow:0x6df5dc,scale:1.08,height:3,hp:430,atk:.6,moves:['wildsNote','wildsNote','wildsNote','wildsChord'],brain:{react:.42,block:.05,follow:0,aggro:.34}}},
  moves:{...ORCHARD.moves,
    wildsLurch:{type:'dash',name:'Lurch',cost:40,dmg:84,sp:62,text:''},wildsSpill:{type:'volley',name:'Exact Change',cost:30,dmg:20,n:5,gap:.08,spread:.42,sp:46,home:2,text:''},
    wildsNote:{type:'beam',name:'Low Note',cost:34,dmg:13,len:26,dur:.7,w:.8,wind:.7,text:''},wildsChord:{type:'erupt',name:'Undertow',cost:42,dmg:46,r:3.6,n:2,text:''}},
  fights:[
    {x:26,z:46,r:10,foes:[foe('husk',24,38,.75),foe('mismatch',31,41,.7,'storm')],say:[['Axel','That one’s wearing a vending machine.']]},
    {x:-104,z:44,r:11,foes:[foe('gleaner',-112,48,.85,'ember'),foe('husk',-108,38,.8,'storm')]},
    {x:-70,z:88,r:11,foes:[foe('mismatch',-62,92,.9,'frost'),foe('husk',-74,96,.85,'ember'),foe('husk',-66,80,.8)]},
    {x:-76,z:-92,r:12,foes:[foe('lampmoth',-84,-98,.9,'storm'),foe('lampmoth',-68,-98,.9,'frost')],say:[['Axel','Of course the moths like it here. Everything’s a lampshade.']]},
    {x:-102,z:-66,r:11,foes:[foe('mismatch',-110,-70,.95,'ember'),foe('gleaner',-98,-74,.9,'frost')]},
    {x:108,z:-60,r:10,foes:[foe('piper',112,-68,1,'frost'),foe('piper',114,-54,.95,'storm')],say:[['The Game Master','Ah, the choir! Clap at the end. If there is an end.']]},
    {x:62,z:-98,r:10,foes:[foe('piper',54,-104,.95,'ember'),foe('husk',66,-106,.95,'frost')]},
    {x:74,z:80,r:10,foes:[foe('coldframe',82,88,1.05,'frost'),foe('gleaner',68,88,.95,'storm')]},
    {x:76,z:28,r:9,foes:[foe('husk',79,31,.85,'ember'),foe('husk',83,28,.85,'storm'),foe('gleaner',80,36,.8,'frost')]},
    {x:46,z:-70,r:10,foes:[foe('mismatch',40,-74,1,'storm'),foe('piper',54,-72,.95,'ember')]},
    {x:-18,z:-90,r:10,foes:[foe('mismatch',-24,-98,1,'ember'),foe('mismatch',-12,-98,.95,'frost')],say:[['Axel','Two of them. Neither of them matches the other one either.']]}
  ].map(f=>({...f,respawn:true})),
  pickups:[['w1',-49,101,'tea',10],['w2',26,112,'granola',5],['w3',-116,88,'tea',12.5],['w4',65,109,'tea',11],['w5',58,-8,'spark',10],['w6',-12,-64,'tea',11],['w7',37,-91,'tea',11],['w8',-110,-107,'tea',12],['w9',-80,-88,'spark',16.2],['w10',-106,-60,'granola',9.2],['w11',-44,8,'tea',15.2],['w12',114,-40,'granola',6],['w13',-41,41,'spark',10],['w14',14,-54,'granola'],['w15',86,-92,'spark'],['w16',-81,60,'granola'],['w17',88,80,'granola'],['w18',118,-100,'spark',7]].map(([id,x,z,item,y])=>({id,x,z,item,...(y?{y}:{})}))
};
