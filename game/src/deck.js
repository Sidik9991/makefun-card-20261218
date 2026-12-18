// deck.js — builds the shared 96-card salvage deck both captains draw from.
import { CARDS } from './cards-data.js';
import { shuffle } from './random.js';

export function buildDeck(rng, favouredSuit = null) {
  // The rival's favoured suit is weighted to the top of the wreck: their identity is in the draw.
  const ids = CARDS.map((c) => c.id);
  const shuffled = shuffle(ids, rng);
  if (!favouredSuit) return shuffled;
  const fav = shuffled.filter((id) => id.startsWith(favouredSuit));
  const rest = shuffled.filter((id) => !id.startsWith(favouredSuit));
  return [...shuffle([...fav.slice(0, 8), ...rest.slice(0, 24)], rng), ...rest.slice(24), ...fav.slice(8)];
}
export function drawCards(state, count) {
  const out = [];
  while (out.length < count) {
    if (!state.deck.length) { // reshuffle the discard: the wreck never truly empties
      if (!state.discard.length) break;
      state.deck = shuffle(state.discard, state.rng);
      state.discard = [];
    }
    out.push(state.deck.pop());
  }
  return out;
}
