"use client";

import React from "react";
import { Pipette } from "lucide-react";
import { cn } from "@/lib/cn";

export interface ColorSwatchPickerProps {
  swatches: string[];
  value: string;
  onChange: (hex: string) => void;
  defaultHex?: string;
  labelPrefix?: string;
  pickerLabel?: string;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Reusable preset color swatches + custom native HEX `<input type="color">` picker pill.
 */
export function ColorSwatchPicker({
  swatches,
  value,
  onChange,
  defaultHex = "#eb5f42",
  labelPrefix = "Color",
  pickerLabel = "Pick",
  size = "sm",
  className,
}: ColorSwatchPickerProps) {
  const swatchSizeClass = size === "md" ? "h-7 w-7" : "h-5 w-5";
  const pillHeightClass = size === "md" ? "h-7 px-3 text-[11.5px]" : "h-5 px-2 text-[10.5px]";

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {swatches.map((hex) => (
        <button
          key={hex}
          type="button"
          data-no-btn-override="true"
          onClick={() => onChange(hex)}
          aria-label={`${labelPrefix} ${hex}`}
          className={cn(
            "cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110",
            swatchSizeClass,
            value.toLowerCase() === hex.toLowerCase() &&
              "ring-2 ring-[var(--accent)] ring-offset-1"
          )}
          style={{ backgroundColor: hex }}
        />
      ))}

      <label
        className={cn(
          "relative flex cursor-pointer items-center gap-1 overflow-hidden rounded-full border border-[var(--line-2)] bg-white/85 font-medium text-[#161412]",
          pillHeightClass
        )}
      >
        <Pipette className={size === "md" ? "pointer-events-none h-3 w-3" : "pointer-events-none h-2.5 w-2.5"} />
        <span className="pointer-events-none">{pickerLabel}</span>
        <input
          type="color"
          value={value || defaultHex}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label={`Custom ${labelPrefix}`}
        />
      </label>
    </div>
  );
}
