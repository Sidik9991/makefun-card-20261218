// main.js — wires campaign, duel, intent telegraph, inherit resolution and screens together.
import { newCampaign, currentRival, draftChoices, claimWreck, takeBoon } from './campaign.js';
import { newDuel, resolveRound, comboKind, playCost, playPower, airFor, leadSuit, isLegalPlay } from './duel-rules.js';
import { rivalIntent, intentText } from './opponent-ai.js';
import { tableHtml } from './render-table.js';
import { titleScreen, mapScreen, draftScreen, winScreen, lossScreen } from './render-screens.js';
import { bindKeyboard, bindClicks } from './input.js';
import { sfx, toggleMute } from './audio.js';
import { makeRng, seedFromQuery } from './random.js';
import { shotApp, shotKind } from './shots.js';
import { cardById } from './cards-data.js';

const root = document.getElementById('app');
const status = document.getElementById('status');
const rng = makeRng(seedFromQuery() * 7919 + 13);
let app = { screen: 'title', campaign: newCampaign(), duel: null, selected: new Set(), intent: null, result: null, draft: [] };
let busy = false;

function announce(text) { if (status) status.textContent = text; }
function selectedEntries() { return [...app.selected].sort((a, b) => a - b).map((i) => app.duel.player.hand[i]).filter(Boolean); }
function refreshDerived() {
  if (!app.duel) return;
  app.air = airFor(app.duel, 'player');
  const sel = selectedEntries();
  app.airUsed = sel.length ? playCost(app.duel, 'player', sel) : 0;
  app.intentText = app.intent ? intentText(app.duel, app.intent) : '';
  if (!sel.length) { app.preview = null; return; }
  const kind = comboKind(sel);
  const legal = isLegalPlay(app.duel, 'player', sel);
  const power = kind ? playPower(app.duel, 'player', sel, app.intent ? leadSuit(app.intent) : null) : 0;
  const oppPower = app.intent ? playPower(app.duel, 'rivalSide', app.intent, leadSuit(sel)) : 0;
  const gift = sel.reduce((s, e) => s + cardById(e.id).power, 0);
  app.preview = {
    legal,
    short: kind ? `${kind.toUpperCase()} · POWER ${power}` : 'not a combo',
    text: !kind ? 'Not a combo — play a single, a pair of equal rank, or 3 of a suit (run/flush).'
      : !legal ? `${kind} costs ${app.airUsed} air — you have ${app.air}.`
      : `${kind.toUpperCase()} power ${power} vs ${oppPower} — ${power > oppPower ? 'you win the trick' : power === oppPower ? 'a tie' : 'you lose the trick'}, and ${app.duel.rival.name} inherits ${gift} power of cards.`,
  };
}
function render() {
  refreshDerived();
  if (app.screen === 'title') root.innerHTML = titleScreen();
  else if (app.screen === 'map') root.innerHTML = mapScreen(app);
  else if (app.screen === 'draft') root.innerHTML = draftScreen(app);
  else if (app.screen === 'win') root.innerHTML = tableHtml(app) + winScreen(app);
  else if (app.screen === 'loss') root.innerHTML = tableHtml(app) + lossScreen(app);
  else root.innerHTML = tableHtml(app);
}
function startDuel() {
  const rival = currentRival(app.campaign);
  if (!rival) { app.screen = 'map'; return render(); }
  app.duel = newDuel(rival, app.campaign.boons, rng, app.campaign.hullCarry);
  app.selected = new Set(); app.result = null; busy = false;
  app.intent = rivalIntent(app.duel);
  app.screen = 'duel';
  announce(`Duel against ${rival.name}. ${rival.plan}`);
  sfx.deal(); render();
}
function playTrick() {
  if (busy || app.screen !== 'duel' || !app.preview?.legal) return;
  busy = true;
  const mine = selectedEntries();
  sfx.snap();
  const result = resolveRound(app.duel, mine, app.intent);
  app.result = result; app.selected = new Set();
  announce(result.winner === 'player' ? 'You win the trick. Your cards arm the rival.' : 'Trick resolved.');
  if (result.winner === 'player') sfx.winTrick(); else if (result.winner === 'rivalSide') sfx.loseTrick();
  render();
  setTimeout(() => {
    app.result = null; busy = false;
    if (app.duel.over) {
      if (app.duel.winner === 'player') {
        claimWreck(app.campaign, app.duel);
        app.screen = 'win'; sfx.flourish();
      } else { app.screen = 'loss'; sfx.doom(); }
    } else {
      app.intent = rivalIntent(app.duel);
      sfx.inherit(); sfx.deal();
    }
    render();
  }, 1500);
}
const actions = {
  number(i) {
    if (app.screen === 'draft') { const b = app.draft[i]; if (b) actions.boon(b.id); return; }
    if (app.screen !== 'duel' || busy || !app.duel.player.hand[i]) return;
    app.selected.has(i) ? app.selected.delete(i) : app.selected.add(i);
    sfx.select(); render();
  },
  confirm() {
    if (app.screen === 'title') return actions.start();
    if (app.screen === 'map') return startDuel();
    if (app.screen === 'win') return actions.continue_();
    if (app.screen === 'loss') return actions.retry();
    playTrick();
  },
  clear() { app.selected = new Set(); render(); },
  mute() { announce(toggleMute() ? 'Sound off.' : 'Sound on.'); },
  start() { app.campaign = newCampaign(); startDuel(); },
  dive() { startDuel(); },
  continue_() {
    if (app.campaign.finished) { app.campaign = newCampaign(); app.screen = 'title'; return render(); }
    app.draft = draftChoices(app.campaign, rng);
    app.screen = 'draft'; render();
  },
  boon(id) { takeBoon(app.campaign, id); sfx.flourish(); app.screen = 'map'; render(); },
  retry() { startDuel(); },
};
bindKeyboard(actions);
bindClicks(root, actions);

const shot = shotKind();
if (shot) {
  app = shotApp(shot);
  if (shot === 'cover') app.intentText = intentText(app.duel, app.intent);
  render();
} else {
  render();
}
