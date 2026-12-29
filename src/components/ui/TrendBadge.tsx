import React from "react";
import { cn } from "@/lib/cn";

interface TrendBadgeProps {
  label: string;
  direction: "up" | "down";
  inverted?: boolean;
  className?: string;
}

export function TrendBadge({
  label,
  direction,
  inverted = false,
  className,
}: TrendBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold leading-5 tracking-tight",
        inverted
          ? "bg-white text-[var(--green)] shadow-xs"
          : direction === "up"
            ? "bg-[var(--green-bg)] text-[var(--green)]"
            : "bg-[var(--red-bg)] text-[var(--red)]",
        className
      )}
    >
      {label}
    </span>
  );
}
