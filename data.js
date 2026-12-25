// Everything you would tune: the hero, weapons, powers, enemies, outfits and the script.
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// ---- Mojo: the one strength gauge everything in Battleground is measured by
export const START_MOJO=10;
export const edge=(a,b)=>clamp(Math.sqrt(a/b),.6,1.7);              // how much a Mojo gap changes damage
export const RANKS=['Basic','Experienced','Mastered','Legendary'];
export const RANK_AT=[0,5000,25000,80000];                          // total damage dealt with the weapon
export const rankOf=dmg=>RANK_AT.filter(n=>dmg>=n).length;           // 1 to 4
// the elemental chain: each one beats the next
export const ELEMENTS={ember:{name:'Ember',beats:'frost',col:0xff7a2a,css:'#ff8a3c'},frost:{name:'Frost',beats:'storm',col:0x8fe6ff,css:'#8fe6ff'},storm:{name:'Storm',beats:'ember',col:0xc79bff,css:'#c79bff'}};
export const GOOD=1.5,BAD=.65;

const S0=(Power,Defense,Speed,Energy)=>({Power,Defense,Speed,Energy});
// type = how a power behaves (see the c_ functions in sim.js)
export const MOVES={
  burst:{type:'ring',name:'Mojo Burst',cost:40,dmg:120,max:9,sp:36,text:'Lets your Mojo out in every direction.'},
  // Vanguard: ember
  flare:{type:'dash',name:'Flare Rush',cost:26,dmg:150,sp:92,text:'Cut straight through on a line of fire.'},
  riposte:{type:'counter',name:'Riposte',cost:20,dmg:120,text:'A short stance that turns their hit back on them.'},
  sparks:{type:'volley',name:'Ember Fan',cost:24,dmg:30,n:6,gap:.05,spread:.5,sp:54,home:6,shot:'lamp',text:'Six homing coals off the edge of the blade.'},
  fissure:{type:'erupt',name:'Cinder Line',cost:34,dmg:60,r:4.4,n:3,text:'Three bursts of flame chase them across the ground.'},
  snuff:{type:'ambush',name:'Snuff Out',cost:26,dmg:150,text:'Vanish, then strike from behind.'},
  slip:{type:'buff',stat:'slip',dur:9,name:'Quiet Feet',cost:28,text:'Nine seconds of faster steps and harder hits.'},
  sunfall:{type:'release',ult:true,name:'Sunfall',dmg:420,text:'The whole blade goes white. Then one swing.'},
  afterdark:{type:'volley',ult:true,name:'After Dark',dmg:20,n:24,gap:.04,spread:1.3,sp:60,home:8,wind:.95,shot:'star',text:'The lights go out. Everyone else finds out why.'},
  // Warlock: frost
  orb:{type:'shell',name:'Hex Orb',cost:16,dmg:72,n:1,sp:34,home:2.6,shot:'hexorb',text:'A slow, heavy ball of bad luck.'},
  shards:{type:'volley',name:'Splinter Volley',cost:24,dmg:28,n:7,gap:.06,spread:.5,sp:56,home:6,shot:'shard',text:'Seven homing shards of ice.'},
  whiteout:{type:'whirl',name:'Whiteout',cost:34,dmg:13,r:12,life:3,text:'A small blizzard that drags them in.'},
  rimedash:{type:'dash',name:'Rime Step',cost:26,dmg:155,sp:90,text:'Slide through them on a sheet of ice.'},
  zero:{type:'beam',ult:true,name:'Absolute Zero',dmg:34,len:70,dur:1.5,w:2.4,wind:.95,text:'A beam so cold it hums.'},
  // Necromancer: storm
  rattle:{type:'summon',what:'rattle',n:1,name:'Raise Rattle',cost:26,text:'One small skeleton. Armed with a spoon.'},
  hounds:{type:'summon',what:'fetch',n:2,name:'Good Dogs',cost:38,text:'Two grave hounds. They already like you.'},
  knight:{type:'summon',what:'alas',n:1,name:'Sir Alas',cost:52,text:'A very large, very dead knight who is happy to be asked.'},
  graveyard:{type:'summon',ult:true,what:'all',n:1,name:'The Whole Graveyard',text:'Everybody up.'},
  // the Game Master’s staff
  lunge:{type:'dash',name:'Rust Lunge',cost:45,dmg:85,sp:58,text:''},
  charge:{type:'dash',name:'Doorkeeper’s Charge',cost:34,dmg:120,sp:66,text:''},
  candles:{type:'erupt',name:'Candlefall',cost:34,dmg:62,r:4.2,n:3,text:''},
  sweep:{type:'ring',name:'Lantern Sweep',cost:36,dmg:85,max:10,sp:24,wind:.6,text:''}};
