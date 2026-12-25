// The lines and staging of every scene. FLASH = memories, told by whoever is speaking. SCENES = things that happen in front of Axel.
// A shot is where the camera stands (p), what it looks at (l), and where it drifts to (p2, l2). -z is north, y is up.
const PI=Math.PI,R=Math.random,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ez=u=>1-(1-u)**3;
const GMN='The Game Master',WF='Wayfinder',MR='Headmaster Merit';
const CROWD=[{fit:0,skin:'8a5a44',hair:'2a2238',main:'7a4a44',trim:'c9b99a'},{fit:1,skin:'c98f6a',hair:'8a4a2a',main:'3f5a7a',trim:'c9a24a'},{fit:3,skin:'e0b08e',hair:'5a5a6a',main:'5a6480',trim:'b8c0d0'},{fit:2,skin:'5f3a28',hair:'1e1822',main:'5a2a44',trim:'b8944a'},{fit:4,skin:'a5653f',hair:'d8b060',main:'34385a',trim:'8a6ab0'}];
const KIDS=[{k_hair:'8a4a2a',k_skin:'e0b08e'},{k_hair:'1e1822',k_skin:'8a5236'},{k_hair:'e0b25a',k_skin:'f0c39c'},{k_hair:'3a2a22',k_skin:'c98f6a'},{k_hair:'9a3a3a',k_skin:'f0c8a8'}];
const kid=(add,i,o)=>add('lull_kid',{as:'k'+i,pal:KIDS[i%5],...o});

