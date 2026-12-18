// input.js — keyboard play: 1–6 select, Enter plays, Esc clears, M mutes.
export function bindKeyboard(actions) {
  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    const k = ev.key.toLowerCase();
    if (k >= '1' && k <= '6') actions.number(Number(k) - 1);
    else if (k === 'enter' || k === ' ') { ev.preventDefault(); actions.confirm(); }
    else if (k === 'escape') actions.clear();
    else if (k === 'm') actions.mute();
  });
}
export function bindClicks(root, actions) {
  root.addEventListener('click', (ev) => {
    const card = ev.target.closest('[data-card-index]');
    if (card) return actions.number(Number(card.dataset.cardIndex));
    const boon = ev.target.closest('[data-boon]');
    if (boon) return actions.boon(boon.dataset.boon);
    const rival = ev.target.closest('[data-rival]');
    if (rival) return actions.dive();
    if (ev.target.closest('#play-btn')) return actions.confirm();
    if (ev.target.closest('#start-btn')) return actions.start();
    if (ev.target.closest('#continue-btn')) return actions.continue_();
    if (ev.target.closest('#retry-btn')) return actions.retry();
  });
}
