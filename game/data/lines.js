// Table commentary, tutorial script and result lines. The croupier narrates the duel so a
// screenshot always explains itself: what burned, what was remembered, what it cost.
export const CROUPIER = {
  start: [
    'The table is lit. Both Heart Decks are counted aloud.',
    'Cards face up, hearts face down. That is the whole cruelty.',
    'Your hand is your life. Spend it like it matters.',
    'The rival is already memorising your fingers.',
  ],
  burn: [
    '{name} burns {n} card(s) from their own Heart Deck to pay for {card}.',
    'The cost is paid in heart-cards: {name} burns {n}.',
    '{card} is played — and {name}’s own heart pays {n}.',
  ],
  hit: [
    '{card} lands for {n}. {target}’s Heart Deck burns down to {heart}.',
    'No block. {n} heart-cards turn to ash.',
    '{target} takes {n} through the guard. The table smells of it.',
  ],
  blocked: [
    '{target} discards {block} and stops {n} of the blow.',
    'Blocked with {block}. The ash is smaller than feared.',
    '{block} dies so its owner’s heart does not.',
  ],
  memoryBlock: [
    'MEMORY: {target} remembered your {suit} habit — guard +2.',
    'The ledger pays out: remembered {suit}, guard +2.',
    '{target} has seen that {suit} before. It shows.',
  ],
  pierce: [
    '{card} pierces straight through the guard.',
    'Guard is a story; {card} does not believe it.',
  ],
  mend: [
    '{name} gathers ash and restores {n} Heart card(s).',
    'Second pulse: {name}’s Heart Deck climbs back to {heart}.',
  ],
  shield: [
    '{name} banks {n} shield behind the thorns.',
    'Shield up: {name} will burn less next blow.',
  ],
  steal: [
    'The toll is collected: {n} extra Heart card(s) burn.',
    'Interest, taxes, tolls — {n} more heart-cards gone.',
  ],
  forget: [
    '{name} burns the page: {n} memor(ies) of you are erased.',
    'Forgotten, on purpose. The ledger smokes.',
  ],
  blaze: [
    'Blaze: both Heart Decks burn. The table itself flinches.',
    'Fire does not take sides. Both hearts pay.',
  ],
  power: [
    'Suit power spent: {power}. The charges turn to light.',
    '{power} — four burned suits, one bright moment.',
  ],
  lowHeart: [
    '{name} is down to {heart} Heart cards. The table goes quiet.',
    'Only {heart} heart-cards left for {name}. Every play is a wager now.',
  ],
  win: [
    'The rival Heart Deck is ash. Your hand is still warm. You win.',
    'Last card burned. The table bows to the survivor.',
  ],
  lose: [
    'Your Heart Deck is ash. The rival keeps the table, and the memory of you.',
    'No heart-cards left. The fire takes the rest of the evening.',
  ],
};
export const TUTORIAL = [
  { title: '1 · Your hand is your life', body: 'Your LIFE is your Heart Deck (40 cards). There is no other health bar. When it reaches 0, you lose — even with a perfect hand.' },
  { title: '2 · Playing burns you', body: 'Every card shows a BURN cost (🔥). Playing it burns that many cards off your own Heart Deck. A 10-power king that costs 4 is a loan taken against your own pulse.' },
  { title: '3 · Damage burns them', body: 'Power (⚔) burns the rival’s Heart Deck unless they discard a card to block with its GUARD (🛡). Pierce cards ignore guard entirely.' },
  { title: '4 · They remember you', body: 'Every card you show is written in the rival’s MEMORY ledger (top right). Their guard gains +2 against your most-shown suit. Vary your suits, or play forget cards to burn the page.' },
  { title: '5 · Burned suits charge powers', body: 'Cards you burn from your Heart Deck charge their suit. At 4 charge, spend it: ♠ Execution, ♥ Second Pulse, ♦ Cold Ledger, ♣ Briar Wall.' },
  { title: '6 · Keys', body: 'Click a card or press 1–6 to play it. Space passes (draw 2, burn 1). P spends a ready suit power. H opens help, M mutes, Esc closes panels.' },
];
export const RESULT_LINES = {
  flawless: 'Flawless: your Heart Deck barely smoked.',
  close: 'A duel decided by a single heart-card. The table will talk about this.',
  pyrrhic: 'You won with almost no heart left. Victory, lightly toasted.',
  standard: 'The ash settles. The ledger closes on this page.',
};
export const DAILY_NAMES = ['The Longest Night','Ash Wednesday','The Warm Room','Ninth Bell Eve','Ledger Day','The Melted Crown','Garden of Teeth','The Quiet Ward','Toll Bridge Day','The Second Hearth','Match-Seller’s Holiday','The Filed Heart'];
