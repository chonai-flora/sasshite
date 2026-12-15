import type { ColorRoles } from "./palettes";

type ColorRole = keyof ColorRoles;

type ContrastCheck = {
  label: string;
  foreground: ColorRole;
  background: ColorRole;
  minimum: number;
};

export const contrastChecks = [
  { label: "本文", foreground: "foreground", background: "background", minimum: 4.5 },
  { label: "面上の本文", foreground: "foreground", background: "surface", minimum: 4.5 },
  { label: "補助文", foreground: "foregroundMuted", background: "background", minimum: 4.5 },
  { label: "淡い面上の補助文", foreground: "foregroundMuted", background: "surfaceSubtle", minimum: 4.5 },
  { label: "主要ボタン", foreground: "primaryForeground", background: "primary", minimum: 4.5 },
  { label: "主要ボタン(ホバー)", foreground: "primaryForeground", background: "primaryHover", minimum: 4.5 },
  { label: "副ボタン", foreground: "secondaryForeground", background: "secondary", minimum: 4.5 },
  { label: "強調", foreground: "accentForeground", background: "accent", minimum: 4.5 },
  { label: "破壊的操作", foreground: "destructiveForeground", background: "destructive", minimum: 4.5 },
  { label: "エラー文", foreground: "destructive", background: "background", minimum: 4.5 },
  { label: "エラー面", foreground: "destructive", background: "destructiveSurface", minimum: 4.5 },
  { label: "成功文", foreground: "success", background: "background", minimum: 4.5 },
  { label: "成功面", foreground: "success", background: "successSurface", minimum: 4.5 },
  { label: "注意面", foreground: "warning", background: "warningSurface", minimum: 4.5 },
  { label: "情報面", foreground: "info", background: "infoSurface", minimum: 4.5 },
  { label: "リンク・選択色", foreground: "primary", background: "background", minimum: 4.5 },
  { label: "入力境界", foreground: "borderStrong", background: "surface", minimum: 3 },
  { label: "フォーカス", foreground: "focus", background: "background", minimum: 3 },
  { label: "フォーカス(面上)", foreground: "focus", background: "surface", minimum: 3 },
] as const satisfies readonly ContrastCheck[];

type Rgb = readonly [number, number, number];

const parseOklch = (value: string): Rgb => {
  const match = value.match(/^oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)$/);
  if (!match) throw new Error(`oklch(L% C H)として読めない値です: ${value}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
};

// CSS Color 4のOKLCH→sRGB変換。範囲外の値はブラウザの写像に依存するため、検証で失敗させる。
const toLinearSrgb = ([lightness, chroma, hue]: Rgb): Rgb => {
  const l = lightness / 100;
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
};

const luminance = (rgb: Rgb) => 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];

const contrast = (first: Rgb, second: Rgb) => {
  const [a, b] = [luminance(first), luminance(second)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

const inGamut = (rgb: Rgb) => rgb.every((channel) => channel >= -0.001 && channel <= 1.001);

// 透明度付きの値(overlay)は背景次第で色が変わるため、検査の対象外にする。
export const checkContrast = (colors: ColorRoles) => {
  const opaque = Object.entries(colors).filter(([, value]) => !value.includes("/"));
  const rgb = new Map(opaque.map(([key, value]) => [key, toLinearSrgb(parseOklch(value))]));
  const lookup = (role: ColorRole) => {
    const value = rgb.get(role);
    if (!value) throw new Error(`${role}が不透明なoklch()で定義されていません`);
    return value;
  };

  const outOfGamut = [...rgb].flatMap(([key, value]) => (inGamut(value) ? [] : [key]));
  const results = contrastChecks.map(({ label, foreground, background, minimum }) => {
    const ratio = contrast(lookup(foreground), lookup(background));
    return { label, ratio, minimum, pass: ratio >= minimum };
  });

  return { outOfGamut, results, pass: outOfGamut.length === 0 && results.every((result) => result.pass) };
};
