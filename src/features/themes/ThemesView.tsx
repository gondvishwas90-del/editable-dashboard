"use client";

import React from "react";
import { Check } from "lucide-react";
import {
  ACCENT_ORDER,
  ACCENT_THEMES,
  BACKGROUND_PRESETS,
} from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { ThemeGalleryCard } from "./ThemeGalleryCard";

export function ThemesView() {
  const { settings, setAccentId, setBackgroundImage, pushToast } = useStudio();

  return (
    <div className="intro-animate grid grid-cols-12 gap-[18px]">
      <ThemeGalleryCard />

      {/* Quick Accent & Backdrop Strip */}
      <section className="glass-card col-span-12 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div>
            <h2 className="text-[18px] font-semibold tracking-tight text-[var(--ink)]">
              Accent colour
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              Pair any UI theme with your favourite studio accent
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {ACCENT_ORDER.map((id) => {
              const theme = ACCENT_THEMES[id];
              const active = settings.accentId === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => setAccentId(id)}
                  aria-label={`Select ${theme.label} accent`}
                  title={theme.label}
                  className={cn(
                    "h-8 w-8 cursor-pointer rounded-full transition-transform hover:scale-108",
                    active &&
                      "ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-transparent"
                  )}
                  style={{ backgroundColor: theme.swatch }}
                />
              );
            })}
          </div>
        </div>

        <div className="pt-5">
          <div className="mb-3 text-[14px] font-semibold text-[var(--ink)]">
            Studio environment
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {BACKGROUND_PRESETS.map((preset) => {
              const active = settings.backgroundImage === preset.url;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => {
                    setBackgroundImage(preset.url);
                    pushToast("Background changed", preset.label);
                  }}
                  className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-[18px] border text-left transition-transform hover:-translate-y-0.5",
                    active
                      ? "border-[var(--accent)] ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-transparent"
                      : "border-white/60"
                  )}
                >
                  <div className="relative h-18 w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                    {active && (
                      <span
                        className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full text-white shadow"
                        style={{ backgroundColor: "var(--accent)" }}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <span className="absolute inset-x-2.5 bottom-2 truncate text-[11.5px] font-semibold text-white">
                      {preset.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
