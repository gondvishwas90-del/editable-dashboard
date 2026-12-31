"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

export interface BackgroundPresetItem {
  id: string;
  label: string;
  url: string;
}

export interface BackgroundPresetGridProps {
  presets: BackgroundPresetItem[];
  selectedUrl: string;
  isDefaultMode?: boolean;
  onSelect: (preset: BackgroundPresetItem) => void;
  gridClassName?: string;
  imageHeightClass?: string;
  roundedClassName?: string;
  showCheckmark?: boolean;
}

/**
 * Reusable thumbnail grid for selecting studio background wallpapers.
 */
export function BackgroundPresetGrid({
  presets,
  selectedUrl,
  isDefaultMode = true,
  onSelect,
  gridClassName = "grid-cols-2 gap-3 sm:grid-cols-3",
  imageHeightClass = "h-24",
  roundedClassName = "rounded-[18px]",
  showCheckmark = true,
}: BackgroundPresetGridProps) {
  return (
    <div className={cn("grid", gridClassName)}>
      {presets.map((preset) => {
        const active = isDefaultMode && selectedUrl === preset.url;
        return (
          <button
            key={preset.id}
            type="button"
            data-no-btn-override="true"
            onClick={() => onSelect(preset)}
            className={cn(
              "group relative cursor-pointer overflow-hidden border text-left transition-transform hover:-translate-y-0.5",
              roundedClassName,
              active
                ? "border-[var(--accent)] ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-transparent"
                : "border-white/60"
            )}
          >
            <div className={cn("relative w-full overflow-hidden", imageHeightClass)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preset.url}
                alt={preset.label}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
              {showCheckmark && active && (
                <span
                  className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full text-white shadow"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  <Check className="h-3 w-3" data-no-icon-override="true" />
                </span>
              )}
              <span className="absolute inset-x-3 bottom-2 truncate text-[12px] font-semibold text-white">
                {preset.label}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
