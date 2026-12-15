import { assignVars, createGlobalTheme, globalStyle } from "@vanilla-extract/css";
import { vars } from "./contract.css";
import { dark, festival, light } from "./palettes";

const shared = {
  font: {
    sans: '"Noto Sans JP Variable", "Hiragino Sans", "Yu Gothic UI", sans-serif',
    mono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", "Noto Sans JP Variable", monospace',
  },
  fontSize: {
    xs: "0.75rem",
    sm: "0.875rem",
    md: "1rem",
    lg: "1.125rem",
    xl: "1.375rem",
    "2xl": "1.75rem",
    "3xl": "2.25rem",
    display: "clamp(2.75rem, 8vw, 6.75rem)",
  },
  lineHeight: {
    tight: "1.2",
    heading: "1.4",
    body: "1.7",
    relaxed: "1.9",
  },
  fontWeight: {
    regular: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  },
  letterSpacing: {
    tight: "-0.025em",
    normal: "0",
    wide: "0.08em",
  },
  space: {
    0: "0",
    1: "0.25rem",
    2: "0.5rem",
    3: "0.75rem",
    4: "1rem",
    5: "1.25rem",
    6: "1.5rem",
    8: "2rem",
    10: "2.5rem",
    12: "3rem",
    16: "4rem",
    20: "5rem",
    24: "6rem",
  },
  size: {
    controlSm: "2rem",
    controlMd: "2.5rem",
    controlLg: "3rem",
    touch: "2.75rem",
    content: "75rem",
    reading: "42rem",
  },
  radius: {
    sm: "0.25rem",
    md: "0.375rem",
    lg: "0.625rem",
    round: "999px",
  },
  border: {
    width: "1px",
    strongWidth: "2px",
  },
  motion: {
    fast: "120ms",
    normal: "180ms",
    slow: "240ms",
    easeOut: "cubic-bezier(0.16, 1, 0.3, 1)",
    easeInOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  },
  layout: {
    gutter: "clamp(1rem, 3vw, 2rem)",
    gutterWide: "clamp(1.25rem, 5vw, 4rem)",
  },
  zIndex: {
    header: "20",
    overlay: "40",
    modal: "60",
  },
};

// テーマはハッシュ付きクラスではなく安定したdata属性で適用する。生成CSSをReact以外からも使えるようにするため。
createGlobalTheme(":root", vars, { ...shared, ...light });

const modeVars = (mode: typeof light) => ({
  ...assignVars(vars.color, mode.color),
  ...assignVars(vars.shadow, mode.shadow),
});

// :rootの値を子要素で戻せるよう、lightも属性で指定できるようにする。
globalStyle(':root, [data-theme="light"]', { vars: modeVars(light), colorScheme: "light" });
globalStyle('[data-theme="dark"]', { vars: modeVars(dark), colorScheme: "dark" });
globalStyle('[data-theme="festival"]', { vars: modeVars(festival), colorScheme: "dark" });
