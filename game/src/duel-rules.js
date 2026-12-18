// duel-rules.js — the one causal rule and everything it touches:
// EVERY CARD YOU PLAY IS DEALT FACE-UP INTO YOUR RIVAL'S NEXT HAND (and theirs into yours).
// Winning a trick therefore arms the captain across the wreck with the very cards that beat them.
import { cardById, counters } from './cards-data.js';
import { buildDeck, drawCards } from './deck.js';

export const HAND_SIZE = 5;
export const BASE_AIR = 4;
export const MAX_ROUNDS = 24;
const has = (state, side, boon) => side === 'player' && state.boons.includes(boon);

export function newDuel(rival, boons, rng, carryHull = null) {
  const maxHull = 30 + (boons.includes('thick-hull') ? 8 : 0);
  const state = {
    rival, boons: [...boons], rng, round: 1, over: false, winner: null,
    deck: buildDeck(rng, rival.suit), discard: [], log: [],
    lastPlayerSuit: null, lastPlayerPower: 0, secondWindUsed: false,
    player: { hull: carryHull ?? maxHull, maxHull, salvage: boons.includes('wreck-map') ? 6 : 0, hand: [], inherit: [] },
    rivalSide: { hull: rival.hull, maxHull: rival.hull, salvage: 0, hand: [], inherit: [] },
  };
  drawUp(state, 'player'); drawUp(state, 'rivalSide');
  return state;
}
export function handSize(state, side) { return HAND_SIZE + (has(state, side, 'deep-pockets') ? 1 : 0); }
export function airFor(state, side) {
  let air = BASE_AIR;
  if (has(state, side, 'extra-air')) air += 1;
  if (has(state, side, 'tide-clock') && state.round % 3 === 0) air += 2;
  return air;
}
// Next hand = the cards your opponent just played (face-up, marked inherited), topped up from the deck.
export function drawUp(state, side) {
  const s = state[side];
  for (const entry of s.inherit) s.hand.push({ id: entry.id, inherited: true });
  s.inherit = [];
  const need = Math.max(0, handSize(state, side) - s.hand.length);
  for (const id of drawCards(state, need)) s.hand.push({ id, inherited: false });
}
export function comboKind(entries) {
  const cards = entries.map((e) => cardById(e.id));
  if (cards.length === 1) return 'single';
  if (cards.length === 2 && cards[0].rank === cards[1].rank) return 'pair';
  if (cards.length === 3 && cards.every((c) => c.suit === cards[0].suit)) {
    const r = cards.map((c) => c.rank).sort((a, b) => a - b);
    return (r[1] === r[0] + 1 && r[2] === r[1] + 1) ? 'run' : 'flush';
  }
  return null;
}
export function playCost(state, side, entries) {
  let cost = entries.reduce((sum, e) => sum + cardById(e.id).cost, 0);
  if (has(state, side, 'greedy-hands')) cost -= entries.filter((e) => e.inherited).reduce((s, e) => s + cardById(e.id).cost, 0);
  if (has(state, side, 'cheap-air')) cost -= 1;
  return Math.max(0, cost);
}
export function isLegalPlay(state, side, entries) {
  return entries.length > 0 && comboKind(entries) !== null && playCost(state, side, entries) <= airFor(state, side);
}
export function playPower(state, side, entries, opposingSuit) {
  const cards = entries.map((e) => cardById(e.id));
  let power = cards.reduce((sum, c) => sum + c.power, 0);
  for (const e of entries) {
    const c = cardById(e.id);
    if (e.inherited) power += 2; // the deep gilds a gift: inherited cards strike +2 harder
    if (e.inherited && c.effect === 'echo') power += 2;
    if (e.inherited && side === 'rivalSide' && state.boons.includes('rust-tax')) power -= 2;
    if (e.inherited && side === 'player' && state.boons.includes('gilded-echo')) power += 2;
    if (opposingSuit && counters(c.suit, opposingSuit) && c.effect === 'surge')
      power += has(state, side, 'storm-lantern') ? 5 : 3;
  }
  const kind = comboKind(entries);
  if (kind === 'pair') power += 3 + (has(state, side, 'pair-rig') ? 4 : 0);
  if (kind === 'run') power += 6 + (has(state, side, 'run-rig') ? 5 : 0);
  if (kind === 'flush') power += 5 + (has(state, side, 'flush-rig') ? 5 : 0);
  if (opposingSuit && cards.some((c) => counters(c.suit, opposingSuit)))
    power += has(state, side, 'counter-chart') ? 5 : 3;
  return Math.max(1, power);
}
export const leadSuit = (entries) => cardById(entries[0].id).suit;
export const trickDamage = (diff) => Math.min(9, 3 + Math.floor(Math.abs(diff) / 3));

