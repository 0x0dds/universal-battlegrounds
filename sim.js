// The fight itself: movement, combat, projectiles, stage collision. No drawing in here.
import {Vector3 as V3} from 'three';
import {MOVES,FISTS,ELEMENTS,GOOD,BAD,edge,clamp} from './data.js';

const inRect=(r,x,z)=>Math.abs(x-(r.cx||0))<r.hx&&z>r.z0&&z<r.z1,G=56,JUMP=24,JUMP2=21;   // gravity and jump strength: no flying
// The house: walls and furniture come from the Blender file (models/items.json)
export const HOUSE={rects:[{cx:0,hx:17,z0:-12,z1:12}],plats:[],props:[],boxes:[],bound:60,cz:0,top:3.9,sea:-20,start:{x:-12,z:-4.9},rad:.42,slow:.42,ceil:4.4};
export function furnish(J){HOUSE.boxes=J.walls.map(([x,z,hx,hz])=>({x,z,hx,hz,h:9,wall:true}));for(const i of J.items)if(i.solid)HOUSE.boxes.push({x:i.x,z:i.z,hx:Math.max(.05,i.solid[0]-.08),hz:Math.max(.05,i.solid[1]-.08),h:9})}
// The Hollow: a broken causeway, three rooms and the Usher's hall. You walk toward -z.
export const DOORS=[-58,-88,-118];
export const HOLLOW={rects:[{cx:0,hx:15,z0:-12,z1:8},{cx:-3,hx:2.6,z0:-19.2,z1:-14},{cx:3,hx:2.6,z0:-26.4,z1:-21.2},{cx:0,hx:15,z0:-118.01,z1:-28.4},{cx:0,hx:25,z0:-168,z1:-118}],plats:[],props:[],bound:400,cz:0,top:40,sea:-16,start:{x:0,z:3},well:{x:8.6,z:-76},
  boxes:[...[-1,1].flatMap(s=>[{x:s*14.1,z:-65,hx:1.6,hz:54,h:40},{x:s*14.1,z:-2,hx:1.6,hz:11,h:40},{x:s*23.5,z:-143,hx:1.6,hz:26,h:40},{x:s*17,z:-132,hx:.7,hz:.7,h:2.6},{x:s*17,z:-156,hx:.7,hz:.7,h:2.6}]),{x:0,z:9,hx:18,hz:1,h:40},{x:0,z:-169.5,hx:26,hz:1.6,h:40},...DOORS.flatMap((z,i)=>[...[-1,1].map(s=>({x:s*(z===-118?14.9:9.9),z,hx:z===-118?10:5,hz:.9,h:40})),{x:0,z,hx:4.9,hz:.5,h:40,door:i}]),{x:8.6,z:-76,hx:1.7,hz:1.7,h:2}]};
// Sweet Fern Circle. North is -z, home is on the west side near the south corner.
export const HOUSES=[{x:-19,z:-9,s:1},{x:-19,z:-29,s:1},{x:19,z:33,s:-1},{x:19,z:13,s:-1},{x:19,z:-7,s:-1},{x:19,z:-27,s:-1}];
const oaks=[[-7,14],[7,43],[7,24],[-7,-1],[7,4],[-7,-19],[7,-16],[7,-34],[-30,-46],[30,-46],[-36,10],[35,-17],[-35,-19],[35,23],[-34,47.5],[-17,-41],[17,-41]];
export const STREET={slow:.62,rect:{hx:40.5,z0:-55.5,z1:59.5},plats:[],bound:85,cz:2,top:55,sea:-30,home:{x:-19,z:31},fire:{x:-21,z:9},gate:{x:0,z:-50},mail:{x:-6.8,z:21.5},start:{x:-9,z:29.5},
  boxes:[{x:-26.5,z:31.5,hx:7.6,hz:12,h:9.4},...HOUSES.map(h=>({x:h.x-h.s*6.6,z:h.z,hx:6.4,hz:8.6,h:8.6})),{x:-12.6,z:17.8,hx:.3,hz:.3,h:4.8},{x:-5,z:-50,hx:1.1,hz:1.1,h:8},{x:5,z:-50,hx:1.1,hz:1.1,h:8}],
  props:oaks.map(([x,z])=>({kind:'oak',x,z,r:.5,h:7}))};
const onPlat=(p,x,z)=>p.r?Math.hypot(x-p.x,z-p.z)<p.r:Math.abs(x-p.x)<p.hx&&Math.abs(z-p.z)<p.hz;
export const inside=(st,x,z)=>st.rects?st.rects.some(r=>inRect(r,x,z)):inRect(st.rect,x,z);
const UP=new V3(0,1,0),tmp=new V3();
export const PRESS=['strike','blast','grab','dodge','m1','m2','m3','m4','m5','ult','jump','swap'];
export const blankInput=()=>({x:0,y:0,z:0,boost:false,guard:false,charge:false,blastHold:false,aim:null,drop:false,...Object.fromEntries(PRESS.map(k=>[k,false]))});

export class Fighter{
  // o: {level, moves:[ids], ult:id|null, side, up:{power..}, hp, atk, mastery, dummy, ghost}
  constructor(id,def,o={}){
    const S=def.stats,level=1;
    Object.assign(this,{id,def,level,side:o.side||1,loadout:o.moves||[],ultMove:o.ult||null,perk:false,dummy:o.dummy,ghost:o.ghost,wp:o.wp||FISTS,el:o.el||null,pl:o.pl||10,rad:o.rad||.8,skin:null,jumps:2,drop:0,
      maxHp:Math.round((def.hp||1000)*(o.hp||1)),atk:(1+(S.Power-60)/200)*(o.atk??def.atk??1),taken:1-(S.Defense-60)/290,speed:13+S.Speed*.09,regen:4+S.Energy*.04,h:def.height});
    this.pos=new V3();this.vel=new V3();this.aim=new V3(0,0,1);this.yaw=0;
    this.hp=this.maxHp;this.en=60;this.ult=0;this.pas=0;this.state='free';this.t=0;this.combo=0;this.move=null;this.phase=0;this.dist=99;
    this.inv=0;this.counter=0;this.silence=0;this.slip=0;this.brace=0;this.hot=0;this.evo=0;this.chain=0;this.taken4=0;this.calm=9;this.buf=null;this.cd=0;
    this.ground=true;this.locked=true;this.guarding=false;this.charging=false;this.boosting=false;this.flash=0;this.dealt=0;this.best=0;this.run=0;this.hits=0;
  }
  at(x,y,z,yaw=0){this.pos.set(x,y,z);this.yaw=yaw;this.aim.set(Math.sin(yaw),0,Math.cos(yaw));return this}
  chest(o=new V3()){return o.set(this.pos.x,this.pos.y+this.h*.55,this.pos.z)}
  set(s,x={}){this.state=s;this.t=0;this.phase=0;this.hidden=false;Object.assign(this,x)}
  get busy(){return this.state!=='free'}
}

