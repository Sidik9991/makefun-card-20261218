// opponent-ai.js — six rival personalities, plus the two bots the self-test pits against each other.
// The reader prices the inherit: a card's true cost is what it will do to you next round.
import { cardById } from './cards-data.js';
import { legalPlays, playPower, leadSuit, trickDamage, resolveRound, newDuel } from './duel-rules.js';
import { makeRng } from './random.js';

const rawPower = (entries) => entries.reduce((s, e) => s + cardById(e.id).power, 0);

// Value of a play given the opposing power/suit: win cheap, lose cheaper, never gift a bomb for free.
export function evaluatePlay(state, side, entries, oppPower, oppSuit) {
  const power = playPower(state, side, entries, oppSuit);
  const gift = rawPower(entries); // what the opponent inherits from this play
  let value;
  if (power > oppPower) value = 18 + trickDamage(power - oppPower) * 2.2;
  else if (power === oppPower) value = 2;
  else value = -trickDamage(oppPower - power) * 2.2;
  value -= gift * 0.55;                       // the inherit tax: arming the rival hurts
  value -= entries.length * 0.4;              // combos spend more of your future
  if (entries.some((e) => e.inherited)) value += 1.2; // replaying their gift back is efficient
  const foeHull = side === 'player' ? state.rivalSide.hull : state.player.hull;
  if (power > oppPower && trickDamage(power - oppPower) >= foeHull) value += 40; // take the kill
  return value;
}

export function choosePlay(state, side, style, intent = null) {
  const plays = legalPlays(state, side);
  if (!plays.length) return [state[side].hand[0]];
  const oppSuit = intent ? leadSuit(intent) : null;
  const power = (p) => playPower(state, side, p, oppSuit);
  const byPower = [...plays].sort((a, b) => power(a) - power(b));
  switch (style) {
    case 'greedy': return byPower[byPower.length - 1];                    // slam the bomb, gift the bomb
    case 'hoarder': return byPower[0];                                    // keep everything, bleed slowly
    case 'counter': {                                                     // answer last round's suit
      const target = state.lastPlayerSuit;
      const countersPlay = plays.filter((p) => p.some((e) => cardById(e.id).suit !== target));
      const pool = (countersPlay.length ? countersPlay : plays).sort((a, b) => power(a) - power(b));
      return pool[Math.floor(pool.length / 2)];
    }
    case 'mirror': {                                                      // match the player's last power
      const goal = Math.max(4, state.lastPlayerPower + 1);
      return [...plays].sort((a, b) => Math.abs(power(a) - goal) - Math.abs(power(b) - goal))[0];
    }
    case 'gambler': return state.rng() < 0.5 ? byPower[0] : byPower[byPower.length - 1];
    case 'reader': {                                                      // prices the inherit, sees intent
      const oppPower = intent ? playPower(state, side === 'player' ? 'rivalSide' : 'player', intent, null) : 8;
      const score = (p) => evaluatePlay(state, side, p, oppPower, oppSuit)
        + (intent && side === 'player' ? lookahead(state, p, intent) : 0);
      return [...plays].sort((a, b) => score(b) - score(a))[0];
    }
    default: return byPower[Math.floor(byPower.length / 2)];
  }
}

// Telegraph: the rival's intent is chosen before the player commits, and shown face-up.
export function rivalIntent(state) {
  return choosePlay(state, 'rivalSide', state.rival.style, null);
}
export function intentText(state, intent) {
  const cards = intent.map((e) => cardById(e.id));
  const power = playPower(state, 'rivalSide', intent, null);
  return `${state.rival.name} will play ${cards.map((c) => c.name).join(' + ')} — power ${power}. ` +
    `Whatever you answer with becomes THEIR next hand.`;
}
// Bot-vs-bot duel for the self-test: styleA reads B's telegraphed intent, B plays blind.
export function simulateDuel(rival, styleA, styleB, rng) {
  const state = newDuel({ ...rival, style: styleB }, [], rng);
  while (!state.over) {
    const intent = choosePlay(state, 'rivalSide', styleB, null);
    const mine = choosePlay(state, 'player', styleA, intent);
    resolveRound(state, mine, intent);
  }
  return state.winner;
}

// One-trick lookahead: play it in a cloned wreck, then price the hand you just dealt the rival.
function lookahead(state, myPlay, intent) {
  const clone = JSON.parse(JSON.stringify({ ...state, rng: undefined, log: [] }));
  clone.rng = makeRng(777 + state.round * 131);
  const mine = myPlay.map((e) => clone.player.hand[state.player.hand.indexOf(e)]);
  const theirs = intent.map((e) => clone.rivalSide.hand[state.rivalSide.hand.indexOf(e)]);
  resolveRound(clone, mine, theirs);
  if (clone.over) return clone.winner === 'player' ? 60 : -60;
  const nextIntent = choosePlay(clone, 'rivalSide', 'greedy', null);
  const nextPower = playPower(clone, 'rivalSide', nextIntent, null);
  let best = -Infinity;
  for (const p of legalPlays(clone, 'player'))
    best = Math.max(best, evaluatePlay(clone, 'player', p, nextPower, leadSuit(nextIntent)));
  return 0.8 * best + (clone.player.hull - clone.rivalSide.hull) * 0.3;
}
