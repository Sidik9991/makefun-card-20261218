// random.js — seeded randomness so every duel, draft and screenshot is reproducible.
export function makeRng(seed = 1) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
export function shuffle(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function pick(list, rng) { return list[Math.floor(rng() * list.length)]; }
export function seedFromQuery() {
  try {
    const q = new URLSearchParams(location.search);
    const n = parseInt(q.get('seed') || '1', 10);
    return Number.isFinite(n) ? n : 1;
  } catch { return 1; }
}
