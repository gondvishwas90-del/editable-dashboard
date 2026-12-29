"use client";

import React from "react";
import { RotateCcw } from "lucide-react";
import { ACCENT_ORDER, ACCENT_THEMES } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { SidebarPosition } from "@/types/dashboard";
import { AvatarBadge } from "@/components/ui/AvatarBadge";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

export function SettingsView() {
  const {
    settings,
    setAccentId,
    setGlassFrost,
    setSidebarFrost,
    setCardFrost,
    setReduceMotion,
    setSidebarMode,
    setSidebarPosition,
    updateProfile,
    replayIntro,
  } = useStudio();

  return (
    <div className="intro-animate grid grid-cols-12 gap-[18px]">
      {/* Appearance Card (6 cols) */}
      <section className="glass-card col-span-12 p-6 lg:col-span-6">
        <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
          Appearance
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
          Colour and glass
        </p>

        {/* Accent colour */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-6">
          <div className="max-w-[230px]">
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Accent colour
            </div>
            <div className="mt-0.5 text-[12px] leading-snug text-[var(--muted)]">
              Used for charts, highlights and the logo
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {ACCENT_ORDER.map((id) => {
              const theme = ACCENT_THEMES[id];
              const active = settings.accentId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setAccentId(id)}
                  aria-label={`Select ${theme.label} accent`}
                  aria-pressed={active}
                  title={theme.label}
                  className={cn(
                    "h-8 w-8 cursor-pointer rounded-full transition-transform hover:scale-108",
                    active && "ring-2 ring-[#161412] ring-offset-2 ring-offset-[#f4e2da]"
                  )}
                  style={{ backgroundColor: theme.swatch }}
                />
              );
            })}
          </div>
        </div>

        {/* Glass frost slider */}
        <div className="border-b border-[var(--line)] py-6">
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Glass frost
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            How much the room blurs behind the panels — {settings.glassFrost}%
          </div>

          <div className="mt-4">
            <input
              type="range"
              min={0}
              max={100}
              value={settings.glassFrost}
              onChange={(e) => setGlassFrost(Number(e.target.value))}
              aria-label="Glass frost intensity"
              className="frost-slider"
              style={{
                background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${settings.glassFrost}%, rgba(40,24,20,0.16) ${settings.glassFrost}%, rgba(40,24,20,0.16) 100%)`,
              }}
            />
          </div>
        </div>

        {/* Sidebar frost slider */}
        <div className="border-b border-[var(--line)] py-6">
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Sidebar frost
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            How much the room blurs behind the sidebar — {settings.sidebarFrost}%
          </div>

          <div className="mt-4">
            <input
              type="range"
              min={0}
              max={100}
              value={settings.sidebarFrost}
              onChange={(e) => setSidebarFrost(Number(e.target.value))}
              aria-label="Sidebar frost intensity"
              className="frost-slider"
              style={{
                background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${settings.sidebarFrost}%, rgba(40,24,20,0.16) ${settings.sidebarFrost}%, rgba(40,24,20,0.16) 100%)`,
              }}
            />
          </div>
        </div>

        {/* Card frost slider */}
        <div className="pt-6">
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Card frost
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            How frosted the dashboard cards appear — {settings.cardFrost}%
          </div>

          <div className="mt-4">
            <input
              type="range"
              min={0}
              max={100}
              value={settings.cardFrost}
              onChange={(e) => setCardFrost(Number(e.target.value))}
              aria-label="Card frost intensity"
              className="frost-slider"
              style={{
                background: `linear-gradient(to right, var(--accent) 0%, var(--accent) ${settings.cardFrost}%, rgba(40,24,20,0.16) ${settings.cardFrost}%, rgba(40,24,20,0.16) 100%)`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Motion Card (6 cols) */}
      <section className="glass-card col-span-12 p-6 lg:col-span-6">
        <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
          Motion
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
          Animation and depth
        </p>

        {/* Reduce motion */}
        <div className="mt-6 flex items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Reduce motion
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Turns the animations off. Your system setting is respected too.
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.reduceMotion}
            aria-label="Reduce motion"
            onClick={() => setReduceMotion(!settings.reduceMotion)}
            className={cn(
              "relative h-7 w-12 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors",
              settings.reduceMotion ? "bg-[var(--accent)]" : "bg-black/15"
            )}
          >
            <span
              className={cn(
                "block h-6 w-6 rounded-full bg-white shadow-sm transition-transform",
                settings.reduceMotion ? "translate-x-5" : "translate-x-0"
              )}
            />
          </button>
        </div>

        {/* Sidebar Open / Dock */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Sidebar
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Open with labels, or fold it into a dock. Shortcut: [
            </div>
          </div>

          <SegmentedControl<"open" | "dock">
            value={settings.sidebarMode}
            onChange={setSidebarMode}
            options={[
              { value: "open", label: "Open" },
              { value: "dock", label: "Dock" },
            ]}
          />
        </div>

        {/* Sidebar Position: Left / Right / Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Sidebar position
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Place navigation on the left, right or as a top header
            </div>
          </div>

          <SegmentedControl<SidebarPosition>
            value={settings.sidebarPosition}
            onChange={setSidebarPosition}
            options={[
              { value: "left", label: "Left" },
              { value: "right", label: "Right" },
              { value: "header", label: "Header" },
            ]}
          />
        </div>

        {/* Intro animation */}
        <div className="flex items-center justify-between gap-4 pt-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Intro animation
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Watch the board assemble itself again
            </div>
          </div>

          <button
            type="button"
            onClick={replayIntro}
            className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>
        </div>
      </section>

      {/* Profile Card (12 cols) */}
      <section className="glass-card col-span-12 p-6">
        <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
          Profile
        </h2>
        <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
          How you appear across the workspace
        </p>

        <div className="mt-5 flex flex-col items-start gap-5 md:flex-row md:items-center">
          <AvatarBadge
            avatarId="owner"
            size={68}
            ringColor="var(--accent)"
            className="shrink-0"
          />

          <div className="grid w-full flex-1 grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
                Display name
              </span>
              <input
                type="text"
                value={settings.profile.displayName}
                onChange={(e) => updateProfile({ displayName: e.target.value })}
                className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)] focus:bg-white/75"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
                Email
              </span>
              <input
                type="email"
                value={settings.profile.email}
                onChange={(e) => updateProfile({ email: e.target.value })}
                className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)] focus:bg-white/75"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
                Role
              </span>
              <input
                type="text"
                value={settings.profile.role}
                onChange={(e) => updateProfile({ role: e.target.value })}
                className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)] focus:bg-white/75"
              />
            </label>
          </div>
        </div>
      </section>
    </div>
  );
}