export const LEVELS={};

// ---- three starters, one briefcase. Nobody tells you the element until the weapon wakes up.
// Q is the basic attack. `second` is what E does. `paths` are offered when the weapon first wakes up.
const W=(name,o)=>({name,dual:false,...o});
const wave=(sp,life,r)=>({sp,life,r,fx:'wave'});
export const LINES={
  blade:{cls:'Vanguard',el:'ember',plain:'Old Blade',about:'Heavy, chipped and honest. Does a bit of everything.',how:'The all-rounder',why:'You walk in first.',second:'Cutting wave',
    paths:{spell:{name:'Spellblade',text:'Half swordsman, half mage. Your sword starts throwing fire.',moves:['sparks','fissure'],ult:'sunfall'},sword:{name:'Bladesworn',text:'A pure swordsman. Faster, harder, and you can turn a hit around.',moves:['flare','riposte'],ult:'sunfall',melee:1.15},night:{name:'Nightstep',text:'Stealth. Vanish, then arrive behind them.',moves:['snuff','slip'],ult:'afterdark'}},ranks:[
    W('Old Blade',{cls:'sword',melee:1.2,reach:4.1,shot:20,cd:.5,cost:6,...wave(32,.42,.8)}),
    W('Cinder Blade',{cls:'sword',melee:1.4,reach:4.5,shot:28,cd:.42,cost:6,...wave(38,.5,.95)}),
    W('Furnace Fang',{cls:'sword',melee:1.65,reach:4.9,shot:36,cd:.42,cost:6,...wave(40,.55,1.1),launch:1.3}),
    W('Dawnbringer',{cls:'sword',melee:1.9,reach:5.2,shot:46,cd:.38,cost:6,...wave(46,.7,1.3),launch:1.2,comet:true})]},
  staff:{cls:'Warlock',el:'frost',plain:'Crooked Stick',about:'It’s a stick. It’s humming. You feel that you shouldn’t point it at people.',how:'Magic from a distance',why:'You read the fine print.',second:'orb',
    paths:{staff:{name:'Archmage',text:'Pure magic. The stick becomes a staff, and every spell hits harder.',moves:['shards','whiteout'],ult:'zero',shot:1.2},wand:{name:'Hexblade',text:'The stick becomes a wand, and X turns the wand into a sword.',moves:['shards','rimedash'],ult:'zero'}},ranks:[
    W('Crooked Stick',{cls:'staff',melee:.85,reach:3.7,shot:30,cd:.34,cost:3,sp:46,life:1.2,home:2.6,r:.36,fx:'hex'}),
    W('Rimestaff',{cls:'staff',melee:.95,reach:3.8,shot:36,cd:.31,cost:3,sp:50,life:1.2,home:3.2,r:.4,fx:'hex'}),
    W('Glacier Crook',{cls:'staff',melee:1.05,reach:3.9,shot:25,cd:.31,cost:3.6,sp:52,life:1.3,home:4,r:.38,n:2,spread:.16,fx:'hex'}),
    W('Winter’s Verdict',{cls:'staff',melee:1.15,reach:4,shot:27,cd:.3,cost:4.2,sp:54,life:1.4,home:5,r:.42,n:3,spread:.22,fx:'hex'})]},
  gun:{cls:'Necromancer',el:'storm',plain:'Rusty Pistol',about:'Six shots, and something in the handle that whispers names.',how:'The dead do the work',why:'You brought friends.',second:'rattle',moves:['hounds','knight'],ult:'graveyard',ranks:[
    W('Rusty Pistol',{cls:'gun',melee:.75,reach:3.5,shot:27,cd:.32,cost:2.6,sp:64,life:1.1,home:.9,r:.3,fx:'slug'}),
    W('Grave Caller',{cls:'gun',melee:.8,reach:3.6,shot:32,cd:.29,cost:2.6,sp:68,life:1.1,home:1.3,r:.32,fx:'slug'}),
    W('Last Rites',{cls:'gun',melee:.85,reach:3.7,shot:38,cd:.28,cost:2.8,sp:70,life:1.2,home:1.8,r:.34,fx:'slug'}),
    W('The Closing Argument',{cls:'gun',melee:.95,reach:3.8,shot:28,cd:.28,cost:3.4,sp:70,life:1.3,home:3,r:.36,n:2,spread:.12,fx:'nova'})]}};