export class World{
  // f[0] is the player; everyone else is on the other side
  constructor(me,foes,o={}){this.f=[me,...foes];this.st=o.stage;this.kind=o.kind||'fight';this.shots=[];this.zones=[];this.ev=[];this.time=0;this.stop=0;this.over=false;this.cine=0;this.targets=[];this.plane=null;this.st={...this.st,boxes:[...this.st.boxes]};
    this.nobody=new Fighter('ghost',me.def,{ghost:true});this.nobody.pos.set(0,0,-9999);
    foes.forEach(f=>f.foe=me);me.foe=foes[0]||this.nobody;this.props=this.st.props.map(p=>({...p,alive:true}))}
  emit(k,p,x={}){this.ev.push({k,x:p.x,y:p.y,z:p.z,...x})}
  foesOf(f){return this.f.filter(e=>e.side!==f.side&&e.state!=='ko')}
  retarget(next){ // Tab, or nobody close by
    const me=this.f[0],L=this.f.filter(e=>e.side!==me.side&&e.state!=='ko');if(!L.length){me.foe=this.nobody;return}
    if(next){me.foe=L[(L.indexOf(me.foe)+1)%L.length];return}
    let b=me.foe,bd=L.includes(b)?b.pos.distanceTo(me.pos)-3:1e9;for(const e of L){const d=e.pos.distanceTo(me.pos);if(d<bd){bd=d;b=e}}me.foe=b}
  // lock-on: the fight runs along one straight line through you and your target
  lockPlane(on,axis){const me=this.f[0];if(!on||me.foe.ghost){this.plane=null;return}
    const d=axis?axis.clone():me.foe.pos.clone().sub(me.pos).setY(0);if(d.lengthSq()<.2)d.set(1,0,0);this.plane={o:(axis?new V3():me.foe.pos.clone()).setY(0),d:d.normalize()}}
  onPlane(f){const p=this.plane;if(!p||f.dummy&&f!==this.f[0].foe)return;const k=(f.pos.x-p.o.x)*p.d.x+(f.pos.z-p.o.z)*p.d.z,v=f.vel.x*p.d.x+f.vel.z*p.d.z,e=f.dummy?1:.4;f.pos.x+=(p.o.x+p.d.x*k-f.pos.x)*e;f.pos.z+=(p.o.z+p.d.z*k-f.pos.z)*e;f.vel.x=p.d.x*v;f.vel.z=p.d.z*v}
  addTargets(n){for(let i=0;i<n;i++)this.targets.push({pos:new V3(),home:new V3(),t:0,alive:false,i})}
  pop(p,r){for(const g of this.targets)if(g.alive&&g.pos.distanceTo(p)<r+1.15){g.alive=false;g.t=3+Math.random()*2;this.emit('pop',g.pos)}}
  stepTargets(dt){for(const g of this.targets){g.t-=dt;if(!g.alive){if(g.t<=0){const a=Math.random()*6.28,r=8+Math.random()*20;this.kind==='yard'?g.home.set(47+(g.i%3)*2.6,2.6+(g.i%3)*1.9,0):g.home.set(Math.cos(a)*r*.9,2.6+Math.random()*4.6,Math.sin(a)*r*.9);g.alive=true;g.age=0}}else{g.age+=dt;g.pos.set(g.home.x+Math.sin(this.time*.6+g.i*2)*(this.kind==='yard'?.3:2.4),g.home.y+Math.sin(this.time*1.3+g.i)*.7,g.home.z+Math.cos(this.time*.5+g.i)*(this.kind==='yard'?0:2.4))}}}

  hit(att,def,o){
    if(def.state==='ko'||this.over)return false;
    const at=o.at||def.chest();
    if(def.inv>0){this.emit('evade',def.chest());return false}
    if(def.counter>0&&o.kind==='strike'){
      def.counter=0;this.emit('counter',def.chest(),{who:def.id});def.set('cast',{move:def.loadout.find(m=>m&&MOVES[m].type==='counter')});def.phase=2;
      const kb=att.pos.clone().sub(def.pos).setY(.3).normalize().multiplyScalar(40);if(att)this.hit(def,att,{dmg:120,kind:'move',launch:kb});return false}
    const blocked=def.guarding&&o.kind!=='grab'&&!o.unblock&&def.state==='free';
    let d=o.dmg*att.atk*def.taken*(1+att.pas/100*att.def.pas.pow)*(att.slip>0&&o.kind==='strike'?1.2:1)*(att.evo>0?1.25:1)*(def.evo>0?.82:1);
    let tag=0;const el=att.wp.el||att.el;d*=edge(att.pl,def.pl);if(el&&def.el&&!def.dummy){tag=ELEMENTS[el].beats===def.el?1:ELEMENTS[def.el].beats===el?-1:0;d*=tag>0?GOOD*(att.eye?1.3:1):tag<0?BAD:1}
    if(o.kind!=='ult')d*=Math.max(o.wt==='shot'?.62:def.dummy?.55:.4,1-.07*Math.max(0,def.taken4-3));
    const br=def.brace>0;if(br)d*=.55;
    if(blocked){d*=o.kind==='shot'?.3:.15;def.en-=o.kind==='shot'?2:7;if(o.kind==='strike')att.recoil=.22}
    d=Math.round(d);def.taken4++;def.calm=0;def.hp=Math.max(def.dummy||this.kind==='walk'?1:0,def.hp-d);if(!blocked)att.hits++;
    att.dealt+=d;att.run+=d;def.flash=blocked?.03:.06;
    att.ult=clamp(att.ult+d*.07,0,100);def.ult=clamp(def.ult+d*.06,0,100);
    const K=def.def.pas.kind,A=att.def.pas.kind;if(K==='hurt'||K==='both')def.pas=clamp(def.pas+d*(br?.4:.13)*(K==='both'?.6:1),0,100);if(!blocked&&(A==='hit'||A==='both'))att.pas=clamp(att.pas+d*.11*(A==='both'?.7:1)*(att.perk?1.5:1),0,100);
    this.emit('hit',at,{tag,el,from:att.side,wt:o.wt,shot:o.kind==='shot',dummy:!!def.dummy,combo:o.kind==='strike'?att.combo:-1,ult:o.kind==='ult',grab:o.kind==='grab',follow:att.follow&&o.kind==='strike',n:def.taken4,cool:!!att.def.cool,col:att.def.glow,aim:att.aim,target:def,pow:o.kind==='ult'&&(o.launch||o.big)?3:o.launch?2:o.kind==='shot'?.4:1,blocked,dmg:d,by:att.id,to:def.side});
    this.stop=Math.max(this.stop,o.kind==='ult'&&o.launch?.16:o.launch?.085:o.kind==='shot'?0:.045);
    if(def.hp<=0&&def.halo){def.halo=0;def.hp=Math.round(def.maxHp*.3);def.inv=1.2;this.emit('halo',def.chest())}
    if(def.hp<=0){const more=def!==this.f[0]&&(this.more||this.f.some(f=>f!==this.f[0]&&f!==def&&f.state!=='ko'));if(!more){this.over=true;this.winner=att}def.set('ko');def.vel.copy(o.launch||att.aim.clone().multiplyScalar(26)).multiplyScalar(.6).setY(15);def.ground=false;this.emit('ko',def.chest(),{who:def,last:!more});return true}
    if(blocked&&def.en<=0){def.en=0;def.guarding=false;def.set('hit',{stun:1.05});this.emit('break',def.chest());return true}
    if(blocked)return true;
    if(o.silence)def.silence=o.silence;
    if(br&&o.kind!=='ult')return true;
    def.counter=0;
    if(o.launch){def.set('launch');def.vel.copy(o.launch).multiplyScalar(.6);if(def.ground&&def.vel.y<9&&def.vel.y>-8)def.vel.y=9;def.ground=false}
    else if(o.stun){if(def.state!=='launch')def.set('hit',{stun:o.stun});if(o.push)def.vel.copy(o.push)}
    return true;
  }
  shot(f,o){const p=f.chest().addScaledVector(f.aim,1.3);if(o.off)p.add(o.off);if(!o.dir&&f===this.f[0]&&!f.locked){let best=.94;for(const g of this.targets)if(g.alive){const d=g.pos.clone().sub(p),c=d.normalize().dot(f.aim);if(c>best){best=c;o.dir=d}}}
    if(!f.locked&&f.dist>30)o.home=0;this.shots.push({own:f,pos:p,vel:(o.dir||f.aim).clone().normalize().multiplyScalar(o.speed),dmg:o.dmg,r:o.r||.35,life:o.life||2,home:o.home||0,kind:o.kind||'bolt',big:o.big,last:o.last,rope:o.rope,ult:o.ult,wt:o.wt,pierce:o.pierce,stun:o.stun,tier:o.tier,id:this.nid=(this.nid||0)+1})}

