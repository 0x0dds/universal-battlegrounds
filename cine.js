// Scenes: conversations shot like a film, and flashbacks staged with real characters. The lines for each scene are in scenes.js.
import * as THREE from 'three';
import {Rig,customLook} from './rig.js';
import {HERO,GM,ENEMIES,OUTFITS} from './data.js';
import {FLASH,SCENES,SETS} from './scenes.js';
import {sfx} from './audio.js';
import {save,flag} from './save.js';
const V=THREE.Vector3,PI=Math.PI,R=Math.random,ease=u=>u*u*(3-2*u),lerp=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const dark=(o={})=>{const L=customLook({...OUTFITS[o.fit??5],skin:o.skin||'3a3048',hair:o.hair||'2a2238',main:o.main||'3a3352',trim:o.trim||'4a4266',glow:'000000'});return{pal:L.pal,wear:n=>!/^gr\d/.test(n)&&L.wear(n)}};
export class Cine{
  constructor(x){Object.assign(this,x);this.on=false;this.q=document.getElementById('cine');this.q.onclick=()=>this.next();document.getElementById('skip').onclick=e=>{e.stopPropagation();this.skip()}}
  // ---- who is in the scene
  actor(id,o={}){const S=this.sections,find=n=>this.M[n]||Object.values(S).map(s=>s.models?.[n]).find(Boolean);let def,parts,look;
    if(id==='axel'&&!o.extra){const f=this.G.me,a={f,rig:this.G.rig,own:false};f.hidden=false;return this.set_(a,o)}
    if(o.fit!==undefined||id==='extra'){def={...HERO,glow:0x000000};parts=this.M.axel;look=dark(o)}
    else if(id==='gm'){def={...GM};parts=this.M.gamemaster}
    else if(ENEMIES[id]){def={...ENEMIES[id]};parts=find(def.model)}
    else{const p=Object.values(S).flatMap(s=>s.people||[]).find(p=>p.id===id)||{};def={name:p.name||id,stats:HERO.stats,pas:GM.pas,color:'#fff',glow:p.glow||0xffffff,scale:p.scale||1,height:o.height||p.height||1.85,big:p.big};parts=find(o.model||p.model||id);const pal=o.pal||p.look;look=pal?{wear:()=>true,pal}:undefined}
    if(!parts)return null;if(o.scale)def.scale*=o.scale;const rig=new Rig(parts,def,look);this.sc.s.add(rig.root);if(o.hold)rig.hold(o.hold,this.M.arms);if(o.black)rig.root.traverse(m=>{if(m.material&&m.material.side!==THREE.BackSide){m.material=m.material===rig.glow?new THREE.MeshBasicMaterial({color:o.black===true?0x000000:o.black}):new THREE.MeshBasicMaterial({color:0x07050d,fog:false})}});
    return this.set_({f:{pos:new V(),vel:new V(),aim:new V(0,0,1),yaw:0,state:'act',act:'listen',ground:true,t:0,pas:0,def,lift:0},rig,own:true},o)}
  set_(a,o){a.f.state='act';a.f.act=o.act||'listen';a.f.t=0;if(o.x!==undefined)a.f.pos.set(o.x,o.y||0,o.z);if(o.yaw!==undefined)a.f.yaw=o.yaw;a.f.vel.set(0,0,0);a.go=null;return a}
  go(id,x,z,sp=3.4,then){const a=this.cast[id];if(a)a.go={x,z,sp,then}}
  face(id,x,z){const a=this.cast[id];if(a)a.want=Math.atan2(x-a.f.pos.x,z-a.f.pos.z)}
  act(id,k){const a=this.cast[id];if(a){a.f.state=k==='ko'?'ko':'act';a.f.act=k}}
  clear(){for(const k in this.cast)if(this.cast[k]?.own)this.cast[k].rig.dispose();this.cast={}}
  // ---- running a scene: a list of steps, one line each
  async play(steps,done,o={}){const need=[...new Set(steps.flatMap(s=>s.fb?FLASH[s.fb].need||[]:s.live?SCENES[s.live].need||[]:[]).concat(o.need||[]))];
    this.on=true;this.done=done;this.G.cineWait=true;this.white=0;if(need.length)await this.ensure(need);this.G.cineWait=false;if(!this.on)return;
    this.home={place:o.place||this.G.place,talk:o.talk||null};this.keep=o.keep;this.steps=[];for(const s of steps){if(s.fb){const F=FLASH[s.fb];F.lines.forEach((l,i)=>this.steps.push({...l,set:i?null:{fb:s.fb},shot:F.shots[l.shot??i],fbid:s.fb}));this.steps[this.steps.length-1].last=s.fb}else if(s.live){const F=SCENES[s.live];F.lines.forEach((l,i)=>this.steps.push({...l,set:i?null:{live:s.live},shot:F.shots[l.shot??i]}))}else this.steps.push({say:s})}
    // the first ordinary line after a flashback comes back to the room
    for(let i=0;i<this.steps.length;i++)if(!this.steps[i].shot&&(i===0||this.steps[i-1].shot))this.steps[i].set={home:true};
    this.cast={};this.hidden=[];for(const n of[...(this.G.folk||[]).map(n=>n.rig),...this.G.foes.map(q=>q.rig),...this.G.pets.map(q=>q.rig),this.G.gmr,this.G.rig])this.hidden.push([n,n.root.visible]);
    this.G.mode='cine';this.show();this.i=-1;this.t=0;this.cur=null;this.next(true)}
  start(set){this.clear();const G=this.G,sc=this.sc,u=this.view.fin.uniforms;for(const[n]of this.hidden)n.root.visible=false;for(const p of G.picks||[])p.g.visible=false;this.time=0;this.tickSet=null;this.armed=false;
    if(set.home){this.mem=0;if(sc.where!==this.home.place)sc.place(this.home.place);for(const[n,v]of this.hidden)if(n!==G.rig&&n!==G.gmr)n.root.visible=v;const T=this.home.talk;if(T){this.cast.axel=this.actor('axel',{x:T.ax,z:T.az,yaw:Math.atan2(T.w.f.pos.x-T.ax,T.w.f.pos.z-T.az)});T.w.rig.root.visible=true;T.w.f.state='act';T.w.f.act='listen';this.cast.who={f:T.w.f,rig:T.w.rig,own:false};this.act('axel','listen')}}
    else{const F=set.fb?FLASH[set.fb]:SCENES[set.live];if(SETS[F.place]&&!sc.env[F.place]){const kit={};for(const n of F.need||[])Object.assign(kit,this.sections[n].models[n]);sc.addSection({id:F.place,things:{},...SETS[F.place]},kit);sc.env[F.place].updateMatrixWorld(true)}this.mem=set.fb?1:0;if(set.fb)flag('s:'+set.fb);if(sc.where!==F.place)sc.place(F.place);if(F.folk)for(const[n,v]of this.hidden)if(n!==G.rig&&n!==G.gmr)n.root.visible=v;F.cast?.(this,(id,o)=>this.cast[o?.as||id]=this.actor(id,o));this.tickSet=F.tick}
    if(set.fb||this.i>0){this.white=set.fb?1:.55;sfx(set.fb?'flash':'page')}sc.reset();u.mem.value=this.mem}
  next(force){if(!this.on||this.G.cineWait)return;const l=this.cur;if(!force&&l&&this.n<l.say[1].length){this.n=l.say[1].length;this.text();return}this.i++;const s=this.steps[this.i];if(!s)return this.end();if(s.set)this.start(s.set);this.cur=s;this.n=0;this.wait=0;this.st=0;s.do?.(this);
    const w=s.say[0],me=w==='Axel',b=this.q.querySelector('b');b.textContent=w;b.className=me?'me':w==='The Game Master'?'gm':'';this.text();if(this.cast.who&&this.cast.axel){this.act('axel',me?'talk':'listen');this.act('who',me?'listen':'talk')}else if(s.who)this.act(s.who,s.act||'talk');this.frame(s,true)}
  text(){const s=this.cur,p=this.q.querySelector('p');p.firstChild.textContent=s.say[1].slice(0,this.n|0);p.lastChild.textContent=s.say[1].slice(this.n|0);const full=this.n>=s.say[1].length;this.q.classList.toggle('full',full);if(full)for(const k of['axel','who'])if(this.cast[k]&&this.cast[k].f.act==='talk')this.cast[k].f.act='rest'}
  skip(){if(!this.on||this.G.cineWait)return;for(const s of this.steps.slice(this.i))if(s.last)flag('s:'+s.last);this.end()}
  end(){this.on=false;this.clear();const G=this.G,sc=this.sc,u=this.view.fin.uniforms;u.mem.value=u.white.value=0;if(sc.where!==G.place)sc.place(G.place);for(const[n,v]of this.hidden)n.root.visible=v;for(const p of G.picks||[])p.g.visible=!p.off;for(const w of G.folk||[])w.f.act=null;for(const g of G.rig.arms||[])g.visible=true;if(G.me){G.me.set('free');G.me.act=null;G.me.vel.set(0,0,0)}this.cam.clearViewOffset();this.cam.fov=68;this.cam.updateProjectionMatrix();sc.reset();G.mode='play';this.show();const d=this.done;this.done=null;d?.()}
  // ---- the camera
  clearSide(a,b){const st=this.G.w?.st;if(!st)return 1;for(let i=1;i<=10;i++){const u=i/10,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,z=a[2]+(b[2]-a[2])*u;if((st.boxes||[]).some(q=>q.h>y&&Math.abs(x-q.x)<q.hx+.25&&Math.abs(z-q.z)<q.hz+.25))return Math.max(.12,(i-1)/10)}return 1}
  frame(s,fresh){if(s.shot){this.cutTo(s.shot);return}
    const A=this.cast.axel?.f,B=this.cast.who?.f;if(!A||!B)return;const me=s.say[0]==='Axel',S=me?A:B,L=me?B:A,ht=f=>f.def.height*(f.def.scale||1),sh=ht(S),dx=S.pos.x-L.pos.x,dz=S.pos.z-L.pos.z,d=Math.hypot(dx,dz)||1,nx=dx/d,nz=dz/d,same=this.last===s.say[0];this.last=s.say[0];const pick=(mk,l)=>{let best=null;for(const sd of[this.sd||1,-(this.sd||1)]){const p=mk(sd),k=this.clearSide([l[0],l[1],l[2]],p);if(!best||k>best.k+.15)best={k,p:lerp(l,p,k),sd}}this.sd=best.sd;return best.p};
    const hd=S.pos.y+sh*(me?.82:.84);let p,l,fov;
    if(this.i===0||this.steps[this.i].set){l=[(S.pos.x+L.pos.x)/2,hd-.5,(S.pos.z+L.pos.z)/2];p=pick(k=>[l[0]+nz*k*5+nx*.6,hd+.1,l[2]-nx*k*5+nz*.6],l);fov=40}
    else if(same){l=[S.pos.x,hd-.06,S.pos.z];p=pick(k=>[S.pos.x-nx*2.25+nz*k*.75,hd+.05,S.pos.z-nz*2.25-nx*k*.75],l);fov=38}
    else{l=[S.pos.x-nx*.2,hd-.18,S.pos.z-nz*.2];p=pick(k=>[L.pos.x-nx*1.5+nz*k*1.25,Math.max(L.pos.y+ht(L)*.9,hd-.25)+.12,L.pos.z-nz*1.5-nx*k*1.25],l);fov=36}
    this.cutTo({p,l,p2:lerp(p,l,.07),fov})}
  cutTo(c){this.shot=c;this.st=0}
  shoot(){const c=this.shot;if(!c)return;const u=ease(Math.min(1,this.st/(c.secs||8))),k=v=>typeof v==='function'?v(this):v,p=lerp(k(c.p),k(c.p2||c.p),u),l=lerp(k(c.l),k(c.l2||c.l),u),W=innerWidth,Hh=innerHeight,cam=this.cam;let f=c.fov||44;const a=W/Hh;if(a<1.35)f=Math.min(86,2*Math.atan(Math.tan(f*PI/360)*Math.min(1.35/a,c.tight?1.5:2.3))*180/PI);
    const s=this.sc.shake*.1;cam.position.set(p[0]+(R()-.5)*s,p[1]+(R()-.5)*s,p[2]);cam.lookAt(l[0],l[1],l[2]);cam.fov=f;const lo=this.q.querySelector('.lo').offsetHeight,hi=this.q.querySelector('.hi').offsetHeight;cam.setViewOffset(W,Hh,0,(lo-hi)/2,W,Hh);cam.updateProjectionMatrix();this.focus=(this.focus||new V()).set(l[0],0,l[2])}
  step(dt){if(!this.on||this.G.cineWait||!this.cur)return;this.time+=dt;this.st+=dt;const s=this.cur,L=s.say[1].length,sp=save.opt.speed;
    if(this.n<L){const a=this.n|0;this.n=Math.min(L,this.n+dt*(sp>5?9e3:50*sp));const b=this.n|0;if(b>a){this.text();if(b%3===0)sfx(s.say[0]==='Axel'?'axel':'gm')}}else if((this.wait+=dt)>Math.max(s.hold||1.6,1+L*.05)/Math.min(1.7,sp)&&!save.opt.wait)this.next();
    if(!this.on)return;for(const k in this.cast){const a=this.cast[k];if(!a)continue;const f=a.f;if(a.go){const dx=a.go.x-f.pos.x,dz=a.go.z-f.pos.z,d=Math.hypot(dx,dz);if(d<.15){const t=a.go.then;a.go=null;f.vel.set(0,0,0);f.state='act';t?.(this)}else{const v=Math.min(a.go.sp,d*6);f.vel.set(dx/d*v,0,dz/d*v);f.pos.addScaledVector(f.vel,dt);a.want=Math.atan2(dx,dz);f.state='free'}}
      if(a.want!==undefined){const e=Math.atan2(Math.sin(a.want-f.yaw),Math.cos(a.want-f.yaw));f.yaw+=e*Math.min(1,dt*7)}f.t+=dt;a.rig.update(f,dt);if(k==='axel'&&!a.own)for(const g of a.rig.arms||[])g.visible=!!this.armed}
    this.tickSet?.(this,dt,this.time);this.shoot();this.sc.step(dt,this.focus||new V(),this.cam);const u=this.view.fin.uniforms;this.white=Math.max(0,this.white-dt*1.7);u.white.value=this.white}
}
