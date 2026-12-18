// sim.mjs — self-test: content counts are real, the inherit rule creates depth, campaign progresses.
// Run: node test/sim.mjs
import { CARDS, SUITS, EFFECTS } from '../game/src/cards-data.js';
import { BOONS } from '../game/src/boons-data.js';
import { RIVALS } from '../game/src/rivals-data.js';
import { newDuel, resolveRound, legalPlays, comboKind } from '../game/src/duel-rules.js';
import { choosePlay, simulateDuel } from '../game/src/opponent-ai.js';
import { newCampaign, currentRival, draftChoices, claimWreck, takeBoon } from '../game/src/campaign.js';
import { makeRng } from '../game/src/random.js';

let failures = 0;
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures++;
};

// --- content counts claimed in the title are honest ---
check('96 distinct cards', CARDS.length === 96 && new Set(CARDS.map((c) => c.id)).size === 96
  && new Set(CARDS.map((c) => c.name)).size === 96, `${CARDS.length} cards, ${new Set(CARDS.map((c) => c.name)).size} names`);
check('4 suits x 12 ranks x 2 variants', SUITS.length === 4
  && SUITS.every((s) => CARDS.filter((c) => c.suit === s.id).length === 24));
check('every card has power/cost/effect', CARDS.every((c) => c.power >= 1 && c.power <= 13
  && c.cost >= 1 && c.cost <= 3 && EFFECTS.some((e) => e.id === c.effect)));
check('6 rival captains, distinct styles', RIVALS.length === 6
  && new Set(RIVALS.map((r) => r.style)).size === 6, RIVALS.map((r) => r.name).join(', '));
check('24 relic boons', BOONS.length === 24 && new Set(BOONS.map((b) => b.id)).size === 24);

// --- the core rule: played cards cross into the opponent's next hand ---
{
  const state = newDuel(RIVALS[0], [], makeRng(42));
  const mine = [state.player.hand[0]], theirs = [state.rivalSide.hand[0]];
  const myId = mine[0].id, theirId = theirs[0].id;
  resolveRound(state, mine, theirs);
  check('your played card is dealt into the rival next hand (inherited)',
    state.rivalSide.hand.some((e) => e.id === myId && e.inherited));
  check('rival played card is dealt into your next hand (inherited)',
    state.player.hand.some((e) => e.id === theirId && e.inherited));
  check('hands refill after the trick', state.player.hand.length >= 5 && state.rivalSide.hand.length >= 5);
  check('combo kinds recognised', comboKind([{ id: 'anchor-5-0' }, { id: 'reef-5-1' }]) === 'pair'
    && comboKind([{ id: 'bell-3-0' }, { id: 'bell-4-0' }, { id: 'bell-5-0' }]) === 'run'
    && comboKind([{ id: 'bell-3-0' }, { id: 'bell-7-0' }, { id: 'bell-9-0' }]) === 'flush');
}

// --- depth proof: a bot that reads intent + prices the inherit crushes a greedy bot ---
{
  const rival = { ...RIVALS[1], hull: 30 }; // equal hulls: only decision quality differs
  const N = 200;
  let readerWins = 0, greedyWins = 0;
  for (let i = 0; i < N; i++) if (simulateDuel(rival, 'reader', 'greedy', makeRng(1000 + i)) === 'player') readerWins++;
  for (let i = 0; i < N; i++) if (simulateDuel(rival, 'greedy', 'greedy', makeRng(1000 + i)) === 'player') greedyWins++;
  check('reading bot beats greedy bot clearly', readerWins / N >= 0.7,
    `reader ${(readerWins / N * 100).toFixed(1)}% vs greedy-mirror ${(greedyWins / N * 100).toFixed(1)}% over ${N} duels each`);
}

// --- every rival style completes duels without crashing, over many seeds ---
{
  let ok = true, played = 0;
  for (const rival of RIVALS) for (let seed = 0; seed < 40; seed++) {
    const winner = simulateDuel(rival, 'reader', rival.style, makeRng(seed * 31 + 7));
    if (winner !== 'player' && winner !== 'rivalSide') ok = false;
    played++;
  }
  check('all 6 rival styles finish duels cleanly', ok, `${played} duels`);
}

// --- campaign: draft, claim, descend through all six captains ---
{
  const campaign = newCampaign(), rng = makeRng(99);
  let guard = 0;
  while (!campaign.finished && guard++ < 20) {
    const rival = currentRival(campaign);
    const duel = newDuel(rival, campaign.boons, rng, campaign.hullCarry);
    duel.player.salvage = 20; duel.player.hull = Math.max(5, duel.player.hull - 9);
    claimWreck(campaign, duel);
    if (!campaign.finished) {
      const choices = draftChoices(campaign, rng);
      if (choices.length !== 3) break;
      takeBoon(campaign, choices[0].id);
    }
  }
  check('campaign descends 6 captains with drafts between', campaign.finished && campaign.wins === 6
    && campaign.boons.length === 5, `wins ${campaign.wins}, relics ${campaign.boons.length}, salvage banked ${campaign.salvageBank}`);
}

// --- legal plays always exist (the game can never soft-lock) ---
{
  let ok = true;
  for (let seed = 0; seed < 200; seed++) {
    const state = newDuel(RIVALS[seed % 6], [], makeRng(seed + 5));
    if (!legalPlays(state, 'player').length || !choosePlay(state, 'rivalSide', state.rival.style, null).length) ok = false;
  }
  check('a legal play always exists', ok, '200 opening states');
}

console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL TESTS PASS');
process.exit(failures ? 1 : 0);