// the Hexblade’s wand, turned into a sword
const HEX=[null,W('Shifting Wand',{cls:'sword',melee:1.35,reach:4.3,shot:26,cd:.42,cost:6,...wave(38,.5,.9)}),W('Turncoat',{cls:'sword',melee:1.58,reach:4.7,shot:33,cd:.42,cost:6,...wave(40,.55,1.05),launch:1.25}),W('Winter’s Verdict',{cls:'sword',melee:1.82,reach:5,shot:42,cd:.38,cost:6,...wave(44,.65,1.2),comet:true})];
const pathOf=(line,path)=>LINES[line].paths?.[path]||null;
export const weaponAt=(line,rank,path,form)=>{const P=pathOf(line,path),w=line==='staff'&&path==='wand'&&rank>1?(form?HEX[rank-1]:{...LINES.staff.ranks[rank-1],name:HEX[rank-1].name}):LINES[line].ranks[rank-1];
  return{...w,melee:w.melee*(P?.melee||1),shot:w.shot*(P?.shot||1),tier:rank,model:(line==='staff'&&path==='wand'&&rank>1?(form?'wandb':'wand'):line)+rank,el:rank>1?LINES[line].el:null}};
export const FISTS={cls:'none',tier:0,name:'Bare hands',melee:.8,reach:3.6,shot:0,cd:.4,cost:200,sp:50,life:1,home:1,r:.3,fx:'bolt'};
export const powersAt=(line,rank,path)=>{const L=LINES[line],P=pathOf(line,path)||(L.paths?{moves:[],ult:null}:L);return{moves:['burst',...P.moves.slice(0,rank-1)].slice(0,3),ult:rank>3?P.ult:null,second:MOVES[L.second]?L.second:null}};

// ---- the Necromancer’s friends
export const PETS={
  rattle:{model:'rattle',name:'Rattle',stats:S0(50,40,62,40),color:'#efe3cc',glow:0x8dff9c,pas:{name:'',text:'',kind:'hit',pow:0},scale:1,height:1.95,hp:230,atk:.36,life:34,max:3,brain:{react:.4,block:.1,follow:0,aggro:.7}},
  fetch:{model:'fetch',name:'Fetch',four:true,stats:S0(55,42,96,40),color:'#efe3cc',glow:0x8dff9c,pas:{name:'',text:'',kind:'hit',pow:0},scale:1.05,height:1.7,hp:260,atk:.46,life:30,max:2,brain:{react:.28,block:.05,follow:0,aggro:.95}},
  alas:{model:'alas',name:'Sir Alas',stats:S0(66,66,44,50),color:'#6f6a86',glow:0x8dff9c,pas:{name:'',text:'',kind:'hit',pow:0},scale:1.08,height:3.6,big:true,hp:950,atk:.85,life:36,max:1,brain:{react:.34,block:.3,follow:0,aggro:.72}}};

// ---- grafts: cyborg parts and magic that go on Axel himself
export const GRAFTS={
  arm:{n:1,kind:'Cyborg part',name:'Iron arm',text:'Close attacks hit 20% harder. Your handshake is a legal matter.'},
  legs:{n:2,kind:'Cyborg part',name:'Spring legs',text:'Run faster, and jump a third time in the air.'},
  eye:{n:3,kind:'Cyborg part',name:'Glass eye',text:'Strong element hits do 30% more. It winks on its own.'},
  heart:{n:4,kind:'Magic',name:'Ember heart',text:'Energy comes back 60% faster. Keep away from curtains.'},
  moths:{n:5,kind:'Magic',name:'Halo of moths',text:'Once per fight, they catch you before you fall.'},
  runes:{n:6,kind:'Magic',name:'Rune skin',text:'Take 15% less damage. Itches near water.'}};


