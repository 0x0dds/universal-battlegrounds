// Finding the way: a walkable grid of each place, routes across it, the guide lights on the ground, and the map in the menu.
import * as THREE from 'three';
const PI=Math.PI,H=Math.hypot;
// which places lead to which, so the Wayfinder can send you through the right door
export const ROADS={wilds:['market','orchard','hollow','pit','covey','lull'],market:['wilds','orchard','pit'],orchard:['wilds'],covey:['wilds','house'],lull:['wilds','home'],home:['lull'],pit:['wilds'],hollow:['wilds'],house:['covey']};
export function hop(from,to){if(from===to||!ROADS[from])return null;const seen={[from]:null},q=[from];while(q.length){const a=q.shift();for(const b of ROADS[a]||[])if(!(b in seen)){seen[b]=a;if(b===to){let c=b;while(seen[c]!==from)c=seen[c];return c}q.push(b)}}return null}

export class Grid{
  constructor(st){const L=st.rects||[{cx:0,...st.rect}],x0=Math.min(...L.map(r=>r.cx-r.hx)),x1=Math.max(...L.map(r=>r.cx+r.hx)),z0=Math.min(...L.map(r=>r.z0)),z1=Math.max(...L.map(r=>r.z1));
    const c=this.c=(x1-x0)*(z1-z0)>12000?2:(st.rad||.8)<.5?.5:1,w=this.w=Math.ceil((x1-x0)/c),h=this.h=Math.ceil((z1-z0)/c);this.x0=x0;this.z0=z0;this.ok=new Uint8Array(w*h);this.solid=[];
    const fill=(a,b,d,e,v)=>{for(let j=Math.max(0,Math.ceil((d-z0)/c-.5));j<h&&z0+(j+.5)*c<=e;j++)for(let i=Math.max(0,Math.ceil((a-x0)/c-.5));i<w&&x0+(i+.5)*c<=b;i++)this.ok[j*w+i]=v};
    for(const r of L)fill(r.cx-r.hx,r.cx+r.hx,r.z0,r.z1,1);const m=(st.rad||.8)*.9;for(const b of st.boxes||[])if((b.h??9)>.7&&!b.soft){fill(b.x-b.hx-m,b.x+b.hx+m,b.z-b.hz-m,b.z+b.hz+m,0);this.solid.push(b)}
    this.edge=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(this.ok[j*w+i])for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,q=j+b;if(p<0||q<0||p>=w||q>=h||!this.ok[q*w+p]){this.edge[j*w+i]=1;break}}}
  near(x,z){const{w,h,c}=this,i=Math.floor((x-this.x0)/c),j=Math.floor((z-this.z0)/c);let best=-1,d=1e9;for(let r=0;r<=14&&best<0;r++)for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;const p=i+a,q=j+b;if(p<0||q<0||p>=w||q>=h||!this.ok[q*w+p])continue;const e=a*a+b*b;if(e<d){d=e;best=q*w+p}}return best}
  // how far every spot is from a target, walking
  field(x,z){const{w,h,c}=this,D=new Float32Array(w*h).fill(1e9),s=this.near(x,z);if(s<0)return D;const B=[[s]];D[s]=0;   // bucketed Dijkstra
    for(let k=0;k<B.length;k++)for(let n=0;n<(B[k]?.length||0);n++){const u=B[k][n];if((D[u]/c*2|0)<k)continue;const i=u%w,j=u/w|0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b)continue;const p=i+a,q=j+b;if(p<0||q<0||p>=w||q>=h)continue;const v=q*w+p;if(!this.ok[v]||a&&b&&(!this.ok[j*w+p]||!this.ok[q*w+i]))continue;const e=D[u]+c*(a&&b?1.414:1)*(this.edge[v]?1.6:1);if(e<D[v]-.001){D[v]=e;const t=e/c*2|0;(B[t]??=[]).push(v)}}}return D}
  path(D,x,z,len){const{w,h,c}=this,out=[];let u=this.near(x,z);if(u<0||D[u]>1e8)return out;let L=0;while(L<len&&D[u]>0){const i=u%w,j=u/w|0;let v=u,d=D[u];for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const p=i+a,q=j+b;if(p<0||q<0||p>=w||q>=h)continue;const n=q*w+p;if(a&&b&&(!this.ok[j*w+p]||!this.ok[q*w+i]))continue;if(D[n]<d){d=D[n];v=n}}if(v===u)break;u=v;L+=c;out.push([this.x0+(u%w+.5)*c,this.z0+((u/w|0)+.5)*c])}
    for(let k=0;k<2;k++)for(let i=1;i<out.length-1;i++)out[i]=[(out[i-1][0]+out[i][0]*2+out[i+1][0])/4,(out[i-1][1]+out[i][1]*2+out[i+1][1])/4];return out}
  dist(D,x,z){const u=this.near(x,z);return u<0?1e9:D[u]}
}

