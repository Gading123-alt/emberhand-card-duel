// Table titles: honours computed from the finished duel and shown on the result screen.
// Each title is a small story about how the duel was won or lost, checked in order.
export const TITLES = [
  { id:'unburned', name:'The Unburned', note:'Won with 30+ heart-cards unspent.', test:(s)=>s.winner==='player'&&s.player.heart>=30 },
  { id:'ashwalker', name:'Ashwalker', note:'Won with 3 or fewer heart-cards left.', test:(s)=>s.winner==='player'&&s.player.heart<=3 },
  { id:'ledgerburner', name:'Ledger-Burner', note:'Showed 8+ cards and still won — she remembered, and it was not enough.', test:(s)=>s.winner==='player'&&s.memory.length>=8 },
  { id:'ghost', name:'The Unfiled Ghost', note:'Won while her ledger held almost nothing of you.', test:(s)=>s.winner==='player'&&s.memory.length<=2 },
  { id:'pyre', name:'Keeper of the Pyre', note:'Burned 25+ of your own heart-cards and lived.', test:(s)=>s.winner==='player'&&s.stats.burned>=25 },
  { id:'frugal', name:'The Frugal Flame', note:'Won burning fewer than 12 heart-cards.', test:(s)=>s.winner==='player'&&s.stats.burned<12 },
  { id:'storm', name:'The Long Storm', note:'Won a duel of 12+ rounds.', test:(s)=>s.winner==='player'&&s.round>=12 },
  { id:'swift', name:'The Short Fire', note:'Won in 6 rounds or fewer.', test:(s)=>s.winner==='player'&&s.round<=6 },
  { id:'charged', name:'Four Suits Burning', note:'Spent 3+ suit powers in one duel.', test:(s)=>s.stats.powers>=3 },
  { id:'wall', name:'The Hedge That Held', note:'Blocked 15+ damage with guard and shield.', test:(s)=>s.stats.blocked>=15 },
  { id:'remembered', name:'Well Remembered', note:'Lost, but the ledger will keep your name spelled right.', test:(s)=>s.winner==='foe'&&s.memory.length>=6 },
  { id:'warm', name:'Still Warm', note:'The table keeps a chair for you.', test:()=>true },
];
export function titleFor(state) { return TITLES.find((t) => t.test(state)) || TITLES[TITLES.length - 1]; }
