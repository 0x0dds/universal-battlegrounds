// Progress: kept in this browser, and copied to the signed-in player's private space when there is one.
import {rankOf,OUTFITS,LINES,GRAFTS,START_MOJO,clamp} from './data.js';
const KEY='bg-axel-1',STEPS=['wake','house','yard','street','usher','ligaria'],num=(v,a,b)=>clamp(+v||0,a,b),hex=(v,d)=>/^[0-9a-f]{6}$/.test(v)?v:d,strs=(v,n)=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'))].slice(0,n):[];
export const fresh=()=>({v:2,at:0,step:'wake',hs:0,line:null,path:null,grafts:[],off:[],keys:[],flags:[],items:{granola:0,tea:0,spark:0},got:[],burst:false,dmg:0,kos:0,time:0,mojo:START_MOJO,motes:[],outfit:0,skin:OUTFITS[0].skin,hair:OUTFITS[0].hair,found:[],falls:0,wave:0,sound:true,look:'full',sec:null});
function clean(d){const o=fresh();if(!d||typeof d!=='object')return o;if(STEPS.includes(d.step))o.step=d.step;if(['hollow','done'].includes(d.step)){o.step='ligaria';if(d.step==='done')o.flags=['hollow'];o.keys=['pack','nav'];o.burst=true}
  if(d.v>1){o.keys=strs(d.keys,9);o.flags=strs(d.flags,60);o.got=strs(d.got,300);o.burst=!!d.burst;o.kos=num(d.kos,0,1e6);o.time=num(d.time,0,1e8);for(const k in o.items)o.items[k]=num(d.items?.[k],0,99)|0}const L={bow:'staff',pair:'gun'}[d.line]||d.line;if(LINES[L])o.line=L;if(LINES[L]?.paths?.[d.path])o.path=d.path;for(const k of['grafts','off'])if(Array.isArray(d[k]))o[k]=[...new Set(d[k].filter(x=>GRAFTS[x]))];o.hs=num(d.hs,0,7)|0;o.dmg=num(d.dmg,0,1e8);o.mojo=num(d.mojo,START_MOJO,1e6);o.outfit=num(d.outfit,0,OUTFITS.length-1)|0;o.skin=hex(d.skin,o.skin);o.hair=hex(d.hair,o.hair);o.falls=num(d.falls,0,1e5);o.wave=num(d.wave,0,1e4);o.at=num(d.at,0,1e15);
  if(Array.isArray(d.found))o.found=d.found.filter(x=>typeof x==='string').slice(0,400);if(Array.isArray(d.motes))o.motes=d.motes.filter(Number.isInteger).slice(0,40);o.sound=d.sound!==false;if(['covey','market','orchard','wilds'].includes(d.sec))o.sec=d.sec;if(d.look==='clean')o.look='clean';if(!o.line&&o.step!=='wake')o.step='wake';return o}
export let save=fresh();try{save=clean(JSON.parse(localStorage.getItem(KEY)))}catch{}
let started=false;export const begin=()=>started=true;
let doc=null,timer=0;const push=async()=>{try{await doc?.set(JSON.parse(JSON.stringify(save)))}catch{}};
export function store(){save.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}clearTimeout(timer);timer=setTimeout(push,1500)}
// a weapon only wakes up once the Usher has been beaten
export const rk=()=>save.flags.includes('hollow')?rankOf(save.dmg):1;
export const flag=f=>{if(!save.flags.includes(f)){save.flags.push(f);store()}};
export function restart(){Object.assign(save,fresh(),{sound:save.sound,look:save.look,outfit:save.outfit,skin:save.skin,hair:save.hair});store()}
export async function sync(changed){try{const[db,user]=await Promise.all([window.claude?.use('db'),window.claude?.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const d=db.doc('data/users/'+id+'/axel'),s=await d.get();if(s.metadata?.fromCache)return;if(s.exists){const r=clean(s.data());if(r.at>save.at&&!started){Object.assign(save,r);changed()}}doc=d}catch{}}
