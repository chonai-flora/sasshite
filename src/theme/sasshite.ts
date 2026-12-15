import type { Mode } from '../shimana-ui/theme/palettes';

const ok = (lightness: number, chroma: number, hue: number) => `oklch(${lightness}% ${chroma} ${hue})`;

const ink = ok(22, 0.03, 250);
const inkSoft = ok(36, 0.04, 245);
const white = ok(100, 0, 0);
const sky = ok(85, 0.07, 222);
const skyLight = ok(92, 0.038, 222);
const skyDeep = ok(79, 0.075, 224);
const yellow = ok(87, 0.165, 92);
// 採点の赤ペン。○×とNGワードの検出だけに使う。
const redPen = ok(56, 0.215, 27);
// 空色の地に置く警告文は、赤ペンのままでは4.5:1に届かない。
const redDark = ok(43, 0.165, 27);

export const studio: Mode = {
  color: {
    background: skyLight,
    foreground: ink,
    surface: white,
    surfaceRaised: white,
    surfaceSubtle: sky,
    foregroundMuted: inkSoft,
    border: ok(73, 0.07, 226),
    borderStrong: ok(45, 0.05, 240),
    primary: ink,
    primaryHover: ok(33, 0.045, 250),
    primaryForeground: white,
    secondary: skyLight,
    secondaryHover: skyDeep,
    secondaryForeground: ink,
    accent: redPen,
    accentForeground: white,
    destructive: redDark,
    destructiveHover: ok(38, 0.145, 27),
    destructiveForeground: white,
    destructiveSurface: ok(95, 0.02, 27),
    success: ink,
    successSurface: skyLight,
    warning: ink,
    warningSurface: skyLight,
    info: ink,
    infoSurface: skyLight,
    focus: ink,
    overlay: 'oklch(22% 0.03 250 / 0.5)',
  },
  shadow: { floating: 'none', overlay: 'none' },
};

// 番組のセットの色。場面ごとの地に使い、文字の色には出題モニターの上の黄だけを使う。
export const set = {
  monitor: ok(26, 0.055, 262),
  monitorText: white,
  studio: sky,
  studioRay: ok(80, 0.085, 224),
  desk: yellow,
  deskEdge: ok(74, 0.15, 80),
  boardEdge: ok(66, 0.06, 232),
  buttonEdge: ok(40, 0.16, 27),
} as const;

// 基盤の契約にない、この作品だけの文字の値。
export const type = {
  // AIがフリップに書く字。AIの答えと作品名に限る。
  marker: '"Yusei Magic", "Noto Sans JP Variable", sans-serif',
  heavy: '900',
  topic: '4rem',
  topicLong: '2.75rem',
  answer: '3.5rem',
  answerLong: '2.25rem',
} as const;
