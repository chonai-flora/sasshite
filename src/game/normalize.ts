const toHiragana = (text: string) =>
  text.replace(/[ァ-ヶ]/g, (char) => String.fromCharCode(char.charCodeAt(0) - 0x60));

// 空白や記号を挟んで検査をすり抜ける書き方(「り ん ご」)も同じ語として扱うため、文字と数字以外を落とす。
export const normalize = (text: string) =>
  toHiragana(text.normalize('NFKC').toLowerCase()).replace(/[^\p{L}\p{N}]/gu, '');

const MONO: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o', か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so', た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no', は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo', や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro', わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go', ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do', ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po', ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゔ: 'vu',
};
const PALATAL: Record<string, string> = {
  き: 'ky', ぎ: 'gy', し: 'sh', じ: 'j', ち: 'ch', ぢ: 'j', に: 'ny', ひ: 'hy', び: 'by', ぴ: 'py', み: 'my', り: 'ry',
};
const SMALL_Y: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' };

const syllables = (kana: string): readonly string[] | null => {
  const chars = [...kana];
  const result = chars.flatMap((char, index) => {
    const next = chars[index + 1];
    if (char === 'ー' || SMALL_Y[char] !== undefined) return [];
    if (next !== undefined && SMALL_Y[next] !== undefined && PALATAL[char] !== undefined) {
      return [`${PALATAL[char]}${SMALL_Y[next]}`];
    }
    return [char === 'っ' ? 'っ' : MONO[char] ?? '\0'];
  });
  return result.includes('\0') ? null : result;
};

// ひらがなだけの語をヘボン式にする。漢字を含む語は読みが決まらないので扱わない。
export const toRomaji = (kana: string) => {
  const parts = syllables(kana);
  if (parts === null) return null;
  return parts
    .map((part, index) => (part === 'っ' ? (parts[index + 1]?.[0] ?? '') : part))
    .join('');
};

// ヘボン式と訓令式の揺れを吸収するため、両方を訓令式寄りの1つの綴りに寄せる。
export const canonRomaji = (text: string) =>
  text
    .replace(/shi/g, 'si').replace(/chi/g, 'ti').replace(/tsu/g, 'tu').replace(/fu/g, 'hu').replace(/ji/g, 'zi')
    .replace(/sh([aueo])/g, 'sy$1').replace(/ch([aueo])/g, 'ty$1').replace(/jy?([aueo])/g, 'zy$1')
    .replace(/nn/g, 'n');

export const asciiRuns = (normalized: string) => normalized.match(/[a-z]+/g) ?? [];

export const isAscii = (text: string) => /^[a-z0-9]+$/.test(text);
