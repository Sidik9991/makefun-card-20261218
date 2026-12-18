// hud.js — hull bars, salvage score, air, piles and the telegraphed-intent banner.
import { boonById } from './boons-data.js';
import { pileHtml } from './render-cards.js';

export function hullBar(label, hull, maxHull, cls) {
  const pct = Math.max(0, Math.min(100, (hull / maxHull) * 100));
  return `<div class="hull ${cls}"><span class="hull-label">♥ ${label} HULL <b>${Math.max(0, hull)}/${maxHull}</b></span>
    <div class="hull-track"><div class="hull-fill" style="width:${pct}%"></div></div></div>`;
}
export function topBar(app) {
  const d = app.duel, r = d.rival;
  return `<header class="topbar">
    <div class="rival-id"><div class="portrait" style="--c:${r.color}">${r.face}</div>
      <div><div class="rival-name">${r.name}</div><div class="rival-depth">${r.depth} · Round ${d.round}</div></div></div>
    ${hullBar('RIVAL', d.rivalSide.hull, d.rivalSide.maxHull, 'rival-hull')}
    <div class="score-box"><span>SALVAGE</span><b>${d.player.salvage} — ${d.rivalSide.salvage}</b><small>first to 36 or sink the hull</small></div>
    <div class="piles">${pileHtml('DECK', d.deck.length, '≋')}${pileHtml('DISCARD', d.discard.length, '✕')}</div>
  </header>`;
}
export function intentBanner(app) {
  const d = app.duel;
  if (app.result) {
    const r = app.result;
    const text = r.winner === 'tie' ? `TIED ${r.pPower} — ${r.rPower}. Both plays cross the wreck.`
      : r.winner === 'player' ? `YOU WIN ${r.pPower} — ${r.rPower} · rival hull −${r.damage}. Your cards now arm ${d.rival.name}.`
      : `${d.rival.name.toUpperCase()} WINS ${r.rPower} — ${r.pPower} · your hull −${r.damage}. Their cards are now yours.`;
    return `<div class="intent-banner result ${r.winner}">${text}</div>`;
  }
  return `<div class="intent-banner"><span class="intent-eye">◉ INTENT</span> ${app.intentText}</div>`;
}
export function bottomBar(app) {
  const d = app.duel;
  const boons = app.campaign.boons.map((id) => {
    const b = boonById(id); return `<span class="boon-chip" title="${b.name}: ${b.text}">${b.icon} ${b.name}</span>`;
  }).join('');
  const preview = app.preview
    ? `<div class="preview ${app.preview.legal ? '' : 'illegal'}">${app.preview.text}</div>`
    : `<div class="preview hint">Click cards (or keys 1–6): single · pair · run · flush. Anchor›Bell›Current›Reef›Anchor.</div>`;
  return `<footer class="bottombar">
    ${hullBar('YOUR', d.player.hull, d.player.maxHull, 'player-hull')}
    <div class="air-box"><span>AIR</span><b>${'●'.repeat(app.airUsed)}${'○'.repeat(Math.max(0, app.air - app.airUsed))}</b><small>${app.airUsed}/${app.air} spent</small></div>
    ${preview}
    <button id="play-btn" class="play-btn" ${app.preview?.legal ? '' : 'disabled'}>PLAY TRICK ⏎</button>
    <div class="boons">${boons || '<span class="boon-chip empty">no relics yet</span>'}</div>
  </footer>`;
}
