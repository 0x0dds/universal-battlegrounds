// The Good Hands Home: a drill yard, a dormitory and an assembly hall, and the Headmaster who runs them.
const PI=Math.PI,W=PI/2,E=-PI/2,R=Math.random;
const box=(x,z,hx,hz,h=30)=>({x,z,hx,hz,h});
const DESKS=[];for(const z of[-68,-71.6])for(const x of[-5.6,-1.9,1.9,5.6])DESKS.push([x,z]);
const COTS=[[-8,-82],[-8,-86.6],[-8,-91.2],[8,-82],[8,-86.6],[8,-91.2]];
const LAMPS=[[0,-66],[0,-82],[0,-94],[-10,-110],[10,-110],[-10,-126],[10,-126]];
const done=f=>f.includes('home');let lampG=[],lt=0;
export default {
  id:'home',name:'The Good Hands Home',world:'For promising children',files:['home','home_monitor','home_merit','lull_kid'],
  quest:'Get the children out.',
  intro:[['Axel','Wooden swords. Training posts. They’re all my height… no. They’re all shorter.'],['The Game Master','You’re in the staff area! Do you have a visitor’s badge? Nobody has ever had a visitor’s badge.']],
  stage:{rects:[{cx:0,hx:15,z0:-30,z1:8},{cx:0,hx:10,z0:-100,z1:-60},{cx:0,hx:20,z0:-140,z1:-100}],plats:[],props:[],bound:200,cz:-60,top:30,sea:-16,start:{x:0,z:3,yaw:PI},rad:.6,slow:.85,
    boxes:[box(-15.4,-11,.6,20,5),box(15.4,-11,.6,20,5),box(-10,8.4,5,.6,5),box(10,8.4,5,.6,5),box(0,-31.8,19,2.2),
      box(-10.4,-80,.7,20.5),box(10.4,-80,.7,20.5),box(0,-59.6,11,.7),box(-9.4,-100,4.7,.8),box(9.4,-100,4.7,.8),box(-20.4,-120,.7,20.5),box(20.4,-120,.7,20.5),box(-15.4,-99.8,6,.7),box(15.4,-99.8,6,.7),box(0,-140.4,21,.7),box(0,-136.6,8,2.5,1.1),box(0,-137.9,.9,.7,3.4),
      ...DESKS.map(([x,z])=>box(x,z+.3,.8,.9,1.2)),...COTS.map(([x,z])=>box(x,z,1.5,.85,1.1)),box(-11,-6,.5,.5,3),box(-11,-13,.5,.5,3),box(-11,-20,.5,.5,3),box(12.6,-22,1.6,.6,2.4),box(11.2,-8,2.1,1.2,4.2)]},
  lights:[[-12,4,-6,0xffbe62,30],[12,4,-20,0xffbe62,30],[0,5,-28,0xffbe62,60],...LAMPS.map(([x,z])=>[x,5.4,z,0xffc878,60]),[15.4,3,-137,0x8dff5a,40],[0,4,-132,0xffc46a,60]],
  mood:{a:[.3,.26,.34],b:[.09,.1,.22],c:[.02,.022,.07],sc:[.95,.9,.75],sd:[-.35,.45,-.8],h:[0xa8aac8,0x4a3f44,.95],s:[0xdcd6ff,1.7],p:[-24,46,28],f:0x2a2c44,fr:[40,170],cl:0,fl:0,st:.7},
  clouds:false,
  build({put}){
    const F={shadow:false,ink:false};
    for(const x of[-10,0,10])for(const z of[3,-7,-17,-27])put('Yard',x,z,(x+z)%3?W:0,1,0,F);for(const x of[-10,10])put('Fence',x,8.3,0,1,0,{thing:'fence'});for(const z of[3,-7,-17,-27])for(const s of[-1,1])put('Fence',s*15.2,z,W,1,0,{thing:'fence'});
    put('Front',0,-32,0,1,0,{thing:'front'});for(const z of[-6,-13,-20])put('Post',-11,z,W,1,0,{thing:'post'});put('Rack',12.6,-22,-.25,1,0,{thing:'rack'});put('Swing',11.2,-8,.2,1,0,{thing:'swing'});
    for(const x of[-5,5])for(const z of[-65,-75,-85,-95])put('Floor',x,z,0,1,0,F);for(const x of[-15,-5,5,15])for(const z of[-105,-115,-125,-135])put('Floor',x,z,0,1,0,F);
    [-65,-75,-85,-95].forEach((z,i)=>{put(i%2?'WallWin':'Wall',-10,z,W);put(i%2?'WallWin':'Wall',10,z,E)});for(const x of[-5,5])put('Wall',x,-60,PI);
    put('Door',0,-100,0,1,0,{thing:'door'});for(const s of[-1,1]){put('Wall',s*9.7,-99.5,0);put('Wall',s*9.7,-100.5,PI);put('Wall',s*19.6,-100.5,PI)}
    [-105,-115,-125,-135].forEach((z,i)=>{put(i%2?'Wall':'WallWin',-20,z,W);put(i%2?'Wall':'WallWin',20,z,E)});for(const x of[-15,-5,5,15])put('Wall',x,-140,0);
    for(const[x,z]of DESKS)put('Desk',x,z,0,1,0,{thing:'desk'});put('Black',0,-61,PI,1,0,{thing:'lines'});for(const[x,z]of COTS){put('Cot',x,z,x<0?W:E,1,0,{thing:'cot'});put('Trunk',x+(x<0?2.6:-2.6),z+1.4,x<0?W:E,.7,0,{thing:'trunk'})}
    put('Stage',0,-136.6,0,1,0,{thing:'stage'});put('Stars',-19.4,-125,W,1.2,1.2,{thing:'stars'});put('Black',19.4,-118,E,1.2,1.6,{thing:'lines'});put('Grad',15.2,-139.4,0,1,0,{thing:'grad'});
    lampG=LAMPS.map(([x,z])=>put('Lamp',x,z,0,1.2,6.4,{shadow:false}));
  },
  update({t,dt,focus,bits}){lampG.forEach((g,i)=>g.rotation.z=Math.sin(t*.9+i*1.7)*.05);if((lt-=dt)<0){lt=.4;if(focus.z<-100)bits({x:15.2+(R()-.5)*2,y:.4+R()*3.4,z:-138.4},1,[0x8dff5a,0xd8ffc0],{sp:.4,up:.8,vz:1,size:.09,g:-.5,life:2})}},
  things:{
    fence:{name:'Iron fence',text:'The spikes are on the inside.'},front:{name:'The Home',text:'The clock over the door is a gold star. It’s always about to be time for something.'},
    post:{name:'Practice post',text:'It’s wearing a red scarf, and “113” is chalked on the front. That’s you, that is.',learn:'gm',use:['Give it a tap','I’m going to take that personally.']},rack:{name:'Wooden swords',text:'Smallest size at the front. The handles have been chewed.'},
    swing:{name:'The swing',text:'There’s a rule about the swing. The rule is no.',use:['Push it','It squeaked, and then looked round to see who’d heard.']},door:{name:'The hall door',text:'ASSEMBLY. WALK. DON’T RUN. DON’T STROLL.'},desk:{name:'School desk',text:'Under the lid, very small: “my name was Moss”.'},
    lines:{name:'Lines',text:'“I will be strong. I will be strong. I will be strong.” About half way down, one of them says “I want my mum”.'},cot:{name:'Number, not a name',text:'Forty beds this size. Somebody has drawn a frog on this one, where the Monitors wouldn’t look.'},
    trunk:{name:'Trunk',text:'Everything they arrived with. It’s locked, and labelled “Not needed”.'},stage:{name:'The assembly stage',text:'The organ pipes are for playing the school song. It has one word, and the word is “yes”.'},
    stars:{name:'The star chart',text:'A gold star for every fight won. A green cross means “graduated”. There are nine green crosses.',learn:'grads'},
    grad:{name:'The green door',text:'It goes down a very long way. There’s an eight scratched into the frame, and somebody has tried hard to turn it into a seven.',learn:'downstairs'}},
  people:[
    {id:'seven',model:'lull_kid',name:'Seven',role:'Knows the way in',x:7.6,z:-1.2,yaw:-2.4,height:1.8,unless:'home',look:{k_hair:'1e1822',k_skin:'8a5236'},lines:[
      ['You’re the one on the post! You’re taller than the post.','The door’s across the yard. The Monitors won’t open it while they’re standing up.'],
      ['He does everything in order. Ruler, stars, detention. Then he rings.','When he rings, he stands still. That’s when we always wanted to throw something.']]},
    {id:'forty',model:'lull_kid',name:'Forty',role:'Hid some supplies',x:-6.2,z:-96.6,yaw:.6,height:1.7,unless:'home',look:{k_hair:'e0b25a',k_skin:'f0c39c'},gift:{item:'tea',max:2,say:['I hid this from inspection. You have it. You look like you’re going to need it.']},lines:['He’s in the hall. He’s always in the hall. Can you make it stop ringing?']}],
  pickups:[{id:'a',x:-12.6,z:-26,item:'spark'},{id:'b',x:8,z:-77,item:'granola'},{id:'c',x:-3.6,z:-96,item:'thunder'}],
  exits:[{x:0,z:6.4,r:3,label:'Back to Lullwater',to:'lull',pin:'Lullwater'},{x:0,z:-27.6,r:3.6,label:'Go inside',pin:'Front door',after:0,at:{x:0,z:-63,yaw:PI}},{x:0,z:-61.4,r:2.2,label:'Out to the yard',pin:'Yard',at:{x:0,z:-25,yaw:0}}],
  enemies:{
    monitor:{model:'home_monitor',name:'Hall Monitor',line:'Is that how we stand?',stats:{Power:54,Defense:48,Speed:58,Energy:52},pas:{name:'',text:'',kind:'hit',pow:0},color:'#39415f',glow:0xffbe62,scale:1.06,height:2.8,hp:440,atk:.6,moves:['noRunning','slip'],brain:{react:.48,block:.12,follow:0,aggro:.44}},
    merit:{model:'home_merit',name:'Headmaster Merit',line:'He has never lost a child. Only placed them.',stats:{Power:62,Defense:60,Speed:46,Energy:72},pas:{name:'',text:'',kind:'hit',pow:.05},color:'#d3a145',glow:0xffc23c,scale:1.08,height:4.3,big:true,hp:3100,atk:.92,moves:['straightLine','goldStars','detention'],brain:{react:.38,block:.12,follow:.06,aggro:.54}}},
  moves:{
    noRunning:{type:'dash',name:'No Running',cost:42,dmg:80,sp:62,text:''},slip:{type:'volley',name:'Detention Slip',cost:30,dmg:18,n:3,gap:.14,spread:.24,sp:40,home:2.4,text:''},
    straightLine:{type:'dash',name:'Straight Line',cost:34,dmg:118,sp:70,text:''},goldStars:{type:'volley',name:'Gold Stars',cost:32,dmg:26,n:7,gap:.09,spread:.6,sp:42,home:3,shot:'star',text:''},detention:{type:'erupt',name:'Detention',cost:34,dmg:58,r:4,n:4,text:''},assembly:{type:'ring',name:'Assembly',cost:0,dmg:60,max:12,sp:20,wind:.8,text:''}},
  fights:[
    {x:0,z:-9,r:9,say:[['Hall Monitor','No visitors. No running. No faces.']],foes:[['monitor',-5,-18,.85],['monitor',5,-19,.8,'frost']]},
    {x:0,z:-76,r:8,foes:[['monitor',-4,-86,.95,'storm'],['monitor',4,-88,.9,'ember'],['husk',0,-92,.85]]},
    {x:0,z:-110,r:8,ring:{x:0,z:-118,r:16.4},versus:true,say:[['Headmaster Merit','Late. Untidy. And with a weapon in the corridor.'],['Axel','You’re selling children to the Game Master.'],['Headmaster Merit','I am placing them. Stand up straight.']],foes:[['merit',0,-126,1.2]],
      adds:[{at:.62,say:[['Headmaster Merit','ASSEMBLY!']],foes:[['monitor',-9,-122,.75,'frost'],['monitor',9,-122,.75,'ember']]},{at:.3,say:[['Headmaster Merit','ASSEMBLY! All of you! Now!']],foes:[['monitor',-9,-114,.8,'storm'],['monitor',9,-114,.8]]}]}],
  pins(p,left,over){const yard=p.z>-40,P=(x,z,name,main)=>({x,z,name,main}),gate=P(0,6.4,'Lullwater'),dr=P(0,-27.6,'Front door'),out=P(0,-61.4,'Yard'),n=left[0];
    if(over)return yard?[{...gate,main:true},dr]:[{...out,main:true},P(15.2,-137,'The green door')];
    return yard?[gate,n===0?P(0,-12,'The yard',true):{...dr,main:true}]:[out,n===1?P(0,-78,'The dormitory',true):P(0,-112,'The hall',true)]},
  win:{flag:'home',key:'register',learn:['merit','grads','eight'],graft:true,say:[
    ['Headmaster Merit','Class… is…'],['Axel','Dismissed.'],
    ['The Game Master','My SCHOOL! Do you know how long it takes to train somebody up to lose properly?'],
    ['Wayfinder','There’s a register on the stand. It’s addressed to “the Game Master, number eight”.'],
    ['Axel','Eight? Eighth at what?'],['The Game Master','It’s a HOUSE number.'],
    ['Wayfinder','It’s a list of the ten strongest people alive. He’s eighth.'],
    ['Axel','So there are seven people out there stronger than you.'],
    ['The Game Master','Not for LONG! What do you think all of this was for?']]}
};
