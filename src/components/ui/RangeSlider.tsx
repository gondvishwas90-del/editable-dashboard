"use client";

import React from "react";
import { cn } from "@/lib/cn";
import { sliderTrackBg } from "@/utils/color";

export interface RangeSliderProps {
  label: string;
  valueLabel?: string;
  subtitle?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  accentColor?: string;
  ariaLabel?: string;
  className?: string;
  compactHeader?: boolean;
}

/**
 * Reusable styled range slider with inline or stacked label/value display.
 */
export function RangeSlider({
  label,
  valueLabel,
  subtitle,
  value,
  min,
  max,
  step = 1,
  onChange,
  accentColor = "var(--accent)",
  ariaLabel,
  className,
  compactHeader = true,
}: RangeSliderProps) {
  return (
    <div className={className}>
      {compactHeader ? (
        <div className="mb-1.5 flex items-center justify-between text-[12px]">
          <span className="font-medium text-[var(--muted)]">{label}</span>
          <span className="font-semibold tabular-nums text-[var(--ink)]">
            {valueLabel ?? value}
          </span>
        </div>
      ) : (
        <div className="mb-3.5">
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            {label}
          </div>
          {(subtitle || valueLabel) && (
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              {subtitle ?? valueLabel}
            </div>
          )}
        </div>
      )}

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={ariaLabel ?? label}
        className={cn("frost-slider")}
        style={{ background: sliderTrackBg(value, min, max, accentColor) }}
      />
    </div>
  );
}
