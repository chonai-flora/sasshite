import { recipe } from "@vanilla-extract/recipes";
import { vars } from "../../theme/contract.css";

export const button = recipe({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: vars.space[2],
    border: `${vars.border.width} solid transparent`,
    borderRadius: vars.radius.md,
    cursor: "pointer",
    fontWeight: vars.fontWeight.semibold,
    lineHeight: 1,
    textDecoration: "none",
    whiteSpace: "nowrap",
    transition: `background-color ${vars.motion.fast} ${vars.motion.easeOut}, border-color ${vars.motion.fast} ${vars.motion.easeOut}, color ${vars.motion.fast} ${vars.motion.easeOut}, transform ${vars.motion.fast} ${vars.motion.easeOut}`,
    selectors: {
      "&:active:not(:disabled)": { transform: "translateY(1px)" },
      "&:disabled": { cursor: "not-allowed", opacity: 0.5 },
      "&[aria-pressed='true']": { background: vars.color.secondary, color: vars.color.secondaryForeground },
    },
  },
  variants: {
    variant: {
      primary: {
        background: vars.color.primary,
        color: vars.color.primaryForeground,
        selectors: { "&:hover:not(:disabled)": { background: vars.color.primaryHover } },
      },
      secondary: {
        background: vars.color.secondary,
        color: vars.color.secondaryForeground,
        selectors: { "&:hover:not(:disabled)": { background: vars.color.secondaryHover } },
      },
      outline: {
        background: "transparent",
        borderColor: vars.color.borderStrong,
        color: vars.color.foreground,
        selectors: { "&:hover:not(:disabled)": { background: vars.color.surfaceSubtle } },
      },
      ghost: {
        background: "transparent",
        color: vars.color.foreground,
        selectors: { "&:hover:not(:disabled)": { background: vars.color.surfaceSubtle } },
      },
      destructive: {
        background: vars.color.destructive,
        color: vars.color.destructiveForeground,
        selectors: { "&:hover:not(:disabled)": { background: vars.color.destructiveHover } },
      },
    },
    size: {
      sm: { minHeight: vars.size.controlSm, padding: `0 ${vars.space[3]}`, fontSize: vars.fontSize.sm },
      md: { minHeight: vars.size.controlMd, padding: `0 ${vars.space[4]}`, fontSize: vars.fontSize.sm },
      lg: { minHeight: vars.size.controlLg, padding: `0 ${vars.space[5]}`, fontSize: vars.fontSize.md },
      icon: { width: vars.size.touch, height: vars.size.touch, padding: 0 },
    },
    fullWidth: {
      true: { width: "100%" },
    },
  },
  defaultVariants: {
    variant: "primary",
    size: "md",
  },
});
