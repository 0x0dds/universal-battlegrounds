// What Axel has found out about the world. Entries open when somebody tells you, or when you look closely at the right thing.
export const known=s=>s.flags.filter(f=>f.startsWith('k:')).map(f=>f.slice(2));
export const CODEX={
  fold:{part:'The world',name:'The Fold',text:'About two thousand years ago every universe leaned on the next one, and they all folded into a single place. By the calendars that still work, it’s about 4080.'},
  ligaria:{part:'The world',name:'Ligaria',text:'What the Fold left behind: kingdoms, cities, spaceships and swamps in one pile. Humans, cyborgs and magic all live here, because nobody had anywhere else to go.'},
  covey:{part:'The world',name:'Covey',text:'The place where the Fold came down softest. One quiet street, all the lights on. Somebody has been keeping it that way.'},
  mojo:{part:'The world',name:'Mojo',text:'The strength that leaked out when the worlds met. Everyone carries some, and everyone’s can be counted. When somebody loses, a share of theirs goes to the winner.'},
  ring:{part:'The world',name:'Ember, frost, storm',text:'Ember beats frost, frost beats storm, storm beats ember. They used to teach it to children with hand movements.'},
  grafts:{part:'The world',name:'Grafts',text:'Steel or magic, fitted to a living body. Orla Grist bolts hers on. Maud sews hers in.'},
  gm:{part:'Downstairs',name:'The Game Master',text:'A robot with a stage voice who runs the Battleground. He keeps a share of the Mojo of everybody he shows out. That’s one hundred and twelve shares, so far.'},
  downstairs:{part:'Downstairs',name:'Downstairs',text:'Ligaria’s underworld. Every debt, back door and locked cellar leads down to it, and the Game Master holds the keys. People pay him to be left alone. It mostly works.'},
  usher:{part:'Downstairs',name:'The Usher',text:'The Game Master’s doorman. He carries a candle for every guest he has shown out.'},
  ten:{part:'The strong',name:'The Ten',text:'The ten strongest people alive, counted in Mojo. There’s a board in Ninefold Market. Most of the names are painted over, because it’s healthier not to know.'},
  eight:{part:'The strong',name:'Number eight',text:'The Game Master is only eighth. Seven people are stronger than he is. That’s what all of this is for: the shares, the Pit, the Home. He wants to be number seven.'},
  lull:{part:'Lullwater',name:'Lullwater',text:'A canal town where nobody raises their voice. There’s a small empty chair outside nearly every door.'},
  hands:{part:'Lullwater',name:'The Good Hands Home',text:'An orphanage that makes its own orphans. The children get a number, a wooden sword and a gold star. The best ones “graduate”, straight into the Battleground.'},
  merit:{part:'Lullwater',name:'Headmaster Merit',text:'He runs the Home and sends the Game Master a register every month. He has never lost a child. He has only ever “placed” them.'},
  grads:{part:'Lullwater',name:'The graduates',text:'Merit’s register has names crossed out in green ink, and beside each one: “Sent Downstairs”. It doesn’t say any of them came back. It doesn’t say they didn’t.'}};
// strongest first. An empty place is somebody you haven’t met
export const TEN=[null,null,null,null,null,null,null,{need:'eight',name:'The Game Master',text:'Runs Downstairs. Would like everyone to stop bringing up the number.'},null,null];
