import { globalStyle } from "@vanilla-extract/css";
import { vars } from "./contract.css";

globalStyle("*", {
  boxSizing: "border-box",
});

globalStyle("html", {
  scrollBehavior: "smooth",
});

globalStyle("body", {
  margin: 0,
  minWidth: "20rem",
  minHeight: "100vh",
  background: vars.color.background,
  color: vars.color.foreground,
  fontFamily: vars.font.sans,
  fontSize: vars.fontSize.md,
  lineHeight: vars.lineHeight.body,
  textRendering: "optimizeLegibility",
  WebkitFontSmoothing: "antialiased",
});

// 和文の約物を詰めると見出しが締まる。本文は可読性を優先して詰めない。
globalStyle("h1, h2, h3", {
  fontFeatureSettings: '"palt"',
});

globalStyle("button, input, select, textarea", {
  font: "inherit",
});

globalStyle("button, a, input, select, textarea, summary", {
  WebkitTapHighlightColor: "transparent",
});

globalStyle("a", {
  color: "inherit",
});

globalStyle("img, svg", {
  display: "block",
});

globalStyle("button svg, a svg", {
  width: "1.125rem",
  height: "1.125rem",
  flexShrink: 0,
});

globalStyle("::selection", {
  background: vars.color.secondary,
  color: vars.color.foreground,
});

globalStyle(":focus-visible", {
  outline: `2px solid ${vars.color.focus}`,
  outlineOffset: "3px",
});

globalStyle("[hidden]", {
  display: "none !important",
});

globalStyle(":root:root *, :root:root *::before, :root:root *::after", {
  '@media': {
    '(prefers-reduced-motion: reduce)': {
      scrollBehavior: "auto",
      animationDuration: "0.01ms",
      animationIterationCount: "1",
      transitionDuration: "0.01ms",
    },
  },
});
