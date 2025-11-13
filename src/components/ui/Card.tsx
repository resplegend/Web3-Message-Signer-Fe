"use client";

import type { ComponentPropsWithoutRef, ElementType } from "react";

import { cn } from "@/lib/utils/cn";

type CardProps<T extends ElementType = "section"> = {
  as?: T;
} & ComponentPropsWithoutRef<T>;

export function Card<T extends ElementType = "section">({
  as,
  className,
  children,
  ...props
}: CardProps<T>) {
  const Component = as ?? "section";

  return (
    <Component
      className={cn(
        "rounded-[28px] border border-[color:var(--card-border)] bg-[color:var(--card-bg)] shadow-[0_25px_70px_-40px_rgba(15,23,42,0.5)] transition-colors",
        className,
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
