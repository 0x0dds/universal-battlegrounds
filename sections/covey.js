// Covey Commons: a town square kept under a cracked dome, two thousand years after doomsday.
const PI=Math.PI,Q=PI/2,R=Math.random,H=Math.hypot;
let flame,mower,hands,swing,turbine,ring; // the pieces that move
const LAWN={x:15,z:-8.5,r:2.75},LAMPS=[[-9.2,9.2],[9.2,9.2],[-9.2,-9.2],[9.2,-9.2],[-6.1,24.4],[6.1,24.4],[-4.4,-19],[13.6,-23]];
export default {
  id:'covey',name:'Covey Commons',world:'Covey',files:['covey','covey_nettie','covey_walter','covey_tansy'],
  quest:'Talk to the locals. The ring at the north end goes to Ligaria.',
  intro:[['Axel','End of the road, and there’s a whole town square in it.'],['Axel','Somebody lives here. Somebody’s making tea.']],
  stage:{rects:[{cx:0,hx:22,z0:-30,z1:31}],plats:[],props:[],bound:200,cz:0,top:40,sea:-16,start:{x:0,z:24.6,yaw:PI},rad:.6,slow:.8,boxes:[
    {x:-22.4,z:0,hx:.9,hz:32,h:40},{x:22.4,z:0,hx:.9,hz:32,h:40},{x:0,z:-30.1,hx:23,hz:1,h:40},{x:0,z:31.3,hx:23,hz:1,h:40}, // edges
    {x:-14,z:29.6,hx:8,hz:1,h:40},{x:14,z:29.6,hx:8,hz:1,h:40},                    // south hedges and arch posts
    {x:-14.4,z:-29,hx:8,hz:.8,h:40},{x:14.4,z:-29,hx:8,hz:.8,h:40},                 // north hedges
    {x:0,z:0,hx:2.4,hz:3.3,h:1.1},{x:0,z:0,hx:3.3,hz:2.4,h:1.1},{x:0,z:0,hx:1.5,hz:1.5,h:5}, // fountain
    {x:-4.7,z:-26,hx:1.8,hz:1.3,h:9},{x:4.7,z:-26,hx:1.8,hz:1.3,h:9},{x:0,z:-26.4,hx:4,hz:.4,h:9}, // ring
    {x:-15.6,z:2.3,hx:1.5,hz:5.5,h:3.8},{x:-13.8,z:3.5,hx:.5,hz:2.5,h:1.9},          // bus and counter
    {x:-14.5,z:-21,hx:2.5,hz:2.5,h:16},{x:-17.6,z:-8.6,hx:1.1,hz:2.1,h:5},          // tower, shrine
    {x:14.6,z:3.6,hx:2.6,hz:2.5,h:3.4},{x:20.5,z:-13.4,hx:1.4,hz:1.3,h:8},           // satellite, foot of the rib
    {x:7.4,z:-14.6,hx:2.3,hz:.35,h:3.6},{x:12.2,z:-20.8,hx:1.3,hz:1,h:5},{x:18.2,z:-19,hx:2,hz:.9,h:3},{x:17.4,z:-25.4,hx:1.6,hz:1.3,h:3.2},
    {x:18.2,z:17.6,hx:1.1,hz:2.4,h:3.5},{x:18.8,z:24.6,hx:1,hz:1,h:3.6},{x:11.8,z:24.8,hx:2.3,hz:1.1,h:2},{x:16.6,z:11.4,hx:2.1,hz:.95,h:.8},
    {x:-9.6,z:15.4,hx:1.5,hz:1.35,h:1.3},{x:-17.9,z:20.8,hx:.7,hz:.7,h:1.6},{x:-16.7,z:19.6,hx:.55,hz:.5,h:1.2},{x:-19.4,z:-14.6,hx:1.2,hz:1.1,h:2.4},{x:-6.8,z:-12.8,hx:.6,hz:.5,h:3},
    {x:-9.6,z:-16.4,hx:.9,hz:.9,h:1.2},{x:5.4,z:-19,hx:.5,hz:1.3,h:1},{x:11.7,z:12.2,hx:.45,hz:.45,h:2},{x:-6.7,z:14.8,hx:1.7,hz:.4,h:3},{x:6.7,z:13.2,hx:.3,hz:.3,h:6},
    {x:-5.6,z:19.6,hx:.35,hz:.35,h:1.4},{x:5.5,z:20.8,hx:.25,hz:.25,h:2.3},{x:-11.3,z:-.6,hx:.4,hz:.7,h:2},{x:-8.7,z:21.4,hx:1.1,hz:.7,h:1.2},
    {x:-17.7,z:14.2,hx:.3,hz:1.2,h:3.9},{x:-13,z:13,hx:.3,hz:1.2,h:3.9},{x:-15.6,z:26.2,hx:.2,hz:.4,h:3},{x:-9.6,z:25.8,hx:.2,hz:.4,h:3},
    ...LAMPS.map(([x,z])=>({x,z,hx:.25,hz:.25,h:5.4})),{x:-12.1,z:7.3,hx:.4,hz:.4,h:2.6},{x:3.4,z:15.6,hx:.45,hz:.45,h:3.2},{x:13.8,z:-16.2,hx:.4,hz:.4,h:2.8}]},
  lights:[[0,4.2,0,0x6dffc4,46],[-9.8,3,3.4,0xffb45a,13],[-14.6,2.2,-8.6,0xffa050,16],[0,5,-22.6,0x9a86ff,64],[-17,2.6,20,0xff8a3c,30],[15.8,2.9,17.6,0xffd8a0,22],[13,3.4,7.6,0xff9a78,18],[16,3.4,-16.4,0x9fe0a0,24],...LAMPS.map(([x,z])=>[x*.93,4.2,z*.96,0xffc070,34])],
  mood:{a:[.5,.24,.3],b:[.13,.13,.34],c:[.02,.03,.12],sc:[.85,.95,1],sd:[-.62,.42,-.8],h:[0x7c90d0,0x3a2a48,.82],s:[0xb9c6ff,1.7],p:[-26,46,34],f:0x35275a,fr:[60,320],cl:0,fl:0,st:1},
  build({put,G,THREE,scene}){
    const T=scene.m.street,solo=scene.extra.covey.solo,old=(n,x,z,r,k,thing)=>{let p=T[n];if(thing){ // no driveways here: drop the ground in front of the house
      const b=p.body.clone(),P=b.attributes.position,I=b.index.array,o=[];for(let i=0;i<I.length;i+=3)if(![0,1,2].every(c=>P.getY(I[i+c])<.6)||![0,1,2].some(c=>P.getZ(I[i+c])>2))o.push(I[i],I[i+1],I[i+2]);b.setIndex(o);p={body:b,glow:p.glow}}
      const g=scene.inked(scene.put(G,p,x,0,z,k,r),p);if(thing){g.userData.item=thing;solo.push(g)}return g};
    put('covey_Ground',0,0,0,1,0,{ink:false});put('covey_Dome',0,0,0,1,0,{shadow:false});put('covey_Skew',-34,-190,.15,2.3,92,{shadow:false});
    // panes of the dome that are still up there
    const v=[],at=(a,t)=>[Math.cos(a)*Math.cos(t)*49.6,Math.sin(t)*33.7,-Math.sin(a)*Math.cos(t)*49.6];for(let k=0;k<20;k++)for(let l=1;l<10;l++){const gone=(k*7+l*13+k*l)%9<3||l>4&&(k>3&&k<7||k>11&&k<15);const a=PI/10+k*PI/10,b=a+PI/10,t=l*PI/20,u=t+PI/20,q=[at(a,t),at(b,t),at(b,u),at(a,u)];if(!gone)v.push(...q[0],...q[1],...q[2]);if(!gone||(k+l)%4===0)v.push(...q[0],...q[2],...q[3])}
    const pane=new THREE.BufferGeometry();pane.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.add(new THREE.Mesh(pane,new THREE.MeshBasicMaterial({color:0x8fd8e0,transparent:true,opacity:.075,side:THREE.DoubleSide,depthWrite:false,fog:false})));
    // the old street, still standing
    old('N1',-23.4,17,Q,1,'house1');old('N3',-23.4,-1.8,Q,1,'house2');old('N2',23.4,17,-Q,1,'house3');old('N4',23.4,-2,-Q,1,'house4');
    for(const[x,z,k]of[[-29,-21,1.05],[-20,-36,1.2],[20,-37,1.15],[30,-20,1],[-15,38,1.1],[15,38,1.15],[36,-32,.9],[-36,-34,.9]])old('Oak',x,z,x+z,k);
    for(const x of[-21.75,21.75])for(const z of[-22.5,-7.5,7.5,22.5])put('covey_Fence',x,z,x<0?Q:-Q,1,0,{thing:'fence'});
    for(const x of[-18.8,-12.8,-8.9,8.9,12.8,18.8]){put('covey_HedgeWall',x,29.7,x<0?0:PI,1,0,{thing:'hedge'});if(Math.abs(x)>9)put('covey_HedgeWall',x+(x<0?1:-1)*.4,-29.4,x<0?0:PI,1.05,0,{thing:'hedge'})}
    // the middle
    put('covey_Fountain',0,0,0,1,0,{thing:'fountain'});flame=put('covey_Flame',0,0,0,1,2.65,{thing:'flame',shadow:false,ink:false});
    LAMPS.forEach(([x,z],i)=>put('covey_Lamp',x,z,Math.atan2(-x,-z),1,0,{thing:'lamp'}));put('covey_Strings',0,0,0,1,0,{shadow:false,ink:false,thing:'strings'});
    // north
    ring=put('covey_Ring',0,-26,0,1,0,{thing:'ring'});const disc=new THREE.Mesh(new THREE.CircleGeometry(3.7,44),new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:scene.u.t},vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 q;uniform float t;void main(){float r=length(q)/3.7,a=atan(q.y,q.x);float w=.5+.5*sin(a*3.+r*9.-t*1.6),x=.5+.5*sin(a*5.-r*14.+t*1.1);vec3 k=mix(vec3(.05,.03,.2),vec3(.27,.16,.62),step(.5,w));k=mix(k,vec3(.12,.52,.55),step(.72,x)*.9);k=mix(k,vec3(.95,.78,.5),step(r,.16+.03*sin(t*3.)));k*=.55+.75*smoothstep(1.,.25,r);k+=vec3(.25,.9,.75)*smoothstep(.93,1.,r)*.6;gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
      }`}));disc.position.set(0,5.1,0);ring.add(disc);
    put('covey_Tower',-14.5,-21,.35,1,0,{thing:'clock'});hands=put('covey_Hands',-14.5+Math.sin(.35)*2.36,-21+Math.cos(.35)*2.36,.35,1,14.2,{shadow:false,ink:false,thing:'clock'});
    put('covey_Board',7.4,-14.6,-.12,1,0,{thing:'board'});put('covey_Library',-6.8,-12.8,.35,1,0,{thing:'library'});put('covey_Capsule',-9.6,-16.4,.4,1,0,{thing:'capsule'});put('covey_Bench',5.4,-19,-Q,1,0,{thing:'bench'});put('covey_Kennel',-19.4,-14.6,Q,1,0,{thing:'kennel'});
    // west: the tea bus and the shrine
    put('covey_Bus',-15.6,3,Q,1,0,{thing:'bus'});put('covey_Kettle',-13.75,1.7,Q,1.05,1.85,{thing:'kettle'});put('covey_Menu',-11.3,-.6,Q,1,0,{thing:'menu'});put('covey_Shrine',-17.6,-8.6,Q,1,0,{thing:'shrine'});
    // east: what fell out of the sky, and what kept mowing
    put('covey_Satellite',14.6,3.6,-.35,1,0,{thing:'satellite'});put('covey_Rib',14.5,-9,Q,1,0,{thing:'rib'});put('covey_Lawn',LAWN.x,LAWN.z,0,1,0,{ink:false,thing:'lawn'});mower=put('covey_Mower',LAWN.x,LAWN.z,0,1.1,.06,{thing:'mower'});put('covey_GrassSign',11.2,-5.4,-.7,1,0,{thing:'lawnsign'});
    put('covey_HedgeHand',12.2,-20.8,-.3,1,0,{thing:'hand'});put('covey_HedgeSnail',18.2,-19,-.25,1,0,{thing:'snail'});put('covey_HedgePot',17.4,-25.4,-.5,1,0,{thing:'teapot'});
    // south-east
    put('covey_Stop',18.2,17.6,-Q,1,0,{thing:'stop'});put('covey_Vending',18.8,24.6,-2.3,1,0,{thing:'vending'});put('covey_CarGarden',11.8,24.8,.15,1,0,{thing:'car'});put('covey_Cabbages',16.6,11.4,0,1,0,{thing:'cabbages'});put('covey_Scope',11.7,12.2,2.6,1,0,{thing:'scope'});
    // south-west
    put('covey_SwingFrame',-15.35,13.6,-.25,1,0,{thing:'swing'});swing=put('covey_Swing',-15.55,13.55,-.25,1,3.8,{thing:'swing'});put('covey_Picnic',-9.6,15.4,.15,1,0,{thing:'chess'});put('covey_Forge',-17.9,20.8,.75,1,0,{thing:'forge'});put('covey_Laundry',-12.6,26,PI+.06,1,0,{thing:'laundry'});put('covey_Gnomes',-8.7,21.4,.5,1,0,{thing:'gnomes'});
    // along the road
    put('covey_Arch',0,29.4,PI,1,0,{thing:'arch'});put('covey_Barrier',-2.4,34,.2,1.2);put('covey_Barrier',2.2,34.5,-.15,1.2);put('covey_Welcome',-6.7,14.8,.3,1,0,{thing:'welcome'});put('covey_Traffic',6.7,13.2,-.1,1,0,{thing:'traffic'});put('covey_Hydrant',-5.6,19.6,.9,1,0,{thing:'hydrant'});put('covey_Meter',5.5,20.8,-Q,1,0,{thing:'meter'});put('covey_Manhole',1.7,19.4,0,1,.1,{ink:false,thing:'manhole'});
    // things people bolted onto the houses
    put('covey_Mast',-27,.6,Q,1.2,8.6,{thing:'mast'});turbine=put('covey_Turbine',-26.8,.6,Q,1.5,12.5,{thing:'mast'});
  },
  update({dt,t,bits,focus}){
    const near=(x,z,d)=>H(focus.x-x,focus.z-z)<d;
    flame.scale.set(1+.07*Math.sin(t*9),1+.13*Math.sin(t*7.3)+.05*Math.sin(t*17),1+.07*Math.cos(t*8));flame.rotation.y=t*.4;if(R()<dt*9)bits({x:(R()-.5)*1.4,y:3.4+R(),z:(R()-.5)*1.4},1,[0x6dffc4,0xd8fff0],{sp:.5,up:1.6,size:.08,g:-1.4,life:1.9});
    const a=t*.32;mower.position.set(LAWN.x+Math.cos(a)*LAWN.r,.06+Math.abs(Math.sin(t*13))*.015,LAWN.z+Math.sin(a)*LAWN.r);mower.rotation.y=Math.atan2(-Math.sin(a),Math.cos(a));if(near(LAWN.x,LAWN.z,22)&&R()<dt*7)bits({x:mower.position.x+Math.sin(a)*.8,y:.4,z:mower.position.z-Math.cos(a)*.8},1,[0x4fb84e,0x8fdc6a],{sp:1.2,up:1.6,size:.07,g:7,life:.6});
    const k=t%1;hands.rotation.z=k<.12?-.05*Math.sin(k/.12*PI):0;swing.rotation.x=Math.sin(t*1.35)*.2;turbine.rotation.z=t*1.1;
    if(R()<dt*8){const b=R()*6.28,r=3.6+R()*.8;bits({x:Math.cos(b)*r,y:5.1+Math.sin(b)*r,z:-25.2},1,[0x6dffc4,0xa874ff,0xffd48a],{sp:.4,up:.4,vz:.8,size:.09,g:-.5,life:1.6})}
    if(near(-17.9,20.8,18)&&R()<dt*6)bits({x:-17.9+(R()-.5)*.6,y:1.6,z:20.8+(R()-.5)*.6},1,[0xffb23c,0xff7a2a],{sp:.4,up:1.5,size:.06,g:-1,life:1.2});
    if(near(-15.6,3,22)&&R()<dt*3)bits({x:-15.1,y:5.9,z:6.6},1,[0x8d86a6,0x6f688c],{sp:.3,up:1.3,size:.26,g:-.8,life:2.4});
    if(R()<dt*2)bits({x:focus.x+(R()-.5)*30,y:1+R()*5,z:focus.z+(R()-.5)*30},1,[0xffe0a0,0xbfe8ff],{sp:.4,up:.2,size:.05,g:-.1,life:2.6});
  },
  things:{
    fountain:{name:'Dry fountain',text:'The water left in 2061. The flame moved in and pays no rent.',use:['Make a wish','I wished for my memory back. The coin came back instead.']},
    flame:{name:'Mojo flame',text:'Raw Mojo, burning cold. Everyone’s strength gauge ticks up a little just standing here.'},
    lamp:{name:'Street lamp',text:'The bulb died with the grid. Now there’s a small fire in there, on wages.'},
    strings:{name:'String lights',text:'Put up for a summer party. Nobody has been brave enough to take them down.'},
    ring:{name:'The Ligaria ring',text:'Covey is on this side. The rest of the world is on the other. Wipe your feet.'},
    clock:{name:'Clock tower',text:'3:33 since doomsday. The second it happened is still in there, trying to get out.'},
    board:{name:'Noticeboard',text:'People who vanished. One poster is blank, and the glue is fresh.',use:['Read the names','One hundred and twelve names. And one space.']},
    library:{name:'Little library',text:'Take a book, leave a book. Someone left a spellbook and took a street.',use:['Take a book','“Coping With Change, Volume Nine.” The other eight are gone.']},
    capsule:{name:'Time capsule',text:'OPEN IN 2085. Nobody was around to.',use:['Shake it','Something inside shook back. I’m putting it down now.']},
    bench:{name:'Waiting bench',text:'For saying goodbye. The left side is much more worn than the right.'},
    kennel:{name:'Dog house',text:'BISCUIT. Something in there blinks one eye at a time.',use:['Say hello','Good boy. Good… whatever you are.']},
    bus:{name:'The tea bus',text:'It broke down on a school run. By the time help came, it was a business.'},
    kettle:{name:'Brass kettle',text:'It has not been empty since 2093. Nobody has seen it filled, either.',use:['Pour a cup','Tastes like smoke and pennies. I want another one.']},
    menu:{name:'Today’s menu',text:'Black tea. Green tea. Tea that is technically alive. No refunds on the last one.'},
    shrine:{name:'Shrine of the Last Call',text:'They light candles for the old phones. Three still have battery. Nobody asks how.',use:['Pick up the red phone','A dial tone. Then someone said, “Not yet.”']},
    satellite:{name:'Fallen satellite',text:'It came down through the dome and landed softly in the mushrooms. It still sends weather reports to space.',use:['Knock on it','It beeped. I think I’m on a list.']},
    rib:{name:'Fallen dome rib',text:'It dropped one night and stopped there. Everyone in Covey agrees not to discuss it.'},
    lawn:{name:'The perfect lawn',text:'Four centuries of grass experts have come to see it. The mower ignored them all.'},
    mower:{name:'Robot mower',text:'It has cut this same circle for two thousand years. It still isn’t happy with the edges.',use:['Say well done','It slowed down. Just for a second. Then it found a blade it missed.']},
    lawnsign:{name:'Lawn sign',text:'KEEP OFF. IT WORRIES. Someone has added a small drawing of the mower crying.'},
    hand:{name:'Hedge hand',text:'Six fingers. The hedge was asked for five and went its own way.',use:['High six','Leafy. Strong grip, though.']},
    snail:{name:'Hedge snail',text:'Planted by the fence forty years ago. It’s getting closer to the cabbages.'},
    teapot:{name:'Hedge teapot',text:'Clipped as a gift for the tea bus. It was two feet too tall for the door.'},
    hedge:{name:'Clipped hedge',text:'Trimmed on Tuesdays. It holds still for the shears, which is worse.'},
    stop:{name:'Bus stop',text:'Next bus: 1,987 years late. There’s a small snowman waiting, and it isn’t cold.',use:['Check the timetable','“Every ten minutes.” Sure.']},
    vending:{name:'Sword machine',text:'Exact change only. Doomsday did wonders for the vending trade.',use:['Press a button','“Insert forty Mojo.” I’ll think about it.']},
    car:{name:'Family hatchback',text:'Seven sunflowers to the bonnet. Parked here once, just for a minute.'},
    cabbages:{name:'Cabbage patch',text:'One of them has Mojo in it. It won the last three village fights.',use:['Poke the bright one','It’s warm. It also looked at me.']},
    scope:{name:'Telescope',text:'Pointed at the crack in the dome. The lens cap has teeth marks.',use:['Look through','There’s a town up there, upside down. Someone in it is looking back.']},
    swing:{name:'Swing set',text:'No wind under a dome. The swing hasn’t been told.'},
    chess:{name:'Chess table',text:'One game, two players, four hundred years. White is thinking.',use:['Move a pawn','The pawn moved itself back. Fair enough.']},
    forge:{name:'Barbecue forge',text:'It used to do burgers. Now it does longswords, medium rare.'},
    laundry:{name:'Washing line',text:'One mail shirt, three odd socks, one wizard’s tablecloth. Do not tumble dry the shirt.'},
    gnomes:{name:'Garden militia',text:'Five gnomes with spears. The one in gold is new. Yesterday there were four.',use:['Salute','One of them relaxed. I heard it.']},
    arch:{name:'Gate to Sweet Fern Circle',text:'Your street is back that way. Every light is still on.'},
    welcome:{name:'Welcome sign',text:'Population 9,204, crossed out. 41, in fresh paint, with room to cross that out too.'},
    traffic:{name:'Traffic light',text:'Red since doomsday. The pigeon on top is mostly steel and strictly in charge.'},
    hydrant:{name:'Leaky hydrant',text:'The water main ran dry, so Mojo found the pipe. The puddle glows and the daisies lift weights.'},
    meter:{name:'Parking meter',text:'Expired by two thousand years. The fine is a number with its own name.'},
    manhole:{name:'Warm manhole',text:'Light comes up through the cracks, along with somebody practising the trombone.',use:['Listen','They’re actually getting better.']},
    fence:{name:'Picket fence',text:'White paint, scrap plate, one car door. It has kept out everything that knocked first.'},
    house1:{name:'Number something',text:'The lights come on by themselves at dusk. Under this dome it’s always nearly dusk.'},
    house2:{name:'House with a mast',text:'A family of five lives here. Two are human, two are upgraded, and one is a warm draught.'},
    house3:{name:'Quiet house',text:'The curtains twitch on a timer. The timer was a present from the neighbours.'},
    house4:{name:'House with a new door',text:'Fourth door this century. The satellite was only the third thing to land here.'},
    mast:{name:'Roof mast',text:'It catches wind, sunlight and gossip. Mostly gossip.'}},
  people:[
    {id:'covey_nettie',name:'Nettie Crumb',about:'Human. Runs the tea bus. Has never once asked how you take it.',x:-12.1,z:7.3,yaw:1.75,height:2.6,scale:.98,lines:[
      'You’ll be Axel, from the house with the stone room. Sit down. Tea first, panic after.',
      ['This is Covey. One street, one square, one dome.','The dome kept the end of the world out. Mostly.'],
      ['It’s about 4080. Two thousand years past doomsday.','We say “about” because the calendar shop was the first thing to go.'],
      ['Every so often somebody wakes up here with no memory.','We used to ask questions. Now we just put out another cup.'],
      ['Humans, cyborgs, witches. All in one queue.','The queue is the only law that made it through.']]},
    {id:'covey_walter',name:'Walter Eleven',about:'Cyborg. Crossing guard. Four hundred years without an accident, or a car.',x:3.4,z:15.6,yaw:-.45,height:3.2,scale:1,big:false,glow:0xffb23c,lines:[
      'Look left. Look right. Look up. That last one’s new since the sky cracked.',
      ['I’m Walter. Eleven percent original.','The knees came out of a lift.'],
      ['The machines got clever, then they got everything. That was the singularity.','It folded all the worlds into this one. Magic came in with the draught.'],
      ['The number over a person’s head is their Mojo. The universal strength gauge.','Big number, big hit. Mine’s nine. I’m retired.'],
      ['See that ring up north? That goes to Ligaria, the main world.','Bigger than Covey, louder, and nobody there uses the crossing.']]},
    {id:'covey_tansy',name:'Tansy Greenhand',about:'Hedge-witch. The hat is alive. So is the bird, technically.',x:13.8,z:-16.2,yaw:-.75,height:2.9,scale:1,glow:0x6dffc4,lines:[
      'Don’t lean on the hedge, love. It leans back.',
      ['Weapons sleep, same as seeds. Yours will wake up.','When it does, it comes up Ember, Frost or Storm.'],
      ['Ember beats Frost. Frost beats Storm. Storm beats Ember.','I have it on a tea towel, if you’re the forgetting sort.'],
      ['Win a fight and the loser’s Mojo comes to you.','You can also get it from greens. Nobody ever picks greens.'],
      ['Ligaria is where it all grows wild. Knights, engines, forests with grudges.','Go through the ring when you’re ready. It won’t mind if you’re not.']]}],
  exits:[{x:0,z:-23.2,r:4,label:'Step into Ligaria',to:'wilds'},{x:0,z:29,r:3.2,label:'Home, on Sweet Fern Circle',to:'house'}]
};
