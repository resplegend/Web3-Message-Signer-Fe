"use client";

import { forwardRef } from "react";

import { cn } from "@/lib/utils/cn";

const VARIANT_MAP = {
  primary: "btn-base btn-primary",
  success: "btn-base btn-success",
  neutral: "btn-base btn-neutral",
  ghost: "btn-base",
} as const;

type ButtonVariant = keyof typeof VARIANT_MAP;

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(VARIANT_MAP[variant], className)}
      {...props}
    />
  ),
);

Button.displayName = "Button";
