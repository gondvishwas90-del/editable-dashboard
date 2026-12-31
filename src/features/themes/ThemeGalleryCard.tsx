"use client";

import React from "react";
import { Check, RotateCcw } from "lucide-react";
import { UI_THEMES } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";

export function ThemeGalleryCard() {
  const { settings, setUiTheme, resetTheme, pushToast } = useStudio();

  return (
    <section className="glass-card col-span-12 p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
            Theme
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
            Switch the visual design system across Dashboard and Settings
          </p>
        </div>

        <button
          type="button"
          onClick={resetTheme}
          className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] transition-colors hover:bg-white"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset theme</span>
        </button>
      </div>

      <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {UI_THEMES.map((theme) => {
          const active = settings.uiTheme === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              data-no-btn-override="true"
              onClick={() => {
                setUiTheme(theme.id);
                pushToast("Theme applied", theme.label);
              }}
              aria-pressed={active}
              className={cn(
                "glass-inset group relative flex cursor-pointer flex-col overflow-hidden rounded-[20px] p-2.5 text-left transition-transform hover:-translate-y-0.5",
                active &&
                  "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-transparent"
              )}
            >
              {/* Mini UI Preview Canvas */}
              <div
                className="relative flex h-20 w-full gap-1.5 overflow-hidden rounded-[13px] p-2"
                style={{ background: theme.previewBg }}
              >
                <div
                  className="flex w-5 shrink-0 flex-col gap-1 rounded-[7px] p-1"
                  style={{
                    background: theme.previewSidebar,
                    border: theme.previewBorder,
                    boxShadow: theme.previewShadow,
                  }}
                >
                  <span
                    className="h-1.5 w-full rounded-full"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                  <span
                    className="h-1 w-3/4 rounded-full opacity-40"
                    style={{
                      backgroundColor: theme.isDark ? "#ffffff" : "#444444",
                    }}
                  />
                  <span
                    className="h-1 w-3/4 rounded-full opacity-30"
                    style={{
                      backgroundColor: theme.isDark ? "#ffffff" : "#444444",
                    }}
                  />
                </div>

                <div className="grid flex-1 grid-cols-2 gap-1.5">
                  <div
                    className="col-span-2 rounded-[7px] p-1.5"
                    style={{
                      background: theme.previewCard,
                      border: theme.previewBorder,
                      boxShadow: theme.previewShadow,
                    }}
                  >
                    <span
                      className="block h-1.5 w-1/2 rounded-full"
                      style={{ backgroundColor: "var(--accent)" }}
                    />
                  </div>
                  <div
                    className="rounded-[7px]"
                    style={{
                      background: theme.previewCard,
                      border: theme.previewBorder,
                      boxShadow: theme.previewShadow,
                    }}
                  />
                  <div
                    className="rounded-[7px]"
                    style={{
                      background: theme.previewCard,
                      border: theme.previewBorder,
                      boxShadow: theme.previewShadow,
                    }}
                  />
                </div>

                {active && (
                  <span
                    className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full text-white shadow"
                    style={{ backgroundColor: "var(--accent)" }}
                  >
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>

              <div className="mt-2.5 px-1">
                <div className="truncate text-[13.5px] font-semibold text-[var(--ink)]">
                  {theme.label}
                </div>
                <div className="truncate text-[11px] text-[var(--muted)]">
                  {theme.tagline}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
