import { describe, expect, it } from 'vitest';
import { canonRomaji, normalize, toRomaji } from './normalize';
import { PUZZLES } from './puzzles';
import { dateLabelOf, findViolation, isCorrect, otherPuzzleNumbers, puzzleNumberAt, puzzleOf, shareTextOf, titleOf } from './rules';
import type { Attempt } from './rules';

const apple = PUZZLES[0];
if (!apple) throw new Error('puzzles are empty');

const attempt = (correct: boolean, hint = 'あいうえお'): Attempt => ({
  hint, answer: correct ? 'りんご' : 'トマト', alternatives: [], thought: '…', correct,
});

describe('normalize', () => {
  it('かな、幅、大文字、記号の違いを同一視する', () => {
    expect(normalize('リ ン・ゴ')).toBe('りんご');
    expect(normalize('ＡＰＰＬＥ!')).toBe('apple');
  });

  it('ひらがなをヘボン式にし、表記揺れを寄せる', () => {
    expect(toRomaji('しゅりけん')).toBe('shuriken');
    expect(toRomaji('がっこう')).toBe('gakkou');
    expect(toRomaji('林檎')).toBeNull();
    expect(canonRomaji('syuriken')).toBe(canonRomaji('shuriken'));
    expect(canonRomaji('tutumi')).toBe(canonRomaji('tsutsumi'));
  });
});

describe('findViolation', () => {
  it.each([
    ['赤くて丸い', '赤'],
    ['アカい実', '赤'],
    ['フ ル ー ツ', '果物'],
    ['aomori産', '青森'],
    ['A red one', '赤'],
  ])('「%s」はNGワード「%s」に当たる', (hint, label) => {
    expect(findViolation(hint, apple)).toEqual({ kind: 'ng', label });
  });

  it.each(['リンゴ', 'RINGO', 'ri n go', '林檎ジュース'])('「%s」はお題に当たる', (hint) => {
    expect(findViolation(hint, apple)).toEqual({ kind: 'answer', label: 'りんご' });
  });

  it.each(['白雪姫が毒入りのを食べた', 'credit card', 'ニュートンが木から落ちるのを見た'])('「%s」は通る', (hint) => {
    expect(findViolation(hint, apple)).toBeUndefined();
  });

  it.each([
    [8, 'なつかしい気持ちになる'],
    [16, 'だからいつも食べたくなる'],
    [13, 'おおきい音で知らせる'],
    [14, 'キッチンにある箱'],
    [4, 'おいしいですし、高いです'],
  ])('#%iの「%s」は、別の語の一部なので通る', (number, hint) => {
    const puzzle = puzzleOf(number);
    expect(puzzle && findViolation(hint, puzzle)).toBeUndefined();
  });

  it.each([
    [8, 'なつかしい、なつの夜', '夏'],
    [16, 'だからいつも、からい', '辛い'],
    [14, 'キッチンでチンする', '温める'],
  ])('#%iの「%s」は、例外の語の外にある「%s」に当たる', (number, hint, label) => {
    const puzzle = puzzleOf(number);
    expect(puzzle && findViolation(hint, puzzle)).toEqual({ kind: 'ng', label });
  });

  it('例外の語は、その語の表記を含み、単独では当たらない', () => {
    PUZZLES.flatMap((puzzle) => [puzzle.answer, ...puzzle.ng].map((word) => ({ puzzle, word }))).forEach(({ puzzle, word }) => {
      (word.allowed ?? []).forEach((phrase) => {
        expect(word.forms.some((form) => normalize(phrase).includes(normalize(form))), phrase).toBe(true);
        expect(findViolation(phrase, puzzle), phrase).toBeUndefined();
      });
    });
  });
});

describe('isCorrect', () => {
  it('答えの表記揺れを正解にする', () => {
    expect(isCorrect('林檎', apple)).toBe(true);
    expect(isCorrect('リンゴ。', apple)).toBe(true);
    expect(isCorrect('青りんご', apple)).toBe(false);
  });
});

describe('お題の番号', () => {
  it('日本時間の日付で切り替わる', () => {
    expect(puzzleNumberAt(new Date('2026-12-13T15:00:00Z'))).toBe(1);
    expect(puzzleNumberAt(new Date('2026-12-14T14:59:59Z'))).toBe(1);
    expect(puzzleNumberAt(new Date('2026-12-14T15:00:00Z'))).toBe(2);
    expect(dateLabelOf(19)).toBe('1月1日');
  });

  it('一覧を使い切ったら最初に戻る', () => {
    expect(puzzleOf(PUZZLES.length + 1)).toBe(apple);
    expect(puzzleOf(12)?.answer.label).toBe('サンタクロース');
  });

  it('ほかの日のお題は、今日以前の直近1巡分から今のお題を除く', () => {
    expect(otherPuzzleNumbers(1, 1)).toEqual([]);
    expect(otherPuzzleNumbers(3, 3)).toEqual([2, 1]);
    expect(otherPuzzleNumbers(3, 1)).toEqual([3, 2]);
    expect(otherPuzzleNumbers(100, 100)).toHaveLength(PUZZLES.length - 1);
  });

  it('説明の例に使う消しゴムは出題しない', () => {
    expect(PUZZLES.some((puzzle) => isCorrect('消しゴム', puzzle))).toBe(false);
  });

  it('どのお題もお題自身とNGワードの組で矛盾しない', () => {
    PUZZLES.forEach((puzzle) => {
      expect(isCorrect(puzzle.answer.label, puzzle)).toBe(true);
      puzzle.ng.forEach((word) => expect(findViolation(word.label, puzzle)).toBeDefined());
    });
  });
});

describe('称号と共有', () => {
  it('当たった回と文字数で称号が決まる', () => {
    expect(titleOf([attempt(true, '短い')])).toBe('以心伝心');
    expect(titleOf([attempt(true, 'あ'.repeat(16))])).toBe('ツーカー');
    expect(titleOf([attempt(false), attempt(true)])).toBe('察しがいい');
    expect(titleOf([attempt(false), attempt(false), attempt(false)])).toBe('察してもらえず');
  });

  it('共有テキストに説明と答えを含めない', () => {
    const text = shareTextOf(1, [attempt(false, '赤くない'), attempt(true, '白雪姫')], 'https://example.test');
    expect(text).toBe('察して！ #1 ❌⭕ 察しがいい\n2回・合計7文字\nhttps://example.test');
  });
});
