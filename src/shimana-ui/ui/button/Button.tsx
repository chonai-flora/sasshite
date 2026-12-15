import { Slot } from "@radix-ui/react-slot";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { RecipeVariants } from "@vanilla-extract/recipes";
import { button } from "./button.css";

type ButtonVariants = RecipeVariants<typeof button>;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonVariants & {
    asChild?: boolean;
    children: ReactNode;
  };

export function Button({
  asChild = false,
  variant,
  size,
  fullWidth,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot : "button";
  const classes = [button({ variant, size, fullWidth }), className].filter(Boolean).join(" ");

  return <Component className={classes} type={asChild ? undefined : type} {...props} />;
}
