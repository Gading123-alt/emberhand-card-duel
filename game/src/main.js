// EMBERHAND main: screens (title ladder / duel table / result / codex / help), input
// (mouse + keyboard), rival turn pacing, autopilot demo, daily seed, saved progress,
// and deterministic ?shot= staging used for the entry screenshots (real game states).
import { RIVALS, rivalById } from '../data/rivals.js';
import { TUTORIAL, RESULT_LINES, DAILY_NAMES } from '../data/lines.js';
import { CODEX } from '../data/codex.js';
import { JOURNAL } from '../data/journal.js';
import { titleFor } from '../data/titles.js';
import { COURT } from '../data/court.js';
import { createMatch, playCard, passTurn, spendPower, endTurn, scoreOf, rememberedSuit } from './engine.js';
import { chooseBlock, choosePlayerBlock, chooseAttack, maybeSpendPower, tauntFor } from './ai.js';
import { titleHtml, tableHtml, resultHtml, esc } from './render.js';
import { initFx, burstAt, freezeFx } from './fx.js';
import { sfx, toggleMute, isMuted, startDrone } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('emberhand-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('emberhand-' + k, JSON.stringify(v)); } catch { /* private mode */ } },
};
const ui = {
  screen: 'title', selected: 0, unlocked: store.get('unlocked', 0), beaten: store.get('beaten', []),
  state: null, busy: false, demo: false, banner: '', bannerSub: '', taunt: '', lastPlayed: null,
  panel: null, dailyName: DAILY_NAMES[new Date().getDate() % DAILY_NAMES.length],
};
const seedFrom = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