// ---- people
const S=(Power,Defense,Speed,Energy)=>({Power,Defense,Speed,Energy}),P=(name,kind,pow)=>({name,text:'',kind,pow});
export const HERO={name:'Axel',stats:S(62,60,66,62),pas:P('Flow','hit',.2),color:'#e85a4a',glow:0x7dffcf,cool:true,scale:.96,height:2.66,hp:1000};
export const ENEMIES={
  husk:{model:'husk',name:'Husk',line:'Somebody’s armor. Nobody’s home.',stats:S(52,50,42,40),pas:P('','hit',0),color:'#6f6a86',glow:0xb48bff,scale:1.08,height:2.75,hp:430,atk:.62,moves:['lunge'],brain:{react:.62,block:.05,follow:0,aggro:.36}},
  usher:{model:'usher',name:'The Usher',line:'He shows people out.',stats:S(62,62,42,66),pas:P('','hit',.05),color:'#4a4562',glow:0xffb23c,scale:1.2,height:3.5,big:true,hp:2600,atk:.95,moves:['charge','candles','sweep'],brain:{react:.34,block:.16,follow:.1,aggro:.56}},
  effigy:{model:'effigy',name:'Straw man',line:'He has taken worse.',stats:S(50,60,40,40),pas:P('','hit',0),color:'#d9b45f',glow:0x7dffcf,scale:1.1,height:2.7,hp:3000,atk:0,moves:[]}};
export const GM={name:'The Game Master',stats:S(60,60,60,60),pas:P('','hit',0),color:'#5a2aa0',glow:0xb8ff3c,scale:1,height:3.2,hp:1};

// ---- the wardrobe
const look=(name,text,o)=>({name,text,skin:'8a5236',hair:'f7f2ea',hd:6,bt:1,gl:1,bk:0,glow:'7dffcf',...o});
export const OUTFITS=[
  look('Red hoodie','What you woke up in. One string is longer than the other.',{of:5,main:'e85a4a',trim:'fff3dc'}),
  look('Courier jacket','Somebody’s name is stitched inside. It’s been unpicked.',{of:1,main:'2f7fb8',trim:'ffcf45',gl:2}),
  look('Duelist’s coat','Smells of candle smoke. Fits like it was cut for you.',{of:2,main:'7a2440',trim:'f2c14b',bt:2}),
  look('Hall armor','The empty suit in the study had a twin.',{of:3,main:'5f6f8f',trim:'e8edf5',gl:2,bt:2}),
  look('Night wraps','Quiet. Even the zipper is quiet.',{of:4,main:'2c2a4a',trim:'a874ff',hd:3,gl:1}),
  look('Wanderer’s cloak','It’s a curtain. It’s a good curtain.',{of:6,main:'3f7f5f',trim:'f2c14b',bk:1,bt:3})];

// a few things in the house do something
export const TOUCH={toilet:['Flush','flush','It sounds deeper than it should.'],duck:['Squeeze','quack','He outranks you.'],guitar:['Strum','strum','The sad part. Of course.'],records:['Play it','hum','Four notes. You hum the fifth before it comes.'],gclock:['Listen','bong','Thirteen.'],ball:['Dribble','thud','You’ve still got it.'],tv:['Turn it off','static','It was already off.'],grimoire:['Read','page','“They always pick the weapon first. They never look in the lid.”'],bed:['Lie down','page','No. You just woke up. You think.'],computer:['Search','ui','One result: your own name.']};

