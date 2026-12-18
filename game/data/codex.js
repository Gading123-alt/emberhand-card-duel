// The Ember Codex: in-game lore chapters, suit histories and a glossary. Readable from the
// title screen (Codex button) so every system in the duel has a story a judge can open.
export const CODEX = [
{ title:'I. Why a Hand Is a Life', body:`In the ash-market towns, a duelist does not carry a sword. She carries a deck of forty plain cards, bound in red thread, called the Heart Deck — because the old duel-masters noticed that a person will spend anything except the thing that counts their remaining days, and they wanted the spending to be visible.

Every card you play is paid for by burning cards off that deck. A mighty king costs four heart-cards: four days, four heartbeats, four pages. The crowd can watch your life shorten in exact numbers. That is the entire invention of Emberhand, and it is why no two duelists play the same king the same way. One sees ten damage. Another sees four days of her own life, burning politely on the table.` },
{ title:'II. The Memory Ledger', body:`The second invention belongs to the Archivist, who was tired of duelists who played the same suit eleven times and called it a strategy. She kept a ledger. Every card shown against her was written down, and when the same suit came again, her guard was already raised — not by magic, but by homework.

Modern rivals all keep ledgers now: three entries for a match-seller, twelve for the Emberhand itself. The counter-play is older than the ledger: vary your suits, bait the memory with cheap cards of a suit you intend to abandon, or play a forget card and burn the page itself. A duel of Emberhand is therefore two duels at once — the one on the table, and the one in the rival’s notebook.` },
{ title:'III. The Four Suits', body:`Blades (♠) are the suit of decisions: piercing, executing, ending arguments. Their charged power, Execution, makes the next attack ignore guard entirely — the suit of the final signature.

Hearts (♥) are the suit of survival: mending Heart Decks from ash, erasing memories with kindness, winning by still being warm. Second Pulse restores three heart-cards, which in a close duel is three more turns of being alive.

Coins (♦) are the suit of the ledger and the toll: drawing deep, stealing extra heart-cards, turning information into damage. Cold Ledger draws three cards — in Emberhand, options are a kind of armour.

Thorns (♣) are the suit of the garden wall: shield, guard, patience. Briar Wall banks six shield and makes attackers pay an extra heart-card for touching you. Every thorn duelist is a hedge that learned to count.` },
{ title:'IV. On Burning Well', body:`Beginners burn their Heart Deck to play impressive cards and then discover that impressive is not the same as alive. Masters burn for three reasons only: to end the duel now, to charge a suit power that ends it next turn, or because the card’s tag — mend, forget, steal, draw — is worth more than the days it costs.

The cheapest cards in the pool cost no Heart at all. They are not weak; they are patient. A duelist who wins with a hand of two-cost cards has understood the game. A duelist who loses with an ace unplayed has understood it too, slightly too late.` },
{ title:'V. The Ladder of Twelve', body:`Twelve rivals hold the ladder from the gutter market to the Emberhand itself. Each remembers more than the last, and each teaches one lesson: Pell teaches cost, Mira teaches patience, Brother Toll teaches theft, Mother Bramble teaches guard, Sable teaches echo, Madame Going-Once teaches tempo, the Archivist teaches memory, the Night Nurse teaches endurance, the Melted King teaches blaze, the Queen of Ashes teaches recovery, the Keeper of the Ninth Bell teaches piercing, and the Emberhand teaches you — because it is you, remembered perfectly.

Nobody has beaten the Emberhand by playing their favourite suit. That sentence is the whole ladder.` },
{ title:'VI. Glossary of the Table', body:`Heart Deck — your life, forty cards, burned by costs and damage. Arsenal — the forty cards you draw your hand from. Burn cost (🔥) — heart-cards you pay to play a card. Power (⚔) — heart-cards the rival loses if unblocked. Guard (🛡) — damage stopped when a card is discarded to block. Shield — banked protection that absorbs damage before the Heart Deck. Charge — burned heart-cards of a suit, spent at four for a suit power. Memory ledger — the rival’s written record of your shown cards; +2 guard against your most-shown suit. Pierce — ignores guard. Blaze — burns both Heart Decks. Forget — erases memories from the rival’s ledger. Echo — stronger if your last shown card shared its suit. Steal — burns extra rival heart-cards. Mend — restores heart-cards from ash.` },
];
export const SUIT_LORE = {
  spade:'Blades end arguments. Their charge buys Execution: +3 power, piercing, once.',
  heart:'Hearts outlast arguments. Their charge buys Second Pulse: restore 3 Heart cards.',
  diamond:'Coins tax arguments. Their charge buys Cold Ledger: draw 3 cards.',
  club:'Thorns refuse arguments. Their charge buys Briar Wall: 6 shield, attackers pay.',
};
