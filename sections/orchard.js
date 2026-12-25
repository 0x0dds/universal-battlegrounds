// The Glass Orchard: the first fighting section of Ligaria. Three clearings, then the greenhouse chapel.
const PI=Math.PI,W=PI/2,O='orchard_',R=Math.random;
// solid banks around the walkable ground: x0,x1,z0,z1
const bank=(x0,x1,z0,z1)=>({x:(x0+x1)/2,z:(z0+z1)/2,hx:(x1-x0)/2,hz:(z1-z0)/2,h:40});
const BANKS=[[-10,-7.5,-7.5,12.5],[7.5,10,-32.5,12.5],[-10,10,10,12.5],[-22.5,-7.5,-7.5,-5],[-22.5,-20,-32.5,-5],[-22.5,-15,-32.5,-30],[-10,10,-32.5,-30],
  [-20,-15,-42.5,-40],[-10,12.5,-42.5,-40],[-20,-17.5,-67.5,-40],[10,12.5,-67.5,-40],[-20,2.5,-67.5,-65],[0,2.5,-70,-65],[10,25,-70,-65],[-7.5,2.5,-70,-67.5],[-7.5,-5,-95,-67.5],[22.5,25,-95,-67.5],[-7.5,-2.5,-95,-92.5],[5,25,-95,-92.5],
  [-17.5,-2.5,-97.5,-95],[5,20,-97.5,-95],[-17.5,-15,-130,-95],[17.5,20,-130,-95],[-17.5,20,-130,-127.5]].map(a=>bank(...a));
