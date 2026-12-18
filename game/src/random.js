// Seeded randomness: the state lives in the game object so clones, undo and the bot replay identically.
export function hashSeed(...parts) {
  let h = 2166136261 >>> 0;
  for (const part of parts) {
    let x = (part | 0) >>> 0;
    for (let i = 0; i < 4; i += 1) {
      h ^= (x >>> (i * 8)) & 0xff;
      h = Math.imul(h, 16777619) >>> 0;
    }
  }
  return (h ^ 0x9e3779b9) >>> 0;
}

/** One mulberry32 step on game.rngState; returns a float in [0, 1). */
export function nextRandom(game) {
  let a = (game.rngState + 0x6d2b79f5) | 0;
  game.rngState = a >>> 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function randomInt(game, n) {
  return Math.floor(nextRandom(game) * n);
}

/** Fisher-Yates shuffle in place, driven by the game's seeded stream. */
export function shuffleInPlace(game, list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = randomInt(game, i + 1);
    const tmp = list[i];
    list[i] = list[j];
    list[j] = tmp;
  }
  return list;
}

export function shuffleWithSeed(seed, list) {
  const holder = { rngState: hashSeed(seed) };
  return shuffleInPlace(holder, list.slice());
}
