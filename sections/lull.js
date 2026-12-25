// Lullwater: a canal town where nobody raises their voice, and there's an empty little chair outside nearly every door.
const PI=Math.PI,W=PI/2,E=-PI/2,R=Math.random;
const L=[['CapA',-1],['StepB',-9],['CapC',-16.6],['StepA',-24.6],['CapB',-32.8],['CapA',-41],['StepB',-49],['CapC',-56.5],['StepA',-64.4],['CapB',-72.6],['CapC',-80.4]];
const Q=[['StepA',-1.4],['CapB',-9.6],['CapA',-17.8],['StepB',-25.8],['CapC',-33.2],['StepA',-41.2],['CapB',-49.4],['CapA',-57.6],['CapC',-65.6],['StepB',-73],['CapB',-80.6]];
const CHAIRS=[[-13.4,-4.6,1.2],[-13.4,-12.4,1.7],[13.4,-6,-1.3],[-13.4,-28.6,1.5],[13.4,-21.8,-1.7],[13.4,-29.6,-1.4],[-13.4,-45,1.3],[13.4,-45.4,-1.6],[-13.4,-60.6,1.7],[13.4,-61.6,-1.3]];
const LAMPS=[[-6.2,1.4],[6.2,-13.6],[-6.2,-25.4],[6.2,-38],[-6.2,-50],[6.2,-62.4],[-10,-70],[10,-77]];
const RAILS=[[0,1],[-8.2,1],[-13.4,1],[-26.6,1],[-34.8,1],[-39.4,1],[-52.6,1],[-61.4,1]];
const box=(x,z,hx,hz,h=30)=>({x,z,hx,hz,h});
let chairs=[],lights=[],water=null,tT=0;
export default {
  id:'lull',soon:['home'],name:'Lullwater',world:'The quiet town',files:['lull','lull_ottoline','lull_bream','lull_pym','lull_kid'],
  quest:'Find out why it’s so quiet.',
  intro:[['Axel','Nobody’s talking. Nobody’s even walking loudly.'],['Axel','What are all the little chairs for?']],
  stage:{rects:[{cx:0,hx:14.6,z0:4,z1:14},{cx:-9.6,hx:4.9,z0:-66.1,z1:4.1},{cx:9.6,hx:4.9,z0:-66.1,z1:4.1},{cx:0,hx:5,z0:-22,z1:-18},{cx:0,hx:5,z0:-48,z1:-44},{cx:0,hx:14.6,z0:-88,z1:-66}],plats:[],props:[],bound:130,cz:-38,top:34,sea:-3,start:{x:0,z:7.6,yaw:PI},rad:.55,slow:.78,
    boxes:[box(-18,-38,3.5,56),box(18,-38,3.5,56),...RAILS.flatMap(([z])=>[box(-4.95,z,.25,4.1,1.5),box(4.95,z,.25,4.1,1.5)]),box(0,3.9,4.2,.25,1.5),box(0,-66.1,4.2,.25,1.5),...LAMPS.map(([x,z])=>box(x,z,.35,.35,5)),box(-8.4,-86,2.1,2.1,14),box(8.4,-86,2.1,2.1,14),box(-12.6,-86,2.4,.5,4),box(12.6,-86,2.4,.5,4),
      box(0,-74.5,1.8,1.8,7),box(-10.6,-36.6,1.7,.9,2.4),box(11.6,-53.4,2,.5,3.6),box(9.4,-69.6,.8,.8,6),box(-9.6,-81,.8,.8,6),box(-9.6,9.6,.8,.8,6),box(9.8,10.4,.8,.8,6)]},
  lights:[...LAMPS.map(([x,z])=>[x*.96,5,z,0xffbe62,46]),[0,2.6,13,0xffbe62,30],[-9.6,2.4,-36,0xffbe62,22],[0,2.4,-20,0xffbe62,26],[0,2.4,-46,0xffbe62,26],[0,8,-84,0x7dffcf,40],[0,3.4,-71.6,0xffc46a,30]],
  mood:{a:[.2,.27,.42],b:[.07,.1,.24],c:[.016,.02,.07],sc:[.95,.93,.8],sd:[.3,.34,-.88],h:[0x8fa4d8,0x2f3350,.95],s:[0xc6d2ff,1.7],p:[26,46,30],f:0x25304e,fr:[30,190],cl:0,fl:0,st:.8},
  clouds:false,
  build({put,THREE,G}){
    for(const z of[-1,-11,-21,-31,-41,-51,-61]){put('Quay',-9.5,z,0,1,0,{shadow:false,ink:false});put('Quay',9.5,z,PI,1,0,{shadow:false,ink:false})}
    for(const x of[-10,0,10]){put('Plaza',x,9,0,1,0,{shadow:false,ink:false});for(const z of[-71,-81,-91,-101,-111])put('Plaza',x,z,(x+z)%4?W:0,1,0,{shadow:false,ink:false})}
    for(const[n,z]of L)put(n,-14.5,z,W,1,0,{thing:n.startsWith('Cap')?'cap':'step'});for(const[n,z]of Q)put(n,14.5,z,E,1,0,{thing:n.startsWith('Cap')?'cap':'step'});
    put('CapC',-13.8,20.5,PI*.86,1,0);put('StepA',13.6,20.8,-PI*.86,1,0);
    for(const[z]of RAILS)for(const x of[-4.95,4.95])put('Rail',x,z,0,1,0,{shadow:false});put('Rail',0,3.9,W,1);put('Rail',0,-66.1,W,1);
    put('Bridge',0,-20,0,1,0,{thing:'bridge'});put('Bridge',0,-46,0,1,0,{thing:'bridge'});
    for(const[x,z]of LAMPS)put('Hush',x,z,x>0?PI:0,1,0,{thing:'hush'});
    chairs=CHAIRS.map(([x,z,r])=>put('Chair',x,z,r,1,0,{thing:'chair'}));
    put('Boat',0,16.4,W+.1,1.15,-.75,{thing:'boat'});put('Statue',0,-74.5,0,1.1,0,{thing:'statue'});put('Stall',-10.6,-36.6,W*.15,1,0,{thing:'buns'});put('Board',11.6,-53.4,-.5,1,0,{thing:'starboard'});
    put('Line',-9.6,-9,.12,1.25,3.4,{thing:'line',shadow:false});put('Line',9.6,-31,-.1,1.25,3.4,{thing:'line',shadow:false});put('Toys',-11.8,-54,.5,1,0,{thing:'toys'});
    for(const[x,z]of[[9.4,-69.6],[-9.6,-81],[-9.6,9.6],[9.8,10.4]])put('Willow',x,z,x,1,0,{thing:'willow'});
    put('Gate',0,-86,0,1,0,{thing:'gate'});put('Front',0,-122,0,1,0,{thing:'front'});for(const x of[-22,22])put('CapA',x,-104,x<0?W:E,1.2,0);
    lights=[...Array(15)].map((_,i)=>{const g=put('Lantern',(i%3-1)*2.1+Math.sin(i*7)*.7,1-i*4.4,i,.9,-1.35,{ink:false,shadow:false,thing:'lanterns'});g.userData.z=1-i*4.4;return g});
    water=new THREE.Mesh(new THREE.PlaneGeometry(320,320),new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:'varying vec2 p;varying float d;void main(){p=position.xy;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}',
      fragmentShader:'varying vec2 p;varying float d;uniform float t;void main(){float a=sin(p.x*1.7+t*.7+sin(p.y*.9)*1.4)*sin(p.y*2.3-t*.5+sin(p.x*.6)*1.7);float b=sin(p.x*3.1-t*.9)*sin(p.y*.8+t*.4);vec3 c=mix(vec3(.012,.022,.06),vec3(.03,.06,.13),smoothstep(-.6,.8,a));c+=vec3(.42,.24,.08)*smoothstep(.82,.98,a)*smoothstep(-.2,.7,b);c=mix(c,vec3(.02,.035,.085),smoothstep(40.,150.,d));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));water.rotation.x=-W;water.position.y=-1.5;G.add(water);
  },
  update({dt,t,focus,bits,flags}){
    water.material.uniforms.t.value=t;const out=flags?.includes('home');chairs.forEach(c=>c.visible=!out);
    lights.forEach((g,i)=>{const z=g.userData.z-(t*.22)%4.4;g.position.z=z;g.position.y=-1.42+Math.sin(t*1.1+i*2)*.05;g.rotation.y=i+t*.12});
    if((tT-=dt)<0){tT=.5;const x=(R()-.5)*8,z=focus.z-6-R()*22;if(z>-64&&z<2)bits({x,y:-1.2,z},1,out?[0xffe08a,0x7dffcf]:[0x8fa4d8,0xffbe62],{sp:.2,up:.6,size:.08,g:-.3,life:3})}
  },
  things:{
    chair:{name:'Small chair',text:'A blanket and a folded nightshirt. Somebody set this out for a child who arrived with nobody. It’s been dusted today.',learn:'lull'},
    cap:{name:'House in a nightcap',text:'It keeps the noise in. There isn’t any.'},step:{name:'Stepped house',text:'The stairs on the roof are for the cats. Everyone knows not to ask what they do up there.'},
    bridge:{name:'Whisper Bridge',text:'Say something here and it comes back quieter.'},hush:{name:'Hushed lamp',text:'Somebody has put a cloth over it, the way you would for a parrot.'},
    boat:{name:'The pew boat',text:'Low Vespers on one side, Lullwater on the other. It knows the way.'},statue:{name:'Statue of Headmaster Merit',text:'“HE FOUND THEM A PLACE.” The child on the left was added later, and doesn’t look pleased.',learn:'merit'},
    buns:{name:'Bun stall',text:'Twelve small buns, baked every morning, for twelve small customers. All twelve are still here.'},
    starboard:{name:'The notice board',text:'Reports from the Home. Gold stars, neat numbers, no names. The same handwriting signed every one.',learn:'hands'},
    line:{name:'Washing line',text:'School uniforms, all the smallest size. They’re dry. Nobody wants to take them in.'},toys:{name:'Toys',text:'Left where they were dropped. The hoop still has a bit of roll in it.'},
    willow:{name:'Weeping willow',text:'It says it has something in its eye.'},gate:{name:'The Good Hands',text:'Two bronze hands holding a sign over the road. They’ve been built to look like they’re helping.'},front:{name:'The Good Hands Home',text:'Forty windows. You can count a face in about half of them.'},
    lanterns:{name:'Floating lanterns',text:'One for every child who went in. Ottoline lights them. They go round, and come back.'}},
  people:[
    {id:'lull_ottoline',name:'Ottoline Wick',role:'Lamplighter',x:-9,z:-15.4,yaw:.5,height:2.75,tasks:{
      wick:{learn:['lull','hands'],say:[['Ottoline Wick','Shh. Oh, it’s a letter. From Pell? He noticed. Somebody noticed.'],['Axel','Why are there little chairs outside all the doors?'],{fb:'taken'},['Axel','Who is he?'],['Ottoline Wick','Headmaster Merit, at the Good Hands Home. He gives them a number and a wooden sword. The best ones go to the Battleground.'],['Axel','Then I’m going to go and get them.'],['Ottoline Wick','The gate’s locked. Mayor Pym has the key. He’s in the square, being sorry.']]},
      back:{reward:1,say:[{live:'homecoming'},['Axel','They weren’t orphans. Their parents sold them. It’s all in the register.'],['Ottoline Wick','…All of them?'],['Axel','Every one. And nine went Downstairs. I’m going to find them.'],['Ottoline Wick','Then I’ll keep nine lanterns lit. And you can write this in his register: they’re not for sale. They live here.'],['Ottoline Wick','Take this. It’s what I had in my pocket for when they came home.']]}},
      lines:['Mind your step, and mind your voice. He used to say loud children don’t get stars.'],after:{home:['Listen to that racket! Isn’t it horrible? Don’t you dare tell them to stop.','I’ve taken the cloths off half the lamps. I’m working up to the rest.']}},
    {id:'lull_bream',name:'Old Bream',role:'Tells you who’s who',x:5.4,z:10.6,yaw:-2.6,height:2.85,scale:1.03,glow:0x58c8d8,learn:{0:['downstairs','outside','money'],1:'ten'},film:{0:[['Axel','Him who?'],{fb:'stairs'},['Axel','So the number over my head…'],['Old Bream','Is a price tag, son. Sorry. Nobody likes that bit.']]},lines:[
      ['You know who owns that canal? He does. The one with the voice. The bridges, the locks, the fish.'],
      ['He’s not the top of the pile, though. There’s a list. The Ten. Strongest there are.','There’s a board of it in Ninefold Market. He’s on it. He doesn’t like you reading how far down.'],
      'Boat’s here when you want it. I don’t charge. The fish handles the money.'],after:{home:['You shut the Home. He’ll have felt that, Downstairs. That was where his new people came from.','They say number seven doesn’t even live on the ground. I’ve never asked who’s number one. You can hear people not saying it.']}},
    {id:'lull_pym',name:'Mayor Pym',role:'Has the gate key',x:-4.6,z:-71.4,yaw:.55,height:2.5,tasks:{
      pym:{key:'gatekey',say:[['Mayor Pym','I signed it. There was a leaflet. It had a drawing of a slide on it.'],['Mayor Pym','There’s no slide, is there?'],['Axel','No.'],['Mayor Pym','Take the key. Please. I’ve been holding it so long it’s left a mark.'],['Mayor Pym','He’s made of brass and rules, that man. When he lifts the ruler, he’ll come straight at you. He only does straight lines.']]}},
      lines:['Up through the big hands, if you’re going. I can’t look at them any more.'],after:{home:['I’ve ordered a slide. A real one. It’s the least I could do, so I’m doing that first, and then the rest.']}},
    {id:'nine',model:'lull_kid',name:'Twenty-Six',role:'Ran away',x:-11.4,z:-51.6,yaw:1.2,height:1.85,unless:'home',look:{k_hair:'8a4a2a',k_skin:'e0b08e'},learn:{0:'hands',1:'bright'},lines:[
      ['Don’t tell. I got out through the laundry.','The tall ones with lamps for heads are Hall Monitors. If the light’s on you, move.'],
      ['When he rings himself, more of them come. Hit them first or they gang up.','I used to have a name. I’m trying to remember it.'],['I beat the machine at school. At its own game! Everybody clapped, and it asked me to do it again.','The next day there was a man in our kitchen with a leaflet. Then I was here.']]},
    {id:'junip',model:'lull_kid',name:'Juniper',role:'Used to be Twenty-Six',x:-9.4,z:-52.4,yaw:1.2,height:1.85,when:'home',look:{k_hair:'8a4a2a',k_skin:'e0b08e',k_shirt:'d8a040'},lines:['It’s Juniper! I remembered it when the bell stopped. I’m Juniper!','I’m not doing swords any more. I’m doing frogs.','I remembered my mum, too. She signed the paper. I’m going to think about that one when I’m older.']},
    {id:'wren',model:'lull_kid',name:'Wren',role:'Used to be Seven',x:8.2,z:-28,yaw:-1.4,height:1.8,when:'home',look:{k_hair:'1e1822',k_skin:'8a5236',k_shirt:'4f9a7a'},lines:['My brother went through the green door. He’s Fourteen. I mean, he’s Moss. His name’s Moss.','If you go Downstairs, he’s the one who whistles.']},
    {id:'tobb',model:'lull_kid',name:'Tobb',role:'Used to be Forty',x:3.2,z:-79.4,yaw:.2,height:1.7,when:'home',look:{k_hair:'e0b25a',k_skin:'f0c39c',k_shirt:'5a7fc0'},lines:['I got nine gold stars. I threw them in the canal. They float!']}],
  pickups:[{id:'a',x:12,z:-38,item:'granola'},{id:'b',x:-12.6,z:-62.6,item:'swift'},{id:'c',x:12.4,z:-83,item:'tea'}],
  exits:[{x:0,z:12.6,r:3,label:'Take the boat back to Ligaria',to:'wilds',pin:'The boat'},{x:0,z:-84.6,r:4,label:'Go through the Good Hands',to:'home',pin:'The Good Hands Home',key:'gatekey',locked:'Locked. The mayor has the key'}]
};
