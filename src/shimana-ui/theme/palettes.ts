export type ColorRoles = {
  background: string;
  foreground: string;
  surface: string;
  surfaceRaised: string;
  surfaceSubtle: string;
  foregroundMuted: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryHover: string;
  primaryForeground: string;
  secondary: string;
  secondaryHover: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveHover: string;
  destructiveForeground: string;
  destructiveSurface: string;
  success: string;
  successSurface: string;
  warning: string;
  warningSurface: string;
  info: string;
  infoSurface: string;
  focus: string;
  overlay: string;
};

export type Mode = { color: ColorRoles; shadow: { floating: string; overlay: string } };

// shadcn addはファイル先頭のコメントを削除するため、ここに置く。
// vanilla-extractに依存させず、check-contrast.mjsからBunで直接読めるようにしている。
const ok = (lightness: number, chroma: number, hue: number) => `oklch(${lightness}% ${chroma} ${hue})`;

// 寒色の無彩色を基調にし、ブランド色相へわずかに寄せて画面全体の調和を取る。
export type Brand = {
  neutralHue: number;
  hue: number;
  chroma: number;
  darkChroma: number;
};

const status = {
  light: {
    accent: ok(52, 0.09, 60),
    accentForeground: ok(99, 0, 0),
    destructive: ok(50, 0.15, 25),
    destructiveHover: ok(44, 0.14, 25),
    destructiveForeground: ok(99, 0, 0),
    destructiveSurface: ok(95.5, 0.022, 25),
    success: ok(46, 0.09, 152),
    successSurface: ok(95.5, 0.025, 152),
    warning: ok(50, 0.1, 70),
    warningSurface: ok(95.5, 0.035, 85),
    info: ok(48, 0.09, 245),
    infoSurface: ok(95.5, 0.018, 245),
  },
  dark: {
    accent: ok(80, 0.08, 65),
    accentForeground: ok(22, 0.03, 60),
    destructive: ok(74, 0.12, 22),
    destructiveHover: ok(80, 0.1, 22),
    destructiveForeground: ok(22, 0.04, 22),
    destructiveSurface: ok(29, 0.04, 22),
    success: ok(80, 0.1, 155),
    successSurface: ok(29, 0.035, 155),
    warning: ok(84, 0.1, 82),
    warningSurface: ok(30, 0.035, 80),
    info: ok(80, 0.07, 240),
    infoSurface: ok(29, 0.03, 245),
  },
};

export const lightMode = ({ neutralHue: n, hue, chroma }: Brand): Mode => ({
  color: {
    background: ok(97.6, 0.004, n),
    foreground: ok(24, 0.014, n),
    surface: ok(99.2, 0.002, n),
    surfaceRaised: ok(100, 0, 0),
    surfaceSubtle: ok(94.6, 0.006, n),
    foregroundMuted: ok(48, 0.016, n),
    border: ok(89, 0.008, n),
    borderStrong: ok(62, 0.016, n),
    primary: ok(42, chroma, hue),
    primaryHover: ok(36, chroma, hue),
    primaryForeground: ok(99, 0, 0),
    secondary: ok(93.5, chroma * 0.3, hue),
    secondaryHover: ok(90.5, chroma * 0.36, hue),
    secondaryForeground: ok(32, chroma * 0.9, hue),
    ...status.light,
    focus: ok(54, Math.min(chroma * 1.6, 0.085), hue),
    overlay: `oklch(20% 0.01 ${n} / 0.5)`,
  },
  shadow: {
    floating: `0 1px 2px oklch(20% 0.01 ${n} / 0.06), 0 8px 24px oklch(20% 0.01 ${n} / 0.08)`,
    overlay: `0 18px 48px oklch(20% 0.01 ${n} / 0.18)`,
  },
});

export const darkMode = ({ neutralHue: n, hue, darkChroma }: Brand): Mode => ({
  color: {
    background: ok(19, 0.009, n),
    foreground: ok(94, 0.006, n),
    surface: ok(22, 0.01, n),
    surfaceRaised: ok(25, 0.012, n),
    surfaceSubtle: ok(27, 0.012, n),
    foregroundMuted: ok(75, 0.014, n),
    border: ok(34, 0.013, n),
    borderStrong: ok(56, 0.016, n),
    primary: ok(80, darkChroma, hue),
    primaryHover: ok(86, darkChroma * 0.85, hue),
    primaryForeground: ok(20, darkChroma * 0.5, hue),
    secondary: ok(30, darkChroma * 0.4, hue),
    secondaryHover: ok(34, darkChroma * 0.45, hue),
    secondaryForeground: ok(93, darkChroma * 0.3, hue),
    ...status.dark,
    focus: ok(76, darkChroma * 1.5, hue),
    overlay: `oklch(8% 0.01 ${n} / 0.7)`,
  },
  shadow: {
    floating: "0 1px 2px oklch(0% 0 0 / 0.3), 0 8px 24px oklch(0% 0 0 / 0.28)",
    overlay: "0 18px 48px oklch(0% 0 0 / 0.42)",
  },
});

// 青みを残したスレートブルー。紫へ寄せず、彩度を0.07以下に抑えて一般的なSaaSの青と区別する。
const slate: Brand = { neutralHue: 255, hue: 258, chroma: 0.07, darkChroma: 0.06 };

export const light = lightMode(slate);
export const dark = darkMode(slate);

// 表現テーマの例外。暗い暖色背景で、寒色のCoreとの差を意図的に作る。
export const festival: Mode = {
  color: {
    background: ok(21, 0.016, 55),
    foreground: ok(96.5, 0.035, 85),
    surface: ok(24.5, 0.02, 55),
    surfaceRaised: ok(28, 0.024, 55),
    surfaceSubtle: ok(31, 0.028, 55),
    foregroundMuted: ok(83, 0.04, 75),
    border: ok(46, 0.04, 60),
    borderStrong: ok(64, 0.06, 65),
    primary: ok(85, 0.12, 85),
    primaryHover: ok(89, 0.12, 88),
    primaryForeground: ok(24, 0.04, 65),
    secondary: ok(34, 0.03, 55),
    secondaryHover: ok(39, 0.035, 55),
    secondaryForeground: ok(96.5, 0.035, 85),
    accent: ok(72, 0.13, 45),
    accentForeground: ok(22, 0.04, 40),
    destructive: ok(74, 0.12, 22),
    destructiveHover: ok(80, 0.1, 22),
    destructiveForeground: ok(22, 0.04, 22),
    destructiveSurface: ok(31, 0.04, 22),
    success: ok(80, 0.09, 165),
    successSurface: ok(31, 0.035, 165),
    warning: ok(85, 0.12, 85),
    warningSurface: ok(33, 0.04, 80),
    info: ok(80, 0.06, 235),
    infoSurface: ok(31, 0.03, 235),
    focus: ok(85, 0.12, 85),
    overlay: "oklch(12% 0.02 55 / 0.74)",
  },
  shadow: {
    floating: "0 8px 24px oklch(10% 0.02 55 / 0.3)",
    overlay: "0 18px 48px oklch(10% 0.02 55 / 0.45)",
  },
};