// Resolve one trick, then deal each side's played cards into the OTHER side's next hand.
export function resolveRound(state, playerPlay, rivalPlay) {
  const pPower = playPower(state, 'player', playerPlay, leadSuit(rivalPlay));
  const rPower = playPower(state, 'rivalSide', rivalPlay, leadSuit(playerPlay));
  let winner = pPower === rPower ? (state.boons.includes('mirror-keel') ? 'player' : 'tie')
    : pPower > rPower ? 'player' : 'rivalSide';
  const diff = Math.abs(pPower - rPower);
  const result = { pPower, rPower, winner, damage: 0, round: state.round };
  if (winner !== 'tie') {
    const loser = winner === 'player' ? 'rivalSide' : 'player';
    const winPlay = winner === 'player' ? playerPlay : rivalPlay;
    const losePlay = winner === 'player' ? rivalPlay : playerPlay;
    let dmg = trickDamage(diff) + (has(state, winner, 'harpoon') ? 2 : 0);
    if (losePlay.some((e) => cardById(e.id).effect === 'ballast'))
      dmg -= has(state, loser, 'ballast-heart') ? 6 : 3;
    if (loser === 'player' && state.boons.includes('barnacle')) dmg -= 1;
    dmg = Math.max(1, dmg);
    state[loser].hull -= dmg; result.damage = dmg;
    state[winner].salvage += 3 + (has(state, winner, 'salvage-net') ? 2 : 0)
      + (winPlay.some((e) => cardById(e.id).effect === 'greed') ? 3 : 0);
    if (winPlay.some((e) => cardById(e.id).effect === 'siphon'))
      state[winner].hull = Math.min(state[winner].maxHull, state[winner].hull + (has(state, winner, 'siphon-pump') ? 4 : 2));
    const snags = winPlay.some((e) => cardById(e.id).effect === 'snag')
      || (winner === 'player' && state.boons.includes('snag-hook') && diff >= 5);
    if (snags && state[loser].hand.length > 1) {
      const weakest = [...state[loser].hand].sort((a, b) => cardById(a.id).power - cardById(b.id).power)[0];
      state[loser].hand = state[loser].hand.filter((e) => e !== weakest);
      state.discard.push(weakest.id); result.snagged = weakest.id;
    }
  }
  // THE RULE: played cards cross the wreck into the opponent's next hand.
  removeFromHand(state, 'player', playerPlay);
  removeFromHand(state, 'rivalSide', rivalPlay);
  state.rivalSide.inherit.push(...playerPlay.map((e) => ({ id: e.id })));
  state.player.inherit.push(...rivalPlay.map((e) => ({ id: e.id })));
  state.lastPlayerSuit = leadSuit(playerPlay);
  state.lastPlayerPower = pPower;
  state.log.push(result);
  if (state.player.hull <= 0 && state.boons.includes('second-wind') && !state.secondWindUsed) {
    state.player.hull = 1; state.secondWindUsed = true; result.secondWind = true;
  }
  if (state.rivalSide.hull <= 0 || state.player.hull <= 0 || state.round >= MAX_ROUNDS || state.player.salvage >= 36 || state.rivalSide.salvage >= 36) {
    state.over = true;
    state.winner = state.player.salvage >= 36 && state.rivalSide.hull > 0 ? 'player' : state.rivalSide.salvage >= 36 && state.player.hull > 0 ? 'rivalSide' : state.rivalSide.hull <= 0 ? 'player' : state.player.hull <= 0 ? 'rivalSide'
      : (state.player.salvage + state.player.hull >= state.rivalSide.salvage + state.rivalSide.hull ? 'player' : 'rivalSide');
  } else {
    state.round += 1;
    if (state.boons.includes('pearl-heart'))
      state.player.hull = Math.min(state.player.maxHull, state.player.hull + 1);
    drawUp(state, 'player'); drawUp(state, 'rivalSide');
  }
  return result;
}
function removeFromHand(state, side, entries) {
  for (const e of entries) {
    const i = state[side].hand.indexOf(e);
    if (i >= 0) state[side].hand.splice(i, 1);
  }
}
export function legalPlays(state, side) {
  const hand = state[side].hand, plays = [];
  const combos = [];
  hand.forEach((e) => combos.push([e]));
  for (let i = 0; i < hand.length; i++) for (let j = i + 1; j < hand.length; j++) combos.push([hand[i], hand[j]]);
  for (let i = 0; i < hand.length; i++) for (let j = i + 1; j < hand.length; j++)
    for (let k = j + 1; k < hand.length; k++) combos.push([hand[i], hand[j], hand[k]]);
  for (const c of combos) if (isLegalPlay(state, side, c)) plays.push(c);
  return plays;
}
