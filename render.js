// How the game looks: dark storybook ink over cinematic light. 
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
export class View{
  constructor(canvas,scene,cam){
    const R=this.R=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.toneMapping=THREE.NoToneMapping;
    this.cam=cam;this.q=1;this.slow=0;this.comp=new EffectComposer(R,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}));
    this.bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.38,.6,1.0);
    this.fin=new ShaderPass({uniforms:{tDiffuse:{value:null},res:{value:new THREE.Vector2()},t:{value:0},px:{value:1},hurt:{value:0},lid:{value:0},gray:{value:0},mem:{value:0},white:{value:0},hatch:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 res;uniform float t,px,hurt,lid,gray,hatch,mem,white;
      vec3 S(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      vec3 A(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 q=u*res/px;vec3 c=texture2D(tDiffuse,u).rgb;float hot=smoothstep(1.,1.6,max(c.r,max(c.g,c.b)));
      c=S(A(c*.72));float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,mix(.86,1.14,hot));c*=mix(vec3(.86,.93,1.1),vec3(1.07,1.,.89),smoothstep(.08,.7,l));
      float w=n(q*.05)*3.,a=abs(fract((q.x+q.y+w)/6.)-.5)*2.,b=abs(fract((q.x-q.y+w)/6.)-.5)*2.;float ink=smoothstep(.62,.82,a)*smoothstep(.33,.13,l)*.5+smoothstep(.66,.86,b)*smoothstep(.17,.05,l)*.45;c=mix(c,vec3(.035,.02,.07),ink*(1.-hot)*hatch);
      c*=.96+.06*n(q*.8);c+=(h(q+fract(t)*91.)-.5)*.022;float d=length((u-.5)*vec2(1.1,1.));c*=mix(.42,1.,smoothstep(1.2,.36,d));
      c=mix(c,vec3(.75,.05,.12),hurt*smoothstep(.3,.95,d));c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.8,.8,1.),gray);
      if(mem>0.){float m=dot(c,vec3(.3,.55,.15));vec3 k=mix(vec3(.085,.05,.14),vec3(1.02,.88,.66),smoothstep(.02,.86,m));k=mix(k,c*1.08,.34);k+=vec3(.5,.4,.3)*smoothstep(.45,.8,d)*.3;k*=.965+.035*sin(t*13.+sin(t*5.)*3.);float s1=h(vec2(floor(t*9.),3.));k+=step(.93,h(vec2(floor(t*9.),7.)))*smoothstep(.0016,.0,abs(u.x-s1))*.22;c=mix(c,k,mem);}
      c=mix(c,vec3(1.,.95,.84),white*white);
      float e=abs(u.y-.5)*2.,o=1.-lid;c*=lid>0.?smoothstep(o*1.25+.02-.18*pow(abs(u.x-.5)*2.,2.),o*1.25-.25,e):1.;gl_FragColor=vec4(c,1.);}`});
    this.comp.addPass(new RenderPass(scene,cam));this.comp.addPass(this.bloom);this.comp.addPass(this.fin);this.size()}
  size(){const W=this.W=innerWidth,H=this.H=innerHeight,d=Math.min(devicePixelRatio||1,1.6)*this.q;this.R.setPixelRatio(d);this.R.setSize(W,H,false);this.comp.setPixelRatio(d);this.comp.setSize(W,H);this.bloom.setSize(W*d*.5,H*d*.5);this.fin.uniforms.res.value.set(W*d,H*d);this.fin.uniforms.px.value=Math.max(.8,d);this.cam.aspect=W/H;this.cam.updateProjectionMatrix()}
  // if the machine can't keep up, draw fewer pixels, then drop the glow
  pace(dt){if(dt>.2)return;this.avg=(this.avg||.016)*.97+dt*.03;if((this.slow+=dt)<2.5)return;if(this.avg>.027&&this.low!==true){this.slow=0;if(this.q>.55){this.q*=.8;this.size()}else{this.low=true;this.bloom.enabled=false}}}
  draw(t){this.fin.uniforms.t.value=t;this.comp.render()}
}