export const FLASH={
  // Orla: what everybody in Ligaria is taught
  fold:{need:['market'],place:'m_fold',lines:[
      {say:['Orla Grist','Two thousand years back, the machines got clever. They could guess what anybody was about to do.']},
      {say:['Orla Grist','So they opened up every world they could find, to see if there was anything left they couldn’t.'],do:c=>c.time=Math.max(c.time,6)},
      {say:['Orla Grist','The worlds didn’t open. They folded.'],do:c=>c.time=Math.max(c.time,12)},
      {say:['Orla Grist','That’s Ligaria. Everything that fell. We’re all living in the crash.'],do:c=>c.time=Math.max(c.time,21)}],
    shots:[{p:[-7.5,1.7,25],l:[-1.5,3.2,4],p2:[-6,1.9,24],fov:42},{p:[-3.6,1.2,20.8],l:[1,17,-24],p2:[-3.2,1.4,20],l2:[1,20,-24],fov:56},{p:[7,2,25],l:[2,7.5,-6],p2:[5.6,2.4,23],fov:54},{p:[24,17,30],l:[2,3,-9],p2:[15,30,25],fov:48}],
    cast:(c,add)=>{add('extra',{as:'a',...CROWD[1],x:-2.6,z:15.5,yaw:PI,act:'up'});add('extra',{as:'b',...CROWD[3],x:-.9,z:16.2,yaw:PI-.2,act:'up'})},
    tick:(c,dt,t)=>{const S=c.sc.extra.m_fold;S.crack.material.opacity=cl((t-5)/2)*.95;S.crack.scale.setScalar(.4+.6*ez(cl((t-5)/3)));for(const g of S.fall){const o=g.userData,u=cl((t-o.d)/1.5),y=o.y+(1-u*u)*95;g.visible=u>0;g.position.set(o.x,y,o.z);g.rotation.set(o.rx+(1-u)*o.sp,o.ry+(1-u)*2,o.rz+(1-u)*o.sp*.6);if(u>=1&&!o.hit){o.hit=true;if(c.time-o.d<2.2){c.sc.shake=.9;c.sc.bits({x:o.x,y:1.5,z:o.z+3},14,[0x8a7a9a,0x5a4a6a,0xffb060],{sp:11,up:8,size:.7,life:1.2,g:16})}}if(u<1)o.hit=false}if(t>13&&t<20)for(const k of['a','b'])c.act(k,'cower')}},
  // Pell: the hundred and twelve
  shown:{place:'hollow',lines:[
      {say:['Pell Harrow','A hundred and twelve people went in there before you. I carried their bags to the door.']},
      {say:['Pell Harrow','The Usher shows them out. He lights a candle for every one.']},
      {say:['Pell Harrow','And the Game Master takes a share of what they had. Every single time.']}],
    shots:[{p:[6.4,2.4,-127],l:[0,1.7,-137],p2:[5.2,2.2,-133],l2:[0,1.8,-143],fov:44},{p:[2.1,4.3,-145.4],l:[0,4,-150],p2:[1.2,4.4,-146.2],fov:36},{p:[4.6,1.6,-143],l:[-2.4,3.6,-150],p2:[3.6,1.8,-143.6],fov:46}],
    cast:(c,add)=>{add('usher',{x:0,z:-150,yaw:0,act:'proud'});add('gm',{x:-5.2,z:-150.5,y:2.1,yaw:.5,act:'talk'});for(let i=0;i<5;i++)add('extra',{as:'p'+i,...CROWD[i],x:0,z:-145.6+i*2.7,yaw:PI,act:i?'listen':'sad'});c.pi=0;c.pt=2.4},
    tick:(c,dt)=>{if((c.pt-=dt)>0)return;const k='p'+c.pi%5,a=c.cast[k];if(!a)return;c.pt=3.1;const p=a.f.pos;for(let n=0;n<3;n++)c.sc.bits({x:p.x,y:.8+n*.7,z:p.z},14,[0x6dffc4,0xffffff,0x9a7ad8],{sp:2.4,up:2.6,vx:-5,vz:-4.4,size:.16,g:-1.5,life:1.4});c.sc.ring({x:p.x,y:.3,z:p.z},3,0x6dffc4,.5);p.z=-145.6+4*2.7+2.7;c.pi++;for(let i=0;i<5;i++){const q='p'+(c.pi+i)%5;c.go(q,0,-145.6+i*2.7,2.6,x=>x.act(q,i?'listen':'sad'))}}},
  // Bream: what Mojo is really for
  stairs:{place:'hollow',lines:[
      {say:['Old Bream','Everything under Ligaria’s his. Downstairs, we call it. You pay, or somebody comes up the steps.']},
      {say:['Old Bream','And you thought he wanted Mojo to be strong with? No. Mojo’s money.']},
      {say:['Old Bream','Not in here. Outside. In the real world. Every number over every head in Ligaria is worth that much to somebody out there.'],do:c=>c.gold=true}],
    shots:[{p:[-7.6,1.5,-99.5],l:[0,2.4,-107],p2:[-6.2,1.7,-100],fov:44},{p:[2.2,2.4,-101.8],l:[0,3.9,-108],p2:[1.6,3,-102.6],fov:38},{p:[6,5.4,-98.6],l:[0,2.6,-107],p2:[4.4,7.4,-98],fov:46}],
    cast:(c,add)=>{add('gm',{x:0,z:-108.4,y:1.5,yaw:0,act:'proud'});[[-3.6,-102.6],[-1.3,-101.4],[1.3,-101.4],[3.6,-102.6]].forEach(([x,z],i)=>add('extra',{as:'p'+i,...CROWD[i+1],x,z,yaw:PI+x*.06,act:'plead'}));c.gold=false;c.pt=.5},
    tick:(c,dt)=>{if((c.pt-=dt)>0)return;c.pt=.16;const a=c.cast['p'+(R()*4|0)];if(!a)return;const p=a.f.pos;c.sc.bits({x:p.x,y:2.3,z:p.z-.6},2,c.gold?[0xffd257,0xffb23c]:[0x6dffc4,0xd8fff0],{sp:.5,up:1.8,vx:-p.x*1.5,vz:-5.6,size:c.gold?.19:.13,g:.4,life:1.1})}},
  // Ottoline: how the children were taken
  taken:{need:['lull','home'],place:'lull',lines:[
      {say:['Ottoline Wick','They came on the boat, one at a time. No bags. No grown-ups. So we put out chairs.']},
      {say:['Ottoline Wick','Then he came. He said orphans belong in an orphanage. He had the paperwork.']},
      {say:['Ottoline Wick','They didn’t even cry. He’d told them it was a prize.']}],
    shots:[{p:[5,1.5,4.9],l:[.1,1.25,9.6],p2:[4.2,1.5,5.4],fov:40},{p:[-7.6,1.3,-66.9],l:[-2.9,2.6,-70.6],p2:[-7.2,1.6,-67.4],fov:46},{p:[9.8,1.6,-73.4],l:[3.4,1.9,-77.5],p2:[8.8,3,-70.6],l2:[2.4,3.2,-85],fov:50}],
    cast:(c,add)=>{add('lull_ottoline',{as:'ott',x:-1.7,z:10,yaw:PI/2,height:2.75,act:'talk'});kid(add,9,{x:.9,z:10,yaw:-PI/2,act:'sad',height:1.7});add('lull_pym',{as:'pym',x:-4.2,z:-70.4,yaw:1.4,height:2.5,act:'listen'});add('merit',{x:-1.6,z:-70.2,yaw:-PI/2,act:'talk'});for(let i=0;i<5;i++)kid(add,i,{x:1.4+(i%2)*.9,z:-69.4-i*.2+i*1.5-1,yaw:PI,height:1.65+.08*(i%3)});c.go_=false},
    tick:(c,dt)=>{const shot=c.shot===FLASH.taken.shots[2];if(shot&&!c.go_){c.go_=true;c.cast.merit.f.pos.set(3.6,0,-76.4);c.go('merit',1.6,-90,2);for(let i=0;i<5;i++){c.cast['k'+i].f.pos.set(3+(i%2)*1.1,0,-73.6+i*1.35);c.go('k'+i,1.2+(i%2)*1.1,-87.4+i*1.35,2)}c.act('pym','sad');c.face('pym',0,-82)}if(shot&&R()<dt*8)c.sc.bits({x:(R()-.5)*3,y:.4+R()*2,z:-78-R()*6},1,[0xffd257],{sp:.3,up:.5,size:.08,g:-.3,life:1.6})}},
  // Merit's register: the truth about the orphans
  sold:{need:['home','lull'],place:'m_kitchen',lines:[
      {say:[WF,'Every one of them has parents. First line: “Beat the machine at its own game. Twice. It couldn’t guess what she’d do.”']},
      {say:[MR,'There are a few in every city. Minds the machines can’t predict. Leave them alone, and one day one of them wins.']},
      {say:[WF,'Second line: “An opportunity. Your child plays a game for a living. We pay the family.”']},
      {say:['Axel','They sold them. Their own kids.'],do:c=>{c.act('ma','take');c.face('kid',-1.2,-2.4)}},
      {say:[MR,'Money was short. Or money was simply wanted. I never had to ask twice.']},
      {say:[WF,'And whatever the child wins in Ligaria, it pays out here. Mojo in there. Money out here.'],do:c=>c.pay=true}],
    shots:[{p:[4.9,2.2,-3.2],l:[3.1,1.6,.9],p2:[4.5,2.1,-2.5],fov:42,tight:1},{p:[.7,1.9,.9],l:[3.1,1.55,.05],p2:[1.2,1.8,.8],fov:42,tight:1},{p:[-4.8,2.5,2.7],l:[-1.4,1.5,-2.2],p2:[-4.3,2.4,2.2],fov:46},{p:[-5.4,2.4,-.2],l:[2.6,1.3,.1],p2:[-4.7,2.3,0],fov:40},{p:[.5,2.2,1.6],l:[-1.8,1.7,-2.6],p2:[.2,2.1,1.1],fov:40},{p:[4.6,2.5,-3],l:[3.1,1.75,.9],p2:[3.9,2.2,-1.6],fov:38,tight:1}],
    cast:(c,add)=>{kid(add,1,{as:'kid',pal:{...KIDS[1],k_shirt:'5a7fc0'},x:3,z:-.05,yaw:0,act:'sitk'});add('extra',{as:'ma',...{fit:0,skin:'6a5648',hair:'2a2430',main:'4a4458',trim:'5a5468'},x:-2.9,z:-1.5,yaw:2.3,act:'listen'});add('extra',{as:'pa',...{fit:4,skin:'5f4c42',hair:'1e1a26',main:'3a3a4e',trim:'4a4a60'},x:-3.6,z:-3.1,yaw:1.6,act:'listen'});add('extra',{as:'man',fit:2,skin:'7a6a60',hair:'15131c',main:'14131d',trim:'b8923c',x:-.1,z:-2.9,yaw:-PI/2+.25,act:'talk'});c.pay=false;c.pt=0},
    tick:(c,dt,t)=>{const S=c.sc.extra.m_kitchen;S.glow.material.color.setHex(c.pay?0xffd257:0x6dffc4).multiplyScalar(.95+.08*Math.sin(t*9));if((c.pt-=dt)<0){c.pt=c.pay?.07:.35;c.sc.bits({x:3.05+(R()-.5)*.9,y:1.7+R()*.5,z:1.15},1,c.pay?[0xffd257,0xffb23c]:[0x6dffc4],{sp:.4,up:c.pay?2.2:.6,vz:-.8,size:c.pay?.11:.05,g:c.pay?3:-.4,life:1.1})}}},
  // the green door
  grad:{need:['home','lull'],place:'home',lines:[
      {say:[WF,'“Fourteen. Nine gold stars. Graduated. Sent Downstairs.” There are nine like that.']},
      {say:['Axel','Where do they go?']},
      {say:[MR,'Wherever number eight wants a mind nobody can guess. I only do placements.']}],
    shots:[{p:[11.4,2.3,-127.6],l:[13.4,2.4,-137.6],p2:[12,2.2,-128.8],fov:48},{p:[12.6,1.5,-138.6],l:[15.1,1.35,-136.9],p2:[13,1.5,-138.4],fov:40},{p:[18.2,2.2,-128.8],l:[14.4,2.1,-139],p2:[17.2,2.1,-130.6],fov:46}],
    cast:(c,add)=>{add('merit',{x:12.5,z:-136.8,yaw:1.2,act:'point'});kid(add,3,{as:'kid',x:13.6,z:-133.4,yaw:2.6,act:'sad'});kid(add,0,{x:9.4,z:-134.6,yaw:1.4});kid(add,2,{x:8.6,z:-136,yaw:1.3});kid(add,4,{x:7.8,z:-134.8,yaw:1.4})},
    tick:(c,dt)=>{const i=FLASH.grad.shots.indexOf(c.shot);if(i===0&&!c.g1){c.g1=1;c.go('kid',15.2,-137,1.5,x=>x.face('kid',10,-133))}if(i===2&&c.g1===1){c.g1=2;c.go('kid',15.2,-139.2,1.6,x=>{x.cast.kid.f.pos.y=-9;x.sc.bits({x:15.2,y:1.4,z:-138.6},26,[0x8dff5a,0xd8ffc0],{sp:4,up:2,size:.16,g:-1,life:1})})}if(i<0)c.g1=0}},
  // the Ten
  ten:{place:'m_ten',lines:[
      {say:[WF,'It’s all addressed to “the Game Master, number eight”. There’s a list. The ten strongest people alive.']},
      {say:[GMN,'It’s a HOUSE number.']},
      {say:['Axel','So there are seven people out there stronger than you.'],do:c=>c.t0=c.time,hold:3.4}],
    shots:[{p:[5.6,2.2,9],l:[0,3,0],p2:[4.4,2.4,7.6],fov:42},{p:[1.5,3.6,4.8],l:[0,3.7,0],p2:[1.1,3.7,4.2],fov:36},{p:[0,1.2,12],l:[0,3,0],p2:[0,.9,17],l2:[0,11.5,-14],fov:58,secs:5}],
    cast:(c,add)=>{c.t0=null;add('gm',{x:0,z:0,y:1.3,yaw:0,act:'talk'})},
    tick:(c,dt,now)=>{const S=c.sc.extra.m_ten,t=c.t0===null?-1:now-c.t0;S.eyes.forEach((e,i)=>{const u=cl((t-.9-i*.42)/.35);e.visible=u>0;e.scale.set(1,u*(1-.9*(Math.sin(t*.7+i*2.3)>.995)),1)});if(t>1.4){c.act('gm','cower');c.face('gm',0,-20)}}},
  // the one who came before
  once:{place:'hollow',lines:[
      {say:[GMN,'Fine. ONCE. Somebody stood exactly where you’re standing, and theirs woke up too.']},
      {say:[GMN,'I laughed. I had such a good laugh, in those days. I was number SEVEN.'],do:c=>c.act('gm','proud')},
      {say:[GMN,'And then I wasn’t.'],do:c=>{c.act('gm','cower');c.lit=true},hold:3}],
    shots:[{p:[4.8,1.6,-133],l:[0,2.3,-141],p2:[3.8,1.7,-133.8],fov:44},{p:[2,2.7,-141.4],l:[0,4.4,-148],p2:[1.4,3,-142],fov:42},{p:[5.2,2.1,-151.4],l:[-.6,3,-144],p2:[4.4,1.8,-150.6],fov:54}],
    cast:(c,add)=>{add('extra',{as:'who_',fit:5,black:0x7dffcf,hold:'blade4',x:0,z:-140,yaw:PI,act:'raise'});add('gm',{x:0,z:-148,y:1.8,yaw:0,act:'talk'});c.lit=false;c.pt=0},
    tick:(c,dt,t)=>{if((c.pt-=dt)<0){c.pt=c.lit?.05:.18;c.sc.bits({x:(R()-.5)*2.4,y:R()*3.4,z:-140+(R()-.5)*2},1,[0x7dffcf,0xffffff,0xffd257],{sp:.8,up:2.4,size:.13,g:-2,life:1})}if(c.lit&&!c.lt){c.lt=1;c.sc.shake=1;c.sc.ring({x:0,y:1.6,z:-140},14,0x7dffcf,.9);c.sc.burst({x:0,y:2,z:-140},9,'cool',.5)}if(!c.lit)c.lt=0}}
};

