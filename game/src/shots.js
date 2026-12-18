// shots.js — deterministic screenshot states (?shot=cover|title|win|loss&seed=1), rich mid-game frames.
import { newCampaign } from './campaign.js';
import { newDuel } from './duel-rules.js';
import { RIVALS } from './rivals-data.js';
import { makeRng } from './random.js';

const entry = (id, inherited = false) => ({ id, inherited });
export function shotApp(kind) {
  const campaign = newCampaign();
  campaign.rivalIndex = 2; campaign.wins = 2; campaign.salvageBank = 41;
  campaign.boons = ['rust-tax', 'counter-chart'];
  const duel = newDuel(RIVALS[2], campaign.boons, makeRng(7));
  duel.round = 4;
  duel.player.hull = 22; duel.rivalSide.hull = 17;
  duel.player.salvage = 15; duel.rivalSide.salvage = 11;
  duel.deck = duel.deck.slice(0, 61); duel.discard = duel.deck.slice(0, 9);
  duel.rivalSide.hand = [entry('bell-11-1'), entry('anchor-7-0'), entry('reef-9-1'), entry('current-4-0'), entry('bell-5-1', true)];
  duel.player.hand = [entry('current-12-1'), entry('anchor-8-1'), entry('reef-6-0'), entry('bell-10-0'), entry('anchor-3-1', true), entry('current-5-1')];
  const app = {
    screen: kind === 'title' ? 'title' : kind === 'win' ? 'win' : kind === 'loss' ? 'loss' : 'duel',
    campaign, duel, selected: new Set([1]), result: null, draft: [],
    intent: [duel.rivalSide.hand[0]],
    intentText: '',
  };
  if (kind === 'win') { duel.rivalSide.hull = 0; duel.player.salvage = 27; campaign.wins = 3; }
  if (kind === 'loss') { duel.player.hull = 0; duel.rivalSide.hull = 9; duel.player.salvage = 18; duel.rivalSide.salvage = 24; }
  return app;
}
export function shotKind() {
  try { return new URLSearchParams(location.search).get('shot'); } catch { return null; }
}
