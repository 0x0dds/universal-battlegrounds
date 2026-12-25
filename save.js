// Progress: kept in this browser, and copied to the signed-in player's private space when there is one.
import {rankOf,OUTFITS,LINES,GRAFTS,START_MOJO,clamp} from './data.js';
const KEY='bg-axel-1',STEPS=['wake','house','yard','street','usher','ligaria'],num=(v,a,b)=>clamp(+v||0,a,b),hex=(v,d)=>/^[0-9a-f]{6}$/.test(v)?v:d,strs=(v,n)=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'))].slice(0,n):[];
export const fresh=()=>({v:2,at:0,step:'wake',hs:0,line:null,path:null,grafts:[],off:[],keys:[],flags:[],items:{granola:0,tea:0,spark:0,thunder:0,swift:0},got:[],burst:false,dmg:0,kos:0,time:0,mojo:START_MOJO,motes:[],outfit:0,skin:OUTFITS[0].skin,hair:OUTFITS[0].hair,found:[],falls:0,wave:0,sound:true,look:'full',sec:null,opt:{speed:1,wait:false,big:false,trail:true}});
function clean(d){const o=fresh();if(!d||typeof d!=='object')return o;if(STEPS.includes(d.step))o.step=d.step;if(['hollow','done'].includes(d.step)){o.step='ligaria';if(d.step==='done')o.flags=['hollow'];o.keys=['pack','nav'];o.burst=true}
  if(d.v>1){o.keys=strs(d.keys,9);o.flags=strs(d.flags,160);o.got=strs(d.got,300);o.burst=!!d.burst;o.kos=num(d.kos,0,1e6);o.time=num(d.time,0,1e8);for(const k in o.items)o.items[k]=num(d.items?.[k],0,99)|0}const L={bow:'staff',pair:'gun'}[d.line]||d.line;if(LINES[L])o.line=L;if(LINES[L]?.paths?.[d.path])o.path=d.path;for(const k of['grafts','off'])if(Array.isArray(d[k]))o[k]=[...new Set(d[k].filter(x=>GRAFTS[x]))];o.hs=num(d.hs,0,7)|0;o.dmg=num(d.dmg,0,1e8);o.mojo=num(d.mojo,START_MOJO,1e6);o.outfit=num(d.outfit,0,OUTFITS.length-1)|0;o.skin=hex(d.skin,o.skin);o.hair=hex(d.hair,o.hair);o.falls=num(d.falls,0,1e5);o.wave=num(d.wave,0,1e4);o.at=num(d.at,0,1e15);
  if(Array.isArray(d.found))o.found=d.found.filter(x=>typeof x==='string').slice(0,400);if(Array.isArray(d.motes))o.motes=d.motes.filter(Number.isInteger).slice(0,40);o.sound=d.sound!==false;if(['covey','market','orchard','wilds','lull','home'].includes(d.sec))o.sec=d.sec;if(d.look==='clean')o.look='clean';if(d.opt&&typeof d.opt==='object')o.opt={speed:num(d.opt.speed,.5,9)||1,wait:!!d.opt.wait,big:!!d.opt.big,trail:d.opt.trail!==false};if(!o.line&&o.step!=='wake')o.step='wake';return o}
// three saves. The first keeps the old name, so games started before there were three still load
export const SLOTS=[1,2,3];
const keyOf=n=>n===1?KEY:KEY+':'+n,SET='bg-axel-set',read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},copy=d=>JSON.parse(JSON.stringify(d));
const norm=d=>!d||typeof d!=='object'?null:d.gone?{gone:true,at:num(d.at,0,1e15)}:clean(d);
export const used=d=>!!d&&!d.gone&&(d.step!=='wake'||d.found.length>0||d.flags.length>0);
const all={};for(const n of SLOTS)all[n]=norm(read(keyOf(n)));
export const peek=n=>n===slot&&used(save)?save:used(all[n])?all[n]:null;
export const latest=()=>SLOTS.filter(n=>used(all[n])).sort((a,b)=>all[b].at-all[a].at)[0]||0;
export let slot=latest()||1;
// sound, look and text settings belong to the player, not to one save
const own=d=>{const c=clean(d);return{sound:c.sound,look:c.look,opt:c.opt}};let set=read(SET);const hadSet=!!set;set=own(set||all[slot]);
const fill=n=>Object.assign(save,fresh(),used(all[n])?copy(all[n]):{},copy(set));
export const save=fresh();fill(slot);
let started=false;export const begin=()=>started=true;
const docs={},wait={};const push=async n=>{clearTimeout(wait[n]);delete wait[n];try{await docs[n]?.set(copy(all[n]))}catch{}};
const put=n=>{write(keyOf(n),all[n]);clearTimeout(wait[n]);wait[n]=setTimeout(()=>push(n),1500)};
export function store(){storeSet();if(!started)return;save.at=Date.now();all[slot]=copy(save);put(slot)}
export function storeSet(){set=own(save);write(SET,set)}
export function pick(n){slot=n;fill(n)}
export function newGame(n){all[n]=null;slot=n;fill(n)}
export function erase(n){all[n]={gone:true,at:Date.now()};put(n);if(n===slot)pick(latest()||n)}
// a weapon only wakes up once the Usher has been beaten
export const rk=(d=save)=>d.flags.includes('hollow')?rankOf(d.dmg):1;
export const flag=f=>{if(!save.flags.includes(f)){save.flags.push(f);store()}};
// signed in on claude.ai: whichever copy of a save is newer wins
export async function sync(changed){try{const[db,user]=await Promise.all([window.claude?.use('db'),window.claude?.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;let hit=false;await Promise.all(SLOTS.map(async n=>{try{const d=db.doc('data/users/'+id+'/axel'+(n>1?n:'')),s=await d.get();if(s.metadata?.fromCache)return;if(s.exists){const r=norm(s.data());if(r&&r.at>(all[n]?.at||0)&&!started){all[n]=r;write(keyOf(n),r);hit=true}}docs[n]=d}catch{}}));if(hit&&!started){const n=latest();if(!hadSet&&n)set=own(all[n]);pick(n||1);changed()}}catch{}}
