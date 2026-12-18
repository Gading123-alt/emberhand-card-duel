// Table rendering: both hands face-up and readable, Heart Deck life totals as burning
// stacks, the rival memory ledger, suit charges, and the croupier log that explains
// every burn. Pure string templates; main.js owns state and events.
import { SUITS } from '../data/cards.js';
import { rememberedSuit } from './engine.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const glyph = (suit) => SUITS[suit].glyph;

export function cardHtml(card, opts = {}) {
  const s = SUITS[card.suit];
  const cls = ['card', `suit-${card.suit}`, opts.small ? 'small' : '', opts.playable ? 'playable' : '',
    opts.selected ? 'selected' : '', opts.remembered ? 'remembered' : ''].join(' ');
  return `<button class="${cls}" ${opts.attrs || ''} style="--suit:${s.colour}" title="${esc(card.name)} — ${esc(card.text)} “${esc(card.flavour)}”">
    <span class="card-corner tl"><b>${card.rank}</b><i>${s.glyph}</i></span>
    <span class="card-art"><span class="card-sigil">${s.glyph}</span><span class="card-rank-big">${card.rank}</span></span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-stats"><span class="stat cost" title="Burn cost: heart-cards you pay">🔥${card.cost}</span>
    <span class="stat pow" title="Power: rival heart-cards burned">⚔${card.power}</span>
    <span class="stat grd" title="Guard when discarded to block">🛡${card.guard}</span></span>
    ${opts.small ? '' : `<span class="card-text">${esc(card.text)}</span>`}
    <span class="card-corner br"><b>${card.rank}</b><i>${s.glyph}</i></span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
    ${opts.remembered ? '<span class="card-memory">REMEMBERED +2🛡</span>' : ''}
  </button>`;
}
function heartStack(who, side) {
  const pct = Math.max(0, Math.min(100, (who.heart / who.heartMax) * 100));
  const flames = who.heart <= 6 ? '🔥🔥🔥' : who.heart <= 12 ? '🔥🔥' : '🔥';
  return `<div class="heart-stack ${side} ${who.heart <= 6 ? 'critical' : ''}" id="heart-${side}">
    <div class="heart-label">${side === 'player' ? 'YOUR LIFE' : 'RIVAL LIFE'} · HEART DECK</div>
    <div class="heart-num">${who.heart}<span>/${who.heartMax}</span></div>
    <div class="heart-bar"><div class="heart-fill" style="width:${pct}%"></div></div>
    <div class="heart-sub">${flames} ${who.heart} cards between ${side === 'player' ? 'you' : 'them'} and ash
    ${who.shield ? ` · 🛡 shield ${who.shield}` : ''} · arsenal ${who.arsenal.length}</div>
  </div>`;
}
function chargesHtml(who, side, interactive) {
  return `<div class="charges ${side}">${Object.entries(SUITS).map(([suit, s]) => {
    const n = who.charges[suit], ready = n >= 4;
    const pips = '●'.repeat(Math.min(4, n)) + '○'.repeat(Math.max(0, 4 - n));
    return `<button class="charge ${ready && interactive ? 'ready' : ''}" style="--suit:${s.colour}"
      ${interactive && ready ? `data-power="${suit}"` : 'disabled'}
      title="${s.powerName}: ${esc(s.powerText)}">${s.glyph} ${pips}${ready ? ' READY' : ''}</button>`;
  }).join('')}</div>`;
}
function memoryHtml(state) {
  const memSuit = rememberedSuit(state);
  const rows = state.memory.length
    ? state.memory.map((m) => `<span class="mem-chip ${m.suit === memSuit ? 'hot' : ''}" style="--suit:${SUITS[m.suit].colour}">${m.rank}${glyph(m.suit)} ${esc(m.name)}</span>`).join('')
    : '<span class="mem-empty">Nothing yet. Show a card and it is written here.</span>';
  return `<aside class="ledger" id="ledger">
    <h3>📖 MEMORY LEDGER — SHE REMEMBERS <span>${state.memory.length}/${state.rival.memory}</span></h3>
    <div class="mem-chips">${rows}</div>
    <p>${memSuit
      ? `Most-shown suit: <b style="color:${SUITS[memSuit].colour}">${glyph(memSuit)} ${SUITS[memSuit].name}</b> — rival guard <b>+2</b> against it. Vary suits or burn the page with a forget card.`
      : 'Every card you show is filed here. Guard gains +2 against your most-shown suit.'}</p>
  </aside>`;
}
function logHtml(state) {
  const rows = state.log.slice(-7).map((l) => `<div class="log-line ${l.kind}">${esc(l.text)}</div>`).join('');
  return `<div class="log" id="log">${rows}</div>`;
}
export function tableHtml(state, ui) {
  const r = state.rival, memSuit = rememberedSuit(state);
  const foeCards = state.foe.hand.map((c) =>
    cardHtml(c, { small: true, remembered: false })).join('');
  const myCards = state.player.hand.map((c, i) =>
    cardHtml(c, { playable: ui.canPlay, key: i + 1, attrs: `data-play="${i}"`,
      remembered: memSuit === c.suit && state.memory.length >= 2 })).join('');
  return `<section class="table-screen">
    <header class="duel-head">
      <div class="rival-plate" style="--hue:${r.hue}">
        <div class="rival-sigil">${r.sigil}</div>
        <div><h2>${esc(r.name)}</h2><p>${esc(r.title)} · remembers ${r.memory} cards</p>
        <p class="taunt">“${esc(ui.taunt || r.intro)}”</p></div>
      </div>
      <div class="round-plate">ROUND <b>${state.round}</b><span>${state.phase === 'over' ? 'DUEL OVER'
        : state.turn === 'player' ? 'YOUR MOVE — click a card (or 1–6)' : 'RIVAL IS PLAYING…'}</span>
        <span class="score-line">score ${ui.score} · dealt ${state.stats.dealt} · burned ${state.stats.burned}</span></div>
      ${heartStack(state.foe, 'foe')}
    </header>
    <div class="foe-row">
      <div class="hand-label">RIVAL HAND — face up, read it</div>
      <div class="hand foe-hand">${foeCards || '<div class="empty-hand">hand empty</div>'}</div>
      ${chargesHtml(state.foe, 'foe', false)}
    </div>
    <div class="mid-row">
      ${memoryHtml(state)}
      <div class="arena" id="arena">
        <div class="arena-banner">${esc(ui.banner || 'YOUR HAND IS YOUR LIFE')}</div>
        <div class="arena-sub">${esc(ui.bannerSub || 'Playing a card burns your own Heart Deck. Damage burns theirs. They remember every suit you show.')}</div>
        ${ui.lastPlayed ? `<div class="arena-card">${cardHtml(ui.lastPlayed, {})}</div>` : '<div class="arena-flame">🔥</div>'}
        <div class="arena-actions">
          <button data-action="pass" ${ui.canPlay ? '' : 'disabled'}>Pass · burn 1, draw 2 (Space)</button>
          <button data-action="help">How to play (H)</button>
          <button data-action="mute">${ui.muted ? 'Unmute (M)' : 'Mute (M)'}</button>
          <button data-action="quit">Leave table</button>
        </div>
      </div>
      <div class="side-col">${logHtml(state)}
        <div class="legend">🔥 burn cost you pay · ⚔ power burns rival heart · 🛡 guard when blocking<br>
        Suit charge 4 = power: ♠ Execution · ♥ Second Pulse · ♦ Cold Ledger · ♣ Briar Wall</div>
      </div>
    </div>
    <div class="player-row">
      ${heartStack(state.player, 'player')}
      <div class="hand-wrap"><div class="hand-label">YOUR HAND — 🔥 cost is paid from YOUR life</div>
      <div class="hand player-hand">${myCards || '<div class="empty-hand">hand empty — pass to draw</div>'}</div></div>
      <div class="player-side">${chargesHtml(state.player, 'player', ui.canPlay)}
        <div class="charge-note">Burned heart-cards charge suits.<br>Click a READY suit to spend it.</div></div>
    </div>
  </section>`;
}
export function titleHtml(ui) {
  const ladder = ui.rivals.map((r, i) => `<button class="rung ${i <= ui.unlocked ? '' : 'locked'} ${i === ui.selected ? 'selected' : ''}"
    data-rival="${i}" ${i <= ui.unlocked ? '' : 'disabled'} style="--hue:${r.hue}">
    <span class="rung-sigil">${r.sigil}</span><span class="rung-name">${i + 1}. ${esc(r.name)}</span>
    <span class="rung-meta">♥${r.heart + 12} · remembers ${r.memory}${ui.beaten.includes(r.id) ? ' · BEATEN ✓' : ''}</span></button>`).join('');
  return `<section class="title-screen">
    <div class="title-left">
      <div class="title-kicker">A CARD DUEL WHERE PLAYING COSTS YOU YOUR LIFE</div>
      <h1 class="game-title">EMBER<span>HAND</span></h1>
      <p class="title-slogan">YOUR HAND IS YOUR LIFE.</p>
      <p class="title-pitch">Your life is a 40-card Heart Deck. Every card you play <b>burns your own heart-cards</b> as its cost;
      its power burns the rival’s. And the rival <b>remembers every card you show</b> — guard +2 against your favourite suit.
      120 cards · 12 rivals who remember · 4 suit powers charged by your own burning.</p>
      <div class="title-actions">
        <button class="big-btn primary" data-action="start">▶ DUEL ${esc(ui.rivals[ui.selected].name.toUpperCase())}</button>
        <button class="big-btn" data-action="quick">Quick duel</button>
        <button class="big-btn" data-action="daily">Daily Ember · ${esc(ui.dailyName)}</button>
        <button class="big-btn" data-action="demo">Watch the table play itself</button>
        <button class="big-btn" data-action="codex">Ember Codex</button>
        <button class="big-btn" data-action="help">How to play</button>
      </div>
      <div class="title-how">
        <span>🔥 cost = your heart-cards burned</span><span>⚔ power = rival heart-cards burned</span>
        <span>🛡 guard = block by discarding</span><span>🗝 memory = +2 guard vs your most-shown suit</span>
      </div>
      <p class="title-keys">Mouse or keys 1–6 play · Space pass · P suit power · H help · M mute. Progress saves on this device.</p>
    </div>
    <div class="title-right">
      <h3>THE LADDER OF TWELVE — each remembers more</h3>
      <div class="ladder">${ladder}</div>
      <div class="rival-detail" style="--hue:${ui.rivals[ui.selected].hue}">
        <b>${ui.rivals[ui.selected].sigil} ${esc(ui.rivals[ui.selected].name)}</b> — ${esc(ui.rivals[ui.selected].title)}<br>
        ${esc(ui.rivals[ui.selected].style)}<br><i>“${esc(ui.rivals[ui.selected].intro)}”</i>
      </div>
    </div>
  </section>`;
}
export function resultHtml(state, ui) {
  const won = state.winner === 'player', r = state.rival;
  return `<section class="result-screen ${won ? 'win' : 'lose'}">
    <div class="result-kicker">${won ? 'THE RIVAL HEART DECK IS ASH' : 'YOUR HEART DECK IS ASH'}</div>
    <h1>${won ? 'YOU WIN' : 'YOU LOSE'}</h1>
    <p class="result-line">${esc(ui.resultLine)}</p>
    ${ui.honour ? `<p class="result-honour">🏆 Table title: <b>${esc(ui.honour.name)}</b> — ${esc(ui.honour.note)}</p>` : ''}
    <p class="result-quote">“${esc(won ? r.beaten : r.victorious)}” — ${esc(r.name)}</p>
    <div class="result-stats">
      <span>Your heart left <b>${state.player.heart}/${state.player.heartMax}</b></span>
      <span>Rival heart left <b>${state.foe.heart}/${state.foe.heartMax}</b></span>
      <span>Rounds <b>${state.round}</b></span><span>Cards played <b>${state.stats.played}</b></span>
      <span>Your heart-cards burned <b>${state.stats.burned}</b></span>
      <span>Damage dealt <b>${state.stats.dealt}</b></span>
      <span>Suit powers <b>${state.stats.powers}</b></span><span>Score <b>${ui.score}</b></span>
    </div>
    <div class="result-memory">The ledger at the end: ${state.memory.length
      ? state.memory.map((m) => `${m.rank}${glyph(m.suit)}`).join(' · ') : 'empty — you were never known.'}</div>
    <div class="title-actions center">
      ${won && ui.nextRival ? `<button class="big-btn primary" data-action="next">▶ Next rival: ${esc(ui.nextRival.name)}</button>` : ''}
      <button class="big-btn ${won && ui.nextRival ? '' : 'primary'}" data-action="rematch">Rematch</button>
      <button class="big-btn" data-action="quit">Back to ladder</button>
    </div>
  </section>`;
}