  aimAt(f,dt,inp){
    const c=f.foe.chest(),d=c.sub(f.chest());const L=d.length()||1;d.divideScalar(L);f.dist=L;
    if(f.locked&&!f.foe.ghost||L<9)f.aim.copy(d);else if(inp.aim)f.aim.lerp(inp.aim,.4).normalize();else f.aim.set(Math.sin(f.yaw),0,Math.cos(f.yaw));
    let ty=null;const hv=Math.hypot(f.vel.x,f.vel.z);
    if(f.state==='free'&&hv>5&&(f.boosting||!f.locked||f.foe.ghost)&&!(f.guarding))ty=Math.atan2(f.vel.x,f.vel.z);
    else if(f.locked||f.busy)ty=Math.atan2(f.aim.x,f.aim.z);
    if(ty!==null&&f.state!=='launch'&&f.state!=='ko'){let e=ty-f.yaw;e=Math.atan2(Math.sin(e),Math.cos(e));f.yaw+=e*Math.min(1,dt*14)}
  }

  act(f,a,inp){
    const foe=f.foe;
    if(a==='ult'){if(f.ult<100||!f.ultMove||f.silence>0){this.emit('deny',f.pos,{side:f.side});return}
      f.ult=0;f.set('cast',{move:f.ultMove,inv:1.0});f.got=false;this.cine=.85;this.star=f;this.emit('ultstart',f.chest(),{who:f.id,move:f.ultMove,side:f.side,col:f.def.color});return}
    if(a[0]==='m'){const id=f.loadout[+a[1]-1];if(!id){this.emit('deny',f.pos,{side:f.side});return}const m=MOVES[id];
      const mark=m.type==='lantern'&&this.zones.find(z=>z.k==='mark'&&z.own===f);if(f.en<m.cost||f.silence>0){this.emit('deny',f.pos,{side:f.side});return}
      f.en-=m.cost;f.set('cast',{move:id});f.got=false;this.emit('cast',f.chest(),{who:f.id,move:id,side:f.side,cool:f.def.cool,col:f.def.glow});return}
    if(a==='swap')return void this.emit('swapkey',f.pos,{side:f.side});
    if(a==='jump'){if(f.jumps>0){f.vel.y=f.ground?JUMP:JUMP2;this.emit('jump',f.pos,{air:!f.ground});f.jumps--;f.ground=false;f.hop=.3}return}
    if(a==='grab'){f.set('grab');this.emit('whoosh',f.chest());return}
    if(a==='dodge'){
      if(foe.state==='launch'&&foe.t<.8&&!foe.ground&&f.en>=15+f.chain*6&&f.chain<3&&f.dist<60){ // vanish and hit them again mid-flight
        f.en-=15+f.chain*6;f.chain++;this.emit('vanish',f.chest());
        f.pos.copy(foe.pos).add(tmp.copy(foe.vel).normalize().multiplyScalar(2.6));f.vel.set(0,0,0);this.collide(f,1/60);foe.vel.multiplyScalar(.12);foe.t=Math.min(foe.t,.2);
        f.inv=.25;f.set('strike',{combo:3,follow:true});this.emit('vanish',f.chest());return}
      if(f.en<12)return void this.emit('deny',f.pos,{side:f.side});f.en-=12;
      const threat=f.dist<7&&(foe.state==='strike'||foe.state==='rush'||foe.state==='grab'||(foe.state==='cast'));
      this.emit('vanish',f.chest());
      if(threat){const b=f.aim.clone().setY(0).normalize();f.pos.copy(foe.pos).addScaledVector(b,2.8);f.vel.set(0,0,0);f.inv=.35;f.yaw+=Math.PI;this.collide(f,1/60);f.set('dodge',{dur:.12});this.emit('vanish',f.chest())}
      else{const d=new V3(inp.x,0,inp.z);if(d.lengthSq()<.05)d.copy(f.aim).setY(0).multiplyScalar(-1);f.vel.copy(d.normalize().multiplyScalar(40));f.inv=.3;f.set('dodge',{dur:.22})}return}
    if(a==='strike'){
      if(f.dist<f.wp.reach-.3||f.dist>15||f.foe.ghost)f.set('strike',{combo:0,follow:false});else{f.set('rush');this.emit('whoosh',f.chest())}return}
    if(a==='blast')this.blast(f);
  }
  blast(f){const g=f.wp;if(f.cd>0||f.en<g.cost)return;f.cd=g.cd;f.en-=g.cost;f.arm=g.dual?!f.arm:g.cls==='none'?!f.arm:false;f.shotT=Math.max(.2,g.cd*.6);const side=new V3().crossVectors(f.aim,UP).normalize(),n=g.n||1,wt=g.cls==='sword'?'blade':g.cls==='none'?null:'shot';
    for(let i=0;i<n;i++){const k=i-(n-1)/2,off=side.clone().multiplyScalar(f.arm?-.4:.4);off.y-=.1;this.shot(f,{speed:g.sp,dmg:g.shot,home:g.home,off,kind:g.fx,r:g.r,life:g.life,wt,pierce:g.pierce,stun:g.stun,tier:g.tier,dir:k||g.pierce?f.aim.clone().addScaledVector(UP,k*(g.spread||0)):undefined})}
    if(g.pierce&&f.ground)f.vel.addScaledVector(f.aim,-10);this.emit(g.fx==='wave'?'slashwave':'blast',f.chest().addScaledVector(f.aim,1.4),{who:f.id,fx:g.fx,aim:f.aim,col:f.def.glow})}

