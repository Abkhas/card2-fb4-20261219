// One place that counts the real data: title, cover and tests read the same numbers.
import { CARDS } from './cards.js';
import { RIVALS } from './rivals.js';
import { CONTRACTS } from './contracts.js';
import { RELICS } from './relics.js';
import { SUITS } from './suits.js';

export const COUNTS = {
  cards: CARDS.length,
  rivals: RIVALS.length,
  contracts: CONTRACTS.length,
  relics: RELICS.length,
  suits: SUITS.length,
};

export function validateCatalog() {
  const ids = (list) => new Set(list.map((item) => item.id));
  const cardIds = ids(CARDS);
  const rivalIds = ids(RIVALS);
  const contractIds = ids(CONTRACTS);
  const relicIds = ids(RELICS);
  const problems = [];
  if (cardIds.size !== 144) problems.push(`cards ${cardIds.size}`);
  if (rivalIds.size !== 12) problems.push(`rivals ${rivalIds.size}`);
  if (contractIds.size !== 36) problems.push(`contracts ${contractIds.size}`);
  if (relicIds.size !== 24) problems.push(`relics ${relicIds.size}`);
  if (SUITS.length !== 5) problems.push(`suits ${SUITS.length}`);
  for (const rival of RIVALS) {
    if (rival.opening.length !== 3) problems.push(`${rival.id} opening`);
    if (rival.pattern.length !== 12) problems.push(`${rival.id} pattern`);
    for (const o of rival.opening) if (!cardIds.has(o.card)) problems.push(`${rival.id} opening card ${o.card}`);
    for (const p of rival.pattern) if (!cardIds.has(p.card)) problems.push(`${rival.id} pattern card ${p.card}`);
  }
  return problems;
}