// green lights on the ground that run toward where you are going, and a tall light standing on the spot
export class Guide{
  constructor(scene){const s=new THREE.Shape();s.moveTo(0,.62);s.lineTo(.5,-.02);s.lineTo(.5,-.42);s.lineTo(0,.2);s.lineTo(-.5,-.42);s.lineTo(-.5,-.02);const g=new THREE.ShapeGeometry(s);g.rotateX(-PI/2);g.rotateY(PI);
    this.n=12;this.arrows=[...Array(this.n)].map(()=>{const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x6dffc4,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.visible=false;m.renderOrder=3;scene.add(m);return m});
    const c=new THREE.CylinderGeometry(.55,.55,44,12,1,true);c.translate(0,22,0);this.beam=new THREE.Mesh(c,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{a:{value:0}},vertexShader:'varying float h;void main(){h=position.y/44.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform float a;void main(){float f=(1.-h)*(1.-h);gl_FragColor=vec4(vec3(1.,.74,.3)*f*a,f*a);}'}));this.beam.visible=false;scene.add(this.beam)}
  hide(){this.arrows.forEach(m=>m.visible=false);this.beam.visible=false}
  show(path,t,goal,d){const gap=2.6,L=[0];for(let i=1;i<path.length;i++)L.push(L[i-1]+H(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));const end=L[L.length-1]||0;let k=1;
    this.arrows.forEach((m,i)=>{const s=1.4+(i+(t*.9)%1)*gap;if(s>end-.6||path.length<2){m.visible=false;return}while(k<L.length-1&&L[k]<s)k++;const u=(s-L[k-1])/((L[k]-L[k-1])||1),a=path[k-1],b=path[k];m.visible=true;m.position.set(a[0]+(b[0]-a[0])*u,.13,a[1]+(b[1]-a[1])*u);m.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);m.material.opacity=.62*Math.min(1,(s-1.2)/3)*Math.min(1,(this.n*gap-s)/8)});
    const on=goal&&d>9;this.beam.visible=!!on;if(on){this.beam.position.set(goal.x,0,goal.z);const k=Math.min(1.7,.7+d*.012);this.beam.scale.set(k,1,k);this.beam.material.uniforms.a.value=Math.min(1,(d-9)/8)*(.4+.06*Math.sin(t*2.4))}}
}