  step(dt,ins){
    this.ev.length=0;const me=this.f[0],none=blankInput(),I=i=>ins[i]||none;
    if(this.stop>0){this.stop-=dt;this.f.forEach((f,i)=>this.remember(f,I(i)));return}
    if(this.cine>0){this.cine-=dt;this.fighter(this.star,none,dt);this.f.forEach((f,i)=>f!==this.star&&this.remember(f,I(i)));return}   // the caster gets a moment on camera
    this.time+=dt;if(!me.locked||me.foe.ghost||me.foe.state==='ko')this.retarget();
    this.f.forEach((f,i)=>this.fighter(f,I(i),dt));if(this.plane)this.f.forEach(f=>f.state!=='ko'&&this.onPlane(f));this.stepShots(dt);this.stepZones(dt);this.stepTargets(dt);
    const thru=f=>f.hidden||f.state==='ko'||f.state==='cast'&&['dash','release'].includes(MOVES[f.move].type);
    for(let i=0;i<this.f.length;i++)for(let j=i+1;j<this.f.length;j++){const a=this.f[i],b=this.f[j];if(thru(a)||thru(b)||a.soft||b.soft)continue;const d=tmp.copy(b.pos).sub(a.pos);if(Math.abs(d.y)>2.2)continue;d.y=0;const L=d.length();if(L<1.7){if(L<.01)d.copy(this.plane?this.plane.d:UP.clone().set(1,0,0));d.normalize().multiplyScalar(1.7-L);if(b.dummy)a.pos.sub(d);else{d.multiplyScalar(.5);a.pos.sub(d);b.pos.add(d)}}}
  }
  remember(f,inp){for(const k of PRESS)if(inp[k])f.buf={a:k,t:.24}}
  fighter(f,inp,dt){
    this.remember(f,inp);if(f.buf&&(f.buf.t-=dt)<0)f.buf=null;
    for(const k of['inv','counter','silence','slip','brace','hot','evo','drop','cd','flash','shotT','recoil'])f[k]=Math.max(0,(f[k]||0)-dt);
    f.t+=dt;f.calm+=dt;if(f.state!=='hit'&&f.state!=='launch'){if(f.calm>.7&&f.taken4){const a=f===this.f[0]?f.foe:this.f[0];this.emit('comboend',f.pos,{n:f.taken4,dmg:a.run,by:a.side});f.taken4=0;a.best=Math.max(a.best,a.run);a.run=0;a.chain=0}}
    if(inp.drop&&f.ground)f.drop=.22;const J=f.leaps||2;if(f.ground)f.jumps=J;else if(f.jumps===J)f.jumps=J-1;
    this.aimAt(f,dt,inp);
    if(f.state!=='ko'&&!this.over)f.en=clamp(f.en+(f.charging?38:f.guarding?1:f.regen*(f.hot>0?4.5:1))*dt,0,100);if(f.dummy&&f.calm>2)f.hp=Math.min(f.maxHp,f.hp+900*dt);
    const sp=f.vel.length(),fast=sp/(f.speed*1.4);
    const K=f.def.pas.kind,up=f.perk?1.5:1;if(f.state!=='launch'&&f.state!=='hit')f.pas=clamp(f.pas+(K==='move'?(sp>f.speed*.6?fast*15:f.perk?0:-9):K==='air'?(f.ground?-30:7*up):K==='still'?(f.guarding?26*up:sp<3&&f.ground?9*up:-6):K==='hit'?-5:0)*dt,0,100);
    f.guarding=f.charging=f.boosting=false;
    const S=this['s_'+f.state];if(S)S.call(this,f,inp,dt);
    if(!f.hidden&&f.state!=='launch'&&f.state!=='ko'){const k={strike:.4,rush:0,dodge:.15,cast:.28,grab:.5,hit:.7}[f.state]??1;f.vel.y=Math.max(-46,f.vel.y-G*k*dt)}
    f.pos.addScaledVector(f.vel,dt);this.collide(f,dt,inp);
    if(f===this.f[0]&&this.targets.length&&(f.state==='rush'||f.state==='cast'&&f.phase===1&&['dash','release','upper'].includes(MOVES[f.move].type)))this.pop(f.chest(tmp),1.3);
  }
  s_free(f,inp,dt){
    if(this.over){f.vel.x*=Math.exp(-6*dt);f.vel.z*=Math.exp(-6*dt);return}
    if(f.dummy==='guard'){f.guarding=true;f.en=100;f.vel.multiplyScalar(.8);return}if(f.buf&&!f.recoil){const a=f.buf.a;f.buf=null;this.act(f,a,inp);if(f.busy)return}
    if(inp.blastHold&&f.cd<=0&&f.en>=4)this.blast(f);
    f.guarding=inp.guard&&f.en>0;f.charging=!f.guarding&&inp.charge&&f.en<100;
    const w=tmp.set(inp.x,0,inp.z);if(w.lengthSq()>1)w.normalize();
    f.boosting=inp.boost&&w.lengthSq()>.05&&f.en>1&&!f.guarding&&!f.charging;if(f.boosting&&this.kind!=='walk')f.en-=5*dt;
    w.multiplyScalar(f.speed*.86*(this.st.slow||1)*(f.boosting?1.6:1)*(f.guarding?.3:f.charging?0:1)*(f.slip>0?1.3:1));
    const k=1-Math.exp(-(f.ground?13:5.5)*dt);f.vel.x+=(w.x-f.vel.x)*k;f.vel.z+=(w.z-f.vel.z)*k;
  }
  s_rush(f,inp,dt){
    f.vel.copy(f.aim).multiplyScalar(f.slip>0?62:50);if(f.dist<f.wp.reach-.6){f.vel.multiplyScalar(.1);f.set('strike',{combo:0,follow:false});return}
    if(f.t>.3){f.vel.multiplyScalar(.3);f.set('recover',{dur:.12})}
  }
  s_recover(f,inp,dt){f.vel.multiplyScalar(Math.exp(-7*dt));if(f.t>=f.dur)f.set('free')}
  s_strike(f,inp,dt){
    const last=f.combo>=3,st=f.follow?.05:last?.15:.09,end=st+(last?.32:.2),foe=f.foe;
    if(!f.phase){if(f.dist>f.wp.reach-1.6&&f.dist<7)f.vel.copy(f.aim).multiplyScalar(20);else{f.vel.x*=Math.exp(-16*dt);f.vel.z*=Math.exp(-16*dt)}
      if(f.t>=st){f.phase=1;f.vel.multiplyScalar(.2);this.emit('whoosh',f.chest());if(f.wp.cls==='sword'||f.wp.cls==='staff')this.emit('slash',f.chest(),{aim:f.aim,combo:f.combo,reach:f.wp.reach,tier:f.wp.tier,col:f.def.glow,yaw:f.yaw});if(f===this.f[0])this.pop(f.chest().addScaledVector(f.aim,2),1.7);
        if(last&&f.wp.comet)this.shot(f,{speed:44,dmg:60,home:3,kind:'nova',r:.7,life:1.2,wt:f.wp.cls==='sword'?'blade':'shot'});if(last&&f.wp.burst&&f.dist<8)for(const k of[-1,0,1])this.shot(f,{speed:60,dmg:26,kind:'slug',r:.35,life:.3,wt:'shot',dir:f.aim.clone().addScaledVector(UP,k*.16)});
        if(f.dist<f.wp.reach&&!foe.hidden){let o={dmg:(f.follow?58:[40,40,50,70][f.combo])*f.wp.melee,kind:'strike',wt:f.wp.cls==='sword'||f.wp.cls==='both'?'blade':null,at:f.chest().lerp(foe.chest(),.62)};
          if(last){const d=f.aim.clone();d.y*=.4;if(inp.y>.3)d.set(f.aim.x*.25,1,f.aim.z*.25);else if(inp.y<-.3)d.set(f.aim.x*.3,-1,f.aim.z*.3);else d.y+=.16;o.launch=d.normalize().multiplyScalar(48*(f.wp.launch||1))}
          else{o.stun=.42;o.push=f.aim.clone().multiplyScalar(5)}
          f.landed=this.hit(f,foe,o);
          if(last&&f.landed){if(f.def.pas.kind==='hurt'&&f.pas>=100){f.pas=0;this.zones.push({k:'ring',own:f,pos:f.chest(),r:1,max:f.perk?20:10,dmg:80,sp:34,hit:new Set()});this.emit('toll',f.chest(),{pow:1})}
            if(f.def.pas.kind==='move')f.pas*=.55}}}}
    else{f.vel.multiplyScalar(Math.exp(-12*dt));
      if(f.recoil>0&&f.state==='strike'){f.set('recover',{dur:.3});return}
      if(!last&&f.buf&&f.t>st+.08){const a=f.buf.a;if(a==='strike'){f.buf=null;f.set('strike',{combo:f.combo+1})}
        else if(a!=='blast'){f.buf=null;f.set('free');this.act(f,a,inp)}return}
      if(last&&f.buf&&f.buf.a==='dodge'&&f.t>st+.1&&foe.state==='launch'){f.buf=null;this.act(f,'dodge',inp);return}
      if(f.t>=end)f.set('free')}
  }
  s_grab(f,inp,dt){
    if(!f.phase){f.vel.copy(f.aim).multiplyScalar(f.dist>2?15:0);if(f.t>.27){f.phase=1;f.vel.set(0,0,0);
      if(f.dist<3.2){const d=f.aim.clone();d.y=.35;this.hit(f,f.foe,{dmg:90,kind:'grab',launch:d.normalize().multiplyScalar(44)})}}}
    else{f.vel.multiplyScalar(Math.exp(-9*dt));if(f.t>.62)f.set('free')}
  }
  s_dodge(f,inp,dt){f.vel.multiplyScalar(Math.exp(-4*dt));if(f.t>=f.dur)f.set('free')}
  s_hit(f,inp,dt){f.vel.multiplyScalar(Math.exp(-7*dt));if(f.t>=f.stun)f.set('free')}
  s_launch(f,inp,dt){
    f.vel.multiplyScalar(Math.exp(-.6*dt));f.vel.y-=36*dt;if(f.ground&&f.t>.35)f.vel.multiplyScalar(Math.exp(-7*dt));
    if(f.t>.4&&f.buf&&f.en>=8){f.en-=8;f.buf=null;f.vel.multiplyScalar(.15);f.inv=.3;f.set('free');this.emit('tech',f.chest());return}
    if(f.t>(f.ground?.95:1.5)){f.vel.multiplyScalar(.3);f.inv=.35;f.set('free')}
  }
  s_ko(f,inp,dt){f.vel.multiplyScalar(Math.exp(-.6*dt));if(!f.ground)f.vel.y-=34*dt;else f.vel.multiplyScalar(Math.exp(-5*dt))}
  s_cast(f,inp,dt){this['c_'+MOVES[f.move].type](f,inp,dt,MOVES[f.move])}

