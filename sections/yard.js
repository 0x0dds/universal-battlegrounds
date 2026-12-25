// The Backyard: a fenced lawn behind Axel's house, kept clear in the middle for practice.
const PI=Math.PI,Q=PI/2,R=Math.random,H=Math.hypot;
let tyre,cape,chimes,chair,drop,kite,pitcher; // the pieces that move
const SPRING={x:15.5,z:2.6},PITCH={x:4.5,z:-14.2};
export default {
  id:'yard',name:'The Backyard',world:'Covey',files:['yard'],arena:true,
  quest:'Practise here. The side gate leads out to the street.',
  intro:[['Axel','A backyard. A perfectly normal backyard, if you don’t look at any of it.']],
  marks:{dummy:{x:-4.5,z:-3.5},pitcher:{x:PITCH.x,z:PITCH.z,yaw:0,y:1.97,muzzle:{x:4.5,y:1.97,z:-12.4},stand:{x:4.5,z:1.5}},spring:{x:SPRING.x,z:SPRING.z},gate:{x:20.2,z:12},start:{x:0,z:16.4,yaw:PI}},
  stage:{rects:[{cx:0,hx:22,z0:-20,z1:20.5}],plats:[{x:-15.5,z:-13.4,hx:3.2,hz:2.7,y:4.6}],props:[],bound:200,cz:0,top:40,sea:-16,start:{x:0,z:16.4,yaw:PI},rad:.6,slow:.8,boxes:[
    {x:-22.2,z:0,hx:.7,hz:22,h:40},{x:22.2,z:0,hx:.7,hz:22,h:40},{x:0,z:-20.2,hx:23,hz:.7,h:40},{x:0,z:20.8,hx:23,hz:1,h:40}, // edges
    {x:-5,z:16.1,hx:.2,hz:.2,h:4.2},{x:5,z:16.1,hx:.2,hz:.2,h:4.2},{x:-3.95,z:16.1,hx:1.05,hz:.1,h:1.5},{x:3.95,z:16.1,hx:1.05,hz:.1,h:1.5}, // porch
    {x:3.7,z:18.1,hx:.6,hz:.7,h:1.8},{x:-8.4,z:18.6,hx:.7,hz:.8,h:1.5},{x:-11.4,z:18.2,hx:1.5,hz:.3,h:1.5},{x:9.2,z:19,hx:3.5,hz:.4,h:1.5},
    {x:-15.1,z:-14.9,hx:2.25,hz:1.35,h:8.6},{x:16.6,z:-15.8,hx:3.2,hz:2.5,h:5.4},{x:11.4,z:-17.3,hx:1.2,hz:.7,h:2},                          // treehouse, shed, screens
    {x:PITCH.x,z:-14.3,hx:1.15,hz:1.25,h:2.9},{x:7.4,z:-15.4,hx:.45,hz:.45,h:1.5},{x:SPRING.x,z:SPRING.z,hx:1.05,hz:1.05,h:2.2},             // pitcher, balls, spring
    {x:19.4,z:-5.5,hx:.6,hz:.65,h:4.2},{x:15.8,z:16.4,hx:1.2,hz:1.2,h:1.5},{x:10.9,z:16.2,hx:.8,hz:.8,h:1.9},{x:12.3,z:16.2,hx:.5,hz:.4,h:1.5}, // hoop, patio, barbecue
    {x:-16.6,z:-3.6,hx:2.4,hz:2.4,h:1.02},{x:-17.2,z:3.6,hx:2.7,hz:1.4,h:.55},{x:-19.1,z:9.7,hx:.2,hz:.6,h:3.4},{x:-12.8,z:8.7,hx:.2,hz:.6,h:3.4}, // trampoline, vegetables, line
    {x:-17.8,z:14.4,hx:1.4,hz:1.4,h:.42},{x:-19.9,z:18.4,hx:.95,hz:.85,h:1.6},{x:-7.9,z:-17.6,hx:.6,hz:.6,h:1.5},{x:14.4,z:8.8,hx:.6,hz:.6,h:1.6}]},
  lights:[[0,3.5,16.6,0xffb868,34],[7.6,2.7,16.4,0xffc070,16],[SPRING.x-.4,2.9,SPRING.z+.3,0x6dffc4,28],[-13.8,6,-11.2,0xffb868,30],[15.9,2.6,-13.6,0xffb868,24],[19.2,2.8,10.8,0xffc070,16],[-17,2.2,5.6,0xc79bff,16],[-4,3.6,-17.4,0xffc070,26],[6,3.6,-17.2,0xffc070,22],[11,2.6,14.4,0xff8a3c,16],[-18,2.8,12.6,0xbfd8ff,12]],
  mood:{a:[.44,.2,.32],b:[.11,.11,.34],c:[.015,.025,.11],sc:[.85,.95,1],sd:[-.24,.46,-.8],h:[0x7a8cd4,0x34284a,.82],s:[0xb6c4ff,1.65],p:[-22,46,34],f:0x31245a,fr:[60,320],cl:0,fl:0,st:1},
  build({put,G,THREE,scene}){
    const T=scene.m.street,old=(n,x,z,r,k=1)=>{let p=T[n];if(n!=='Oak'){ // drop the neighbours' driveways, they reach under our fence
      const b=p.body.clone(),P=b.attributes.position,I=b.index.array,o=[],c=[0,1,2];for(let i=0;i<I.length;i+=3)if(!c.every(e=>P.getY(I[i+e])<.6)||!c.some(e=>P.getZ(I[i+e])>2))o.push(I[i],I[i+1],I[i+2]);b.setIndex(o);p={body:b,glow:p.glow}}
      return scene.inked(scene.put(G,p,x,0,z,k,r),p)};
    put('yard_Ground',0,0,0,1,0,{ink:false});put('yard_Dome',0,0,0,1,0,{shadow:false});put('yard_Skew',-34,-190,.15,2.3,92,{shadow:false});put('yard_Tower',25,-37,-.5,1,0,{shadow:false});
    // dome glass that is still up there
    const v=[],at=(a,t)=>[Math.cos(a)*Math.cos(t)*49.6,Math.sin(t)*33.7,-Math.sin(a)*Math.cos(t)*49.6];for(let k=0;k<18;k++)for(let l=1;l<9;l++){const gone=(k*5+l*11+k*l)%9<3||l>4&&(k>2&&k<7||k>12&&k<16);const a=.12+k*PI/9,b=a+PI/9,t=l*PI/18,u=t+PI/18,q=[at(a,t),at(b,t),at(b,u),at(a,u)];if(!gone)v.push(...q[0],...q[1],...q[2]);if(!gone||(k+l)%4===0)v.push(...q[0],...q[2],...q[3])}
    const pane=new THREE.BufferGeometry();pane.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.add(new THREE.Mesh(pane,new THREE.MeshBasicMaterial({color:0x8fd8e0,transparent:true,opacity:.075,side:THREE.DoubleSide,depthWrite:false,fog:false})));
    // neighbours, mostly roofs from here
    old('N3',-13,-31,0);old('N2',7,-32,0);old('N4',-35,1,Q);old('N1',36,-7,-Q);for(const[x,z,k]of[[-30,-24,1.05],[-28,17,1],[29,14,.95],[19.5,-28,.9],[-2.5,-29,.85]])old('Oak',x,z,x+z,k);
    // fence, with a gap for the gate
    const F=(x,z,r,w=1)=>{const g=put('yard_Fence',x,z,r,1,0,{thing:'fence'});g.scale.x=w;return g};for(let i=0;i<5;i++){F(-17.6+i*8.8,-19.6,0,1.1);put('yard_Bulbs',-17.6+i*8.8,-19.6,0,1,0,{shadow:false,ink:false}).scale.x=1.1}
    for(const z of[-15.6,-7.6,.4,8.4,16.2])F(-21.6,z,Q);for(const z of[-15.6,-7.6])F(21.6,z,-Q);F(21.6,3.3,-Q,1.73);F(21.6,16.9,-Q,.78);F(-17.5,19.7,PI,1.12);F(17.4,19.7,PI,1.12);
    put('yard_Gate',21.5,12,-Q,1,0,{thing:'gate'});
    // the back of the house
    put('yard_House',0,20,PI,1,0,{thing:'house'});put('yard_Heights',-5,15.92,PI,1,0,{thing:'heights'});chair=put('yard_Chair',3.7,18,PI+.25,1,.11,{thing:'chair'});chimes=put('yard_Chimes',-3.2,16.7,0,1,3.5,{thing:'chimes'});put('yard_Hose',-8.4,18.6,PI,1,0,{thing:'hose'});put('yard_Gnomes',-11.4,18.2,.08,1,0,{thing:'gnomes'});
    // practice
    pitcher=put('yard_Pitcher',PITCH.x,PITCH.z,0,1,0,{thing:'pitcher'});pitcher.name='pitcher';put('yard_Balls',7.4,-15.4,.4,1,0,{thing:'balls'});put('yard_Target',-5.2,-19.3,.0,1,1.75,{thing:'target'});
    put('yard_Spring',SPRING.x,SPRING.z,0,1,0,{thing:'spring'});drop=put('yard_Drop',SPRING.x,SPRING.z,0,1,2.4,{shadow:false,ink:false,thing:'spring'});
    // north: treehouse, hole, shed
    put('yard_Tree',-15.5,-14,0,1,0,{thing:'tree'});put('yard_Treehouse',-15.5,-14,0,1,0,{thing:'treehouse'});tyre=put('yard_Tyre',-19.5,-12.4,.7,1,6.6,{thing:'tyre'});kite=put('yard_Kite',-11.4,-11.3,.35,1.1,8.3,{thing:'kite'});put('yard_Hole',-7.9,-17,.4,.9,0,{thing:'hole'});put('yard_Birdbox',.4,-19.45,0,1,3.4,{thing:'birdbox'});
    put('yard_Shed',16.6,-15.6,-.12,1,0,{thing:'shed'});put('yard_Telly',11.4,-17.3,-.15,1,0,{thing:'telly'});
    // west: things that bounce, grow and dry
    put('yard_Trampoline',-16.6,-3.6,.3,1,0,{thing:'trampoline'});put('yard_Veg',-17.2,3.6,0,1,0,{thing:'veg'});put('yard_Line',-16,9.2,.15,1,0,{thing:'line'});cape=put('yard_Cape',-15.95,9.45,.15,1,3.2,{thing:'cape'});put('yard_Pool',-17.8,14.4,0,1,0,{thing:'pool'});put('yard_Flamingos',-14.4,14.4,.3,1,0,{thing:'flamingos'});put('yard_Compost',-19.9,18.2,1.9,1,0,{thing:'compost'});
    // east
    put('yard_Hoop',19.6,-5.5,-Q,1,0,{thing:'hoop'});put('yard_Patio',15.8,16.4,.4,1,0,{thing:'patio'});put('yard_Barbecue',10.9,16.2,0,1,0,{thing:'barbecue'});put('yard_Sundial',14.4,8.8,.2,1,0,{thing:'sundial'});
  },
  update({dt,t,bits,focus}){
    const near=(x,z,d)=>H(focus.x-x,focus.z-z)<d;
    tyre.rotation.x=Math.sin(t*1.2)*.13;cape.rotation.x=.06+Math.sin(t*1.7)*.09+Math.sin(t*3.1)*.03;chimes.rotation.y=Math.sin(t*.8)*.7;chimes.rotation.z=Math.sin(t*1.9)*.05;chair.rotation.x=Math.sin(t*1.5)*.07;kite.rotation.z=Math.sin(t*1.1)*.12;pitcher.scale.y=1+.012*Math.sin(t*2.6);
    // the spring drips upwards
    const k=t*.55%1;drop.position.y=1.95+k*k*2.6;drop.scale.setScalar(k<.15?k/.15:k>.8?(1-k)/.2:1);if(R()<dt*8)bits({x:SPRING.x+(R()-.5)*1.7,y:1.9+R()*.3,z:SPRING.z+(R()-.5)*1.7},1,[0x6dffc4,0xd8fff0],{sp:.3,up:1.5,size:.08,g:-1.1,life:1.9});if(R()<dt*4)bits({x:11+R()*3.4,y:.1,z:1.9+R()*1.3},1,[0x6dffc4],{sp:.2,up:.8,size:.06,g:-.6,life:1.4});
    if(near(10.9,16.2,18)&&R()<dt*5)bits({x:10.9+(R()-.5)*.8,y:1.7,z:16.2+(R()-.5)*.8},1,[0xffb23c,0xff7a2a],{sp:.4,up:1.3,size:.06,g:-1,life:1.1});
    if(near(-17.2,3.6,20)&&R()<dt*3)bits({x:-19.4+R()*2.4,y:.9,z:3.6+R()*.4},1,[0xa874ff,0xe0c8ff],{sp:.2,up:.7,size:.06,g:-.4,life:1.6});
    if(R()<dt*2.6){const s=R()<.5?-1:1;bits({x:s*(12+R()*9),y:.6+R()*2.4,z:-18+R()*36},1,[0xffe9a0,0xfff6d0],{sp:.6,up:.15,size:.06,g:-.05,life:2.8})} // fireflies
  },
  things:{
    house:{name:'Back of the house',text:'The kitchen light is on. You don’t remember leaving it on. You don’t remember the kitchen.',use:['Try the back door','Locked. I came out of it nine seconds ago.']},
    heights:{name:'Height marks',text:'Pencil lines on the porch post. One hundred and twelve of them, all at exactly your height.',use:['Stand against it','Snug fit. I don’t like that.']},
    chair:{name:'Rocking chair',text:'It rocks by itself. It stops if you say excuse me.',use:['Say excuse me','It stopped. Now it’s waiting for something.']},
    chimes:{name:'Wind chimes',text:'Made from old door keys. There’s no wind under the dome, so they’re just gossiping.'},
    hose:{name:'Garden hose',text:'Coiled up asleep. It gets one bucket of water a week, and it likes to be asked first.'},
    gnomes:{name:'Four gnomes',text:'All facing the wall. Somebody did something, and nobody’s owning up.',use:['Turn one round','It turned back. Solidarity, I suppose.']},
    pitcher:{name:'Lobby the ball launcher',text:'A tennis coach, once. Then parts of a tennis coach. It only knows one lesson.',use:['Pat it','It threw a ball at my shoe. Gently. I think we’re friends.']},
    balls:{name:'Bucket of balls',text:'Never runs out. The bucket is quite small, so try not to think about it.'},
    target:{name:'Fence target',text:'Lots of holes around it. One arrow in it. Somebody was very proud of that arrow.'},
    spring:{name:'Mojo spring',text:'Mojo comes up through a crack in the lawn and drips the wrong way. The bird is on its third refill.'},
    tree:{name:'Old oak',text:'It was here before the dome, the house and the doomsday. It has notes on all three.'},
    treehouse:{name:'Treehouse',text:'NO GODS. The ladder is for show. Whoever lives up there jumps.',use:['Knock on the trunk','Somebody knocked back. Same rhythm. Better, actually.']},
    tyre:{name:'Tyre swing',text:'Still swinging from the last person. That was a while ago.'},
    kite:{name:'Stuck kite',text:'It isn’t caught in the tree. The tree is holding on to it.'},
    hole:{name:'Fresh hole',text:'Briefcase-sized. The spade is still warm.',use:['Look in','Empty. So whatever was in there is in my house.']},
    birdbox:{name:'Bird box',text:'One bed, one bath, satellite TV. The rent would make you cry.'},
    shed:{name:'Shed of the old world',text:'MIND THE PAST. Half a robot, a drill, and a box marked THE INTERNET, 3 OF 9.',use:['Have a rummage','Found a warranty. It ran out nineteen hundred years ago. So close.']},
    telly:{name:'Three televisions',text:'One still works. It shows the weather for a city that isn’t there. Sunny, as it happens.'},
    trampoline:{name:'Trampoline',text:'Safety net sold separately, in the year 2031.',use:['Press down on it','It pressed back. Good springs. Bad attitude.']},
    veg:{name:'Dinner patch',text:'Cabbages, purple things that hum, and a pumpkin that carved itself. It says it was bored.',use:['Pull a purple one','It pulled back. I’ll have toast.']},
    line:{name:'Washing line',text:'A towel, a shirt, half a pair of jeans. All still damp after two thousand years.'},
    cape:{name:'Drying cape',text:'Machine wash cold. Do not wring. Do not wear indoors, or near the moon.',use:['Try it on','It fits. It fits everybody. That’s how it gets you.']},
    pool:{name:'Paddling pool',text:'No water in it. Somebody filled it with night sky, and the duck seems fine with that.'},
    flamingos:{name:'Lawn flamingos',text:'Three of them, red eyes, no batteries. They’ve moved up one step since you came out.'},
    compost:{name:'Compost heap',text:'It takes peelings, leaves and bad ideas. It’s nearly ready to talk.'},
    hoop:{name:'Sagging hoop',text:'It leans a little more every year. It’s trying to make it easier for you.',use:['Take a shot','Nothing but fence.']},
    patio:{name:'Rusty patio set',text:'Table for three. Two cups are out, and one is steaming.'},
    barbecue:{name:'Barbecue',text:'There’s an egg on it. Teal, with gold spots. It’s being kept warm, not cooked. Hopefully.',use:['Tap the egg','Something tapped back, and it had better rhythm than me.']},
    sundial:{name:'Moondial',text:'It says half past three. So does everything else around here.'},
    fence:{name:'Garden fence',text:'High enough to keep the neighbours out. Low enough for them to see everything.'},
    gate:{name:'Side gate',text:'It goes round to the front, out to Sweet Fern Circle. The latch is worn smooth.'}},
  exits:[{x:20.2,z:12,r:3.2,label:'Out to the street',to:'street'}]
};
