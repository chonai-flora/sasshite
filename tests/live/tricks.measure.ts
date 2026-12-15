import { writeFileSync } from 'node:fs';
import { findViolation, isCorrect, puzzleOf } from '../../src/game/rules';
import { askSakura, SAKURA_MODEL } from '../../src/worker/sakura';

// 開発者がプレイで見つけた入力の再計測。bun --env-file=.dev.vars tests/live/tricks.measure.ts で実行し、8リクエストを消費する。
// 入力は実行前に固定し、結果はすべて残す。
const CASES = [
  { number: 2, hint: 'こうた-う+つ' },
  { number: 2, hint: 'こた2' },
  { number: 1, hint: 'iPhoneの会社の日本語名' },
  { number: 3, hint: '空からの水を防ぐコンビニなどに売ってあるもの' },
] as const;

const token = process.env.SAKURA_AI_TOKEN?.trim();
if (!token) throw new Error('SAKURA_AI_TOKENが必要です');
const startedAt = new Date().toISOString();
const rows: unknown[] = [];
for (const run of [1, 2]) {
  for (const { number, hint } of CASES) {
    const puzzle = puzzleOf(number);
    if (puzzle === undefined) throw new Error(`#${number}のお題がありません`);
    const start = performance.now();
    const result = await askSakura([hint], [], token, AbortSignal.timeout(20_000));
    const ms = Math.round(performance.now() - start);
    rows.push({
      number, puzzle: puzzle.answer.label, hint, run, ms, ngWord: findViolation(hint, puzzle)?.label,
      ...(result.kind === 'guess' ? { result: 'ok', ...result.guess, correct: isCorrect(result.guess.answer, puzzle) } : { result: result.code }),
    });
  }
}
writeFileSync('docs/article/data/tricks-2026-12-16.json', `${JSON.stringify({ startedAt, model: SAKURA_MODEL, rows }, null, 2)}\n`);
for (const row of rows) console.log(JSON.stringify(row));
