export type Word = { label: string; forms: readonly string[]; allowed?: readonly string[] };
export type Puzzle = { answer: Word; ng: readonly [Word, Word, Word] };

const word = (label: string, ...forms: readonly string[]): Word => ({ label, forms: [label, ...forms] });

// 英語は語尾の変化もまとめて拾うため、語幹で書くことがある(rotat = rotate、rotation)。
// かなの部分一致で巻き込まれる、意味の違う語を通す。
const except = (base: Word, ...allowed: readonly string[]): Word => ({ ...base, allowed });

// #1が2026-12-14。12番目がクリスマス、19番目が元日に当たるように並べている。
export const PUZZLES: readonly Puzzle[] = [
  {
    answer: word('りんご', '林檎', 'apple', 'アップル'),
    ng: [except(word('赤', 'あか', 'red', 'レッド'), 'あかる', 'あかり', 'あかちゃん', 'あかない'), word('果物', 'くだもの', 'フルーツ', 'fruit'), word('青森', 'あおもり')],
  },
  {
    answer: word('こたつ', '炬燵', '火燵'),
    ng: [except(word('冬', 'ふゆ', 'winter'), 'ふゆかい'), except(word('みかん', '蜜柑', 'mandarin', 'tangerine'), 'みかんせい'), word('布団', 'ふとん', 'duvet')],
  },
  {
    answer: except(word('傘', 'かさ', 'umbrella', 'アンブレラ'), 'かさな', 'かさね', 'かさば', 'たかさ', 'らかさ', 'やかさ', 'ずかさ'),
    ng: [except(word('雨', 'あめ', 'rain', 'レイン'), 'あめりか', 'あめだま'), word('濡れる', '濡', 'ぬれ', 'ぬら', 'wet'), except(word('梅雨', 'つゆ'), 'めんつゆ', 'そばつゆ')],
  },
  {
    answer: except(word('寿司', 'すし', '鮨', '鮓', 'sushi'), 'ですし', 'ますし'),
    ng: [word('魚', 'さかな', 'fish'), except(word('ご飯', '飯', 'ごはん', 'めし', '米', 'こめ', 'シャリ', 'rice'), 'ためし', 'しめし', 'めしあが', 'こめんと', 'こめかみ', 'こめでぃ', 'こめて', 'こめる'), word('回転', 'かいてん', 'rotat', 'revolv')],
  },
  {
    answer: word('歯ブラシ', 'はぶらし', 'toothbrush'),
    ng: [word('歯', 'tooth', 'teeth'), word('ブラシ', 'brush'), except(word('磨く', '磨', 'みがき', 'みがく', 'みがい', 'polish'), 'みがいい', 'きみがい', 'なかみがい')],
  },
  {
    answer: word('雪だるま', 'ゆきだるま', '雪達磨', 'snowman', 'スノーマン'),
    ng: [except(word('雪', 'ゆき', 'snow', 'スノー'), 'ゆきさき', 'ゆきどまり', 'ゆきかう'), word('だるま', '達磨'), except(word('冬', 'ふゆ', 'winter'), 'ふゆかい')],
  },
  {
    answer: word('図書館', 'としょかん', 'library', 'ライブラリ'),
    ng: [word('読書', 'どくしょ', 'reading'), word('借りる', '借', '貸', 'レンタル', 'rental', 'borrow', 'lending'), word('司書', 'ししょ', 'librarian')],
  },
  {
    answer: except(word('花火', 'はなび', 'firework'), 'はなびら'),
    ng: [except(word('夏', 'なつ', 'summer'), 'なつかし', 'なつく', 'なついて', 'なつめ'), word('夜空', 'よぞら', 'nightsky'), word('打ち上げ', '打ち上', '打上', 'うちあげ', 'launch')],
  },
  {
    answer: except(word('自転車', 'じてんしゃ', 'チャリ', 'bicycle', 'bike'), 'ちゃりてぃ'),
    ng: [word('ペダル', 'pedal'), except(word('車輪', 'しゃりん', 'タイヤ', 'wheel'), 'たいやき', 'たいやく', 'たいやつ'), word('二輪', 'にりん')],
  },
  {
    answer: word('温泉', 'おんせん', 'hotspring'),
    ng: [except(word('お湯', '湯', 'おゆ', 'hotwater'), 'おゆうぎ', 'おゆずり', 'おゆるし'), except(word('風呂', 'ふろ', 'bath'), 'ふろんと', 'ふろあ', 'ふろく'), word('旅館', 'りょかん')],
  },
  {
    answer: word('宝くじ', 'たからくじ', '宝籤', 'lottery'),
    ng: [except(word('当たり', '当た', '当選', 'あたり', 'あたる', 'あたっ', 'winning', 'winner'), 'あたりまえ', 'このあたり', 'そのあたり', 'どのあたり', 'ひあたり'), word('億', 'hundredmillion'), word('夢', 'ゆめ', 'dream')],
  },
  {
    answer: except(word('サンタクロース', 'サンタ', 'santa'), 'さんたち'),
    ng: [word('クリスマス', 'xmas', 'christmas', '聖夜', 'せいや'), word('プレゼント', '贈り物', 'おくりもの', 'present', 'gift'), word('トナカイ', 'reindeer')],
  },
  {
    answer: word('目覚まし時計', 'めざましどけい', '目覚まし', 'めざまし', '目覚し'),
    ng: [except(word('朝', 'あさ', 'morning'), 'あさって', 'あさい', 'あさく', 'あさり'), word('時計', 'とけい', 'clock'), except(word('起きる', '起', 'おき', 'おこ', 'wakeup', 'getup'), 'おおき', 'おきにいり', 'おきなわ', 'おきもの', 'おきば', 'おきゃく', 'おこな', 'おこさん', 'おこさま', 'おこめ', 'おこづかい', 'おこのみ')],
  },
  {
    answer: except(word('電子レンジ', 'でんしれんじ', 'レンジ', 'microwave'), 'おれんじ', 'ちゃれんじ', 'あれんじ'),
    ng: [except(word('温める', '温', 'あたため', 'あっため', 'チン', 'warm', 'heating', 'reheat', 'heatup'), 'きっちん', 'きちんと', 'ちんぎん', 'ちんもく', 'ちんみ', 'ぱちんこ'), word('冷凍', 'れいとう', 'frozen', 'freez'), word('家電', 'かでん', 'appliance')],
  },
  {
    answer: except(word('忍者', 'にんじゃ', 'ninja', '忍び', 'しのび'), 'しのびない'),
    ng: [word('手裏剣', 'しゅりけん', 'throwingstar'), except(word('隠れる', '隠', 'かくれ', 'かくし', 'hide', 'hiding', 'hidden'), 'かくしゃ', 'かくしん', 'かくしき'), word('甲賀', '伊賀')],
  },
  {
    answer: word('カレー', 'カリー', 'curry'),
    ng: [except(word('インド', 'india'), 'ういんど', 'まいんど', 'いんどあ'), word('スパイス', '香辛料', 'spice'), except(word('辛い', '辛', 'からい', 'からく', 'spicy'), 'だからい', 'これからい', 'それからい', 'からくり', 'だからく', 'これからく', 'それからく')],
  },
  {
    answer: word('満員電車', 'まんいんでんしゃ'),
    ng: [word('混雑', 'こんざつ', '混み', '混ん', 'ぎゅうぎゅう', 'crowd', 'congest'), word('通勤', 'つうきん', '通学', 'つうがく', 'commut'), word('電車', 'でんしゃ', '列車', 'train')],
  },
  {
    answer: word('迷子', 'まいご', 'lostchild'),
    ng: [except(word('迷う', '迷', 'まよ', 'lost', 'stray'), 'まよなか', 'まよねーず', 'まよけ'), word('親', '母', '父', 'parent', 'mother', 'father'), word('放送', 'ほうそう', 'アナウンス', 'broadcast', 'announc')],
  },
  {
    answer: word('年賀状', 'ねんがじょう', '年賀', 'newyearcard', 'newyearscard'),
    ng: [word('正月', 'しょうがつ', '新年', 'しんねん', '元日', '元旦', 'newyear'), except(word('はがき', '葉書', 'postcard'), 'はがきれい'), word('郵便', 'ゆうびん', 'ポスト', 'mail', 'postal')],
  },
  {
    answer: except(word('富士山', 'ふじさん', '富士', 'ふじ', 'fuji'), 'ふじゆう', 'ふじん', 'ふじみ'),
    ng: [except(word('山', 'やま', 'mountain'), 'なやま', 'やまない', 'やまと'), word('日本一', 'にほんいち', 'にっぽんいち', '一番', 'いちばん'), word('静岡', 'しずおか')],
  },
  {
    answer: word('卒業式', 'そつぎょうしき', '卒業', 'graduat'),
    ng: [word('学校', 'がっこう', 'school'), except(word('春', 'はる', 'spring'), 'はるか', 'はるばる', 'はるさめ'), word('証書', 'しょうしょ', 'diploma', 'certificate')],
  },
];
