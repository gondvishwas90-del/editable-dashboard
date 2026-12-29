"use client";

import React from "react";
import { cn } from "@/lib/cn";

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md";
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      className={cn(
        "glass-pill inline-flex items-center rounded-full p-1",
        className
      )}
      role="tablist"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            data-btn={active ? "primary" : undefined}
            onClick={() => onChange(opt.value)}
            className={cn(
              "cursor-pointer rounded-full font-medium transition-all",
              size === "sm" ? "px-3 py-1 text-[12px]" : "px-3.5 py-1.5 text-[12.5px]",
              active
                ? "bg-[var(--solid)] text-[var(--on-solid)] shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