// the map: north is up, you are the arrow
export function drawMap(cv,grid,o){const box=cv.parentElement.getBoundingClientRect(),W=box.width,Hh=Math.min(Math.max(220,o.max||420),W*1.1),dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=Hh*dpr;cv.style.height=Hh+'px';const g=cv.getContext('2d');g.scale(dpr,dpr);
  const gw=grid.w*grid.c,gh=grid.h*grid.c,k=Math.min((W-70)/gw,(Hh-56)/gh),ox=(W-gw*k)/2,oy=(Hh-gh*k)/2,X=x=>ox+(x-grid.x0)*k,Y=z=>oy+(z-grid.z0)*k,q=grid.c*k+.6;
  g.fillStyle='#120c20';g.fillRect(0,0,W,Hh);g.fillStyle='#4a3b74';for(let j=0;j<grid.h;j++)for(let i=0;i<grid.w;i++)if(grid.ok[j*grid.w+i])g.fillRect(ox+i*grid.c*k,oy+j*grid.c*k,q,q);
  g.fillStyle='#2b2148';for(const b of grid.solid)g.fillRect(X(b.x-b.hx),Y(b.z-b.hz),Math.max(1.5,b.hx*2*k),Math.max(1.5,b.hz*2*k));
  if(o.path?.length>1){g.strokeStyle='#6dffc4';g.lineWidth=3;g.setLineDash([2,7]);g.lineCap='round';g.beginPath();g.moveTo(X(o.me.x),Y(o.me.z));for(const[a,b]of o.path)g.lineTo(X(a),Y(b));g.stroke();g.setLineDash([])}
  const used=[],font=w=>`${w} 15px "Alegreya Sans",sans-serif`,hit=r=>used.some(u=>r[0]<u[2]&&r[2]>u[0]&&r[1]<u[3]&&r[3]>u[1])||r[0]<4||r[2]>W-4||r[1]<2||r[3]>Hh-2;const mx=X(o.me.x),my=Y(o.me.z);used.push([mx-11,my-11,mx+11,my+11]);
  const P=[...o.pins].sort((a,b)=>!!b.main-!!a.main);for(const p of P){const x=X(p.x),y=Y(p.z);used.push([x-6,y-6,x+6,y+6])}
  for(const p of P){const x=X(p.x),y=Y(p.z),r=p.main?8:5;g.save();g.translate(x,y);g.rotate(PI/4);g.fillStyle=p.main?'#f0bf4c':p.who?'#6dffc4':'#cbbde6';g.fillRect(-r,-r,r*2,r*2);g.restore();
    g.font=font(p.main?800:700);const w=g.measureText(p.name).width;for(const[a,b]of[[-w/2,r+6],[-w/2,-r-22],[r+7,-8],[-w-r-7,-8],[-w/2,r+22]]){const R=[x+a-3,y+b,x+a+w+3,y+b+17];if(hit(R))continue;used.push(R);g.fillStyle='#120c20cc';g.fillRect(R[0],R[1],w+6,17);g.fillStyle=p.main?'#f0bf4c':'#f3e7cf';g.textBaseline='top';g.fillText(p.name,x+a,y+b);break}}
  g.save();g.translate(mx,my);g.rotate(PI-o.yaw);g.fillStyle='#fff';g.strokeStyle='#120c20';g.lineWidth=2;g.beginPath();g.moveTo(0,-11);g.lineTo(8,9);g.lineTo(0,4);g.lineTo(-8,9);g.closePath();g.fill();g.stroke();g.restore();
  g.fillStyle='#fff9';g.font=font(800);g.textBaseline='top';g.fillText('N',W-22,8)}

// coloured marks that float over the things and people worth your time
export class Marks{
  constructor(scene,KINDS){const draw=(css,bang)=>{const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.translate(48,48);g.save();g.rotate(PI/4);g.fillStyle='#120c20';g.fillRect(-29,-29,58,58);g.fillStyle=css;g.fillRect(-22,-22,44,44);g.restore();if(bang){g.fillStyle='#120c20';g.fillRect(-4.5,-18,9,21);g.fillRect(-4.5,8,9,9)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false})};
    this.m={task:draw(KINDS.key.css,true)};for(const k in KINDS)this.m[k]=draw(KINDS[k].css);this.s=[...Array(16)].map(()=>{const q=new THREE.Sprite(this.m.task);q.visible=false;q.renderOrder=4;scene.add(q);return q})}
  show(L=[],t,p){this.s.forEach((q,i)=>{const o=L[i];q.visible=!!o;if(!o)return;q.material=this.m[o.k];q.position.set(o.x,o.y+Math.sin(t*2.6+i)*.09,o.z);q.scale.setScalar((o.k==='task'?.95:.5)*(p?Math.min(1,Math.max(.4,H(o.x-p.x,o.z-p.z)/8)):1))})}
}
