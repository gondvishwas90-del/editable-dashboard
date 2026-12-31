import React from "react";
import { cn } from "@/lib/cn";

export interface BrandMarkProps {
  shape?: "square" | "circle";
  sizeClassName?: string;
  className?: string;
  accentColor?: string;
}

/**
 * Reusable studio `//` brand monogram badge.
 */
export function BrandMark({
  shape = "square",
  sizeClassName = "h-9 w-9",
  className,
  accentColor = "var(--accent)",
}: BrandMarkProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center bg-white shadow-sm",
        shape === "circle" ? "rounded-full" : "rounded-[12px]",
        sizeClassName,
        className
      )}
      style={{ color: accentColor }}
      data-studio-icon="true"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <line x1="9" y1="6" x2="6" y2="18" />
        <line x1="15" y1="6" x2="12" y2="18" />
      </svg>
    </div>
  );
}