// ---- what fits in the backpack
// what the colours mean, everywhere: on the ground, over things, and in the backpack
export const KINDS={key:{name:'Key item',css:'#f0bf4c',col:0xf0bf4c,text:'Yours for good. Opens a door or moves the story on.'},used:{name:'Used up',css:'#6dff9a',col:0x6dff9a,text:'Works at once, one time each.',key:'Press H to eat in a fight.',tap:'Tap Eat in a fight.'},boost:{name:'Temporary boost',css:'#6fb8ff',col:0x5aa8ff,text:'Makes you better for under a minute.',key:'Press T in a fight.',tap:'Tap Boost in a fight.'},clue:{name:'Clue',css:'#c79bff',col:0xb77bff,text:'Look closer at it to learn something about the world.'}};
export const ITEMS={granola:{kind:'used',name:'Granola bar',text:'Heals a third of your health. Best before 2031.',heal:.34,icon:'#d9a872'},tea:{kind:'used',name:'Flask of bus tea',text:'Heals most of your health. Tastes of bus.',heal:.75,icon:'#8fd6c0'},spark:{kind:'used',name:'Jar of sparks',text:'Fills your energy, and warms up your legendary move.',energy:1,icon:'#6dffc4'},
  thunder:{kind:'boost',name:'Jar of thunder',text:'Hit 30% harder for 45 seconds. Grumbles when shaken.',boost:'hit',secs:45,icon:'#8fb8ff'},swift:{kind:'boost',name:'Bottled tailwind',text:'Run 30% faster for 45 seconds. Hold on to your hat.',boost:'run',secs:45,icon:'#b8e6ff'}};
export const KEYITEMS={pack:{name:'Your backpack',text:'Teal, scuffed, already packed. You don’t remember doing it.'},nav:{name:'The Wayfinder',text:'A brass navigation device with opinions. The compass and the green lights are him.'},map:{name:'Quill’s map of Ligaria',text:'Puts names on your map. Redrawn on Mondays.'},letter:{name:'Pell’s letter',text:'Addressed to anybody in Lullwater. He wrote it himself, because nobody there writes back.'},gatekey:{name:'Key to the Good Hands',text:'Opens the gate at the top of Lullwater. Warm from being held too long.'},register:{name:'Merit’s register',text:'Every child who went through the green door, and who it was all addressed to: “the Game Master, number eight”.'}};
// ---- tasks, in order. The first open one is what the Escape menu and the compass point at
export const TASKS=[
  {id:'weapon',part:'Covey',name:'Open the briefcase',text:'Three weapons, one choice.',done:s=>!!s.line},
  {id:'pack',part:'Covey',name:'Find your backpack',text:'It should be in your bedroom.',done:s=>s.keys.includes('pack')},
  {id:'nav',part:'Covey',name:'Find the Wayfinder',text:'Something is ticking in the study.',done:s=>s.keys.includes('nav')},
  {id:'leave',part:'Covey',name:'Leave the house',text:'Weapon, backpack, Wayfinder. Then the back door, in the kitchen.',done:s=>!['wake','house'].includes(s.step)},
  {id:'yard',part:'Covey',name:'Practice in the backyard',text:'Learn your moves before somebody tests them.',done:s=>['street','usher','ligaria'].includes(s.step)},
  {id:'gate',part:'Covey',name:'Follow the green sparks',text:'They lead up Sweet Fern Circle to the gate at the End of the Road.',done:s=>['usher','ligaria'].includes(s.step)},
  {id:'usher',part:'Battleground',name:'Survive the Usher',text:'He has shown one hundred and twelve people out.',done:s=>s.step==='ligaria'},
  {id:'quill',place:'wilds',who:'wilds_quill',part:'Ligaria',name:'Ask the map-maker where you are',text:'Quill Marrable, just ahead. Follow the green lights.',done:(s,f=s.flags)=>f.includes('t:quill')||f.includes('market')},
  {id:'market',place:'market',part:'Ligaria',name:'Reach Ninefold Market',text:'The nearest town, straight north. Find somebody who can read your weapon.',done:s=>s.flags.includes('market')},
  {id:'orla',place:'market',who:'market_smith',part:'Ligaria',name:'Show Orla your weapon',text:'The smith in Ninefold Market. One of her arms is a forge.',done:(s,f=s.flags)=>f.includes('t:orla')||f.includes('hollow')},
  {id:'hollow',place:'hollow',part:'Ligaria',name:'Climb back into the Hollow',text:'The Usher is still in there. Beat him, and your weapon wakes up.',done:s=>s.flags.includes('hollow')},
  {id:'fit',place:'market',who:'market_smith',part:'Ligaria',name:'Take Orla your awake weapon',text:'She’ll fit you a graft to go with it.',done:(s,f=s.flags)=>f.includes('t:fit')||f.includes('lull')},
  {id:'pell',place:'market',who:'market_courier',part:'Ligaria',name:'Ask Pell what’s wrong',text:'The courier in Ninefold Market has a whole town that stopped writing.',done:(s,f=s.flags)=>f.includes('t:pell')||f.includes('lull')},
  {id:'lull',place:'lull',part:'Ligaria',name:'Take the boat to Lullwater',text:'It leaves from the drowned church in the north-east. Brother Low looks after it.',done:s=>s.flags.includes('lull')},
  {id:'wick',place:'lull',who:'lull_ottoline',part:'Lullwater',name:'Give the letter to Ottoline Wick',text:'The lamplighter, up the left side of the canal.',done:(s,f=s.flags)=>f.includes('t:wick')||f.includes('home')},
  {id:'pym',place:'lull',who:'lull_pym',part:'Lullwater',name:'Get the gate key from Mayor Pym',text:'He’s in the square, beside the statue.',done:(s,f=s.flags)=>f.includes('t:pym')||f.includes('home')},
  {id:'home',place:'home',part:'Lullwater',name:'Close the Good Hands Home',text:'The town’s children are inside. So is the headmaster.',done:s=>s.flags.includes('home')},
  {id:'back',place:'lull',who:'lull_ottoline',part:'Lullwater',name:'Tell Ottoline it’s over',text:'She’s kept a lantern lit for every one of them.',done:s=>s.flags.includes('t:back')},
  {id:'orchard',place:'orchard',part:'Ligaria',extra:true,name:'Cross the Glass Orchard',text:'Something with shears is keeping it tidy. Gate in the east.',done:s=>s.flags.includes('orchard')},
  {id:'pit',place:'pit',part:'Ligaria',extra:true,name:'Last ten waves in the Pit',text:'Good for levelling a weapon. Bad for everything else.',done:s=>s.wave>=10}];