  end(f,dur=.18){f.set('recover',{dur})}
  brake(f,dt,k=9){const e=Math.exp(-k*dt);f.vel.x*=e;f.vel.z*=e;if(f.vel.y>0)f.vel.y*=e}
  ultDmg(f,m){return m.dmg}
  c_dash(f,i,dt,m){if(!f.phase){this.brake(f,dt);if(f.t>.2){f.phase=1;f.t=0;f.dir=f.aim.clone();this.emit('dash',f.chest(),{cool:f.def.cool,col:f.def.glow,aim:f.dir})}}
    else{f.dir.lerp(f.aim,.08).normalize();f.vel.copy(f.dir).multiplyScalar((m.sp||86)*.82);if(f.dist<2.9&&!f.foe.hidden){f.vel.multiplyScalar(.1);const d=f.dir.clone();d.y+=.2;this.hit(f,f.foe,{dmg:m.dmg,kind:'move',launch:d.normalize().multiplyScalar(50)});f.pas*=.7;return this.end(f,.22)}if(f.t>.36){f.vel.multiplyScalar(.25);this.end(f,.2)}}}
  c_volley(f,i,dt,m){this.brake(f,dt,4);const w=m.wind||.16;if(m.ult&&f.t<w)f.inv=.1;while(f.phase<m.n&&f.t>w+f.phase*m.gap){const n=f.phase++,a=n*Math.PI*2/Math.min(8,m.n)+Math.floor(n/8)*.4,s=new V3().crossVectors(f.aim,UP).normalize(),u=new V3().crossVectors(s,f.aim);
      const d=f.aim.clone().addScaledVector(s,Math.cos(a)*m.spread).addScaledVector(u,Math.sin(a)*m.spread);this.shot(f,{speed:m.sp,dmg:this.ultDmg(f,m),home:m.home,dir:d,life:m.ult?3:1.9,kind:m.shot||'bolt',ult:m.ult});this.emit('blast',f.chest(),{who:f.id})}if(f.t>w+m.n*m.gap+.18)f.set('free')}
  c_counter(f,i,dt){this.brake(f,dt);if(!f.phase){f.phase=1;f.counter=1.05}if(f.phase===2){if(f.t>.35)f.set('free');return}if(f.t>1.1)this.end(f,.15)}
  c_upper(f,i,dt,m){const foe=f.foe;
    if(!f.phase){f.vel.copy(f.aim).multiplyScalar(f.dist>2.6?48:4);if(f.dist<3.1&&f.t>.1){f.vel.set(0,6,0);f.phase=1;f.t=0;if(!this.hit(f,foe,{dmg:m.dmg,kind:'move',launch:new V3(f.aim.x*4,34,f.aim.z*4)})||foe.state!=='launch')return this.end(f,.25)}else if(f.t>.34)return this.end(f,.25)}
    else if(f.phase===1){this.brake(f,dt);if(f.t>.36){this.emit('vanish',f.chest());f.pos.copy(foe.pos).add(tmp.set(0,2.4,0));f.phase=2;f.t=0;f.inv=.3;this.emit('vanish',f.chest());foe.vel.multiplyScalar(.1)}}
    else{f.vel.set(0,0,0);if(f.t>.1){this.hit(f,foe,{dmg:m.dmg,kind:'move',launch:new V3(f.aim.x*6,-56,f.aim.z*6)});this.end(f,.2)}}}
  c_buff(f,i,dt,m){this.brake(f,dt);if(!f.phase&&f.t>.24){f.phase=1;f[m.stat]=m.dur;if(m.stat==='slip')f.pas=Math.min(100,f.pas+25);this.emit('buff',f.chest(),{who:f.id,col:f.def.glow})}if(f.t>.36)f.set('free')}
  c_release(f,i,dt,m){
    if(!f.phase){this.brake(f,dt,14);f.inv=.1;if(f.t>.95){f.phase=1;f.t=0;f.dir=f.aim.clone();this.emit('dash',f.chest(),{pow:2,cool:f.def.cool,col:f.def.glow,aim:f.dir})}}
    else if(f.phase===1){f.dir.lerp(f.aim,.16).normalize();f.vel.copy(f.dir).multiplyScalar(112);f.inv=.1;if(f.dist<3.4){f.vel.set(0,0,0);const d=f.dir.clone();d.y=d.y*.5+.12;this.emit('ulthit',f.foe.chest(),{who:f.id,col:f.def.glow,aim:f.dir});this.hit(f,f.foe,{dmg:this.ultDmg(f,m),kind:'ult',unblock:true,launch:d.normalize().multiplyScalar(74)});f.pas=0;f.phase=2;f.t=0}else if(f.t>.55){f.vel.multiplyScalar(.1);this.end(f,.55)}}
    else if(f.t>.45)f.set('free')}
  c_summon(f,i,dt,m){this.brake(f,dt,12);if(m.ult&&f.t<.9)f.inv=.1;const w=m.ult?.9:.28;if(!f.phase&&f.t>w){f.phase=1;this.emit('summon',f.chest(),{what:m.what,n:m.n,by:f})}if(f.t>w+.25)f.set('free')}
  c_ring(f,i,dt,m){const w=m.wind||.3;this.brake(f,dt,12);if(m.ult&&f.t<w)f.inv=.1;if(!f.phase&&f.t>w){f.phase=1;this.zones.push({k:'ring',own:f,pos:f.chest(),r:1,max:m.max,dmg:this.ultDmg(f,m),sp:m.sp,ult:m.ult,hit:new Set()});this.emit('toll',f.chest(),{pow:m.ult?1.3:.8,col:f.def.glow})}if(f.t>w+.3)f.set('free')}
  c_pull(f,i,dt,m){this.brake(f,dt);const foe=f.foe;
    if(!f.phase&&f.t>.24){f.phase=1;f.t=0;f.got=false;this.shot(f,{speed:70,dmg:m.dmg,kind:m.shot,rope:true,r:.9,life:.52,home:1.5});this.emit('whoosh',f.chest())}
    else if(f.phase===1){if(f.got){f.phase=2;f.t=0}else if(f.t>.62)this.end(f,.18)}
    else if(f.phase===2){const goal=f.pos.clone().addScaledVector(f.aim,2.6);foe.vel.copy(goal.sub(foe.pos)).multiplyScalar(9).clampLength(0,85);if(foe.state!=='hit')foe.set('hit',{stun:.8});if(f.dist<4||f.t>.6){foe.vel.multiplyScalar(.1);foe.set('hit',{stun:.16});f.set('free')}}}
  c_shell(f,i,dt,m){this.brake(f,dt,6);while(f.phase<m.n&&f.t>.2+f.phase*.24){f.phase++;this.shot(f,{speed:m.sp,dmg:m.dmg,kind:m.shot,r:.75,big:true,last:f.phase===m.n,home:m.home,life:2.2});f.vel.addScaledVector(f.aim,-9);this.emit('cannon',f.chest())}if(f.t>.3+m.n*.24)f.set('free')}
  c_whirl(f,i,dt,m){const w=m.wind||.35;this.brake(f,dt);if(m.ult&&f.t<w)f.inv=.1;if(!f.phase&&f.t>w){f.phase=1;const p=f.chest().addScaledVector(f.aim,Math.min(m.ult?30:9,f.dist*(m.ult?1:.5)));this.zones.push({k:'whirl',own:f,pos:p,r:m.r,life:m.life,tick:0,dmg:this.ultDmg(f,m),ult:m.ult});this.emit('whirl',p)}if(f.t>w+.25)f.set('free')}
  c_drop(f,i,dt,m){this.brake(f,dt,14);if(f.t<.95)f.inv=.1;if(!f.phase&&f.t>.75){f.phase=1;this.zones.push({k:'bell',own:f,pos:f.foe.pos.clone(),t:0,dmg:this.ultDmg(f,m)})}if(f.t>1.6)f.set('free')}
  c_ambush(f,i,dt,m){const foe=f.foe;
    if(!f.phase){this.brake(f,dt);if(f.t>.14){f.phase=1;f.t=0;f.hidden=true;f.inv=.6;this.emit('vanish',f.chest(),{dirt:m.from})}}
    else if(f.phase===1){f.vel.set(0,0,0);f.hidden=true;if(f.t>.42){if(f.dist>48||foe.ghost){f.phase=2;f.hidden=false;f.pos.addScaledVector(f.aim,10);this.emit('vanish',f.chest());return this.end(f,.1)}
        if(m.from==='below')f.pos.copy(foe.pos).add(tmp.set(0,-2.2,0));else f.pos.copy(foe.pos).add(tmp.set(-Math.sin(foe.yaw)*2,.2,-Math.cos(foe.yaw)*2));f.hidden=false;f.phase=2;f.t=0;f.inv=.12;this.collide(f,1/60);this.emit(m.from?'crater':'vanish',m.from?f.pos:f.chest(),{pow:.8})}}
    else{f.vel.set(0,m.from?8:0,0);if(!f.got&&f.t>.09){f.got=true;if(f.dist<4.6){const d=f.aim.clone();d.y=m.from?1.6:.25;this.hit(f,foe,{dmg:m.dmg,kind:'move',launch:d.normalize().multiplyScalar(m.from?40:48)})}}if(f.t>.34){f.got=false;this.end(f,.12)}}}
  c_lantern(f,i,dt,m){this.brake(f,dt);const z=this.zones.find(q=>q.k==='mark'&&q.own===f&&!q.dead);
    if(!f.phase){f.phase=1;if(z){z.dead=true;this.emit('vanish',f.chest());f.pos.copy(z.pos);f.pos.y-=1;f.inv=.35;this.collide(f,1/60);this.zones.push({k:'ring',own:f,pos:f.chest(),r:1,max:8,dmg:m.dmg,sp:34,hit:new Set()});this.emit('boom',f.chest(),{pow:.9})}
      else{this.zones.push({k:'mark',own:f,pos:f.chest(),life:14});this.emit('buff',f.chest(),{who:f.id,col:f.def.glow})}}if(f.t>.26)f.set('free')}
  c_erupt(f,i,dt,m){this.brake(f,dt);while(f.phase<m.n&&f.t>.22+f.phase*.36){f.phase++;this.zones.push({k:'erupt',own:f,pos:(f.foe.ghost||f.dist>50?f.pos.clone().addScaledVector(f.aim,8+f.phase*4):f.foe.pos.clone().addScaledVector(f.foe.vel,.16)),t:0,r:m.r,dmg:m.dmg,lift:m.lift||1,last:f.phase===m.n,hit:new Set()})}if(f.t>.35+(m.n-1)*.36)f.set('free')}
  c_beam(f,i,dt,m){const w=m.wind||.38;this.brake(f,dt,12);if(m.ult&&f.t<w)f.inv=.1;
    if(!f.phase&&f.t>w){f.phase=1;f.dir=f.aim.clone();f.bz={k:'beam',own:f,pos:f.chest(),dir:f.dir,len:m.len,w:m.w,life:m.dur,tick:0,dmg:this.ultDmg(f,m),ult:m.ult};this.zones.push(f.bz);this.emit('beam',f.chest(),{pow:m.ult?2:1})}
    if(f.phase&&f.bz){f.dir.lerp(f.aim,Math.min(1,dt*(m.ult?5:4))).normalize();f.bz.pos.copy(f.chest());if(f.t>w+m.dur){f.bz=null;this.end(f,.2)}}}
  c_evolve(f,i,dt,m){this.brake(f,dt,12);f.inv=.1;if(!f.phase&&f.t>.95){f.phase=1;f.evo=m.dur;f.hp=Math.min(f.maxHp,f.hp+f.maxHp*.08);this.zones.push({k:'ring',own:f,pos:f.chest(),r:1,max:15,dmg:this.ultDmg(f,m),sp:42,ult:true,hit:new Set()});this.emit('ulthit',f.chest(),{col:f.def.glow,aim:f.aim})}if(f.t>1.25)f.set('free')}

