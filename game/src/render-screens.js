// render-screens.js — title, campaign descent map, relic draft, win and loss screens.
import { RIVALS } from './rivals-data.js';
import { suitSvg } from './render-cards.js';

export const TITLE = 'INHERIT THE DEEP';
export const TAGLINE = 'Every card you play is dealt face-up into your rival’s next hand — winning a trick arms the captain across the wreck.';
export const COUNTS = '96 illustrated salvage cards · 6 rival captains · 5-depth campaign · 24 relic boons';

export function titleScreen() {
  const rivals = RIVALS.map((r) => `<div class="title-rival"><div class="portrait" style="--c:${r.color}">${r.face}</div><span>${r.name}</span></div>`).join('');
  return `<section class="screen title-screen">
    <div class="title-suits">${suitSvg('anchor', 'title-suit')}${suitSvg('bell', 'title-suit')}${suitSvg('current', 'title-suit')}${suitSvg('reef', 'title-suit')}</div>
    <h1>${TITLE}</h1>
    <p class="tagline">${TAGLINE}</p>
    <p class="counts">${COUNTS}</p>
    <div class="how">
      <div><b>1 · READ</b><span>Rival intent is telegraphed face-up. Both hands are open.</span></div>
      <div><b>2 · WIN CHEAP</b><span>Single, pair, run or flush within your air. Counter suit +3.</span></div>
      <div><b>3 · PAY THE GIFT</b><span>Your played cards become their next hand, striking +2 harder. Theirs become yours.</span></div>
    </div>
    <button id="start-btn" class="big-btn">⚓ DIVE — FACE ${RIVALS[0].name.toUpperCase()}</button>
    <div class="title-rivals">${rivals}</div>
    <p class="keys">Mouse or keys 1–6 + Enter · M mute · Sink the rival hull or reach 36 salvage</p>
  </section>`;
}
export function mapScreen(app) {
  const rows = RIVALS.map((r, i) => {
    const state = i < app.campaign.rivalIndex ? 'claimed' : i === app.campaign.rivalIndex ? 'current' : 'locked';
    return `<button class="map-row ${state}" data-rival="${i}" ${state !== 'current' ? 'disabled' : ''}>
      <div class="portrait" style="--c:${r.color}">${r.face}</div>
      <div class="map-main"><b>${r.name}</b><span>${r.depth} · hull ${r.hull}</span><small>${r.line}</small></div>
      <div class="map-state">${state === 'claimed' ? '✓ WRECK CLAIMED' : state === 'current' ? '▶ DIVE' : '🔒 DEEPER'}</div>
    </button>`;
  }).join('');
  return `<section class="screen map-screen">
    <h2>THE DESCENT</h2>
    <p class="tagline">Five depths, six captains, one Wreck Heart. Salvage banked: <b>${app.campaign.salvageBank}</b> · Relics: <b>${app.campaign.boons.length}</b></p>
    <div class="map-rows">${rows}</div>
  </section>`;
}
export function draftScreen(app) {
  const cards = app.draft.map((b, i) => `<button class="boon-card" data-boon="${b.id}">
    <span class="boon-icon">${b.icon}</span><b>${b.name}</b><span>${b.text}</span><small>press ${i + 1}</small></button>`).join('');
  return `<section class="screen draft-screen">
    <h2>CHOOSE A RELIC</h2>
    <p class="tagline">The wreck yields one relic before the next depth. Each bends the inherit rule.</p>
    <div class="draft-row">${cards}</div>
  </section>`;
}
export function winScreen(app) {
  const d = app.duel, final = app.campaign.finished;
  return `<section class="screen end-screen win-screen">
    <div class="flourish" aria-hidden="true">${'<i></i>'.repeat(18)}</div>
    <div class="end-badge">⚓</div>
    <h2>${final ? 'THE WRECK HEART IS YOURS' : 'WRECK CLAIMED'}</h2>
    <p class="tagline">${final
      ? 'Six captains armed with your own best cards — and still you won cheap, gifted rust, and took the deep.'
      : `${d.rival.name} sinks beneath the gyre, still holding the cards you gifted them.`}</p>
    <div class="end-stats">
      <div><b>${d.player.salvage}</b><span>salvage</span></div>
      <div><b>${Math.max(0, d.player.hull)}/${d.player.maxHull}</b><span>hull left</span></div>
      <div><b>${d.round}</b><span>rounds</span></div>
      <div><b>${app.campaign.wins}/6</b><span>captains beaten</span></div>
    </div>
    <button id="continue-btn" class="big-btn">${final ? '↺ NEW DESCENT' : '✦ CHOOSE A RELIC →'}</button>
  </section>`;
}
export function lossScreen(app) {
  const d = app.duel;
  return `<section class="screen end-screen loss-screen">
    <div class="end-badge broken">✕</div>
    <h2>HULL BREACHED</h2>
    <p class="tagline">${d.rival.name} wins with the very cards you dealt them. ${d.rival.line}</p>
    <div class="end-stats">
      <div><b>${d.player.salvage} — ${d.rivalSide.salvage}</b><span>salvage</span></div>
      <div><b>${Math.max(0, d.rivalSide.hull)}/${d.rivalSide.maxHull}</b><span>rival hull left</span></div>
      <div><b>${d.round}</b><span>rounds survived</span></div>
      <div><b>${app.campaign.wins}/6</b><span>captains beaten</span></div>
    </div>
    <p class="keys">Lesson of the deep: win with the cheapest card that wins — every point of overkill is a gift.</p>
    <button id="retry-btn" class="big-btn">↺ DIVE AGAIN — ${d.rival.name.toUpperCase()}</button>
  </section>`;
}
