// Runs the real engine + bot through all 12 rivals on seeds 1-5 and prints a JSON summary.
import { createRun, createDuel, advanceRival, draftRelic, cloneState } from '../game/src/engine.js';
import { botPlayTurn, botDraft } from '../game/src/bot.js';
import { RIVALS } from '../game/src/rivals.js';
import { COUNTS, validateCatalog } from '../game/src/catalog.js';

const seeds = [1, 2, 3, 4, 5];
const report = { counts: COUNTS, catalogProblems: validateCatalog(), seeds: [], totalWins: 0, totalMatches: 0 };

for (const seed of seeds) {
  const run = createRun(seed);
  const row = { seed, wins: 0, losses: [], rivals: [] };
  for (let r = 0; r < RIVALS.length; r += 1) {
    const game = createDuel(run, r);
    let guard = 0;
    const trace = [];
    while (game.phase === 'play' && guard < 80) {
      guard += 1;
      const before = game.turn;
      const actions = botPlayTurn(game);
      trace.push({ turn: before, actions: actions.length, phase: game.phase, sef: game.sef.life, you: game.player.life });
    }
    if (game.phase === 'victory') {
      row.wins += 1;
      row.rivals.push({ rival: RIVALS[r].name, result: 'WIN', turns: game.stats.turns, sefLife: game.sef.life, yourLife: game.player.life });
      botDraft(game);
      if (r < RIVALS.length - 1) {
        advanceRival(run, game);
      } else {
        run.completed = true;
      }
    } else {
      row.losses.push({ rival: RIVALS[r].name, turns: game.turn, sefLife: game.sef.life, yourLife: game.player.life, trace });
      row.rivals.push({ rival: RIVALS[r].name, result: 'LOSS', turns: game.turn, sefLife: game.sef.life, yourLife: game.player.life });
      break;
    }
  }
  report.seeds.push(row);
  report.totalWins += row.wins;
  report.totalMatches += RIVALS.length;
}

console.log(JSON.stringify(report, null, 2));
if (report.totalWins !== report.totalMatches || report.catalogProblems.length > 0) process.exitCode = 1;
