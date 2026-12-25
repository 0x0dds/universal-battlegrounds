// What Axel has found out about the world. Entries open when somebody tells you, or when you look closely at the right thing.
export const known=s=>s.flags.filter(f=>f.startsWith('k:')).map(f=>f.slice(2));
export const CODEX={
  fold:{part:'The world',scene:'fold',name:'The Fold',text:'What everybody in Ligaria is taught. Two thousand years ago the machines got clever enough to guess what anybody would do. They opened every world they could find, and all of them fell into one place. By the calendars that still work, it’s about 4080.'},
  ligaria:{part:'The world',name:'Ligaria',text:'What the Fold left behind: kingdoms, cities, spaceships and swamps in one pile. Humans, cyborgs and magic all live here, because nobody had anywhere else to go.'},
  covey:{part:'The world',name:'Covey',text:'The place where the Fold came down softest. One quiet street, all the lights on. Somebody has been keeping it that way.'},
  outside:{part:'The world',scene:'stairs',name:'Outside',text:'The real world. People there play Ligaria for money. What they win in here, they’re paid out there.'},
  mojo:{part:'The world',name:'Mojo',text:'In here it’s strength: the number over your head. When somebody loses, a share of theirs goes to the winner.'},
  money:{part:'The world',scene:'stairs',name:'What Mojo is worth',text:'Every number over every head is real money to somebody Outside. Nobody in Ligaria is told this. Most of them would like to know who’s collecting.'},
  ring:{part:'The world',name:'Ember, frost, storm',text:'Ember beats frost, frost beats storm, storm beats ember. They used to teach it to children with hand movements.'},
  grafts:{part:'The world',name:'Grafts',text:'Steel or magic, fitted to a living body. Orla Grist bolts hers on. Maud sews hers in.'},
  bright:{part:'The clever ones',scene:'sold',name:'The ones it can’t guess',text:'The machines can predict nearly everybody. A few children in every city, they can’t. One day one of those children would beat them for good. Ligaria is where they’re kept so that it never happens.'},
  sold:{part:'The clever ones',scene:'sold',name:'They were never orphans',text:'The children in the Good Hands Home have parents. Their parents sold them into the game for a share of what they’d win. Some were desperate. Some just wanted the money. The register has a signature for every one.'},
  grads:{part:'The clever ones',scene:'grad',name:'The graduates',text:'Nine names in Merit’s register are crossed out in green: “Sent Downstairs”. That’s where number eight sends a mind nobody can guess.'},
  torn:{part:'The clever ones',name:'Number one hundred and thirteen',text:'There’s a line in the register for you. The name of whoever signed it has been torn out.'},
  gm:{part:'Downstairs',scene:'shown',name:'The Game Master',text:'A machine with a stage voice who runs the Battleground. He keeps a share of the Mojo of everybody he shows out. That’s one hundred and twelve shares, so far.'},
  downstairs:{part:'Downstairs',scene:'stairs',name:'Downstairs',text:'Ligaria’s underworld. Every debt, back door and locked cellar leads down to it, and the Game Master holds the keys. People pay him to be left alone.'},
  usher:{part:'Downstairs',scene:'shown',name:'The Usher',text:'The Game Master’s doorman. He carries a candle for every guest he has shown out.'},
  ten:{part:'The strong',scene:'ten',name:'The Ten',text:'The ten strongest people alive, counted in Mojo. There’s a board in Ninefold Market. Most of the names are painted over, because it’s healthier not to know.'},
  eight:{part:'The strong',scene:'ten',name:'Number eight',text:'The Game Master is only eighth. Seven people are stronger than he is, and he’d do anything to climb one place.'},
  once:{part:'The strong',scene:'once',name:'The one who came before',text:'Somebody else’s weapon woke up in that hall, a long time ago. The Game Master was number seven then. He isn’t now.'},
  lull:{part:'Lullwater',scene:'taken',name:'Lullwater',text:'A canal town where nobody raises their voice. Children kept arriving on the boat with nobody, so the town took them in and put out a chair for each one.'},
  hands:{part:'Lullwater',scene:'taken',name:'The Good Hands Home',text:'It calls itself an orphanage. The children get a number, a wooden sword and a gold star. The best ones “graduate”, straight into the Battleground.'},
  merit:{part:'Lullwater',name:'Headmaster Merit',text:'He buys clever children Outside and trains them in here. He says he has never lost a child. He has only ever “placed” them.'}};
// strongest first. An empty place is somebody you haven’t met
export const TEN=[null,null,null,null,null,null,null,{need:'eight',name:'The Game Master',text:'Runs Downstairs. Used to be seventh, and would like everyone to stop bringing it up.'},null,null];
