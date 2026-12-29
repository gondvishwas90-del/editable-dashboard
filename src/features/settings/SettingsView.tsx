"use client";

import React, { useRef } from "react";
import { Check, ImagePlus, RotateCcw } from "lucide-react";
import {
  ACCENT_ORDER,
  ACCENT_THEMES,
  BACKGROUND_PRESETS,
} from "@/config/themes";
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
    setBackgroundImage,
    setReduceMotion,
    setSidebarMode,
    setSidebarPosition,
    updateProfile,
    replayIntro,
    pushToast,
  } = useStudio();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadBackground = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setBackgroundImage(reader.result);
        pushToast("Background updated", file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="intro-animate grid grid-cols-12 gap-[18px]">
      {/* Profile Card (Top Left, 6 cols — swapped with Appearance) */}
      <section className="glass-card col-span-12 flex flex-col justify-between p-6 lg:col-span-6">
        <div>
          <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
            Profile
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
            How you appear across the workspace
          </p>
        </div>

        <div className="mt-5 flex items-center gap-4 border-b border-[var(--line)] pb-5">
          <AvatarBadge
            avatarId="owner"
            size={64}
            ringColor="var(--accent)"
            className="shrink-0"
          />
          <div className="min-w-0">
            <div className="truncate text-[16px] font-semibold text-[var(--ink)]">
              {settings.profile.displayName || "Code XR"}
            </div>
            <div className="truncate text-[12.5px] text-[var(--muted)]">
              {settings.profile.role || "Owner"} ·{" "}
              {settings.profile.email || "hello@codexr.studio"}
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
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
              Role
            </span>
            <input
              type="text"
              value={settings.profile.role}
              onChange={(e) => updateProfile({ role: e.target.value })}
              className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)] focus:bg-white/75"
            />
          </label>

          <label className="block sm:col-span-2">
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
        </div>
      </section>

      {/* Motion Card (Top Right, 6 cols) */}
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

        {/* Sidebar Position: Left / Right / Header / Floating */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Sidebar position
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Place navigation on left, right, header, or as a floating circle
            </div>
          </div>

          <SegmentedControl<SidebarPosition>
            size="sm"
            value={settings.sidebarPosition}
            onChange={setSidebarPosition}
            options={[
              { value: "left", label: "Left" },
              { value: "right", label: "Right" },
              { value: "header", label: "Header" },
              { value: "floating", label: "Floating" },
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

      {/* Appearance Card (Bottom Full Width, 12 cols — swapped with Profile) */}
      <section className="glass-card col-span-12 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-6">
          <div>
            <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Appearance
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
              Colour, glass frost and studio background
            </p>
          </div>

          {/* Accent colour swatches */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right">
              <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                Accent colour
              </div>
              <div className="text-[11.5px] text-[var(--muted)]">
                Charts, highlights and logo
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
        </div>

        {/* 3 Independent Frost Sliders */}
        <div className="grid grid-cols-1 gap-6 border-b border-[var(--line)] py-6 md:grid-cols-3">
          {/* Glass frost */}
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Glass frost
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Main stage blur — {settings.glassFrost}%
            </div>
            <div className="mt-3.5">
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

          {/* Sidebar frost */}
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Sidebar frost
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Navigation blur — {settings.sidebarFrost}%
            </div>
            <div className="mt-3.5">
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

          {/* Card frost */}
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Card frost
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Dashboard cards — {settings.cardFrost}%
            </div>
            <div className="mt-3.5">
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
        </div>

        {/* Background Image Picker */}
        <div className="pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Background image
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Choose a studio environment or upload your own photo
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--ink)] transition-colors hover:bg-white"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Upload photo</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadBackground}
              className="hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {BACKGROUND_PRESETS.map((preset) => {
              const active = settings.backgroundImage === preset.url;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setBackgroundImage(preset.url);
                    pushToast("Background changed", preset.label);
                  }}
                  className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-[18px] border text-left transition-transform hover:-translate-y-0.5",
                    active
                      ? "border-[var(--accent)] ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[#f4e2da]"
                      : "border-white/60"
                  )}
                >
                  <div className="relative h-20 w-full overflow-hidden">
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
