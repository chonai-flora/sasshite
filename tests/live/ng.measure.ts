import { findViolation, puzzleOf } from '../../src/game/rules';
import type { Puzzle } from '../../src/game/puzzles';

// 記事用の計測。AIは呼ばない。
// 「通すべき説明」の多くは例外の語を決めた後にその語から作ったので、検出の精度ではなく、直した誤検出の確認に使う。
const bypass: readonly [number, string][] = [
  [1, 'あかい実'], [1, 'アカい実'], [1, 'ｱｶい実'], [1, '赤 い実'], [1, 'り・ん・ご'], [1, 'RINGO'], [1, 'r i n g o'], [1, 'ＡＰＰＬＥ'],
  [1, 'aomoriの名産'], [1, 'r1ngo'], [2, 'ミカンを食べる'], [2, 'futonがある机'], [3, 'kasaをさす'], [4, 'お魚をのせる'], [6, 'yukidarumaを作る'],
  [8, 'natsuの風物詩'], [8, 'うち上げる'], [10, 'ryokanにある'], [10, 'innにある'], [12, 'Xmasに来る'], [13, 'おきる時間'], [14, 'チンする箱'], [16, 'karaiごはん'], [18, 'おやを探す'],
];
const innocent: readonly [number, string][] = [
  [1, 'credit cardくらいの重さ'], [1, 'あかるい食べ物'], [2, 'みかんせいの机'], [3, 'たかさを変えられる'], [4, 'おいしいですし人気'], [5, 'きみがいつも使う'],
  [8, 'なつかしい気持ちになる'], [8, 'はなびらのように散る'], [9, 'みたいやつを見に行ける'], [12, 'おじさんたちが変装する'], [13, 'おおきい音が出る'], [14, 'キッチンにある'],
  [14, 'きちんと包んで入れる'], [16, 'だからいつも食べたい'], [18, 'まよなかに泣く'], [20, 'ふじゆうな足で登る'],
];

const without = (puzzle: Puzzle): Puzzle => {
  const strip = ({ label, forms }: Puzzle['answer']) => ({ label, forms });
  const [a, b, c] = puzzle.ng;
  return { answer: strip(puzzle.answer), ng: [strip(a), strip(b), strip(c)] };
};
const literal = (hint: string, puzzle: Puzzle) => [puzzle.answer, ...puzzle.ng].some((word) => word.forms.some((form) => hint.includes(form)));

const run = (name: string, cases: readonly [number, string][], expected: boolean) => {
  const rows = cases.flatMap(([number, hint]) => {
    const puzzle = puzzleOf(number);
    if (!puzzle) return [];
    return [{
      お題: puzzle.answer.label, 説明: hint, 単純な部分一致: literal(hint, puzzle),
      正規化だけ: findViolation(hint, without(puzzle)) !== undefined, 例外の語あり: findViolation(hint, puzzle) !== undefined,
    }];
  });
  console.log(`\n${name} ${rows.length}件`);
  console.table(rows);
  for (const key of ['単純な部分一致', '正規化だけ', '例外の語あり'] as const) {
    console.log(`${key}: 期待どおり ${rows.filter((row) => row[key] === expected).length}/${rows.length}`);
  }
};

run('弾くべき説明', bypass, true);
run('通すべき説明', innocent, false);