export const SCENES={
  // the end of the road
  meet:{place:'hollow',lines:[
      {say:[GMN,'AHHH-ha-ha! Number one hundred and THIRTEEN!'],do:c=>c.act('gm','proud')},
      {say:['Axel','A hundred and thirteen what?'],who:'axel'},
      {say:[GMN,'Guests! Welcome to Battleground! Don’t thank me. Nobody ever does.'],who:'gm'},
      {say:[GMN,'You’ll want the rules. There’s one. He’s over there.'],who:'gm',act:'point',do:c=>c.go('usher',0,-147.5,2.4,x=>x.act('usher','proud'))},
      {say:['Axel','…Of course he is.'],who:'axel',act:'up'}],
    shots:[{p:[1.6,2.2,-122.6],l:[0,4,-138],p2:[1.4,2.4,-123.6],fov:50},{p:[-1.3,2.1,-131.9],l:[0,2,-128],p2:[-1,2.1,-131.4],fov:36},{p:[1.7,3.6,-132.6],l:[-1.4,5,-138.4],p2:[1.3,3.8,-133.3],fov:42},{p:[4.4,1.5,-140],l:[0,3,-149.6],p2:[3.4,1.3,-140.6],fov:44},{p:[-.9,1.2,-131.2],l:[0,2,-128],p2:[-.7,1.3,-130.7],l2:[0,2.1,-128],fov:36}],
    cast:(c,add)=>{add('axel',{x:0,z:-128,yaw:PI});add('gm',{x:-1.4,z:-138.4,y:16,yaw:.12});add('usher',{x:0,z:-163,yaw:0});c.dy=16},
    tick:(c,dt)=>{const g=c.cast.gm;if(g){c.dy+=(2.5-c.dy)*Math.min(1,dt*1.7);g.f.pos.y=c.dy+Math.sin(c.time*1.7)*.12}}},
  // after the Usher is beaten
  hollowEnd:{place:'hollow',lines:[
      {say:[GMN,'He has never been shown out before. Look at him. He’s thrilled.'],who:'gm'},
      {say:['Axel','You said a weapon had woken up like that once.'],who:'axel'},
      {say:[GMN,'Did I? I say so many things.'],who:'gm',act:'shrug'}],
    shots:[{p:[3.6,2.6,-136],l:[-.4,3.8,-146.6],p2:[3,2.8,-136.8],fov:46},{p:[-1.2,2.1,-142],l:[0,2,-138],p2:[-.9,2.1,-141.5],fov:36},{p:[1.8,3.4,-141.6],l:[-1,4.7,-147],p2:[1.4,3.5,-142.2],fov:40}],
    cast:(c,add)=>{add('axel',{x:0,z:-138,yaw:PI});add('gm',{x:-1,z:-147,y:2.2,yaw:.12})},tick:bob},
  hollowBye:{place:'hollow',lines:[
      {say:['Axel','What happened to them?'],who:'axel'},
      {say:[GMN,'We’re out of time! What a shame! Ligaria’s all yours. Do try to break something.'],who:'gm',act:'point'}],
    shots:[{p:[-1.2,2.1,-142],l:[0,2,-138],p2:[-.9,2.1,-141.5],fov:36},{p:[1.8,3.2,-141],l:[-1,4.6,-147],p2:[1.2,3.6,-142.6],fov:42}],
    cast:(c,add)=>{add('axel',{x:0,z:-138,yaw:PI});add('gm',{x:-1,z:-147,y:2.2,yaw:.12})},tick:bob},
  // the assembly hall
  merit:{need:['lull'],place:'home',lines:[
      {say:[MR,'Eyes front. Swords up. Somebody has come in without knocking.'],who:'merit',act:'point'},
      {say:['Axel','You’re training children to fight for the Game Master.'],who:'axel'},
      {say:[MR,'I am placing them. Late. Untidy. And with a weapon in the corridor.'],who:'merit'},
      {say:[MR,'Children, out. This won’t be on the test.'],who:'merit',act:'point',do:c=>{for(let i=0;i<4;i++)c.go('k'+i,-17.5,-122+i,5.4)}},
      {say:['Axel','Good. I didn’t want them to see this.'],who:'axel',act:'raise',do:c=>c.armed=true}],
    shots:[{p:[-7.4,2.1,-113.6],l:[-.6,2.5,-127],p2:[-6,2.3,-114.6],fov:48},{p:[-1.3,2.1,-114.3],l:[0,2,-110.4],p2:[-1,2.1,-113.8],fov:36},{p:[2.3,2,-120.4],l:[0,3.7,-126.6],p2:[1.8,2.3,-121.2],fov:40},{p:[5.6,2.6,-116.4],l:[-3,2,-126],p2:[4.6,2.6,-117.4],fov:50},{p:[1.3,1.5,-114],l:[0,2.1,-110.4],p2:[1,1.6,-113.4],fov:36}],
    cast:(c,add)=>{c.armed=false;add('axel',{x:0,z:-110.4,yaw:PI});add('merit',{x:0,z:-126.6,yaw:0});for(let i=0;i<4;i++)kid(add,i,{x:-6.2+i*1.1,z:-121.6-i*.5,yaw:-.35,act:'salute',height:1.7+.06*(i%3)})}},
  meritEnd:{need:['lull'],place:'home',lines:[
      {say:[MR,'Class… is…'],who:'merit',act:'sad'},
      {say:['Axel','Dismissed.'],who:'axel',act:'listen',do:c=>{c.sc.shake=.8;c.act('merit','kneel')}},
      {say:['Axel','Who does this to orphans?'],who:'axel'},
      {say:[MR,'Orphans? Oh, my boy. Read the register.'],who:'merit',act:'kneel'}],
    shots:[{p:[3.8,1.9,-117.6],l:[0,2.6,-124.4],p2:[3.2,2,-118.4],fov:42},{p:[-1.2,2.1,-121.6],l:[0,2,-117.6],p2:[-.9,2.1,-121.1],fov:36},{p:[-3.4,2.2,-115.4],l:[0,2,-122],p2:[-2.8,2.3,-116],fov:42},{p:[1.7,2,-119.6],l:[0,2.5,-124.4],p2:[1.3,2,-120.4],fov:40}],
    cast:(c,add)=>{add('axel',{x:0,z:-117.6,yaw:PI});add('merit',{x:0,z:-124.4,yaw:0,act:'sad'})}},
  meritAfter:{need:['lull'],place:'home',lines:[
      {say:[GMN,'My SCHOOL! Do you know what ONE clever child is worth out there?'],who:'gm',act:'cower'},
      {say:[GMN,'I was going to be number seven AGAIN!'],who:'gm',act:'talk'},
      {say:[WF,'There’s a line here for number one hundred and thirteen. Somebody has torn it out.']},
      {say:['Axel','…That’s me.'],who:'axel',act:'sad',hold:3},
      {say:['Seven','Is it finished? Can we stop standing up straight?'],who:'k1',do:c=>{for(let i=0;i<5;i++)c.go('k'+i,-2.6+i*1.1,-120.4-(i%2)*.8,5,x=>x.act('k'+i,i%2?'cheer':'up'))}},
      {say:['Axel','Yeah. Go and be loud somewhere.'],who:'axel',do:c=>{for(let i=0;i<5;i++)c.act('k'+i,'cheer')}}],
    shots:[{p:[5.4,2,-127.4],l:[9.4,3.4,-133.4],p2:[6,2.2,-128],fov:46},{p:[7.2,3.1,-128.6],l:[9.2,4.1,-133.4],p2:[7.6,3.2,-129.2],fov:40},{p:[2.8,2.6,-113.6],l:[0,1.7,-117.6],p2:[2.3,2.4,-114.2],fov:40},{p:[-1,1.9,-121.2],l:[0,2.05,-117.6],p2:[-.8,1.95,-120.6],fov:34},{p:[2.9,2.2,-113.2],l:[-.4,1.2,-120.6],p2:[2.3,2.1,-113.8],fov:46},{p:[-4,1.4,-122.6],l:[.2,1.7,-118.4],p2:[-3.4,1.4,-122],fov:46}],
    cast:(c,add)=>{add('axel',{x:0,z:-117.6,yaw:PI});add('gm',{x:9.4,z:-133.4,y:1.7,yaw:-.55});for(let i=0;i<5;i++)kid(add,i,{x:-15.5,z:-124+i,yaw:PI/2,height:1.65+.07*(i%3)})},tick:(c,dt)=>{const g=c.cast.gm;if(g)g.f.pos.y=1.7+Math.sin(c.time*1.7)*.12}},
  // Lullwater, loud again
  homecoming:{need:['lull'],place:'lull',lines:[
      {say:['Ottoline Wick','Look at them. Look at them. Not one of them is walking.']},
      {say:['Juniper','I REMEMBERED MY NAME!'],who:'k0',act:'cheer'},
      {say:['Ottoline Wick','Somebody take that cloth off that lamp.'],who:'ott',act:'cheer'}],
    shots:[{p:[-7,1.6,-20.6],l:[-9.9,1.2,-33],p2:[-7.2,1.8,-21.6],fov:46},{p:[-7.8,1.3,-23.4],l:[-9.4,1.5,-26.6],p2:[-8,1.35,-23.9],fov:40},{p:[-6.6,2,-26.2],l:[-9.6,1.7,-20.6],p2:[-7,1.9,-25.4],fov:42}],
    cast:(c,add)=>{for(let i=0;i<5;i++){kid(add,i,{x:-10.8+(i*.77)%2.9,z:-44-i*1.7,yaw:0,height:1.65+.07*(i%3),pal:{...KIDS[i],k_shirt:['d8a040','4f9a7a','5a7fc0','b05a5a','8a6ab0'][i]}});c.go('k'+i,-10.9+i*.75,-26.4-(i%2)*.9,6.4,x=>x.act('k'+i,'cheer'))}add('lull_ottoline',{as:'ott',x:-9.4,z:-20.4,yaw:PI,height:2.75,act:'listen'});add('lull_pym',{as:'pym',x:-11.2,z:-21.4,yaw:PI-.3,height:2.5,act:'cheer'})}}
};
function bob(c){const g=c.cast.gm;if(g)g.f.pos.y=2.2+Math.sin(c.time*1.7)*.12}

