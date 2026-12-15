import { describe, expect, it } from 'vitest';
import { PUZZLES } from './puzzles';
import { findViolation, puzzleOf } from './rules';

describe('英語の表記', () => {
  it.each([
    [2, 'mandarin orange', 'みかん'],
    [4, 'rotating belt', '回転'],
    [7, 'borrow a book', '借りる'],
    [13, 'wake up!', '起きる'],
    [14, 'frozen food', '冷凍'],
    [17, 'commuters', '通勤'],
    [18, 'get lost', '迷う'],
    [21, 'diploma', '証書'],
  ])('#%iの「%s」はNGワード「%s」に当たる', (number, hint, label) => {
    const puzzle = puzzleOf(number);
    expect(puzzle && findViolation(hint, puzzle)).toEqual({ kind: 'ng', label });
  });

  it('同じ語の中で表記が重複しない', () => {
    PUZZLES.flatMap((puzzle) => [puzzle.answer, ...puzzle.ng]).forEach((word) => {
      expect(new Set(word.forms).size, word.label).toBe(word.forms.length);
    });
  });
});
