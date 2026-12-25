// Turns the Blender models into posable cel-shaded characters.
import * as THREE from 'three';
import {MOVES} from './data.js';
export const ramp=(()=>{const t=new THREE.DataTexture(new Uint8Array([120,120,190,255,255]),5,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const NOISE=`float h3(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5453);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}float H(vec3 p){return n3(p*6.)+.5*n3(p*19.);}`;
export const env={map:null};
export const real=(o={})=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0,envMap:env.map,envMapIntensity:.3,...o});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float mt;varying float vMt;varying vec3 vP;varying mat3 vNM;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vMt=mt;vNM=normalMatrix;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vMt;varying vec3 vP;varying mat3 vNM;'+NOISE)
     .replace('#include <roughnessmap_fragment>','float gr=vMt<-.5?.7:n3(vP*5.)*.6+n3(vP*23.)*.4;float roughnessFactor=mix(.62+.36*gr,.26+.3*gr,max(vMt,0.));diffuseColor.rgb*=mix(.68+.44*gr,1.,max(vMt,0.)*.7);')
     .replace('#include <metalnessmap_fragment>','float metalnessFactor=max(vMt,0.)*.85;')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(vMt>-.5){float e=.012;vec3 g=vec3(H(vP+vec3(e,0,0))-H(vP-vec3(e,0,0)),H(vP+vec3(0,e,0))-H(vP-vec3(0,e,0)),H(vP+vec3(0,0,e))-H(vP-vec3(0,0,e)))/(2.*e);g=vNM*g;normal=normalize(normal-(g-dot(g,normal)*normal)*.02*(1.-vMt*.75));}')};
  m.customProgramCacheKey=()=>'real';return m};
