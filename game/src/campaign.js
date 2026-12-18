// campaign.js — the 5-depth descent: 6 rival captains, a relic draft after every claimed wreck.
import { RIVALS } from './rivals-data.js';
import { BOONS } from './boons-data.js';
import { shuffle } from './random.js';

export function newCampaign() {
  return { rivalIndex: 0, boons: [], salvageBank: 0, wins: 0, hullCarry: null, finished: false };
}
export const currentRival = (campaign) => RIVALS[campaign.rivalIndex] || null;
export function draftChoices(campaign, rng) {
  const unowned = BOONS.filter((b) => !campaign.boons.includes(b.id));
  return shuffle(unowned, rng).slice(0, 3);
}
export function claimWreck(campaign, duelState) {
  campaign.wins += 1;
  campaign.salvageBank += duelState.player.salvage;
  // The crew patches the hull between depths, but scars carry: mend half the damage taken.
  const missing = duelState.player.maxHull - Math.max(1, duelState.player.hull);
  campaign.hullCarry = duelState.player.maxHull - Math.floor(missing / 2);
  campaign.rivalIndex += 1;
  if (campaign.rivalIndex >= RIVALS.length) campaign.finished = true;
  return campaign;
}
export function takeBoon(campaign, boonId) {
  if (!campaign.boons.includes(boonId)) campaign.boons.push(boonId);
  if (boonId === 'thick-hull' && campaign.hullCarry) campaign.hullCarry += 8;
  return campaign;
}
