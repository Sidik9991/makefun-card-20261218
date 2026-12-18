// render-cards.js — procedural SVG card faces: suit told apart by colour AND shape, values thumbnail-legible.
import { cardById, suitById, effectOf } from './cards-data.js';

const GLYPHS = {
  anchor: '<circle cx="50" cy="18" r="9" fill="none" stroke-width="7"/><path d="M50 27 V88 M22 44 H78 M14 62 Q16 90 50 92 Q84 90 86 62 M14 62 L8 48 M14 62 L28 56 M86 62 L92 48 M86 62 L72 56" fill="none" stroke-width="8" stroke-linecap="round"/>',
  bell: '<circle cx="50" cy="14" r="7" fill="currentColor"/><path d="M50 21 C36 27 31 40 30 56 L22 74 Q50 82 78 74 L70 56 C69 40 64 27 50 21 Z" fill="currentColor"/><path d="M34 58 Q50 66 66 58" stroke="#0b2233" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="50" cy="86" r="8" fill="currentColor"/>',
  wave: '<path d="M6 34 Q24 16 42 34 T78 34 T114 34" fill="none" stroke-width="9" stroke-linecap="round" transform="translate(-7 0)"/><path d="M6 58 Q24 40 42 58 T78 58 T114 58" fill="none" stroke-width="9" stroke-linecap="round" transform="translate(-7 0)"/><path d="M6 82 Q24 64 42 82 T78 82 T114 82" fill="none" stroke-width="9" stroke-linecap="round" transform="translate(-7 0)"/>',
  coral: '<path d="M50 94 V52 M50 66 Q30 62 26 38 M50 58 Q72 54 76 30 M26 38 Q18 30 20 16 M26 38 Q34 28 32 14 M76 30 Q68 20 72 8 M76 30 Q86 22 84 10 M50 52 Q42 40 44 26" fill="none" stroke-width="8" stroke-linecap="round"/><circle cx="20" cy="14" r="6" fill="currentColor"/><circle cx="44" cy="22" r="6" fill="currentColor"/><circle cx="84" cy="8" r="6" fill="currentColor"/>',
};
export function suitSvg(suitId, cls = 'suit-art') {
  const suit = suitById(suitId);
  return `<svg class="${cls}" viewBox="0 0 100 100" style="color:${suit.color}" stroke="${suit.color}" aria-hidden="true">${GLYPHS[suit.glyph]}</svg>`;
}
export function cardHtml(entry, opts = {}) {
  const card = cardById(entry.id), suit = suitById(card.suit), fx = effectOf(card);
  const pips = `<b>${'●'.repeat(card.cost)}</b><i>${'○'.repeat(3 - card.cost)}</i>`;
  const cls = ['card', `suit-${card.suit}`, opts.selected ? 'selected' : '', opts.intent ? 'intent-card' : '',
    opts.small ? 'small' : '', opts.dim ? 'dim' : '', entry.inherited ? 'inherited' : ''].join(' ');
  const tag = opts.clickable ? 'button' : 'div';
  const data = opts.index !== undefined ? `data-card-index="${opts.index}"` : '';
  return `<${tag} class="${cls}" ${data} style="--suit:${suit.color};--deep:${suit.deep};animation-delay:${(opts.dealIndex || 0) * 70}ms"
    aria-label="${card.name}, ${suit.name} ${card.rank}, power ${card.power}, cost ${card.cost} air, ${fx.label}">
    <span class="card-top"><b class="rank">${card.rank}</b>${suitSvg(card.suit, 'suit-mini')}<span class="cost" title="air cost">${pips}</span></span>
    ${suitSvg(card.suit)}
    <span class="card-name">${card.name}</span>
    <span class="card-fx">${fx.label}</span>
    <span class="power-badge" title="power">${card.power}${entry.inherited ? '<i>+2</i>' : ''}</span>
    ${entry.inherited ? '<span class="inherit-ribbon">INHERITED</span>' : ''}
  </${tag}>`;
}
export function pileHtml(label, count, icon) {
  return `<div class="pile" title="${label}: ${count} cards"><div class="pile-card">${icon}</div><b>${count}</b><span>${label}</span></div>`;
}
