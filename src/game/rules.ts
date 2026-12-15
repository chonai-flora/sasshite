import { asciiRuns, canonRomaji, isAscii, normalize, toRomaji } from './normalize';
import { PUZZLES } from './puzzles';
import type { Puzzle, Word } from './puzzles';

export const HINT_LIMIT = 30;
export const BEST_TITLE = { label: '以心伝心', limit: 15 } as const;
export const ATTEMPT_LIMIT = 3;
export const ANSWER_LIMIT = 20;

export type Attempt = {
  hint: string;
  answer: string;
  alternatives: readonly string[];
  thought: string;
  correct: boolean;
};

export type Violation = { kind: 'answer' | 'ng'; label: string };

export const charCount = (text: string) => [...text.trim()].length;

type Runs = { words: readonly string[]; joined: readonly string[] };

// 英語の短い語は他の単語の一部になりやすい(red と credit)ため、区切られた語の頭にある場合だけ当たりにする。
// 長い語は、空白を挟んだすり抜け(r i n g o)を防ぐため、区切りを詰めた文字列で探す。
const matchesAscii = (runs: Runs, form: string) =>
  form.length <= 3
    ? runs.words.some((run) => run.startsWith(form))
    : runs.joined.some((run) => run.includes(form));

const ROMAJI_MIN = 4;

// 消すと前後の文字がつながって別の語に見えるため、区切りに置き換える。
const maskAllowed = (normalizedHint: string, word: Word) =>
  (word.allowed ?? []).reduce((text, phrase) => text.replaceAll(normalize(phrase), ' '), normalizedHint);

const usesWord = (hint: string, normalizedHint: string, word: Word) => {
  const masked = maskAllowed(normalizedHint, word);
  const runs: Runs = {
    words: asciiRuns(hint.normalize('NFKC').toLowerCase()).map(canonRomaji),
    joined: asciiRuns(normalizedHint).map(canonRomaji),
  };
  return word.forms.some((form) => {
    const target = normalize(form);
    if (target === '') return false;
    if (isAscii(target)) return matchesAscii(runs, canonRomaji(target));
    if (masked.includes(target)) return true;
    const romaji = toRomaji(target);
    return romaji !== null && romaji.length >= ROMAJI_MIN && matchesAscii(runs, canonRomaji(romaji));
  });
};

export const findViolation = (hint: string, puzzle: Puzzle): Violation | undefined => {
  const normalized = normalize(hint);
  if (usesWord(hint, normalized, puzzle.answer)) return { kind: 'answer', label: puzzle.answer.label };
  const ng = puzzle.ng.find((word) => usesWord(hint, normalized, word));
  return ng && { kind: 'ng', label: ng.label };
};

export const isCorrect = (guess: string, puzzle: Puzzle) => {
  const normalized = normalize(guess);
  return puzzle.answer.forms.some((form) => normalize(form) === normalized);
};

const FIRST_DAY_UTC = Date.UTC(2026, 11, 14);
const JST_OFFSET = 9 * 60 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export const puzzleNumberAt = (now: Date) => Math.floor((now.getTime() + JST_OFFSET - FIRST_DAY_UTC) / DAY) + 1;

export const puzzleOf = (number: number) => PUZZLES[(((number - 1) % PUZZLES.length) + PUZZLES.length) % PUZZLES.length];

// 一覧が一巡すると同じお題が並ぶため、直近の1巡分に限る。
export const otherPuzzleNumbers = (today: number, current: number) =>
  Array.from({ length: Math.min(Math.max(today, 0), PUZZLES.length) }, (_, index) => today - index)
    .filter((number) => number !== current);

export const dateLabelOf = (number: number) => {
  const date = new Date(FIRST_DAY_UTC + (number - 1) * DAY);
  return `${date.getUTCMonth() + 1}月${date.getUTCDate()}日`;
};

export const isFinished = (attempts: readonly Attempt[]) =>
  attempts.some((attempt) => attempt.correct) || attempts.length >= ATTEMPT_LIMIT;

export const totalChars = (attempts: readonly Attempt[]) =>
  attempts.reduce((sum, attempt) => sum + charCount(attempt.hint), 0);

export const titleOf = (attempts: readonly Attempt[]) => {
  const solvedAt = attempts.findIndex((attempt) => attempt.correct);
  if (solvedAt === 0) return totalChars(attempts) <= BEST_TITLE.limit ? BEST_TITLE.label : 'ツーカー';
  if (solvedAt === 1) return '察しがいい';
  if (solvedAt === 2) return 'やっと伝わった';
  return '察してもらえず';
};

export const shareTextOf = (number: number, attempts: readonly Attempt[], url: string) => {
  const marks = attempts.map((attempt) => (attempt.correct ? '⭕' : '❌')).join('');
  return [
    `察して！ #${number} ${marks} ${titleOf(attempts)}`,
    `${attempts.length}回・合計${totalChars(attempts)}文字`,
    url,
  ].join('\n');
};

export const xPostUrlOf = (text: string) => `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
