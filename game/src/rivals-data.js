// rivals-data.js — 6 named rival salvage captains across a 5-depth campaign to the Wreck Heart.
// Each reads the player differently and telegraphs intent in their own voice.
export const RIVALS = [
  { id:'mira', name:'Mira the Hoarder', depth:'Depth I — The Shallows', hull:24, style:'hoarder', suit:'reef',
    face:'◍', color:'#ff6f91', line:'“I keep the good brass. You may have the rust.”',
    plan:'Plays her weakest card, hoarding every bomb you hand her.' },
  { id:'tomas', name:'Tomas Greedhand', depth:'Depth II — The Chain Yard', hull:28, style:'greedy', suit:'anchor',
    face:'⚓', color:'#f2b13c', line:'“Biggest card wins. It always has. It always will.”',
    plan:'Always slams his strongest card — and hands it straight to you.' },
  { id:'sister-vex', name:'Sister Vex', depth:'Depth III — The Bell Tower', hull:30, style:'counter', suit:'bell',
    face:'♪', color:'#2fd4c4', line:'“I have heard the suit you favour. The bell answers.”',
    plan:'Counters the suit you played last round.' },
  { id:'old-pell', name:'Old Pell, Mirror', depth:'Depth IV — The Glass Current', hull:32, style:'mirror', suit:'current',
    face:'≋', color:'#5aa2ff', line:'“Whatever you lift from the wreck, I lift beside you.”',
    plan:'Matches your last power as closely as he can.' },
  { id:'captain-odds', name:'Captain Odds', depth:'Depth V — The Gyre', hull:34, style:'gambler', suit:'reef',
    face:'⚄', color:'#c792ff', line:'“The deep loves a wager. Feed it your best card.”',
    plan:'Swings wild: junk or a bomb, never the middle.' },
  { id:'wreck-heart', name:'THE WRECK HEART', depth:'The Wreck Heart — Final Depth', hull:40, style:'reader', suit:'anchor',
    face:'♥', color:'#ff4757', line:'“Every card you play becomes mine. Choose what I become.”',
    plan:'Reads the inherit: wins cheap, saves your bombs, punishes greed.' },
];
export const rivalById = (id) => RIVALS.find((r) => r.id === id);