const LAMPS=[[-5.8,1,0],[5.9,-6.2,PI],[-18.4,-9,0],[5.9,-28.4,PI],[-8.6,-29,PI],[-16,-44.2,0],[8.4,-44.4,PI],[1.2,-63.6,PI],[-3.4,-72,0],[20.8,-72,PI],[-3.4,-91,0],[20.8,-91,PI]];
const S={
  id:'orchard',name:'The Glass Orchard',world:'Ligaria',files:['orchard','orchard_gleaner','orchard_moth','orchard_frame','orchard_keeper','orchard_comfrey'],
  quest:'Follow the pale path to the chapel. Mind the fruit.',
  intro:[['Axel','It’s a farm. It’s a farm made of glass.'],['The Game Master','Doomsday did that. One flash, forty acres. Lovely finish.'],['Axel','And things still grow on it?'],['The Game Master','Things grow on everything, dear boy. That’s the problem.']],
  stage:{rects:[{cx:0,hx:7.5,z0:-7.6,z1:10},{cx:-6.25,hx:13.75,z0:-30.1,z1:-7.5},{cx:-12.5,hx:2.6,z0:-42.6,z1:-30},{cx:-3.75,hx:13.75,z0:-65.1,z1:-42.5},{cx:6.25,hx:3.75,z0:-70.1,z1:-65},{cx:8.75,hx:13.75,z0:-92.6,z1:-70},{cx:1.25,hx:3.75,z0:-97.6,z1:-92.5},{cx:1.25,hx:16.25,z0:-127.5,z1:-97.5}],
    plats:[],props:[],bound:200,cz:-60,top:40,sea:-7,start:{x:0,z:3,yaw:PI},rad:.6,slow:.8,
    boxes:[...BANKS,...LAMPS.map(([x,z])=>({x,z,hx:.22,hz:.22,h:3.6})),
      {x:-15.12,z:-36.25,hx:.2,hz:6.3,h:1.4},{x:-9.88,z:-36.25,hx:.2,hz:6.3,h:1.4},
      {x:-3.4,z:8.4,hx:.5,hz:.5,h:5},{x:3.4,z:8.4,hx:.5,hz:.5,h:5},{x:-4.45,z:7.3,hx:.2,hz:1.1,h:2.1},{x:4.45,z:7.3,hx:.2,hz:1.1,h:2.1},
      {x:-5.9,z:-2.3,hx:.8,hz:.7,h:2.3},{x:-6,z:-4.6,hx:.8,hz:.7,h:2.3},{x:5.9,z:-2.4,hx:1,hz:.8,h:2.3},{x:5.7,z:3,hx:.9,hz:1.3,h:1.4},
      {x:-17.2,z:-19,hx:2.1,hz:4.3,h:2.8},{x:4.9,z:-10,hx:1.4,hz:.8,h:1.2},{x:5.2,z:-19,hx:.8,hz:1.2,h:3.6},
      {x:-14.6,z:-47,hx:.75,hz:3,h:.9},{x:8,z:-52,hx:1,hz:2.2,h:1.1},{x:-15.4,z:-62,hx:1.4,hz:1.4,h:1.6},
      {x:19.6,z:-78,hx:1.1,hz:2.3,h:1.7},{x:-3,z:-82,hx:1,hz:1.6,h:1.2},
      {x:-13.4,z:-106,hx:.8,hz:2.3,h:1.7},{x:16.6,z:-108,hx:.5,hz:1.2,h:2.8},
      {x:-7.9,z:-127,hx:6.3,hz:.8,h:40},{x:10.4,z:-127,hx:6.3,hz:.8,h:40}]},
  lights:[...LAMPS.map(([x,z,r])=>[x+Math.cos(r)*.84,4.5,z-Math.sin(r)*.84,0xffb050,26]),[-12.5,1.4,-36,0x5fe8d8,26],[-14,3,-20,0x5fe8d8,24],[1.25,8,-100,0xffb050,60],[1.25,9,-112,0xffc070,70],[1.25,7,-122,0xff7f8a,60],[-13,3.4,-112,0xffb050,40],[15.5,3.4,-114,0x6df5dc,40]],
  mood:{a:[.78,.42,.24],b:[.16,.24,.36],c:[.02,.06,.15],sc:[1,.82,.55],sd:[.3,.2,-.9],h:[0x86a4c8,0x3c3a58,.98],s:[0xffd2a0,2.1],p:[24,40,-26],f:0x24405c,fr:[45,230],cl:0,fl:0,st:.7},
  clouds:false,
  build({put,G,THREE,scene}){
    const p=(n,x,z,r=0,k=1,y=0,o={})=>put(O+n,x,z,r,k,y,o),flat={ink:false,shadow:false};
    [1.25,-21.75,-51.75,-81.25,-111.25].forEach((z,i)=>p('Ground'+i,0,z,0,1,0,flat));
    const far=new THREE.Mesh(new THREE.CircleGeometry(420,40),new THREE.MeshBasicMaterial({color:0x1b3048}));far.rotation.x=-PI/2;far.position.set(0,-7.2,-60);G.add(far);
    for(const x of[-48,-3,42])p('River',x,-36.25,0,1,-2.6,{...flat,thing:'river'});
    // way in
    p('Gate',0,8.4,0,1,0,{thing:'gate'});p('Hive',-5.9,-2.3,.7,1,0,{thing:'hive'});p('Hive',-6,-4.6,.9,.92,0,{thing:'hive'});p('Pump',5.9,-2.4,-.6,1,0,{thing:'pump'});p('Table',5.7,3,-W,1,0,{thing:'table'});
    for(const[x,z,r]of LAMPS)p('Lamp',x,z,r,1,0,{thing:'lamp'});
    // first clearing: the yard
    p('Tractor',-17.2,-19.8,PI-.06,1,0,{thing:'tractor'});p('Barrels',4.9,-10,.3,1,0,{thing:'barrels'});p('Ladder',5.2,-19,-W,1,0,{thing:'ladder'});p('Bell',-9.4,-8.4,.2,1,0,{thing:'bell'});p('Crow',-15,-30.8,.15,1.15,1.4,{thing:'crow'});
    p('Bridge',-12.5,-36.25,0,1,0,{thing:'bridge'});
    // second clearing: the rows
    for(const[x,z]of[[-14.6,-47]])p('Furrow',x,z,W,.64,0,{thing:'furrow'});for(let i=0;i<4;i++){p('Furrow',14.6+i*2.6,-50+i,W,1,1.6);p('Furrow',-21.4-i*2.6,-55-i,W,1,1.6)}
    p('Plough',8,-52,.2,1,0,{thing:'plough'});p('CrowWave',-9,-66,.1,1.15,1.4,{thing:'crow2'});p('Crystals',-15.4,-62,.4,.9,0,{thing:'crystals'});p('Crow',12.2,-59,-1.1,1.1,1.5,{thing:'crow'});
    // third clearing: under the monolith
    p('Server',19.6,-78,-W,1,0,{thing:'server'});p('TreeStump',-3,-82,.5,1,0,{thing:'stump'});p('CrowWave',10.5,-93.8,.0,1.15,1.5,{thing:'crow2'});p('Crow',-6.2,-76,1.2,1.1,1.5,{thing:'crow'});p('Crystals',23.8,-86,2,1.2,1.2);p('Crystals',-6.4,-89,1,1.1,1.2);
    // the chapel
    const glass=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.62,side:THREE.DoubleSide,roughness:.25,metalness:.1,emissive:0x223844,depthWrite:false}),lit=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});lit.color.setScalar(.95);
    const pane=(n,m,...a)=>{const g=p(n,...a);g.children[0].material=m;g.children[0].castShadow=false;return g};
    [-99.5,-108,-116.5].forEach((z,i)=>{p('Rib',1.25,z);p('Span',1.25,z-4.25,0,1,0,{shadow:false});pane('SpanPanes',glass,1.25,z-4.25,i%2?PI:0,1,0,{ink:false})});
    for(let i=0;i<4;i++){const z=-101.4-i*7.5;for(const[x,r]of[[-15.9,W],[18.4,-W]]){p('Side',x,z,r,1,0,{thing:'pots'});pane('SidePanes',glass,x,z,r,1,0,{ink:false})}}
    p('Front',1.25,-127,0,1,0,{thing:'rose'});pane('Rose',lit,1.25,-127,0,1,0,{ink:false});
    p('Bench',-13.4,-106,W,1,0,{thing:'bench'});p('Rack',16.6,-108,-W,1,0,{thing:'rack'});
    // the trees, on the banks
    const T=[['Teal',-9.4,5,1],['Amber',9.6,3,.95],['Rose',-9.8,-4,.9],['Teal',10,-4.4,1.05],['Rose',9.6,-13,1.05],['Amber',-22.6,-9,1.05],['Teal',-14,-4.6,.95],['Teal',-23,-17,1.1],['Rose',-22.6,-26,1],['Teal',10,-24,1.1],['Amber',3,-31.6,.9],['Rose',-19.6,-32,.8],
      ['Rose',2,-41,.85],['Teal',9,-40.8,.9],['Teal',-19.8,-46,.95],['Amber',-20.6,-60,1.1],['Teal',-3,-67.2,.95],['Rose',12.6,-45,1.05],['Amber',13,-64,1],['Teal',17,-67,1.05],['Rose',24.6,-72,1.05],['Teal',25,-80,1.15],['Amber',24.8,-91,1],['Teal',-7.6,-72,1],['Rose',-7.8,-83,1.1],['Teal',16,-95,.95],['Amber',-8,-94.8,1],['Rose',21,-97,1.05],['Teal',-19,-99,1.1]];
    T.forEach(([n,x,z,k],i)=>p('Tree'+n,x,z,i*2.1,k,1.2,{thing:'tree'+n}));
    // the farm beyond
    for(const[x,z,r,k]of[[-40,-6,.9,1],[36,-12,-.8,1.1],[-46,-30,1.2,1.1],[38,-52,-1.2,1.1],[-42,-62,1.1,1.1],[50,-84,-1.1,1.3],[-36,-92,1,1.1],[44,-116,-.7,1.2],[-42,-122,.6,1.3],[-14,-156,.1,1.4],[34,-152,-.2,1.4],[0,30,3,1.1]])p('FarRow',x,z,r,k,-2,{shadow:false});
    p('Monolith',-44,-196,.34,1.25,-6,{shadow:false}).rotation.z=.13;p('Monolith',74,-150,-.8,.42,-8,{shadow:false}).rotation.z=-.3;p('Monolith',-92,-70,1.1,.4,-8,{shadow:false}).rotation.z=.2;
    p('Windmill',30,-34,-.7,1.1,0,{shadow:false});this.sails=p('Sails',30,-34,-.7,1.1,17,{shadow:false});this.sails.position.x+=Math.sin(-.7)*1.6;this.sails.position.z+=Math.cos(-.7)*1.6;
  },
  update({scene,dt,t,focus,bits}){
    if(this.sails)this.sails.rotation.z=t*.35;
    if(R()<.5)bits({x:focus.x+(R()-.5)*36,y:R()*7,z:focus.z+(R()-.5)*36},1,[0xffc860,0x7ff5de,0xff9ab4],{sp:.9,up:.7,size:.085,g:-.7,life:2.6});
    if(focus.z<-18&&focus.z>-56&&R()<.3)bits({x:-12.5+(R()-.5)*30,y:-2.2,z:-36.2+(R()-.5)*7},1,[0x7ff5de,0xd8fff6],{sp:.5,up:1.4,size:.08,g:-.8,life:1.8});
    // the moths beat their wings: the rig has no pose for wings, so they are moved here
    const m=this.models.orchard_moth,L=m.wingL.body,Q=m.wingR.body,seen=this.seen??=new WeakMap();
    for(const r of scene.s.children){let w=seen.get(r);if(!w){w=[];if(r!==scene.env.orchard)r.traverse(o=>{if(o.isMesh&&o.castShadow&&(o.geometry===L||o.geometry===Q))w.push([o.parent,o.geometry===L?1:-1])});seen.set(r,w)}for(const[g,s]of w)g.rotation.y=s*(-.15+Math.sin(t*15+r.id)*.5)}
  },
  things:{
    gate:{name:'Orchard gate',text:'Glass apples nailed over the arch. One is a real apple. It’s two thousand years old and still smug.',use:['Try the hinges','They squeak in tune.']},
    hive:{name:'Hive',text:'Straw on top, server drawer underneath. The honey is warm and slightly encrypted.',use:['Knock','It knocked back.']},
    pump:{name:'Water pump',text:'The water comes out as glass and stays that way. The bucket has been full for years.'},
    table:{name:'Lunch for two',text:'Set just before the flash. The bread is quartz now. Somebody has tried it anyway.',use:['Sit down','No. That’s somebody’s seat.']},
    lamp:{name:'Jar lamp',text:'A jam jar with a bit of evening shut inside. Label says plum.'},
    tractor:{name:'Tractor and tournament cart',text:'A farm tractor and a knight’s cart, parked in the same place in two different worlds. Neither driver would back up.',use:['Honk','It says “neigh”.']},
    barrels:{name:'Windfall barrels',text:'Fruit that dropped on its own. Farmers call it ripe. Everyone else calls it shrapnel.'},
    ladder:{name:'Picking ladder',text:'Eight rungs, seven repairs. The basket is lit from the inside, which saves on lamps.',use:['Take one','It hums. I’m putting it back.']},
    bell:{name:'Dinner bell',text:'Rung every evening at six. Nobody has seen who by.',use:['Ring it','Something out there just put down a fork.']},
    crow:{name:'Scarecrow, screen model',text:'Runs on two wires and spite. The face updates when it thinks you aren’t looking.',use:['Wave','It typed something. It deleted it.']},
    crow2:{name:'Scarecrow, bucket model',text:'His arm has been up for centuries. Either he’s waving or he has a question.',use:['Call on him','He forgot what it was.']},
    bridge:{name:'Plank bridge',text:'Three planks are glass. They hold better than the wooden ones, which is a bit insulting to the wood.'},
    river:{name:'The river',text:'It was moving when the flash hit. It still is, about an inch a year.'},
    furrow:{name:'Ploughed row',text:'Seeds went in, crystal came up. It rings if you walk past fast enough.',use:['Flick it','B flat. Everything here is B flat.']},
    plough:{name:'Horse plough',text:'The horse got out in time. There’s a hoofprint, and then there’s a much longer gap, and then there’s another one.'},
    crystals:{name:'Wild crystal',text:'Nobody planted this. The Keeper trims it at night and pretends he hasn’t.'},
    server:{name:'Fallen server blade',text:'It dropped off the monolith behind the trees. Still counting something. It’s up to nine digits.',use:['Read the screen','It says “hello Axel”. I don’t like that.']},
    stump:{name:'Stump',text:'Four hundred rings, all perfectly clear. You can see the year with the bad summer.'},
    treeTeal:{name:'Tealglass tree',text:'The leaves are bottle glass. In a breeze it sounds like a very polite bar fight.'},
    treeRose:{name:'Rosepane tree',text:'Used to be a cherry. The fruit is a light bulb with ambitions.'},
    treeAmber:{name:'Amber tree',text:'Something small is stuck in the third branch. It has made itself a little chair.'},
    pots:{name:'Potting wall',text:'Every pot has a name on it. Every name has been crossed out and replaced with “Gerald”.'},
    bench:{name:'Potting bench',text:'Two candles, one open book. It’s a planting calendar. Every day says “soon”.',use:['Turn the page','“Soon.” Yep.']},
    rack:{name:'Seed packets',text:'Rose, amber, teal, regret. The last pocket is empty.'},
    rose:{name:'The rose window',text:'Twelve petals, one for each month. The Keeper cleans it with his human hand.'}},
  people:[{id:'orchard_comfrey',name:'Nan Comfrey',role:'Beekeeper. Knows how the Keeper fights',gift:{item:'spark',max:2,say:['Honey, with a bit of storm in it. Fills you right up. Mind your fillings.']},x:-3.9,z:-3.4,yaw:.5,height:2.45,scale:1.08,glow:0xffb23c,lines:[
    ['You’re the one with the sparks on him.','Stand still. The bees like to read people.'],
    ['Colours matter out here.','Ember beats frost. Frost beats storm. Storm beats ember.'],
    ['A foe glows with its element. Look at the eyes before you swing.','If it glows like you do, just hit harder.'],
    ['Lamp Moths hang back and spit. Walk at them, don’t wait.','They’re awful up close. So was my first husband.'],
    ['The Keeper’s up in the chapel. Half gardener, half machine.','It’s the gardener half you want to worry about.'],
    ['When his shears open, he’s about to come through you. Step aside.','When he looks at the ground, don’t be on it.'],
    'He used to bring me plums. Now he prunes visitors.']}],
  exits:[{x:0,z:9.2,r:3.6,label:'Out to the Shatterlands',to:'wilds'},{x:1.25,z:-125.6,r:3.6,label:'Over the wall, back to the Shatterlands',to:'wilds',after:3}],
  enemies:{
    gleaner:{model:'orchard_gleaner',name:'Gleaner',line:'Picks up whatever the harvest missed.',stats:{Power:54,Defense:50,Speed:56,Energy:45},pas:{name:'',text:'',kind:'hit',pow:0},color:'#a8603c',glow:0xb48bff,scale:1.08,height:2.8,hp:460,atk:.62,moves:['orchardReap'],brain:{react:.55,block:.08,follow:0,aggro:.42}},
    // the volley is listed more than once so a timid brain still picks it often from range
    lampmoth:{model:'orchard_moth',name:'Lamp Moth',line:'Drawn to flames. Brought its own.',stats:{Power:50,Defense:44,Speed:52,Energy:78},pas:{name:'',text:'',kind:'hit',pow:0},color:'#9f86f0',glow:0xffc860,scale:1.05,height:3,hp:380,atk:.56,moves:['orchardSpit','orchardSpit','orchardSpit','orchardSpit','orchardDust'],brain:{react:.32,block:.04,follow:0,aggro:.3}},
    coldframe:{model:'orchard_frame',name:'Cold Frame',line:'Keep out of reach of children.',stats:{Power:62,Defense:64,Speed:34,Energy:46},pas:{name:'',text:'',kind:'hit',pow:0},color:'#45c4bf',glow:0x6df5dc,scale:1.1,height:3.1,big:true,hp:700,atk:.74,moves:['orchardShatter','orchardShoulder'],brain:{react:.7,block:.14,follow:0,aggro:.38}},
    keeper:{model:'orchard_keeper',name:'Orchard Keeper',line:'He prunes.',stats:{Power:62,Defense:62,Speed:44,Energy:68},pas:{name:'',text:'',kind:'hit',pow:.05},color:'#c8662a',glow:0xffb23c,scale:1.16,height:3.9,big:true,hp:3000,atk:.95,moves:['orchardPrune','orchardWindfall','orchardMulch'],brain:{react:.36,block:.14,follow:.08,aggro:.55}}},
  moves:{
    orchardReap:{type:'dash',name:'Low Harvest',cost:44,dmg:82,sp:60,text:''},
    orchardSpit:{type:'volley',name:'Seed Spit',cost:18,dmg:18,n:4,gap:.13,spread:.28,sp:38,home:2.6,text:''},
    orchardDust:{type:'erupt',name:'Wing Dust',cost:44,dmg:40,r:3.4,n:1,text:''},
    orchardShatter:{type:'ring',name:'Shatterstep',cost:42,dmg:80,max:8,sp:22,wind:.65,text:''},
    orchardShoulder:{type:'dash',name:'Fragile, This Way Up',cost:46,dmg:95,sp:52,text:''},
    orchardPrune:{type:'dash',name:'Hard Prune',cost:34,dmg:122,sp:68,text:''},
    orchardWindfall:{type:'erupt',name:'Windfall',cost:34,dmg:60,r:4,n:4,text:''},
    orchardMulch:{type:'ring',name:'Mulch',cost:38,dmg:85,max:10,sp:24,wind:.6,text:''}},
  fights:[
    {x:-6,z:-18,r:9,say:[['The Game Master','Trespassers! Lovely. I invited them.'],['Axel','Those scythes are glued on.']],foes:[['gleaner',-11,-25,.8,'ember'],['gleaner',0,-26,.85,'frost']]},
    {x:-4,z:-52,r:10,say:[['Axel','That one’s hanging back. Of course it is.']],foes:[['gleaner',-6,-59,.95,'storm'],['lampmoth',4,-62,.95,'frost']]},
    {x:8.7,z:-79,r:10,say:[['The Game Master','This one is a greenhouse. Don’t throw stones. Oh, go on.']],foes:[['coldframe',10,-88,1.05,'frost'],['lampmoth',0,-88.5,1,'ember']]},
    {x:1.25,z:-106,r:8,ring:{x:1.25,z:-112,r:13},versus:true,say:[['The Game Master','Hush now. He’s with his seedlings.'],['Axel','He’s got a tree on his back.'],['The Game Master','He’s got a tree on his mind, too.']],foes:[['keeper',1.25,-119,1.2,'ember'],['lampmoth',11,-120,.75,'storm']]}]
};
export default S;