function render() {
  if (ui.screen === 'title') {
    app.innerHTML = titleHtml({ rivals: RIVALS, selected: ui.selected, unlocked: ui.unlocked,
      beaten: ui.beaten, dailyName: ui.dailyName });
  } else if (ui.screen === 'table') {
    app.innerHTML = tableHtml(ui.state, { canPlay: !ui.busy && !ui.demo && ui.state.phase === 'play' && ui.state.turn === 'player',
      score: scoreOf(ui.state), banner: ui.banner, bannerSub: ui.bannerSub, taunt: ui.taunt,
      lastPlayed: ui.lastPlayed, muted: isMuted() });
  } else if (ui.screen === 'result') {
    const idx = RIVALS.findIndex((r) => r.id === ui.state.rival.id);
    app.innerHTML = resultHtml(ui.state, { score: scoreOf(ui.state), resultLine: resultLine(), honour: titleFor(ui.state),
      nextRival: ui.state.winner === 'player' && RIVALS[idx + 1] ? RIVALS[idx + 1] : null });
  }
  if (ui.panel) app.insertAdjacentHTML('beforeend', panelHtml(ui.panel));
  window.__ember = { screen: ui.screen, phase: ui.state?.phase, winner: ui.state?.winner,
    playerHeart: ui.state?.player.heart, foeHeart: ui.state?.foe.heart, round: ui.state?.round };
}
function panelHtml(kind) {
  if (kind === 'help') return `<div class="panel-overlay"><div class="panel"><h2>How to play EMBERHAND</h2>
    ${TUTORIAL.map((t) => `<h3>${esc(t.title)}</h3><p>${esc(t.body)}</p>`).join('')}
    <button class="big-btn primary" data-action="close-panel">Back to the table</button></div></div>`;
  return `<div class="panel-overlay"><div class="panel"><h2>The Ember Codex</h2>
    ${CODEX.map((c) => `<h3>${esc(c.title)}</h3><p>${esc(c.body)}</p>`).join('')}
    <h2>The Duelist’s Journal</h2>
    ${JOURNAL.map((c) => `<h3>${esc(c.title)}</h3><p>${esc(c.body)}</p>`).join('')}
    <h2>The Court of Embers</h2>
    ${COURT.map((c) => `<h3>${esc(c.card)}</h3><p>${esc(c.body)}</p>`).join('')}
    <button class="big-btn primary" data-action="close-panel">Close the codex</button></div></div>`;
}
function resultLine() {
  const s = ui.state;
  if (s.winner !== 'player') return RESULT_LINES.standard;
  if (s.player.heart >= 24) return RESULT_LINES.flawless;
  if (s.player.heart <= 3) return RESULT_LINES.pyrrhic;
  if (s.foe.heart === 0 && s.round >= 9) return RESULT_LINES.close;
  return RESULT_LINES.standard;
}
function startDuel(rival, seed, demo = false) {
  ui.state = createMatch(rival, seed);
  ui.screen = 'table'; ui.demo = demo; ui.busy = false; ui.lastPlayed = null;
  ui.taunt = rival.intro;
  ui.banner = `${rival.name.toUpperCase()} — ♥ ${rival.heart + 12} · REMEMBERS ${rival.memory}`;
  ui.bannerSub = 'Your hand is your life: 🔥 cost burns YOUR Heart Deck, ⚔ power burns theirs.';
  render(); startDrone();
  if (demo) setTimeout(demoStep, 700);
}
function afterPlayerMove() {
  render();
  if (ui.state.phase === 'over') return setTimeout(showResult, 1100);
  ui.busy = true; render();
  setTimeout(rivalTurn, ui.demo ? 420 : 950);
}
function rivalTurn() {
  const s = ui.state; if (!s || s.phase !== 'play') { ui.busy = false; return render(); }
  maybeSpendPower(s, 'foe');
  const idx = chooseAttack(s, 'foe');
  if (idx < 0 || s.foe.hand.length === 0) { passTurn(s, 'foe'); ui.banner = 'RIVAL PASSES'; }
  else {
    const card = s.foe.hand[idx];
    const block = ui.demo ? choosePlayerBlock(s, card) : -1;
    ui.lastPlayed = card;
    ui.banner = `${s.rival.name.split(' ')[0].toUpperCase()} PLAYS ${card.name.toUpperCase()}`;
    ui.bannerSub = `🔥${card.cost} paid from the rival heart · ⚔${card.power} aimed at yours · 🛡${card.guard}`;
    playCard(s, 'foe', idx, block);
    sfx.play(); setTimeout(() => sfx.hit(), 180);
    if (s.rng() < 0.45) ui.taunt = tauntFor(s);
  }
  endTurn(s); ui.busy = false; render();
  burstAt('#heart-player', 30, 18);
  if (s.phase === 'over') setTimeout(showResult, 1100);
  else if (ui.demo) setTimeout(demoStep, 620);
}
function demoStep() {
  const s = ui.state; if (!s || s.phase !== 'play' || !ui.demo) return;
  maybeSpendPower(s, 'player');
  const idx = chooseAttack(s, 'player');
  if (idx < 0) passTurn(s, 'player');
  else {
    const card = s.player.hand[idx];
    ui.lastPlayed = card;
    ui.banner = `YOU PLAY ${card.name.toUpperCase()}`;
    ui.bannerSub = `🔥${card.cost} from your heart · ⚔${card.power} at theirs — and it is remembered.`;
    playCard(s, 'player', idx, chooseBlock(s, card));
    sfx.play();
  }
  endTurn(s); afterPlayerMove();
}
function showResult() {
  const s = ui.state; ui.screen = 'result'; ui.demo = false;
  if (s.winner === 'player') {
    sfx.win();
    if (!ui.beaten.includes(s.rival.id)) { ui.beaten.push(s.rival.id); store.set('beaten', ui.beaten); }
    const idx = RIVALS.findIndex((r) => r.id === s.rival.id);
    if (idx + 1 > ui.unlocked && idx + 1 < RIVALS.length) { ui.unlocked = idx + 1; store.set('unlocked', ui.unlocked); }
    ui.selected = Math.min(idx + 1, RIVALS.length - 1);
  } else sfx.lose();
  render();
}
function playerPlay(index) {
  const s = ui.state;
  if (!s || ui.busy || ui.demo || s.phase !== 'play' || s.turn !== 'player') return;
  const card = s.player.hand[index]; if (!card) return;
  ui.lastPlayed = card;
  const memBefore = rememberedSuit(s);
  ui.banner = `YOU PLAY ${card.name.toUpperCase()}`;
  ui.bannerSub = `🔥${card.cost} burned from YOUR heart · ⚔${card.power} at the rival · filed in their memory. “${card.flavour}”`;
  playCard(s, 'player', index, chooseBlock(s, card));
  sfx.play(); if (card.cost) setTimeout(() => sfx.burn(), 160);
  if (memBefore === card.suit && s.memory.length >= 2) setTimeout(() => sfx.memory(), 320);
  endTurn(s); afterPlayerMove();
  requestAnimationFrame(() => { burstAt('#heart-foe', 38, 28); burstAt('#ledger', 16, 265); });
}
app.addEventListener('click', (e) => {
  const play = e.target.closest('[data-play]');
  if (play) return playerPlay(+play.dataset.play);
  const power = e.target.closest('[data-power]');
  if (power && ui.state && !ui.busy) {
    if (spendPower(ui.state, 'player', power.dataset.power)) { sfx.power(); ui.banner = 'SUIT POWER SPENT'; render(); }
    return;
  }
  const rung = e.target.closest('[data-rival]');
  if (rung) { ui.selected = +rung.dataset.rival; sfx.click(); return render(); }
  const btn = e.target.closest('[data-action]'); if (!btn) return;
  const a = btn.dataset.action; sfx.click();
  if (a === 'start') startDuel(RIVALS[ui.selected], (Date.now() % 100000) + ui.selected * 977);
  else if (a === 'quick') { const i = Math.floor(Math.random() * (ui.unlocked + 1)); ui.selected = i; startDuel(RIVALS[i], Date.now() % 100000); }
  else if (a === 'daily') startDuel(RIVALS[6], seedFrom(new Date().toISOString().slice(0, 10)));
  else if (a === 'demo') startDuel(RIVALS[6], 20261218, true);
  else if (a === 'help') { ui.panel = 'help'; render(); }
  else if (a === 'codex') { ui.panel = 'codex'; render(); }
  else if (a === 'close-panel') { ui.panel = null; render(); }
  else if (a === 'mute') { toggleMute(); render(); }
  else if (a === 'quit') { ui.screen = 'title'; ui.demo = false; ui.state = null; render(); }
  else if (a === 'pass' && ui.state && !ui.busy && !ui.demo) {
    passTurn(ui.state, 'player'); ui.banner = 'YOU PASS — BURN 1, DRAW 2'; endTurn(ui.state); afterPlayerMove();
  } else if (a === 'rematch') startDuel(ui.state.rival, (Date.now() % 100000) + 13);
  else if (a === 'next') { const idx = RIVALS.findIndex((r) => r.id === ui.state.rival.id); ui.selected = idx + 1; startDuel(RIVALS[idx + 1], Date.now() % 100000); }
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && ui.panel) { ui.panel = null; return render(); }
  if (e.key === 'h' || e.key === 'H') { ui.panel = ui.panel === 'help' ? null : 'help'; return render(); }
  if (e.key === 'm' || e.key === 'M') { toggleMute(); return render(); }
  if (ui.screen === 'title' && e.key === 'Enter') return startDuel(RIVALS[ui.selected], Date.now() % 100000);
  if (ui.screen !== 'table') return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 7) playerPlay(n - 1);
  else if (e.key === ' ') { e.preventDefault(); app.querySelector('[data-action="pass"]')?.click(); }
  else if (e.key === 'p' || e.key === 'P') app.querySelector('[data-power]')?.click();
});
// ---- deterministic screenshot staging: real matches simulated to a telling moment ----
function simulate(state, turns) {
  for (let i = 0; i < turns && state.phase === 'play'; i++) {
    maybeSpendPower(state, 'player');
    const pi = chooseAttack(state, 'player');
    if (pi >= 0) { const c = state.player.hand[pi]; ui.lastPlayed = c; playCard(state, 'player', pi, chooseBlock(state, c)); }
    endTurn(state);
    if (state.phase !== 'play') break;
    maybeSpendPower(state, 'foe');
    const fi = chooseAttack(state, 'foe');
    if (fi >= 0) playCard(state, 'foe', fi, choosePlayerBlock(state, state.foe.hand[fi]));
    endTurn(state);
  }
}
function stageShot(kind, seed) {
  const rival = rivalById('archivist');
  if (kind === 'title') { ui.selected = 6; ui.unlocked = Math.max(ui.unlocked, 6); ui.screen = 'title'; render(); return; }
  ui.screen = 'table'; ui.demo = false; ui.busy = true;
  const turns = kind === 'memory' ? 6 : 5;
  for (let s = seed; s < seed + 160; s++) { // stage a live mid-duel, never a finished one
    ui.state = createMatch(rival, s); simulate(ui.state, turns);
    if (ui.state.phase === 'play' && ui.state.player.heart >= 9 && ui.state.foe.heart >= 9
      && ui.state.memory.length >= 4 && ui.state.player.hand.length >= 4 && ui.state.foe.hand.length >= 4) break;
  }
  if (kind === 'cover') {
    ui.banner = 'SHE REMEMBERS EVERY CARD YOU SHOW';
    ui.bannerSub = 'Your hand is your life: 🔥 cost burns YOUR heart, ⚔ power burns hers — and the ledger gives her +2 guard vs your favourite suit.';
    ui.taunt = 'Filed under: predictable. Show me another spade.';
  } else if (kind === 'memory') {
    ui.banner = 'THE LEDGER PAYS OUT: GUARD +2';
    ui.bannerSub = 'Vary your suits, bait her memory, or burn the page with a forget card.';
    ui.taunt = 'Page forty-one: you, burning.';
  } else if (kind === 'win' || kind === 'loss') {
    const want = kind === 'win' ? 'player' : 'foe';
    for (let s = seed; s < seed + 80; s++) { // a real simulated duel with the right winner
      ui.state = createMatch(rival, s); simulate(ui.state, 40);
      if (ui.state.phase === 'over' && ui.state.winner === want) break;
    }
    ui.screen = 'result';
  }
  render(); freezeFx(30);
  requestAnimationFrame(() => { burstAt('#heart-foe', 60, 26); burstAt('#arena', 46, 34); burstAt('#ledger', 26, 265); });
}
initFx();
const shot = params.get('shot');
if (shot) stageShot(shot, +(params.get('seed') || 7));
else if (params.get('auto') === '1') startDuel(RIVALS[6], +(params.get('seed') || 7), true);
else render();
