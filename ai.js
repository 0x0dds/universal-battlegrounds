// Computer opponent: reads the fight, then fills in the same input a player would.
import {MOVES,LEVELS} from './data.js';
import {blankInput,PRESS} from './sim.js';
const R=Math.random,FAR=['dash','upper','release','ring','ambush','drop'];
const danger=(e,d)=>d<9&&(e.state==='rush'||e.state==='strike'||e.state==='grab');
export class Brain{
  constructor(f,level){this.f=f;this.k=typeof level==='string'?LEVELS[level]:level;this.think=.4;this.i=blankInput();this.plan='move';this.side=R()<.5?1:-1;this.rest=0}
  next(w,dt){
    const f=this.f,e=f.foe,k=this.k,i=this.i;for(const b of PRESS)i[b]=false;
    if(w.over){Object.assign(i,blankInput());return i}
    this.rest-=dt;const cast=e.state==='cast'&&MOVES[e.move].type;
    if(f.state==='strike'&&f.phase&&f.combo<3&&f.landed){if(R()<dt*(8+k.aggro*12))i.strike=true}
    if(e.state==='launch'&&f.state==='strike'&&f.combo===3&&f.landed&&f.t>.2&&!this.tried){this.tried=true;if(R()<k.follow)i.dodge=true}
    if(f.state!=='strike')this.tried=false;
    if(f.state==='launch'&&f.t>.42&&R()<k.block*.12)i.jump=true;
    const hot=f.dist<9&&(e.state==='rush'||e.state==='strike'&&!e.phase||e.state==='grab'&&!e.phase)||cast&&f.dist<30&&FAR.includes(cast);
    if(hot&&!this.hot&&f.state==='free'&&R()<k.block){const j=R();if(e.state==='grab')i.strike=true;else if(cast==='release')this.dodgeAt=1;else if(j<.6)this.guard=.45+R()*.3;else if(j<.75&&f.ground)i.jump=true;else i.dodge=true}
    if(R()<dt*k.block*2.2&&f.ground&&w.shots.some(s=>s.own===e&&s.pos.distanceTo(f.pos)<9))R()<.5?i.jump=true:this.guard=.4;
    if(this.dodgeAt&&cast==='release'&&e.phase===1&&f.dist<26){i.dodge=true;this.dodgeAt=0}
    const z=w.zones.find(z=>z.own===e&&(z.k==='bell'&&z.t>.62||z.k==='erupt'&&z.t>.2||z.k==='ring'&&z.ult&&f.dist-z.r<8));if(!z)this.z=null;else if(this.z!==z){this.z=z;if(R()<k.block*1.1)i.dodge=true}
    this.hot=hot;this.guard=Math.max(0,(this.guard||0)-dt);i.guard=this.guard>0&&f.en>6;
    if((this.think-=dt)<=0){this.think=k.react*(.6+R()*.8);this.decide(w)}
    this.steer();return i;
  }
  decide(w){
    const f=this.f,e=f.foe,k=this.k,i=this.i,d=f.dist;i.charge=i.blastHold=false;if(f.state!=='free')return;if(this.slot===false){this.plan='orbit';if(R()<.3)this.side*=-1;return}
    const ct=e.state==='cast'&&MOVES[e.move].type,open=e.charging||e.state==='recover'||ct&&!['counter','release','drop'].includes(ct),A=k.aggro;
    if(f.ult>=100&&f.ultMove&&f.silence<=0&&d<26&&e.inv<=0&&R()<A*.6){i.ult=true;return}
    if(e.guarding&&d<5&&R()<A*.6){i.grab=true;return}
    const want=m=>{switch(m.type){case'dash':return d>5&&d<26?A*(open?.6:.16):0;case'volley':return d>10?A*.2:0;case'counter':return danger(e,d)?.4*k.block:0;case'upper':return d<11?A*.3:0;case'ring':return d<m.max*.75?A*.32:0;case'pull':return d>7&&d<30?A*(open?.4:.14):0;case'shell':return d>10?A*.2:0;case'whirl':return d<18&&f.en>50?.14:0;case'ambush':return d<40?A*.14:0;case'erupt':return d<34?A*.17:0;case'beam':return d>6&&d<m.len*.8?A*(open?.5:.13):0;case'lantern':return .05;
      case'buff':return m.stat==='brace'?(d<8&&f.hp<f.maxHp*.8&&f.brace<=0?.14:0):m.stat==='slip'?(f.slip<=0&&f.en>65?.15:0):(f.hot<=0&&f.en<70?.12:0)}return 0};
    if(f.silence<=0)for(const n of f.loadout.map((_,n)=>n).filter(n=>f.loadout[n]).sort(()=>R()-.5)){const m=MOVES[f.loadout[n]];if(f.en>=m.cost&&R()<want(m)){i['m'+(n+1)]=true;return}}
    if(f.en<25&&d>11||this.plan==='charge'&&f.en<70&&d>10&&!danger(e,d)){this.plan='charge';i.charge=true;return}
    let gun=f.wp.cls==='gun',mix=f.wp.cls==='both';
    if((gun&&d>3.6||mix&&d>7)&&f.en>f.wp.cost*2&&R()<(gun?.85:.55)*Math.min(1,A*1.4)){i.blastHold=true;this.plan=gun?(d<9?'back':d>16?'close':'hold'):'close';return}
    if(d<(gun?4:13)&&this.rest<=0&&R()<A*.62){i.strike=true;this.plan='press';if(R()>A)this.rest=.7+R()*(1.4-A);return}
    if(f.wp.shot&&d>9&&f.en>35&&R()<.3*Math.min(1,A*2)){i.blastHold=true;this.plan='zone';return}
    this.plan=d>10?'close':R()<.6?'orbit':'back';if(R()<.4)this.side*=-1;this.fast=d>11&&f.en>30&&R()<.7;if(f.ground&&R()<A*.09)i.jump=true;
  }
  steer(){
    const f=this.f,e=f.foe,i=this.i,L=Math.hypot(f.aim.x,f.aim.z)||1,x=f.aim.x/L,z=f.aim.z/L,dy=e.pos.y-f.pos.y;
    let a={close:1,press:.8,zone:-.15,hold:0,orbit:f.dist>10?.7:f.dist<4.5?-.4:0,back:-.9,charge:0}[this.plan]??0;const tan=this.plan==='orbit'?this.side*.6:0;if(f.dist<2.4&&a>0)a=0;
    i.x=x*a-z*tan;i.z=z*a+x*tan;i.y=0;i.boost=!!this.fast&&this.plan==='close';i.drop=dy<-2.5&&f.pos.y>2&&R()<.06;
    if(f.state!=='free')return;
    if(dy>2.6&&f.dist<13&&R()<(f.ground?.05:f.vel.y<4?.12:0)&&e.state!=='launch')i.jump=true;
  }
}