  stepShots(dt){
    for(const s of this.shots){
      s.life-=dt;const foe=s.own.foe,c=foe.chest(),mine=s.own===this.f[0];
      if(s.home&&!foe.ghost&&foe.state!=='ko'){const L=s.vel.length(),want=c.clone().sub(s.pos).normalize(),cur=s.vel.clone().divideScalar(L);if(cur.dot(want)>-.2)cur.lerp(want,Math.min(1,s.home*dt)).normalize();s.vel.copy(cur.multiplyScalar(L))}
      const prev=s.pos.clone();s.pos.addScaledVector(s.vel,dt);const ab=s.pos.clone().sub(prev);
      if(mine&&this.targets.length){const n=this.ev.length;this.pop(s.pos,s.r+.5);if(this.ev.length>n&&!s.rope&&!s.big)s.life=-1}
      for(const e of this.foesOf(s.own)){if(e.hidden)continue;e.chest(c);const u=clamp(c.clone().sub(prev).dot(ab)/(ab.lengthSq()||1),0,1),near=prev.clone().addScaledVector(ab,u);
        if(!s.dmg||near.distanceTo(c)>=s.r+1.05*(e.evo>0?1.3:1))continue;
        if(e.counter>0&&!s.rope){s.own=e;s.vel.multiplyScalar(-1.25);s.life=2;s.home=5;s.dmg*=1.3;this.emit('reflect',s.pos);break}
        if(e.inv>0)continue;
        s.life=-1;const d=s.vel.clone().normalize();
        if(s.rope){const g=e.guarding;this.hit(s.own,e,{dmg:s.dmg,kind:'move',stun:.8,at:near});if(!g&&e.brace<=0&&!this.over&&s.own.state==='cast'&&e===s.own.foe)s.own.got=true}
        else if(s.big){this.emit('boom',near,{pow:1});this.hit(s.own,e,{dmg:s.dmg,kind:'move',at:near,...(s.last?{launch:d.setY(d.y+.3).normalize().multiplyScalar(40)}:{stun:.4,push:d.multiplyScalar(9)})})}
        else this.hit(s.own,e,{dmg:s.dmg,kind:s.ult?'ult':'shot',wt:s.wt,at:near,...(s.ult||s.stun?{stun:.3,push:s.stun?d.clone().setY(0).multiplyScalar(16):undefined}:{})});
        if(s.pierce){s.life=.12;s.pierce=false;s.dmg=0}break}
      if(s.life<0)continue;
      if(!s.rope&&((inside(this.st,s.pos.x,s.pos.z)&&s.pos.y<.2&&s.pos.y>-14)||this.st.plats.some(p=>onPlat(p,s.pos.x,s.pos.z)&&s.pos.y<p.y&&s.pos.y>p.y-.8)||this.st.boxes.some(b=>Math.abs(s.pos.x-b.x)<b.hx&&Math.abs(s.pos.z-b.z)<b.hz&&s.pos.y<b.h))){s.life=-1;this.emit(s.big?'boom':'spark',s.pos,{pow:.7})}
      if(s.big&&this.smash(s.pos,1.6))s.life=-1;
    }
    this.shots=this.shots.filter(s=>s.life>0);
  }
  stepZones(dt){
    for(const z of this.zones){const foes=this.foesOf(z.own).filter(e=>!e.hidden),mine=z.own===this.f[0],kind=z.ult?'ult':'move';
      if(z.k==='ring'){z.r+=z.sp*dt;for(const foe of foes){const c=foe.chest(),d=c.distanceTo(z.pos);if(!z.hit.has(foe)&&d<z.r+1&&d<z.max+1){z.hit.add(foe);const k=c.sub(z.pos).normalize();k.y+=.25;this.hit(z.own,foe,{dmg:z.dmg*(1-.35*Math.min(1,d/z.max)),kind,unblock:z.ult,launch:k.normalize().multiplyScalar(z.ult?56:40)})}}
        if(mine)this.pop(z.pos,z.r);for(const p of this.props)if(p.alive&&Math.hypot(p.x-z.pos.x,p.z-z.pos.z)<z.r&&z.pos.y<8)this.breakProp(p);if(z.r>z.max)z.dead=true}
      else if(z.k==='whirl'){z.life-=dt;z.tick-=dt;const go=z.tick<=0;if(go){z.tick=z.ult?.2:.25;if(mine)this.pop(z.pos,z.r*.45)}
        for(const foe of foes){const to=z.pos.clone().sub(foe.chest()),d=to.length();if(d<z.r){to.normalize();foe.vel.addScaledVector(to,(foe.boosting?70:125)*(z.ult?1.35:1)*dt);if(foe.dummy)foe.vel.clampLength(0,20);if(go&&d<z.r*.46)this.hit(z.own,foe,{dmg:z.dmg,kind:z.ult?'ult':'shot'})}}
        if(z.life<0||this.over)z.dead=true}
      else if(z.k==='mark'){z.life-=dt;if(z.life<0)z.dead=true}
      else if(z.k==='erupt'){z.t+=dt;if(!z.done&&z.t>.5){z.done=true;this.emit('erupt',z.pos,{r:z.r,col:z.own.def.glow,cool:z.own.def.cool});if(mine)this.pop(z.pos,z.r);for(const foe of foes){const h=Math.hypot(foe.pos.x-z.pos.x,foe.pos.z-z.pos.z),v=foe.pos.y-z.pos.y;if(h<z.r&&v>-4&&v<7)this.hit(z.own,foe,{dmg:z.dmg,kind:'move',...(z.last?{launch:new V3((foe.pos.x-z.pos.x)*1.5,36*z.lift,(foe.pos.z-z.pos.z)*1.5)}:{stun:.45,push:new V3(0,8,0)})})}
          for(const p of this.props)if(p.alive&&Math.hypot(p.x-z.pos.x,p.z-z.pos.z)<z.r&&z.pos.y<6)this.breakProp(p)}if(z.t>1)z.dead=true}
      else if(z.k==='beam'){z.life-=dt;z.tick-=dt;const go=z.tick<=0;if(go)z.tick=.1;if(z.own.state!=='cast'||z.life<0){z.dead=true;continue}
        const near=(c,r)=>{const u=clamp(c.clone().sub(z.pos).dot(z.dir),0,z.len);return z.pos.clone().addScaledVector(z.dir,u).distanceTo(c)<r};
        if(go){for(const foe of foes)if(near(foe.chest(),z.w+1))this.hit(z.own,foe,{dmg:z.dmg,kind:z.ult?'ult':'shot',stun:.22,push:z.dir.clone().multiplyScalar(z.ult?13:7)});if(mine)for(const g of this.targets)if(g.alive&&near(g.pos,z.w+1.1))this.pop(g.pos,0)
          for(const p of this.props)if(p.alive&&z.ult&&near(new V3(p.x,Math.min(p.h,z.pos.y),p.z),z.w+p.r))this.breakProp(p)}}
      else if(z.k==='bell'){z.t+=dt;if(z.t<.55)z.pos.lerp(z.own.foe.pos,Math.min(1,dt*9));
        else if(!z.done&&z.t>.86){z.done=true;this.emit('bellhit',z.pos);if(mine)this.pop(z.pos,6);
          for(const foe of foes){const h=Math.hypot(foe.pos.x-z.pos.x,foe.pos.z-z.pos.z),v=Math.abs(foe.pos.y-z.pos.y);if(h<5.2&&v<7)this.hit(z.own,foe,{dmg:z.dmg,kind:'ult',unblock:true,silence:3,launch:new V3((foe.pos.x-z.pos.x)||.1,-30,(foe.pos.z-z.pos.z)||.1).normalize().multiplyScalar(46)})}
          for(const p of this.props)if(p.alive&&Math.hypot(p.x-z.pos.x,p.z-z.pos.z)<11&&z.pos.y<9)this.breakProp(p)}
        if(z.t>1.7)z.dead=true}}
    this.zones=this.zones.filter(z=>!z.dead);
  }
  breakProp(p){p.alive=false;this.emit('smash',{x:p.x,y:0,z:p.z},{kind:p.kind,i:this.props.indexOf(p)})}
  smash(pos,r){for(const p of this.props)if(p.alive&&pos.y<p.h&&pos.y>-1&&Math.hypot(pos.x-p.x,pos.z-p.z)<p.r+r){this.breakProp(p);return true}return false}