export const CHAPTERS=[{name:'Number one hundred and thirteen',tasks:['weapon','pack','nav','leave','yard','gate','usher']},{name:'Everything that fell',tasks:['quill','market','orla','hollow','fit','pell']},{name:'The quiet town',tasks:['lull','wick','pym']},{name:'Class dismissed',tasks:['home','back']}];
export const PLACES={wake:'The stone room',house:'Axel’s house',yard:'The backyard',street:'Sweet Fern Circle',usher:'The Battleground',covey:'Covey',market:'Ninefold Market',orchard:'The Glass Orchard',wilds:'The Shatterlands',lull:'Lullwater',home:'The Good Hands Home'};

// ---- the script. Each entry is [who, line]
export const SAY={
  wake:[['Axel','…Ow.'],['Axel','Stone floor. Candles. This isn’t my room.'],['Axel','There’s a briefcase. Why is there a briefcase?']],
  chosen:{blade:[['Axel','Heavy. Feels like I’ve carried it before.'],['Axel','The other two are gone. I didn’t even blink.']],staff:[['Axel','I picked the stick. There was a sword, and I picked the stick.'],['Axel','The other two are gone. I didn’t even blink.']],gun:[['Axel','It’s warm. And it just said “hello”.'],['Axel','The other two are gone. I didn’t even blink.']]},
  hall:[['Axel','Wait. This is my house.'],['Axel','There’s a dungeon in my house.'],['Axel','Okay. Get my backpack, find something to navigate with, get out.']],
  pack:[['Axel','Rope, matches, three granola bars. Past me was ready for this.']],
  nav:[['Wayfinder','Hello. You are lost.'],['Axel','I’m in my own house.'],['Wayfinder','You are very lost. I’ve put a compass at the top of your eyes. You’re welcome.']],
  ready:[['Wayfinder','You have a weapon, a bag and me. Proceed to the back door. It’s in the kitchen.']],
  notyet:[['Axel','Not yet. I need a weapon, my backpack, and something to find the way with.']],
  front:[['Axel','It won’t open. Something out there is holding the handle.']],
  yard0:[['Wayfinder','You have arrived at: the backyard. Your destination wants to fight you, so we’ll practice.'],['Wayfinder','The gentleman in the hat is made of straw. Hit him four times without stopping.']],
  yard1:{blade:[['Wayfinder','That’s a combo. Now your second attack. It throws the swing across the yard.']],staff:[['Wayfinder','That’s a combo. Now your second attack. It’s slow, round and very bad luck.']],gun:[['Wayfinder','That’s a combo. Now your second attack. Ask the handle for help. Politely.']]},
  yard2:[['Wayfinder','Good. Now something that hits back. That machine used to throw tennis balls. It has had time to think.'],['Wayfinder','Hold up your guard and block three.']],
  yard3:[['Wayfinder','Some things can’t be blocked. For those, don’t be there. Dodge twice.']],
  yard4:[['Wayfinder','That green light in the birdbath is Mojo. It leaked out when all the universes fell into one.'],['Wayfinder','Everyone has a number. Yours is small. Stand by it and breathe in.']],
  yard5:[['Wayfinder','Now let it all out at once.']],
  yard6:[['Wayfinder','You are now ready. That isn’t a compliment. It’s a distance.'],['Wayfinder','Take the side gate. Follow the sparks.']],
  street:[['Axel','Sweet Fern Circle. Every light on. Nobody home.'],['Axel','Since when does the sky have ribs?'],['Axel','What are those green sparks?']],
  mote:[['Axel','It went into me. I feel… louder.']],
  gate:[['???','You’re almost at the end of the road, Axel.'],['???','They always walk the last part slowly.']],
  meet:[['The Game Master','AHHH-ha-ha! Number one hundred and thirteen!'],['The Game Master','Welcome to Battleground! Don’t thank me. Nobody ever does.'],['The Game Master','You’ll want the rules. There’s one. He’s over there.']],
  mock:[['The Game Master','See his number? Now see yours. That’s the joke!']],
  lost:[['The Game Master','A whole minute! Nobody lasts a whole minute! Oh. I’m being told it was less.'],['The Game Master','Usher? Show him OUT.']],
  fell:[['Axel','…Ow. Again.'],['Wayfinder','You have arrived. I don’t know where.'],['Axel','That’s not Covey.'],['Wayfinder','No. I think that’s everything else. Every universe, in a pile. The sign says Ligaria.'],['Wayfinder','I suggest a town. Then I suggest getting much, much stronger.']],
  arrive:[['The Game Master','You came BACK? Nobody comes back! There isn’t even a form for it!'],['The Game Master','Fine. The long way in, then. Mind the gap.']],
  guard:[['The Game Master','A volunteer! He’s a little stronger than you. Everyone is a little stronger than you.']],
  waves:[['The Game Master','Two is company…']],
  waves2:[['The Game Master','…three is a queue! Watch your back, Axel.']],
  boss:[['The Game Master','Oh, Usher! Your mistake is back!']],
  evolve:[['The Game Master','Oh. OH. It woke up for you.'],['The Game Master','It never does that. It has done that… once.']],
  end:[['The Game Master','He has never been shown out before. Look at him. He’s thrilled.'],['The Game Master','Go on, then. Ligaria’s all yours. Do try to break something.']],
  pit:[['The Game Master','The Pit! No lessons, no doors. They keep coming until you stop.']],
  react:{hurt:['Ooh, that’ll leave a mark. On the carpet, too.','You do know you can block?','I felt that. I don’t even have feelings.'],fall:['The floor was right there!','Down is the wrong way, Axel.','Gravity: one. You: nil.'],down:['Up you get. I’m not writing one hundred and fourteen yet.','Dead! Mostly. Try again.','The others stayed down longer. Good sign!'],combo:['Doorbell! Ha!','And OUT he goes!','Again! Again!'],big:['Now THAT was worth the electricity.','My goodness, who taught you that? I did.'],wave:['More! I have a whole cupboard of these.','They’re multiplying. I’m multiplying them.','You’re getting good. I hate it. Continue.'],weakel:['Wrong element, dear boy. Think in circles.']}};
