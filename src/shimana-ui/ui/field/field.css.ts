import { style } from "@vanilla-extract/css";
import { vars } from "../../theme/contract.css";

export const field = style({
  display: "grid",
  gap: vars.space[2],
});

export const label = style({
  color: vars.color.foreground,
  fontSize: vars.fontSize.sm,
  fontWeight: vars.fontWeight.semibold,
  lineHeight: vars.lineHeight.heading,
});

export const optional = style({
  marginInlineStart: vars.space[1],
  color: vars.color.foregroundMuted,
  fontSize: vars.fontSize.xs,
  fontWeight: vars.fontWeight.regular,
});

export const input = style({
  width: "100%",
  minHeight: vars.size.controlMd,
  border: `${vars.border.width} solid ${vars.color.borderStrong}`,
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  color: vars.color.foreground,
  padding: `0 ${vars.space[3]}`,
  lineHeight: vars.lineHeight.heading,
  transition: `border-color ${vars.motion.fast} ${vars.motion.easeOut}, box-shadow ${vars.motion.fast} ${vars.motion.easeOut}`,
  selectors: {
    "&::placeholder": { color: vars.color.foregroundMuted, opacity: 0.8 },
    "&:hover:not(:disabled)": { borderColor: vars.color.foregroundMuted },
    "&:focus-visible": { borderColor: vars.color.focus },
    "&[aria-invalid='true']": { borderColor: vars.color.destructive },
    "&:disabled": { background: vars.color.surfaceSubtle, cursor: "not-allowed", opacity: 0.7 },
  },
});

export const textarea = style([input, {
  minHeight: "7rem",
  resize: "vertical",
  paddingBlock: vars.space[3],
}]);

export const selectControl = style({
  position: "relative",
  display: "grid",
  selectors: {
    "&::after": {
      content: "",
      position: "absolute",
      insetBlock: 0,
      insetInlineEnd: vars.space[3],
      width: vars.space[2],
      height: vars.space[2],
      marginBlock: "auto",
      borderRight: `${vars.border.strongWidth} solid ${vars.color.foregroundMuted}`,
      borderBottom: `${vars.border.strongWidth} solid ${vars.color.foregroundMuted}`,
      transform: "translateY(-25%) rotate(45deg)",
      pointerEvents: "none",
    },
  },
  "@media": {
    "(forced-colors: active)": { selectors: { "&::after": { display: "none" } } },
  },
});

export const select = style([input, {
  appearance: "none",
  cursor: "pointer",
  paddingInlineEnd: vars.space[8],
  "@media": {
    "(forced-colors: active)": { appearance: "auto", paddingInlineEnd: vars.space[3] },
  },
}]);

export const help = style({
  margin: 0,
  color: vars.color.foregroundMuted,
  fontSize: vars.fontSize.xs,
  lineHeight: vars.lineHeight.body,
});

export const error = style([help, { color: vars.color.destructive, fontWeight: vars.fontWeight.medium }]);