export const toon=real;export const GLOWUP=1.8;
// 1 = metal, 0 = rough stone, wood and cloth, -1 = skin and hair (kept clean)
const METAL=/steel|gold|brass|iron|metal|_br|rust/,CLEAN=/skin|hair|eye|pup/;
export const INK=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{w:{value:1}},
  vertexShader:`attribute vec3 sn;uniform float w;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*sn);float d=clamp(-m.z,3.,60.);m.xyz+=n*w*(.012+d*.0016);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`void main(){gl_FragColor=vec4(.0065,.003,.0155,1.);}`});
const b64=(t,T)=>{const r=atob(t),u=new Uint8Array(r.length);for(let i=0;i<r.length;i++)u[i]=r.charCodeAt(i);return new T(u.buffer)};
// one coloured body mesh + one glowing mesh per part; "slots" remember which material each stretch came from
function bake(list,scale){
  if(!list.length)return null;let nv=0,ni=0;const D=list.map(([name,c,p,n,x])=>{const d={name,c,p:b64(p,Int16Array),n:b64(n,Int8Array),x:b64(x,Uint16Array)};nv+=d.p.length/3;ni+=d.x.length;return d});
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),S=new Float32Array(nv*3),C=new Float32Array(nv*3),X=new Uint32Array(ni),slots=[];let v=0,i=0;
  for(const d of D){const k=d.p.length/3;for(let j=0;j<k;j++)for(let q=0;q<3;q++){const o=(v+j)*3+q;P[o]=d.p[j*3+q]/32767*scale;N[o]=d.n[j*6+q]/127;S[o]=d.n[j*6+3+q]/127;C[o]=d.c[q]}for(let j=0;j<d.x.length;j++)X[i+j]=d.x[j]+v;slots.push([d.name.replace('glow_',''),v,k]);v+=k;i+=d.x.length}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('sn',new THREE.BufferAttribute(S,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(X,1));g.userData.slots=slots;const M=new Float32Array(nv);for(const[n,v,k]of slots)M.fill(METAL.test(n)?1:CLEAN.test(n)?-1:0,v,v+k);g.setAttribute('mt',new THREE.BufferAttribute(M,1));return g}
export function recolor(g,pal){ // pal: {materialName:'rrggbb'}
  if(!g)return null;if(!g.userData.slots.some(s=>pal[s[0]]))return g;const n=g.clone(),a=g.attributes.color.array.slice(),c=new THREE.Color();for(const[m,v,k]of g.userData.slots)if(pal[m]){c.set('#'+pal[m]);for(let i=v;i<v+k;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}}n.setAttribute('color',new THREE.BufferAttribute(a,3));return n}
export async function loadModels(files,total,onProgress){
  const out={};let got=0;
  await Promise.all(files.map(async n=>{const r=await fetch(`models/${n}.json`);if(!r.ok)throw new Error(n);const parts=[],rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;onProgress?.(Math.min(1,got/total))}
    const J=JSON.parse(await new Blob(parts).text());out[n]={};for(const k in J){const q=J[k];out[n][k]={body:bake(q.m.filter(m=>!m[0].startsWith('glow')),q.s),glow:bake(q.m.filter(m=>m[0].startsWith('glow')),q.s),pos:new THREE.Vector3(...q.p),parent:q.up}}}));
  return out}
// the custom fighter: which of the 20 pieces to wear, and what colours
const PIECE=/^(hd|of|gl|bt|bk)(\d)/;
export const customLook=c=>({wear:n=>{const m=PIECE.exec(n);return!m||c[m[1]]===+m[2]},pal:{c_skin:c.skin,c_hair:c.hair,c_main:c.main,c_trim:c.trim,c_glow:c.glow}});

export class Rig{
  constructor(parts,def,look){
    this.def=def;this.root=new THREE.Group();this.tilt=new THREE.Group();this.root.add(this.tilt);this.mid=def.height*.5;this.tilt.position.y=this.mid;this.j={};this.rest={};this.cur={};
    this.mat=toon();this.glow=new THREE.MeshBasicMaterial({color:0xffffff,vertexColors:true});this.k=1;
    const pal=look?.pal||{};this.own=[];
    const mk=n=>{if(this.j[n])return this.j[n];const q=parts[n],g=new THREE.Group(),p={...q,body:recolor(q.body,pal),glow:recolor(q.glow,pal)};if(p.body!==q.body)this.own.push(p.body);if(p.glow!==q.glow)this.own.push(p.glow);g.position.copy(p.pos);this.j[n]=g;
      if(p.body){const m=new THREE.Mesh(p.body,this.mat);m.castShadow=true;g.add(m);g.add(new THREE.Mesh(p.body,INK))}
      if(p.glow)g.add(new THREE.Mesh(p.glow,this.glow));
      if(p.parent)mk(p.parent).add(g);else{const s=new THREE.Group();s.position.y=-this.mid;s.scale.setScalar(def.scale);s.add(g);this.tilt.add(s)}return g};
    for(const n in parts)if(!look||look.wear(n))mk(n);this.sway=Object.keys(this.j).filter(n=>n.includes('sway'));this.spins=Object.keys(this.j).filter(n=>n.includes('spin'));for(const n in this.j)this.cur[n]=[0,0,0];this.hook=this.claws=false;this.hy=0;this.pitch=0;this.roll=0;this.spin=0;this.time=Math.random()*9}
  // put a weapon in hand; dual sets fill both
  hold(id,W){if(this.held===id)return;this.held=id;for(const g of this.arms||[])g.removeFromParent();this.arms=[];if(!id)return;
    for(const[n,side]of[[id,'R'],[id+'_L','L']]){const p=W[n],f=this.j['fore'+side];if(!p||!f||side==='L'&&this.hook)continue;const b=f.children[0].geometry;b.boundingBox||b.computeBoundingBox();const g=new THREE.Group(),gun=n.startsWith('gun');
      g.position.set((b.boundingBox.min.x+b.boundingBox.max.x)/2,this.claws?-.46:b.boundingBox.min.y+.13,.02);g.rotation.x=gun?Math.PI/2-.05:.42;g.scale.setScalar(1.12*Math.max(.85,this.def.height/2.6)/this.def.scale);
      const m=new THREE.Mesh(p.body,this.mat);m.castShadow=true;g.add(m,new THREE.Mesh(p.body,INK));if(p.glow)g.add(new THREE.Mesh(p.glow,this.glow));f.add(g);this.arms.push(g)}}
  dispose(){this.root.removeFromParent();this.own.forEach(g=>g?.dispose());this.mat.dispose();this.glow.dispose()}
  // f: fighter state, mode: 'fight' or 'show'
  update(f,dt){
    this.time+=dt;const T=this.time,P={},s=f.state,t=f.t,set=(n,x=0,y=0,z=0)=>P[n]=[x,y,z],big=!!this.def.big;const M=s==='cast'?MOVES[f.move].type:null,U=s==='cast'&&MOVES[f.move].ult;
    const arms=(lx,lz,le,rx,rz,re)=>{set('armL',lx,0,lz);set('foreL',le);set('armR',rx,0,-rz);set('foreR',re)};
    const legs=(l,lk,r,rk,sp=.06)=>{set('legL',l,0,sp);set('shinL',lk);set('legR',r,0,-sp);set('shinR',rk)};
    let pitch=0,roll=0,hy=0,rate=16,spinTo=null;const b=Math.sin(T*2.4);
    const hv=Math.hypot(f.vel.x,f.vel.z),fw=(f.vel.x*Math.sin(f.yaw)+f.vel.z*Math.cos(f.yaw)),sd=(f.vel.x*Math.cos(f.yaw)-f.vel.z*Math.sin(f.yaw));
    // fighting stance
    set('torso',.1+b*.02,-.25,0);set('head',-.05,.22,0);arms(-.75+b*.04,.25,-1.35,-.45-b*.04,.3,-1.7);legs(-.35,.5,.28,.45,.13);hy=-.08+b*.015;
    if(big){arms(-.35+b*.04,.38,-1.0,-.35-b*.04,.38,-1.0);legs(-.2,.3,.15,.3,.16)}
    if(s==='show'){set('torso',b*.02,Math.sin(T*.5)*.06,0);set('head',b*.015,Math.sin(T*.7)*.15,0);if(big)arms(.12,.42+b*.03,-.35,.12,.42+b*.03,-.35);else arms(.25,.55,-1.1,-.1+b*.03,.16,-.25);legs(-.04,.04,.06,.06,.1);hy=0;rate=8}
    else if(s==='act'){const A=f.act||'listen',k=Math.sin(T*3.1),q=Math.sin(T*1.9+1);rate=7;legs(-.04,.04,.06,.06,big?.14:.09);hy=0;set('torso',b*.015,Math.sin(T*.5)*.05,0);set('head',b*.02,Math.sin(T*.6)*.08,0);arms(.05,.14,-.3,.05,.14,-.3);
      if(A==='talk'){arms(-.55+k*.22,.22+q*.1,-1.15-k*.25,-.35+q*.28,.24,-.95+q*.3);set('head',.04+k*.05,q*.12,k*.03);set('torso',.04,q*.1,0)}
      else if(A==='sad'){arms(.02,.06,-.12,.02,.06,-.12);set('head',.5,0,.04);set('torso',.2+b*.02,0,0)}
      else if(A==='up'){set('head',-.42+b*.02,q*.05,0);set('torso',-.06,0,0)}
      else if(A==='cower'){arms(-1.5+k*.05,-.35,-1.9,-1.4-k*.05,-.35,-1.9);set('torso',.32,0,0);set('head',.1,Math.sin(T*9)*.05,0);legs(-.5,.8,-.2,.7,.12);hy=-.16}
      else if(A==='proud'){arms(.25,.62,-1.5,.25,.62,-1.5);set('torso',-.12,0,0);set('head',-.12,q*.1,0)}
      else if(A==='point'){arms(.1,.4,-1.2,-1.5+b*.03,.12,-.06);set('torso',.02,.28,0);set('head',0,-.12,0)}
      else if(A==='shrug'){arms(-.35,.75,-1.5,-.35,.75,-1.5);set('head',.05,.1,.22);hy=.02}
      else if(A==='plead'){arms(-1.35+b*.05,-.12,-.75,-1.35-b*.05,-.12,-.75);set('torso',.12,0,0);set('head',-.25,0,0);legs(-1.1,1.9,.25,1.35,.06);hy=-.36*(this.def.height/2.5)}
      else if(A==='kneel'){arms(.1,.2,-.4,-.7,.1,-.9);set('torso',.34+b*.03,0,0);set('head',.16+b*.03,0,.05);legs(-1.25,1.75,.2,1.45,.08);hy=-.3*(this.def.height/2.5)}
      else if(A==='raise'){arms(.1,.3,-.7,-1.25+b*.04,.18,-.35);set('torso',.02,-.2,0);set('head',-.05,.15,0);legs(-.3,.35,.3,.3,.12)}
      else if(A==='salute'){arms(0,.05,-.1,-2.3,.1,-.12);set('torso',-.04,0,0)}
      else if(A==='cheer'){const j=Math.abs(Math.sin(T*6.2));arms(-2.8+k*.2,.25,-.25,-2.8-k*.2,.25,-.25);set('head',-.2,0,k*.1);hy=j*.28;legs(-.1-j*.2,.2+j*.4,.1,.2+j*.4);rate=18}
      else if(A==='take'){arms(.05,.1,-.3,-1.25,-.1,-.25);set('torso',.2,.15,0);set('head',.3,0,0)}
      else if(A==='sitk'){arms(-.95+k*.06,-.05,-.7+q*.1,-.95-k*.06,-.05,-.7-q*.1);legs(-1.5,1.4,-1.5,1.4,.06);set('torso',.1,0,0);set('head',.02,q*.06,0);hy=.1}}
    else if(s==='sit'){arms(-.5+b*.02,.18,-.9,-.5-b*.02,.18,-.9);legs(-1.45,1.35,-1.4,1.3,.14);set('torso',.12+b*.02,0,0);set('head',.05,Math.sin(T*.4)*.35,0);hy=-.52*(this.def.height/2.5);rate=8}
    else if(s==='star'){const p=f.pose||0;rate=9;if(p===0){pitch=.35;roll=-.25;arms(-1.7,.1,-.05,.7,.5,-1.5);legs(-.6,1.1,.5,.5);set('torso',.1,-.5,0)}else if(p===1){pitch=.2;roll=.3;arms(-.4,1.2,-.4,-2.6,.3,-.3);legs(.3,.9,-.7,1.2);set('torso',0,.5,0)}else if(p===2){arms(-1.3,.9,-.6,-1.3,.9,-.6);legs(-.5,.8,-.3,.8,.3);set('torso',.25,0,0)}else{pitch=-.1;roll=.12;arms(-2.8,.25,-.2,.2,.7,-1.0);legs(-.2,.3,.35,.9)}hy=b*.12}
    else if(s==='win'){arms(-.2,.5,-.9,-2.9,.12,-.2+b*.2);set('torso',-.12,.1,0);legs(-.05,.05,.08,.1,.12);hy=0;rate=7}
    else if(s==='free'||s==='recover'||s==='dodge'){
      if(f.ground&&hv>2&&!f.guarding){const q=T*(8+hv*.35),c=Math.sin(q),am=Math.min(1.05,.35+hv*.03);legs(-c*am,Math.max(0,Math.cos(q))*1.25+.15,c*am,Math.max(0,-Math.cos(q))*1.25+.15,.05);arms(c*am,.15,-1.2,-c*am,.15,-1.2);set('torso',.22+hv*.008,c*.15,0);hy=Math.abs(Math.cos(q))*.09-.06;rate=26}
      else if(!f.ground){const up=f.vel.y>2;roll=0;pitch=Math.max(-.2,Math.min(.35,fw*.012));if(up){arms(-1.9,.35,-.7,-1.7,.4,-.8);legs(-1.0,1.5,.15,.9,.1);set('torso',.1,0,0)}else{arms(-.9,1.15,-.5,-.8,1.2,-.5);legs(-.5,.75,.1,.5,.16);set('torso',.16,0,0)}if(f.hop>0){f.hop-=dt;if(f.jumps===0)this.spin+=dt*21}rate=18}
      if(s==='dodge'){roll=sd>0?-.5:.5;legs(-.7,1.2,-.3,1.1)}
      if(f.guarding){arms(-1.35,-.42,-1.75,-1.25,-.42,-1.8);set('torso',.28,0,0);set('head',.12);pitch*=.3;hy=-.12}
      if(f.charging){arms(-.15,.62,-.85,-.15,.62,-.85);set('torso',-.12+Math.sin(T*40)*.02,0,0);set('head',-.25);legs(-.15,.4,-.05,.4,.3);hy=-.14}
      if(f.shotT>0){const h=f.arm?'L':'R';set('arm'+h,-1.55-pitch,0,h==='L'?-.1:.1);set('fore'+h,-.05);rate=34}
    }
    else if(s==='rush'){pitch=.5-Math.asin(Math.max(-1,Math.min(1,f.aim.y)))*.8;arms(-.2,.3,-1.9,.75,.35,-1.6);set('head',-.6);legs(-.5,1.1,.35,.4);rate=22}
    else if(s==='strike'){const hitT=f.phase>0,c=f.combo;rate=hitT?48:30;pitch=-Math.asin(Math.max(-1,Math.min(1,f.aim.y)))*.7;
      if(f.wp&&(f.wp.cls==='sword'||f.wp.cls==='staff')&&c<3){if(c===0){hitT?(arms(-.2,.5,-1.2,-1.5,-.7,-.1),set('torso',.18,.8,0)):(arms(-.4,.3,-1.4,-.95,1.35,-.5),set('torso',0,-.8,0));legs(-.55,.5,.45,.3)}else if(c===1){hitT?(arms(.3,.5,-1.2,-1.4,1.15,-.05),set('torso',.14,-.75,0)):(arms(-.4,.3,-1.4,-1.45,-.8,-.7),set('torso',0,.75,0));legs(-.35,.4,.5,.35)}else{hitT?(arms(.4,.4,-.9,-2.75,.12,-.05),set('torso',-.25,.4,0)):(arms(-.5,.3,-1.3,.65,.15,-.15),set('torso',.45,-.35,0));legs(-.6,.7,.4,.5)}}
      else if(c===0){hitT?(arms(-1.62,-.08,-.02,.3,.3,-1.8),set('torso',.18,-.65,0)):(arms(.5,.35,-2.0,-.6,.3,-1.7),set('torso',0,.4,0));legs(-.55,.5,.4,.3)}
      else if(c===1){hitT?(arms(-.4,.3,-1.8,-1.62,-.08,-.02),set('torso',.2,.7,0)):(arms(-.7,.3,-1.5,.6,.35,-2.0),set('torso',0,-.45,0));legs(-.3,.4,.45,.35)}
      else if(c===2){if(big){hitT?(arms(-1.5,-.5,-.3,-1.5,-.5,-.3),set('torso',.45,0,0)):(arms(-1.3,1.2,-.3,-1.3,1.2,-.3),set('torso',-.2,0,0))}else{hitT?(legs(-.1,.25,-1.75,.05),set('torso',-.45,.5,0)):(legs(-.1,.3,-1.2,1.9),set('torso',-.1,.2,0));arms(-.4,.4,-1.5,.2,.6,-1.2)}}
      else{hitT?(arms(-1.0,.3,-.5,-.95,.3,-.45),set('torso',.7,0,0),legs(.5,.4,-.6,.6)):(arms(-2.75,.1,-.7,-2.75,.1,-.7),set('torso',-.42,0,0),legs(.35,1.2,.2,1.3))}}
    else if(s==='grab'){f.phase?(arms(-2.5,.15,-.3,-2.4,.15,-.3),set('torso',-.3,.5,0)):(arms(-1.5,.35,-.3,-1.5,.35,-.3),set('torso',.4,0,0));legs(-.5,.5,.4,.4);rate=26}
    else if(s==='hit'){const w=f.stun>.9?Math.sin(T*7)*.2:0;set('torso',-.38,w,w);set('head',-.45,w,0);arms(.35,.6,-.6,.2,.7,-.5);legs(-.45,.5,-.1,.7);pitch=-.25;rate=36}
    else if(s==='launch'){arms(-1.0,.9,-.4,-1.2,.8,-.5);legs(-.7,.6,-.35,.8,.2);set('torso',-.15);set('head',.25);this.spin+=dt*(f.t<.7?11:5);pitch=-1.2;rate=24}
    else if(s==='ko'){arms(-.5,1.3,-.2,-.4,1.2,-.3);legs(-.15,.2,-.05,.35,.22);set('head',-.2);if(!f.ground)this.spin+=dt*8;else spinTo=0;pitch=-1.5;hy=f.ground?(big?.35:.62):0;rate=12}
    else if(s==='cast'){const ph=f.phase;rate=22;
      if(M==='dash'||M==='release'){if(!ph){arms(-.7,.3,-1.4,.85,.45,-2.0);set('torso',.05,.75,0);set('head',0,-.6,0);legs(-.6,.9,.45,.7,.1);hy=-.22}else if(ph===1){pitch=.95-Math.asin(Math.max(-1,Math.min(1,f.aim.y)));arms(.7,.25,-.4,-2.75,.05,-.02);set('head',-.8);legs(.1,.15,.3,.5,.04);rate=40}else{arms(.5,.5,-1.2,-1.6,0,0);set('torso',.25,.75,0);legs(-.7,.6,.6,.2)}}
      else if(U&&(M==='volley'||M==='whirl'||M==='ring'||M==='drop'||M==='evolve')){const up=t<.9;arms(up?-2.9:-.6,.35,-.25,up?-2.9:-.6,.35,-.25);set('torso',up?-.25:.4);set('head',up?-.4:.2);legs(-.2,.4,.2,.4,.2)}
      else if(M==='volley'||M==='shell'){const k=Math.sin(T*30)*.1;arms(-1.55+k,-.12,-.05,-1.55-k,-.12,-.05);set('torso',.12);legs(-.5,.5,.4,.4)}
      else if(M==='beam'){if(ph){arms(-1.6,-.2,-.05,-1.6,-.2,-.05);set('torso',.22+Math.sin(T*50)*.015);legs(-.6,.6,.55,.3);rate=36}else{arms(.35,.2,-1.4,.5,.35,-1.7);set('torso',.05,.7,0);set('head',0,-.6,0);legs(-.5,.8,.4,.5)}}
      else if(M==='counter'){if(ph===2){arms(.4,.6,-1,-1.6,0,0);set('torso',.2,.8,0)}else{arms(-1.5,-.5,-.9,-1.0,.7,-.5);set('torso',0,-.7,0);set('head',0,.6,0)}legs(-.2,.4,.3,.6,.2)}
      else if(M==='upper'){ph===2?(arms(-2.9,.1,-.2,-2.9,.1,-.2),legs(.4,1.2,.3,1.2)):ph===1?(arms(.3,.4,-1,-2.95,0,-.1),set('torso',-.2,.6,0),legs(-.2,.3,.2,.8)):(arms(-.4,.3,-1.7,.7,.2,-1.5),set('torso',.6,-.4,0),legs(-.9,1.3,.2,1.2))}
      else if(M==='ambush'){ph===2?(arms(-2.7,.2,-.2,-1.2,.4,-.8),set('torso',-.1,.6,0),legs(-.4,.8,.3,.5),rate=40):(arms(-.5,-.3,-2,-.5,-.3,-2),set('torso',.7),legs(-1.1,1.8,-1,1.8),hy=-.5)}
      else if(M==='pull'){ph?(arms(-.4,.3,-1.4,ph===2?-.7:-1.6,.1,ph===2?-1.7:-.05),set('torso',.15,ph===2?-.5:.6,0)):(arms(-.8,.3,-1.0,.6,1.1,-.6),set('torso',0,-.8,0));legs(-.5,.5,.4,.4,.14)}
      else if(M==='erupt'){ph?(arms(-.9,.3,-.3,-.9,.3,-.3),set('torso',.75),legs(-.9,1.4,.1,1.2),hy=-.35):(arms(-2.8,.2,-.3,-2.8,.2,-.3),set('torso',-.3),legs(-.2,.4,.2,.4))}
      else if(M==='whirl'){const k=T*14;arms(-1.4+Math.sin(k)*.4,.3+Math.cos(k)*.3,-.4,-1.4-Math.sin(k)*.4,.3-Math.cos(k)*.3,-.4);legs(-.3,.4,.3,.4,.2)}
      else{const o=ph?1:0;arms(o?-1.2:-1.4,o?1.3:-.4,o?-.1:-1.8,o?-1.2:-1.4,o?1.3:-.4,o?-.1:-1.8);set('torso',o?-.25:.35);legs(-.35,.6,.1,.6,.22);hy=-.12}
      if(!f.ground&&ph!==1)hy+=.05}
    if(this.def.four){const L=P.legL||[0,0,0],Q=P.legR||[0,0,0],bite=s==='strike'||s==='rush'?(f.phase>0?.5:-.3):0;P.armL=[Q[0]*.9,0,.04];P.armR=[L[0]*.9,0,-.04];P.foreL=[-Math.abs(Q[0])*.6];P.foreR=[-Math.abs(L[0])*.6];P.torso=[bite*.35,0,0];P.head=[bite*.5+b*.03,Math.sin(T*1.3)*.12,0];for(const k of['foreL','foreR'])P[k]=[P[k][0],0,0];pitch*=.25;hy=Math.min(hy,0)*.4}
    // blend toward the pose
    const kk=1-Math.exp(-rate*dt);for(const n in this.j){const c=this.cur[n],p=P[n],g=this.j[n];if(!p)continue;for(let i=0;i<3;i++)c[i]+=(p[i]-c[i])*kk;g.rotation.set(c[0],c[1],c[2])}
    this.hy+=(hy-this.hy)*kk;this.pitch+=(pitch-this.pitch)*(1-Math.exp(-Math.min(rate,16)*dt));this.roll+=(roll-this.roll)*(1-Math.exp(-9*dt));
    if(s!=='launch'&&s!=='ko'||spinTo===0){this.spin=Math.atan2(Math.sin(this.spin),Math.cos(this.spin));this.spin*=Math.exp(-14*dt)}
    this.tilt.rotation.set(this.pitch-this.spin,0,this.roll);const sh=f.stopT>0?.09:0;
    this.root.position.set(f.pos.x+(Math.random()-.5)*sh,f.pos.y+this.hy+(f.lift||0),f.pos.z+(Math.random()-.5)*sh);this.root.rotation.y=f.yaw;
    const sp=f.vel.length(),dg=Math.min(1,sp/28);this.root.visible=!f.hidden&&!this.off;const ev=f.evo>0?1.38:1;this.ev=(this.ev||1)+(ev-(this.ev||1))*Math.min(1,dt*6);this.root.scale.setScalar(this.ev);
    this.sway.forEach((n,i)=>{const g=this.j[n],one=n.endsWith('1');g.rotation.x+=((one?.12+dg*1.15-Math.max(0,this.pitch)*.55:dg*.18)+Math.sin(T*(3+dg*8)-i*.9)*(.05+dg*.09)-g.rotation.x)*Math.min(1,dt*9);g.rotation.z=Math.sin(T*2.1+i*.5)*.05});
    for(const n of this.spins)this.j[n].rotation.z+=dt*(1+(f.pas||0)*.05+sp*.05);
    if(this.j.kite){this.j.kite.rotation.set(.12+Math.sin(T*2)*.05+dg*.35,0,Math.sin(T*1.6)*.06);for(let i=1;i<=5;i++){const g=this.j['ktail'+i];g.rotation.x=dg*.22+Math.sin(T*(5+dg*9)-i)*(.12+dg*.1);g.rotation.z=Math.sin(T*3.4-i*.9)*.16}}
    if(this.j.wheel){this.wv=(this.wv||0)+((1.2+f.pas*.16+sp*.06)-(this.wv||0))*Math.min(1,dt*4);this.j.wheel.rotation.z+=this.wv*dt*2.2;
      const drag=Math.min(1,sp/26);for(let i=1;i<=5;i++){const g=this.j['tail'+i],dn=i===1?-1.15:-.09;g.rotation.x+=((dn*(1-drag)-Math.max(0,this.pitch)*(i===1?.75:0))+Math.sin(T*(4+drag*9)-i*.9)*(.07+drag*.09)-g.rotation.x)*Math.min(1,dt*10);g.rotation.y=Math.sin(T*3-i*.8)*(.05+drag*.1)}}
    if(this.j.clapper){const w=s==='hit'||s==='launch'?.8:s==='strike'?.5:.12;this.j.clapper.rotation.set(Math.sin(T*9)*w,0,Math.cos(T*7)*w*.6)}
    if(this.j.anchor)this.j.anchor.visible=!(M==='pull'&&f.phase>0);
    const fl=f.flash>0?1:f.brace>0?.22:0;const tn=f.fade?[.3*f.fade,.12*f.fade,.5*f.fade]:[0,0,0];this.mat.emissive.setRGB(fl*.9+tn[0],fl*.75+tn[1],fl*.6+tn[2]);const g=.85+.15*Math.sin(T*6)+(f.pas||0)*.008;this.glow.color.setScalar(g*GLOWUP);
  }
}
