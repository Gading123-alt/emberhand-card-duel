// Rival AI: memory-aware blocking and habit-aware attacking. The rival blocks hardest
// against the suit it remembers you favouring, spends suit powers when charged, and
// trades aggression against survival as its Heart Deck thins.
import { rememberedSuit, spendPower } from './engine.js';

export function chooseBlock(state, attackerCard) {
  // Defender is the foe; attacker is the player showing attackerCard.
  const foe = state.foe, rival = state.rival;
  if (attackerCard.tag === 'pierce' || state.executeNext) return -1;
  const memSuit = rememberedSuit(state);
  const memoryBonus = memSuit && attackerCard.suit === memSuit ? 2 : 0;
  const threat = attackerCard.power - foe.shield;
  if (threat <= 1) return -1;
  let best = -1, bestValue = -Infinity;
  foe.hand.forEach((c, i) => {
    const stopped = Math.min(threat, c.guard + memoryBonus);
    // Value stopping damage, dislike discarding strong attacks; memory makes blocking
    // the remembered suit feel free, which is exactly the trap the ledger sets.
    const value = stopped * 2.2 - c.power * 0.55 - c.cost * 0.4 + memoryBonus * 1.5
      + (foe.heart <= 8 ? stopped * 1.6 : 0) - rival.aggression * 1.2;
    if (value > bestValue) { bestValue = value; best = i; }
  });
  const threshold = foe.heart <= 8 ? 0.5 : 2.2 - rival.aggression * 2;
  return bestValue > threshold ? best : -1;
}
export function choosePlayerBlock(state, attackerCard) {
  // Autopilot/demo only: the table plays your side with the same honesty.
  const me = state.player;
  if (attackerCard.tag === 'pierce') return -1;
  const threat = attackerCard.power - me.shield;
  if (threat <= 2) return -1;
  let best = -1, bestGuard = 0;
  me.hand.forEach((c, i) => { if (c.guard > bestGuard && c.power <= 6) { bestGuard = c.guard; best = i; } });
  return bestGuard >= 3 || me.heart <= 8 ? best : -1;
}
export function chooseAttack(state, side) {
  const me = side === 'player' ? state.player : state.foe;
  const foe = side === 'player' ? state.foe : state.player;
  const rival = state.rival;
  let best = -1, bestScore = -Infinity;
  me.hand.forEach((c, i) => {
    let score = c.power * 2 - c.cost * (me.heart <= 10 ? 3.4 : 1.7);
    if (c.tag === 'pierce') score += 3;
    if (c.tag === 'steal') score += 3;
    if (c.tag === 'mend') score += me.heart <= 14 ? 5 : 1;
    if (c.tag === 'shield') score += me.shield === 0 ? 2.5 : 0.5;
    if (c.tag === 'draw') score += me.hand.length <= 3 ? 3 : 1;
    if (c.tag === 'forget' && side === 'player') score += state.memory.length >= 3 ? 4 : 1;
    if (c.tag === 'blaze') score += foe.heart < me.heart ? 3 : -2;
    if (c.tag === 'echo' && me.lastShown === c.suit) score += 4;
    if (side === 'foe') {
      // The rival has read your ledger too: it avoids feeding suits you block well and
      // leans into aggression when ahead on hearts.
      score += rival.aggression * c.power * 0.8;
      if (foe.heart <= c.power) score += 30; // lethal: take it
      if (me.heart <= 6 && c.cost >= 3) score -= 8; // do not suicide by cost
    } else if (foe.heart <= c.power) score += 30;
    score += state.rng() * 0.8;
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
}
export function maybeSpendPower(state, side) {
  const me = side === 'player' ? state.player : state.foe;
  for (const suit of ['heart', 'club', 'spade', 'diamond']) {
    if (me.charges[suit] >= 4) {
      if (suit === 'heart' && me.heart > me.heartMax - 3) continue;
      if (suit === 'club' && me.shield >= 6) continue;
      if (suit === 'diamond' && me.hand.length >= 6) continue;
      return spendPower(state, side, suit);
    }
  }
  return false;
}
export function tauntFor(state) {
  const r = state.rival;
  return r.taunts[Math.floor(state.rng() * r.taunts.length)];
}