  collide(f,dt){
    const p=f.pos,hard=f.state==='launch',spd=f.vel.length(),S=this.st;f.ground=false;
    const slam=()=>{if(hard&&(f.vel.y<-25||spd>44)&&!f.slammed){f.slammed=true;this.emit('crater',p,{pow:Math.min(2,spd/30)});if(!this.over){f.taken4=Math.max(0,f.taken4-1);const d=Math.round(38*f.taken);f.hp=Math.max(1,f.hp-d);f.foe.run+=d;f.flash=.12}}
      if(f.vel.y<0)f.vel.y=hard&&spd>16?-f.vel.y*.38:0};
    if(!hard)f.slammed=false;
    for(const q of this.props)if(q.alive&&p.y<q.h&&p.y>-1){const dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz),R=q.r+f.rad;if(d<R){
      if(hard&&spd>20||f.state==='ko'&&spd>12){this.breakProp(q);if(!this.over){const dm=Math.round(45*f.taken);f.hp=Math.max(1,f.hp-dm);f.foe.run+=dm;f.flash=.06;f.vel.multiplyScalar(.7);this.emit('hit',f.chest(),{pow:1,dmg:dm,by:f.foe.id,to:f.side,env:true,cool:f.foe.def.cool,col:f.foe.def.glow,target:f})}}
      else{p.x=q.x+dx/(d||1)*R;p.z=q.z+dz/(d||1)*R}}}
    for(const q of S.boxes){const dx=p.x-q.x,dz=p.z-q.z,X=q.hx+f.rad-Math.abs(dx),Z=q.hz+f.rad-Math.abs(dz);if(X>0&&Z>0&&p.y<q.h&&p.y>-1){if(p.y>q.h-1.4&&f.vel.y<=0){p.y=q.h;slam();f.ground=true}else{if(hard&&spd>24)slam();if(X<Z)p.x+=Math.sign(dx)*X;else p.z+=Math.sign(dz)*Z;if(hard){f.vel.x*=-.4;f.vel.z*=-.4}}}}
    if(inside(S,p.x,p.z)&&p.y<=0&&p.y>-3.2){p.y=0;slam();f.ground=true}
    for(const q of S.plats)if(onPlat(q,p.x,p.z)&&f.vel.y<=0&&!(f.drop>0)&&p.y<=q.y&&p.y-f.vel.y*dt>=q.y-.45){p.y=q.y;slam();f.ground=true}   // jump up through, land on top
    const b=Math.hypot(p.x,p.z-S.cz);if(b>S.bound){const k=S.bound/b;p.x*=k;p.z=S.cz+(p.z-S.cz)*k;if(hard){f.vel.x*=-.3;f.vel.z*=-.3;this.emit('wall',f.chest())}}
    if(p.y>S.top){p.y=S.top;if(f.vel.y>0)f.vel.y*=-.2}
if(p.y<S.sea){if(f.state==='ko'){p.y=S.sea;f.vel.set(0,0,0);f.ground=true;return}this.emit('splash',p);
      if(f!==this.f[0]&&!f.dummy){f.hp=0;f.set('ko');f.vel.set(0,0,0);p.y=S.sea;f.ground=true;const more=this.more||this.f.some(e=>e!==this.f[0]&&e!==f&&e.state!=='ko');if(!more){this.over=true;this.winner=this.f[0]}this.emit('ko',p,{who:f,last:!more});return}
      if(this.kind!=='walk'&&!this.over){f.hp=Math.max(1,f.hp-Math.round(f.maxHp*.06));this.emit('ringout',f.chest(),{side:f.side})}
      const q=f.safe||S.start;p.set(q.x,5,q.z);if(this.plane)this.onPlane(f);f.vel.set(0,0,0);f.inv=1;f.set('free');this.emit('vanish',f.chest())}
  }
}