// small stages that exist only in memories
const flat=(T,w,d,col,x=0,y=0,z=0,h=.2)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:col}));m.position.set(x,y-h/2,z);m.receiveShadow=true;return m},bx=(T,x,y,z,w,h,d,col)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:col}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m};
const stage={rects:[{cx:0,hx:60,z0:-60,z1:60}],plats:[],props:[],boxes:[],bound:200,cz:0,top:60,sea:-20,start:{x:0,z:0,yaw:0},rad:.6};
export const SETS={
  m_fold:{stage,lights:[[0,5,6,0xff8a4a,70],[-6,4,14,0xffc890,30]],mood:{a:[.62,.24,.2],b:[.2,.08,.24],c:[.03,.02,.09],sc:[1,.8,.6],sd:[.5,.3,-.8],h:[0x9a86c0,0x4a3040,1],s:[0xffd0a0,2],p:[26,42,34],f:0x4a2a44,fr:[40,230],cl:0,fl:0,st:.6},clouds:false,
    build({put,G,THREE:T}){G.add(flat(T,170,170,0x6f6480,0,0,0));for(const[x,z,k,r]of[[-58,-112,1,0],[46,-118,1.05,.2],[-4,-130,1.1,.1]])put('Skyline',x,z,r,k,-4,{shadow:false,ink:false});
      const N=['HouseA','HouseB','HouseC','HouseD'],P=[[-12,-2,.12],[10,-5,-.16],[0,-8,.1],[-20,-9,.42],[19,-3,-.5],[-15,-19,.2],[16,-20,-.25],[1,-6,.7],[-7,-22,.1],[9,-11,1.2],[-9,-9,-.9],[4,-26,.2],[25,-14,.3],[-26,-20,-.3],[3,-15,-.5],[-3,3,1.5]];this.fall=P.map(([x,z,t],i)=>{const g=put(N[i%4],x,z,0,.95,0,{});g.userData={x,z,y:[7,9,10,14].includes(i)?6+(i%3)*2.4:-.7-(i%3)*.9,rx:t*.5,ry:i*1.9,rz:t,sp:1.4+(i%3)*.7,d:12+i*.45};g.visible=false;return g});
      for(const[x,z,r,i]of[[-20,-20,2.8,0],[20,-24,3.3,1]]){const g=put('Skyline',x,z,0,.5,0,{ink:false});g.userData={x,z,y:26,rx:0,ry:i,rz:PI,sp:.4,d:7+i};g.visible=false;this.fall.push(g)}
      const cv=document.createElement('canvas');cv.width=512;cv.height=256;const q=cv.getContext('2d');q.lineCap='round';let s=7;const rn=()=>(s=(s*16807)%2147483647)/2147483647;for(const[w,c]of[[26,'#7a2a5a'],[13,'#ff8a4a'],[5,'#fff0c8']]){s=7;q.strokeStyle=c;q.lineWidth=w;for(let b=0;b<5;b++){q.beginPath();let x=b?120+b*70:10,y=128;q.moveTo(x,y);for(let k=0;k<(b?4:9);k++){x+=b?rn()*26:56;y+=b?(b%2?-26:26):(rn()-.5)*70;q.lineTo(x,y)}q.stroke()}}
      const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;this.crack=new T.Mesh(new T.PlaneGeometry(210,100),new T.MeshBasicMaterial({map:t,transparent:true,opacity:0,fog:false,depthWrite:false}));this.crack.position.set(4,78,-150);this.crack.lookAt(0,2,20);G.add(this.crack)}},
  m_ten:{stage,lights:[[0,5,3,0x7dffcf,60]],mood:{a:[.16,.07,.2],b:[.05,.02,.1],c:[.008,.006,.03],sc:[0,0,0],sd:[0,1,0],h:[0x6a5a9a,0x1a1228,.7],s:[0xa88aff,1.1],p:[-20,40,26],f:0x120a22,fr:[20,90],cl:0,fl:0,st:.35},clouds:false,
    build({G,THREE:T}){G.add(flat(T,120,120,0x1a1230));const K=new T.MeshBasicMaterial({color:0x05030b,fog:false}),rim=new T.MeshBasicMaterial({color:0x3a2466,fog:false,side:T.BackSide});this.eyes=[];
      const shapes=[[[2.9,0],[2.4,6],[2.7,10],[1.2,11.5],[1.5,13],[.1,15]],[[4.4,0],[3.9,8],[4.6,11.5],[1.6,12.5],[1.8,14.8],[.2,15.6]],[[2.2,0],[1.4,9],[2,14],[.9,15],[1.1,17.4],[.1,20]],[[5,0],[4,10],[5.4,16],[2,17.6],[2.3,21],[.2,23.5]],[[3,0],[2.2,7],[3.4,12],[1.3,13],[1.6,15.4],[.6,17]],[[4.8,0],[4.6,6],[3.9,10.6],[2,11.2],[2,13.4],[.2,14.2]],[[2.6,0],[1.8,8],[2.2,12],[1,13],[1.3,15],[.1,18.4]]],ey=[12.4,13.6,16.2,19.4,14.3,12.4,14];
      shapes.forEach((s,i)=>{const a=(i-3)*.36,x=Math.sin(a)*21,z=-7-Math.cos(a)*15,g=new T.LatheGeometry(s.map(([r,y])=>new T.Vector2(r,y)),i%2?6:9),m=new T.Mesh(g,K),o=new T.Mesh(g,rim);o.scale.set(1.05,1.012,1.05);m.position.set(x,0,z);o.position.copy(m.position);G.add(o,m);if(i===3||i===1)for(const d of[-1,1]){const h=new T.Mesh(new T.ConeGeometry(.5,4.4,6),K);h.position.set(x+d*1.7,ey[i]+3.4,z);h.rotation.z=-d*.5;G.add(h)}
        const e=new T.Group();e.position.set(x,ey[i],z);for(const d of i===5?[0]:i===2?[-1,0,1]:[-1,1]){const q=new T.Mesh(new T.SphereGeometry(i===5?.55:.27,10,8),new T.MeshBasicMaterial({color:new T.Color([0xff5a5a,0x8fe6ff,0xffd257,0xff3a6a,0x9dff6a,0xffffff,0xc77bff][i]).multiplyScalar(2),fog:false}));q.position.set(d*.55,0,2.1);q.scale.set(1.3,.7,.5);e.add(q)}e.rotation.y=-a;e.visible=false;G.add(e);this.eyes[[3,1,5,0,6,2,4].indexOf(i)]=e})}},
  m_kitchen:{stage:{...stage,rects:[{cx:0,hx:7,z0:-6,z1:4}]},lights:[[-1.4,3.3,-2.3,0xffd8a0,13],[3.1,2,.6,0x9affd8,6]],mood:{a:[.22,.24,.28],b:[.12,.14,.18],c:[.06,.07,.1],sc:[.8,.85,.95],sd:[.4,.4,-.8],h:[0x8a94b0,0x3a343c,.62],s:[0xc8d0e8,.7],p:[14,30,22],f:0x6a7080,fr:[14,80],cl:0,fl:0,st:0},clouds:false,
    build({put,G,THREE:T}){G.add(flat(T,15,11,0x8a7a6e,0,0,-1));G.add(bx(T,0,2.4,-6.2,15,4.8,.3,0xb8b0a0),bx(T,-7.2,2.4,-1,.3,4.8,11,0xa8a294),bx(T,7.2,2.4,-1,.3,4.8,11,0xa8a294));
      // a window on a grey city with no magic in it
      G.add(bx(T,-2,2.9,-6,3.6,2.3,.1,0x5a5a62));const sky=new T.Mesh(new T.PlaneGeometry(3.2,1.9),new T.MeshBasicMaterial({color:0x9aa6b8}));sky.position.set(-2,2.9,-5.93);G.add(sky);[[-3.2,1.1],[-2.7,1.6],[-2.2,.9],[-1.7,1.45],[-1.1,1.2],[-.7,.8]].forEach(([x,h])=>{const m=new T.Mesh(new T.PlaneGeometry(.42,h),new T.MeshBasicMaterial({color:0x5f6a7c}));m.position.set(x,1.97+h/2,-5.92);G.add(m)});G.add(bx(T,-2,2.9,-5.9,.08,1.9,.05,0x5a5a62));
      // counter, fridge, table, overdue bills
      G.add(bx(T,4.2,.95,-5.3,5,1.9,1.4,0x7d8a86),bx(T,4.2,1.95,-5.3,5.2,.14,1.6,0xd8d2c4),bx(T,-5.9,1.9,-5,1.6,3.8,1.6,0xd0d4d6),bx(T,-1.6,1.32,-2.3,2.9,.14,1.7,0x9a6f4a));for(const[x,z]of[[-2.8,-3],[-.4,-3],[-2.8,-1.6],[-.4,-1.6]])G.add(bx(T,x,.62,z,.16,1.3,.16,0x7a5638));for(let i=0;i<6;i++){const m=bx(T,-2.5+i*.17,1.41+i*.012,-1.9-(i%3)*.12,.42,.012,.56,i%3?0xf0ece0:0xe07a6a);m.rotation.y=i*.35;G.add(m)}const pa=bx(T,-1.1,1.41,-2.5,.6,.015,.8,0xfff8e4);pa.rotation.y=.2;G.add(pa);const st=new T.Mesh(new T.CircleGeometry(.12,5),new T.MeshBasicMaterial({color:0xffc83c}));st.rotation.x=-PI/2;st.position.set(-1.1,1.43,-2.7);G.add(st);
      // the desk where the machine keeps losing
      G.add(bx(T,3.1,1.12,1.5,2.3,.12,1.1,0x8a6546));for(const x of[2.1,4.1])G.add(bx(T,x,.55,1.5,.14,1.1,.9,0x6a4c34));G.add(bx(T,3.1,1.86,1.7,1.5,1.05,.12,0x22242c),bx(T,3.1,1.26,1.7,.3,.2,.2,0x22242c),bx(T,3.05,.62,-.1,.8,.12,.8,0x5a4a6a));
      const cv=document.createElement('canvas');cv.width=128;cv.height=88;const q=cv.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,128,88);q.fillStyle='#15302a';q.font='bold 25px sans-serif';q.textAlign='center';q.fillText('YOU WIN',64,42);q.font='bold 15px sans-serif';q.fillText('AGAIN? Y / N',64,68);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;this.glow=new T.Mesh(new T.PlaneGeometry(1.34,.9),new T.MeshBasicMaterial({map:t}));this.glow.position.set(3.1,1.87,1.63);this.glow.rotation.y=PI;G.add(this.glow);
      put('Lamp',-1.5,-2.3,0,.55,4.3,{shadow:false})}}
};
