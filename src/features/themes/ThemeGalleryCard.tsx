"use client";

import React from "react";
import { Check, RotateCcw } from "lucide-react";
import { UI_THEMES, UI_THEME_MAP } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { BackdropSurface } from "@/components/ui/BackdropSurface";
import { PreviewSplitLayout } from "@/features/settings/SettingsControls";

function ThemeLivePreview() {
  const { settings } = useStudio();
  const activeTheme = UI_THEME_MAP[settings.uiTheme] ?? UI_THEMES[0];

  return (
    <div className="relative flex min-h-[250px] items-center justify-center overflow-hidden p-4 lg:min-h-[300px]">
      <BackdropSurface
        mode={settings.backgroundMode}
        color={settings.backgroundColor}
        pattern={settings.backgroundPattern}
        imageUrl={settings.backgroundImage}
        brightness={settings.backdropBrightness}
        tone={settings.backdropTone}
      />

      <div className="relative z-10 flex w-full gap-2.5">
        <div
          className="flex w-20 shrink-0 flex-col justify-between rounded-[14px] p-2"
          style={{
            background: activeTheme.previewSidebar,
            border: activeTheme.previewBorder,
            boxShadow: activeTheme.previewShadow,
          }}
        >
          <div className="space-y-1.5">
            <span
              className="block rounded-full px-2 py-0.5 text-[9.5px] font-semibold text-white"
              style={{ backgroundColor: "var(--accent)" }}
            >
              Dashboard
            </span>
            <span
              className="block px-2 text-[9px] opacity-65"
              style={{ color: activeTheme.isDark ? "#ffffff" : "#161412" }}
            >
              Analytics
            </span>
            <span
              className="block px-2 text-[9px] opacity-65"
              style={{ color: activeTheme.isDark ? "#ffffff" : "#161412" }}
            >
              Settings
            </span>
          </div>
        </div>

        <div
          className="min-w-0 flex-1 space-y-2 rounded-[18px] p-3"
          style={{
            background: activeTheme.previewBg,
            border: activeTheme.previewBorder,
            boxShadow: activeTheme.previewShadow,
          }}
        >
          <div
            className="rounded-[12px] p-2.5"
            style={{
              background: activeTheme.previewCard,
              border: activeTheme.previewBorder,
              boxShadow: activeTheme.previewShadow,
            }}
          >
            <div
              className="text-[12.5px] font-semibold"
              style={{ color: activeTheme.isDark ? "#f4f7ff" : "#161412" }}
            >
              {activeTheme.label} Surface
            </div>
            <div
              className="mt-0.5 text-[10.5px] opacity-70"
              style={{ color: activeTheme.isDark ? "#d6def5" : "#554f48" }}
            >
              {activeTheme.tagline}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div
              className="rounded-[12px] p-2.5"
              style={{
                background: activeTheme.previewCard,
                border: activeTheme.previewBorder,
                boxShadow: activeTheme.previewShadow,
              }}
            >
              <div
                className="text-[15px] font-semibold leading-none tabular-nums"
                style={{ color: "var(--accent)" }}
              >
                $95.2K
              </div>
              <div
                className="mt-1 text-[10px] opacity-70"
                style={{ color: activeTheme.isDark ? "#d6def5" : "#554f48" }}
              >
                30d Revenue
              </div>
            </div>
            <div
              className="rounded-[12px] p-2.5"
              style={{
                background: activeTheme.previewCard,
                border: activeTheme.previewBorder,
                boxShadow: activeTheme.previewShadow,
              }}
            >
              <div
                className="text-[15px] font-semibold leading-none tabular-nums"
                style={{ color: activeTheme.isDark ? "#f4f7ff" : "#161412" }}
              >
                91%
              </div>
              <div
                className="mt-1 text-[10px] opacity-70"
                style={{ color: activeTheme.isDark ? "#d6def5" : "#554f48" }}
              >
                On-time sprint
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ThemeGalleryCard() {
  const { settings, setUiTheme, resetTheme, pushToast } = useStudio();

  return (
    <div className="col-span-12">
      <PreviewSplitLayout preview={<ThemeLivePreview />}>
        <section className="glass-card p-6">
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

          <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-2 2xl:grid-cols-3">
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
                          boxShadow: activeThemeCardShadow(theme.previewShadow),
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
      </PreviewSplitLayout>
    </div>
  );
}

function activeThemeCardShadow(shadow: string) {
  return shadow;
}
