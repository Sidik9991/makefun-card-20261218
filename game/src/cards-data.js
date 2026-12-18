// cards-data.js — the 96 illustrated salvage cards: 4 suits x 12 ranks x 2 wreck-variants.
// Suits are told apart by colour AND shape. Counter wheel: Anchor > Bell > Current > Reef > Anchor.
export const SUITS = [
  { id: 'anchor',  name: 'Anchor',  color: '#f2b13c', deep: '#7a4d08', beats: 'bell',    glyph: 'anchor' },
  { id: 'bell',    name: 'Bell',    color: '#2fd4c4', deep: '#075e57', beats: 'current', glyph: 'bell' },
  { id: 'current', name: 'Current', color: '#5aa2ff', deep: '#173f7d', beats: 'reef',    glyph: 'wave' },
  { id: 'reef',    name: 'Reef',    color: '#ff6f91', deep: '#7d1f3a', beats: 'anchor',  glyph: 'coral' },
];
export const suitById = (id) => SUITS.find((s) => s.id === id);
export const counters = (a, b) => suitById(a)?.beats === b;

// One named wreck-treasure per suit/rank/variant: 24 names per suit, 96 distinct cards.
const NAMES = {
  anchor: ['Rust Hook','Harbour Chain','Kedge Stone','Iron Fluke','Storm Shank','Widow Anchor','Crown Stock','Bent Arm','Deep Grapple','Salt Shackle','Admiral Anchor','Graveyard Hook','Brass Capstan','Chain Locker','Mooring Eye','Tide Anchor','Forge Ring','Anchor Bell','Drowned Stock','Pirate Kedge','Iron Crown','Last Mooring','Leviathan Hook','Heart Anchor'],
  bell: ['Deck Bell','Fog Chime','Diving Bell','Signal Gong','Brass Tongue','Watch Bell','Storm Chime','Glass Bell','Harbour Gong','Sunken Peal','Captain Bell','Tide Chime','Air Bell','Copper Voice','Night Gong','Rescue Bell','Pearl Chime','Iron Peal','Chapel Bell','Deep Gong','Silver Tongue','Wreck Bell','Abyss Chime','Heart Bell'],
  current: ['Slack Tide','Rip Current','Cold Stream','Gyre Turn','Undertow','Trade Flow','Moon Pull','Black Current','Foam Race','Deep Drift','Storm Surge','Eddy Ring','Salt River','Night Flow','Cross Tide','Whirlpool','Warm Current','Glass Stream','Return Tide','Abyss Drift','Cyclone Gyre','Silent Undertow','King Tide','Heart Current'],
  reef: ['Pink Coral','Brain Coral','Sea Fan','Anemone Crown','Pearl Branch','Fire Coral','Staghorn','Blue Sponge','Coral Gate','Shell Garden','Red Fan','Living Stone','Kelp Throne','Coral Bell','Star Reef','Moon Coral','Thorn Branch','Glass Sponge','Coral Crown','Deep Garden','Blood Coral','Ancient Reef','Heart Coral','First Reef'],
};
// Effect tags cycle by rank so every card combines: counter, pair/run, inherit-echo, heal, shield, snag.
export const EFFECTS = [
  { id: 'surge',   label: 'SURGE',   text: '+3 power when it counters the rival suit' },
  { id: 'echo',    label: 'ECHO',    text: '+2 power when inherited from the rival' },
  { id: 'siphon',  label: 'SIPHON',  text: 'win the trick: mend 2 hull' },
  { id: 'ballast', label: 'BALLAST', text: 'lose the trick: take 3 less damage' },
  { id: 'snag',    label: 'SNAG',    text: 'win the trick: rival discards their weakest card' },
  { id: 'greed',   label: 'GREED',   text: 'win the trick: +3 salvage' },
];
export const CARDS = [];
for (const suit of SUITS) {
  for (let rank = 1; rank <= 12; rank++) {
    for (let variant = 0; variant < 2; variant++) {
      const i = (rank - 1) * 2 + variant;
      CARDS.push({
        id: `${suit.id}-${rank}-${variant}`,
        name: NAMES[suit.id][i],
        suit: suit.id,
        rank,
        variant,
        power: rank + (variant ? 1 : 0),          // 1..13
        cost: Math.min(3, Math.ceil(rank / 4)),    // 1..3 air
        effect: EFFECTS[(rank + variant * 3) % EFFECTS.length].id,
      });
    }
  }
}
export const cardById = (id) => CARDS.find((c) => c.id === id);
export const effectOf = (card) => EFFECTS.find((e) => e.id === card.effect);
