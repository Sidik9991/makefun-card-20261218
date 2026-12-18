// render-table.js — the salvage table: rival hand, intent trick, inherit arrows, your hand.
import { cardHtml } from './render-cards.js';
import { topBar, intentBanner, bottomBar } from './hud.js';
import { cardById } from './cards-data.js';

export function tableHtml(app) {
  const d = app.duel;
  const intentSet = new Set(app.intent || []);
  const rivalHand = d.rivalSide.hand.map((e, i) =>
    cardHtml(e, { small: true, dealIndex: i, intent: intentSet.has(e), dim: app.intent && !intentSet.has(e) })).join('');
  const playerHand = d.player.hand.map((e, i) =>
    cardHtml(e, { clickable: true, index: i, dealIndex: i, selected: app.selected.has(i) })).join('');
  const intentCards = (app.intent || []).map((e) => cardHtml(e, { small: true, intent: true })).join('');
  const selectedEntries = [...app.selected].map((i) => d.player.hand[i]).filter(Boolean);
  const giftNames = selectedEntries.map((e) => cardById(e.id).name).join(' + ') || 'your played cards';
  return `<main class="table">
    ${topBar(app)}
    <section class="hand rival-hand" aria-label="Rival hand, face up">
      <div class="hand-label rival-label">${d.rival.name.toUpperCase()}’S HAND — FACE UP</div>
      <div class="cards">${rivalHand}</div>
    </section>
    <section class="trick-zone">
      <div class="inherit-arrow left-arrow"><span>THEIR PLAY ⇢</span><div class="arrow-glyph">🂠</div><b>YOUR NEXT HAND</b><small>${(app.intent||[]).map((e)=>cardById(e.id).name).join(' + ') || 'their played cards'} — yours next round, +2</small></div>
      <div class="trick-center">
        ${intentBanner(app)}
        <div class="trick-cards">
          <div class="trick-side"><span class="trick-label">RIVAL WILL PLAY</span><div class="cards">${intentCards}</div></div>
          <div class="vs-badge">VS</div>
          <div class="trick-side"><span class="trick-label">YOU ANSWER</span>
            <div class="answer-box">${app.preview ? app.preview.short : 'select cards below'}</div></div>
        </div>
      </div>
      <div class="inherit-arrow right-arrow"><span>YOUR PLAY ⇢</span><div class="arrow-glyph">🂠</div><b>RIVAL’S NEXT HAND</b><small>${giftNames} — theirs next round, +2</small></div>
    </section>
    <section class="hand player-hand" aria-label="Your hand">
      <div class="hand-label">YOUR HAND — WIN CHEAP, GIFT RUST</div>
      <div class="cards">${playerHand}</div>
    </section>
    ${bottomBar(app)}
  </main>`;
}
