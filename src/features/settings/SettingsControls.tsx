"use client";

import React from "react";
import { Pipette } from "lucide-react";
import { cn } from "@/lib/cn";

export interface ColorDensityConfig {
  id: string;
  label: string;
  subtitle: string;
  color: string;
  setColor: (hex: string) => void;
  density: number;
  setDensity: (val: number) => void;
  defaultDensity: number;
  swatches: string[];
}

export function sliderTrackBg(value: number, min = 0, max = 100): string {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  return `linear-gradient(to right, var(--accent) 0%, var(--accent) ${pct}%, rgba(40,24,20,0.16) ${pct}%, rgba(40,24,20,0.16) 100%)`;
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-no-btn-override="true"
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-7 w-12 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors",
        checked ? "bg-[var(--accent)]" : "bg-black/15"
      )}
    >
      <span
        className={cn(
          "block h-6 w-6 rounded-full bg-white shadow-sm transition-transform",
          checked ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  );
}

export function ColorDensityCard({ ctrl }: { ctrl: ColorDensityConfig }) {
  const isCustomized = Boolean(ctrl.color) || ctrl.density !== ctrl.defaultDensity;
  const activeColor = ctrl.color || "var(--accent)";

  return (
    <div className="glass-inset flex flex-col justify-between gap-3 rounded-[20px] p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-semibold text-[var(--ink)]">
              {ctrl.label}
            </span>
            <span className="rounded-full bg-black/8 px-2 py-0.5 text-[10px] font-medium uppercase text-[var(--muted)]">
              {ctrl.color || "Auto"}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--muted)]">
            {ctrl.subtitle}
          </div>
        </div>

        {isCustomized && (
          <button
            type="button"
            data-no-btn-override="true"
            onClick={() => {
              ctrl.setColor("");
              ctrl.setDensity(ctrl.defaultDensity);
            }}
            className="cursor-pointer rounded-full bg-black/8 px-2 py-0.5 text-[10.5px] font-medium text-[var(--ink)] hover:bg-black/14"
          >
            Reset
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {ctrl.swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            data-no-btn-override="true"
            onClick={() => ctrl.setColor(hex)}
            aria-label={`${ctrl.label} ${hex}`}
            className={cn(
              "h-5 w-5 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110",
              ctrl.color.toLowerCase() === hex.toLowerCase() &&
                "ring-2 ring-[var(--accent)] ring-offset-1"
            )}
            style={{ backgroundColor: hex }}
          />
        ))}

        <label className="relative flex h-5 cursor-pointer items-center gap-1 overflow-hidden rounded-full border border-[var(--line-2)] bg-white/85 px-2 text-[10.5px] font-medium text-[#161412]">
          <Pipette className="pointer-events-none h-2.5 w-2.5" />
          <span className="pointer-events-none">Pick</span>
          <input
            type="color"
            value={ctrl.color || "#eb5f42"}
            onChange={(e) => ctrl.setColor(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label={`Custom ${ctrl.label}`}
          />
        </label>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-[11px] text-[var(--muted)]">
          <span>Density</span>
          <span className="font-semibold tabular-nums text-[var(--ink)]">
            {ctrl.density}%
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={ctrl.density}
          onChange={(e) => ctrl.setDensity(Number(e.target.value))}
          aria-label={`${ctrl.label} density`}
          className="frost-slider"
          style={{
            background: `linear-gradient(to right, ${activeColor} 0%, ${activeColor} ${ctrl.density}%, rgba(40,24,20,0.16) ${ctrl.density}%, rgba(40,24,20,0.16) 100%)`,
          }}
        />
      </div>
    </div>
  );
}
