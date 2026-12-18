// EMBERHAND engine: pure duel rules, no DOM. A duelist's life is their Heart Deck;
// playing a card burns heart-cards as its cost, damage burns the rival's Heart Deck,
// and every card the player shows is written into the rival's memory ledger.
import { CARDS, cardsBySuit } from '../data/cards.js';
import { CROUPIER } from '../data/lines.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (arr, rng) => { const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];
const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

function buildArsenal(suitWeights, rng, size = 40) {
  const bag = [];
  for (const [suit, w] of Object.entries(suitWeights))
    for (let i = 0; i < w * 4; i++) bag.push(pick(cardsBySuit(suit), rng));
  return shuffle(bag, rng).slice(0, size);
}
function duelist(name, heart, arsenal) {
  return { name, heart, heartMax: heart, hand: [], arsenal, discard: [], shield: 0,
    charges: { spade: 0, heart: 0, diamond: 0, club: 0 }, lastShown: null, burnedSuits: [] };
}
export function createMatch(rival, seed = 1, playerName = 'You') {
  const rng = makeRng(seed);
  const state = {
    rival, seed, rng, round: 1, turn: 'player', phase: 'play', winner: null,
    player: duelist(playerName, 40, buildArsenal({ spade: 3, heart: 3, diamond: 3, club: 3 }, rng)),
    foe: duelist(rival.name, rival.heart + 12, buildArsenal(rival.suits, rng)),
    memory: [], log: [], lastEvent: null, stats: { played: 0, burned: 0, dealt: 0, blocked: 0, powers: 0 },
    executeNext: false, briar: false,
  };
  draw(state, state.player, 5); draw(state, state.foe, 5);
  say(state, pick(CROUPIER.start, rng));
  say(state, `${rival.name} remembers up to ${rival.memory} of your shown cards. Guard +2 vs your most-shown suit.`);
  return state;
}
export function say(state, text, kind = 'info') {
  state.log.push({ text, kind, round: state.round });
  if (state.log.length > 60) state.log.shift();
}
function draw(state, who, n) {
  for (let i = 0; i < n; i++) {
    if (!who.arsenal.length) { who.arsenal = shuffle(who.discard, state.rng); who.discard = []; }
    if (who.arsenal.length && who.hand.length < 7) who.hand.push(who.arsenal.pop());
  }
}
// Burn n heart-cards from `who`: charges their suits, may end the duel.
function burnHeart(state, who, n, why) {
  const burned = [];
  for (let i = 0; i < n && who.heart > 0; i++) {
    who.heart--;
    const suit = pick(['spade', 'heart', 'diamond', 'club'], state.rng);
    who.charges[suit] = Math.min(6, who.charges[suit] + 1);
    who.burnedSuits.push(suit); burned.push(suit);
  }
  if (who === state.player) state.stats.burned += burned.length;
  state.lastEvent = { type: 'burn', who: who === state.player ? 'player' : 'foe', n: burned.length, why };
  checkEnd(state);
  return burned.length;
}
function checkEnd(state) {
  if (state.phase !== 'play') return;
  if (state.foe.heart <= 0) { state.phase = 'over'; state.winner = 'player'; say(state, pick(CROUPIER.win, state.rng), 'win'); }
  else if (state.player.heart <= 0) { state.phase = 'over'; state.winner = 'foe'; say(state, pick(CROUPIER.lose, state.rng), 'lose'); }
}
export function rememberedSuit(state) {
  if (!state.memory.length) return null;
  const counts = {};
  for (const m of state.memory) counts[m.suit] = (counts[m.suit] || 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}
// Play hand[index] for side 'player'|'foe'. blockerIndex: defender hand index or -1 (AI/human decided by caller for foe attacks; for player attacks the AI decides inside ai.js via chooseBlock).
export function playCard(state, side, index, blockerIndex = -1) {
  if (state.phase !== 'play') return null;
  const atk = side === 'player' ? state.player : state.foe;
  const def = side === 'player' ? state.foe : state.player;
  const card = atk.hand[index];
  if (!card) return null;
  atk.hand.splice(index, 1); atk.discard.push(card);
  if (side === 'player') {
    state.stats.played++;
    state.memory.push({ name: card.name, suit: card.suit, rank: card.rank });
    while (state.memory.length > state.rival.memory) state.memory.shift();
  }
  const echoBonus = card.tag === 'echo' && atk.lastShown === card.suit ? (card.text.includes('+3') ? 3 : 2) : 0;
  atk.lastShown = card.suit;
  if (card.cost > 0) {
    burnHeart(state, atk, card.cost, 'cost');
    say(state, fill(pick(CROUPIER.burn, state.rng), { name: atk.name, n: card.cost, card: card.name }), 'burn');
    if (state.phase !== 'play') return card;
  } else say(state, `${atk.name} plays ${card.name} for free.`, 'play');
  let power = card.power + echoBonus;
  if (side === 'player' && state.executeNext) { power += 3; state.executeNext = false; card._pierce = true; }
  const pierce = card.tag === 'pierce' || card._pierce; delete card._pierce;
  if (pierce) say(state, fill(pick(CROUPIER.pierce, state.rng), { card: card.name }), 'pierce');
  let blocked = 0;
  if (!pierce && blockerIndex >= 0 && def.hand[blockerIndex]) {
    const block = def.hand.splice(blockerIndex, 1)[0]; def.discard.push(block);
    blocked = block.guard;
    const memSuit = side === 'player' ? rememberedSuit(state) : null;
    if (memSuit && card.suit === memSuit) {
      blocked += 2;
      say(state, fill(pick(CROUPIER.memoryBlock, state.rng), { target: def.name, suit: card.suit }), 'memory');
    }
    say(state, fill(pick(CROUPIER.blocked, state.rng), { target: def.name, block: block.name, n: blocked }), 'block');
    if (side === 'foe') state.stats.blocked += blocked;
  }
  let damage = Math.max(0, power - blocked);
  if (damage > 0 && def.shield > 0) {
    const absorbed = Math.min(def.shield, damage); def.shield -= absorbed; damage -= absorbed;
    say(state, `${def.name}’s shield absorbs ${absorbed}.`, 'shield');
  }
  if (damage > 0) {
    burnHeart(state, def, damage, 'damage');
    if (side === 'player') state.stats.dealt += damage;
    say(state, fill(pick(CROUPIER.hit, state.rng), { card: card.name, n: damage, target: def.name, heart: def.heart }), 'hit');
    if (side === 'foe' && state.briar) { state.briar = false; burnHeart(state, atk, 1, 'briar'); say(state, 'Briar Wall: the attacker burns 1 extra Heart card.', 'shield'); }
  } else say(state, `${card.name} is fully stopped. No heart-cards burn.`, 'block');
  resolveTag(state, side, atk, def, card);
  if (def.heart > 0 && def.heart <= 6 && state.phase === 'play')
    say(state, fill(pick(CROUPIER.lowHeart, state.rng), { name: def.name, heart: def.heart }), 'warn');
  checkEnd(state);
  return card;
}
function resolveTag(state, side, atk, def, card) {
  const t = card.tag;
  if (t === 'draw') { const n = card.text.includes('Draw 3') ? 3 : card.text.includes('Draw 2') ? 2 : 1;
    draw(state, atk, n); if (card.text.includes('discard 1') && atk.hand.length > 1) atk.discard.push(atk.hand.pop());
    say(state, `${atk.name} draws ${n} card(s).`, 'draw'); }
  else if (t === 'mend') { const n = card.text.includes('Restore 3') ? 3 : card.text.includes('Restore 2') ? 2 : 1;
    atk.heart = Math.min(atk.heartMax, atk.heart + n);
    say(state, fill(pick(CROUPIER.mend, state.rng), { name: atk.name, n, heart: atk.heart }), 'mend'); }
  else if (t === 'shield') { const n = card.text.match(/Gain (\d)/) ? +card.text.match(/Gain (\d)/)[1] : 2;
    atk.shield = Math.min(10, atk.shield + n);
    say(state, fill(pick(CROUPIER.shield, state.rng), { name: atk.name, n }), 'shield'); }
  else if (t === 'steal') { const n = card.text.includes('two extra') ? 2 : 1;
    burnHeart(state, def, n, 'steal');
    say(state, fill(pick(CROUPIER.steal, state.rng), { n }), 'steal'); }
  else if (t === 'blaze') { const n = card.text.includes('Burn 2') ? 2 : 1;
    say(state, pick(CROUPIER.blaze, state.rng), 'blaze');
    burnHeart(state, def, n, 'blaze'); if (state.phase === 'play') burnHeart(state, atk, n, 'blaze'); }
  else if (t === 'forget' && side === 'player') { const n = card.text.includes('two') ? 2 : 1;
    const erased = Math.min(n, state.memory.length); state.memory.splice(0, erased);
    say(state, fill(pick(CROUPIER.forget, state.rng), { name: atk.name, n: erased }), 'forget'); }
  if (card.name.includes('Ace of the First Fire')) { atk.heart = Math.min(atk.heartMax, atk.heart + 2); burnHeart(state, def, 1, 'steal'); }
  if (card.name.includes('Ace of the Paid Debt')) draw(state, atk, 0);
}
export function passTurn(state, side) {
  const who = side === 'player' ? state.player : state.foe;
  burnHeart(state, who, 1, 'pass'); draw(state, who, 2);
  say(state, `${who.name} passes: burns 1 Heart card, draws 2.`, 'pass');
}
export function spendPower(state, side, suit) {
  const who = side === 'player' ? state.player : state.foe;
  if (who.charges[suit] < 4 || state.phase !== 'play') return false;
  who.charges[suit] -= 4;
  if (side === 'player') state.stats.powers++;
  if (suit === 'spade') { if (side === 'player') state.executeNext = true; say(state, '♠ Execution charged: next attack +3 and pierces.', 'power'); }
  if (suit === 'heart') { who.heart = Math.min(who.heartMax, who.heart + 3); say(state, `♥ Second Pulse: ${who.name} restores 3 Heart cards (now ${who.heart}).`, 'power'); }
  if (suit === 'diamond') { draw(state, who, 3); say(state, `♦ Cold Ledger: ${who.name} draws 3 cards.`, 'power'); }
  if (suit === 'club') { who.shield = Math.min(10, who.shield + 6); if (side === 'player') state.briar = true; say(state, `♣ Briar Wall: ${who.name} gains 6 shield.`, 'power'); }
  return true;
}
export function endTurn(state) {
  if (state.phase !== 'play') return;
  if (state.turn === 'player') { state.turn = 'foe'; draw(state, state.foe, Math.max(1, 5 - state.foe.hand.length)); }
  else { state.turn = 'player'; state.round++; draw(state, state.player, Math.max(1, 5 - state.player.hand.length)); }
}
export function scoreOf(state) {
  const s = state.stats;
  return Math.max(0, state.player.heart * 40 + s.dealt * 25 + s.blocked * 10 + s.powers * 60
    + (state.winner === 'player' ? 1000 : 0) - state.round * 5);
}
export { CARDS };
