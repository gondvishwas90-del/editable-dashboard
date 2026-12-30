"use client";

import React, { useState } from "react";
import { Check, Eye, Pin, PinOff, Pipette, RotateCcw } from "lucide-react";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { ConfirmDialog, type ConfirmDialogVariant } from "@/components/ui/ConfirmDialog";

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
  const { settings } = useStudio();
  const isCompact = settings.toggleStyle === "compact";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      data-no-btn-override="true"
      onClick={() => onChange(!checked)}
      className={cn(
        "relative shrink-0 cursor-pointer rounded-full p-0.5 transition-all",
        isCompact ? "h-5 w-9" : "h-7 w-12",
        checked ? "bg-[var(--accent)]" : "bg-black/15"
      )}
    >
      <span
        className={cn(
          "block rounded-full bg-white shadow-sm transition-transform",
          isCompact ? "h-4 w-4" : "h-6 w-6",
          checked ? (isCompact ? "translate-x-4" : "translate-x-5") : "translate-x-0"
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

export function PreviewSaveBar({
  title,
  hasChanges,
  onSave,
  onDiscard,
  onReset,
  confirmTitle = "Save changes?",
  confirmDescription = "Apply your previewed customization across the workspace.",
  confirmLabel = "Save & Apply",
  confirmVariant = "accent",
  confirmDetails,
}: {
  title: string;
  hasChanges: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onReset?: () => void;
  confirmTitle?: string;
  confirmDescription?: string;
  confirmLabel?: string;
  confirmVariant?: ConfirmDialogVariant;
  confirmDetails?: string[];
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--line)] pb-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold text-[var(--ink)]">
            <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>{title}</span>
          </span>
          {hasChanges ? (
            <span className="rounded-full bg-[var(--amber-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--amber)]">
              Preview only — unsaved changes
            </span>
          ) : (
            <span className="text-[12px] text-[var(--muted)]">
              Synced with live workspace
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onReset && (
            <button
              type="button"
              data-no-btn-override="true"
              onClick={onReset}
              className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          )}
          <button
            type="button"
            data-no-btn-override="true"
            disabled={!hasChanges}
            onClick={onDiscard}
            className={cn(
              "glass-pill rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-opacity",
              hasChanges
                ? "cursor-pointer text-[var(--ink)] hover:bg-white"
                : "cursor-not-allowed opacity-45 text-[var(--muted)]"
            )}
          >
            Discard
          </button>
          <button
            type="button"
            data-btn="accent"
            data-no-btn-override="true"
            disabled={!hasChanges}
            onClick={() => setConfirmOpen(true)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12.5px] font-semibold text-white shadow-sm transition-all",
              hasChanges
                ? "cursor-pointer bg-[var(--accent)] hover:opacity-95"
                : "cursor-not-allowed bg-[var(--accent)] opacity-45"
            )}
          >
            <Check className="h-3.5 w-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={onSave}
        title={confirmTitle}
        description={confirmDescription}
        confirmLabel={confirmLabel}
        variant={confirmVariant}
        details={confirmDetails}
      />
    </>
  );
}

/**
 * Shared split layout for all live previewers across Settings
 * (Layout & Navigation, Typography, Component Styling, Widgets, and future previews).
 * Keeps the Preview pinned cleanly in its own fixed upper pane while options scroll
 * strictly inside the lower pane so nothing ever overlaps or passes under the preview.
 */
export function PreviewSplitLayout({
  preview,
  children,
}: {
  preview: React.ReactNode;
  children: React.ReactNode;
}) {
  const [pinned, setPinned] = useState(true);

  const pinButton = (
    <div className="mb-2.5 flex items-center justify-between gap-2">
      <span className="text-[11px] font-medium text-[var(--muted)]">
        {pinned
          ? "Preview fixed on top · Scroll options below"
          : "Full-page scroll mode"}
      </span>
      <button
        type="button"
        data-no-btn-override="true"
        onClick={() => setPinned((p) => !p)}
        title={
          pinned
            ? "Switch to full-page scroll"
            : "Pin preview above scrollable options"
        }
        className={cn(
          "inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold transition-colors",
          pinned
            ? "border-[var(--accent)]/35 bg-[var(--accent)]/12 text-[var(--accent)]"
            : "border-[var(--line-2)] bg-white/60 text-[var(--muted)] hover:text-[var(--ink)]"
        )}
      >
        {pinned ? (
          <>
            <Pin className="h-2.5 w-2.5" data-no-icon-override="true" />
            <span>Pinned</span>
          </>
        ) : (
          <>
            <PinOff className="h-2.5 w-2.5" data-no-icon-override="true" />
            <span>Pin preview</span>
          </>
        )}
      </button>
    </div>
  );

  if (!pinned) {
    return (
      <div className="space-y-5">
        <section className="glass-card p-5">
          {pinButton}
          {preview}
        </section>
        <div className="space-y-5">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5 lg:h-[calc(100vh-156px)] lg:min-h-[540px]">
      {/* Fixed Upper Preview Pane — no internal scroll, never overlapped or underlapped */}
      <section className="glass-card shrink-0 p-3.5">
        {pinButton}
        <div>{preview}</div>
      </section>

      {/* Framed Lower Scrollable Options Tray — stays cleanly inside stage with soft edge fade */}
      <div className="min-h-[260px] flex-1 overflow-hidden rounded-[28px] border border-white/45 bg-white/14 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
        <div
          className="h-full space-y-4 overflow-y-auto rounded-[20px] px-1.5 py-2"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0px, black 10px, black calc(100% - 12px), transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 0px, black 10px, black calc(100% - 12px), transparent 100%)",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

export function CustomRangeSlider({
  label,
  valueLabel,
  value,
  min,
  max,
  step = 1,
  onChange,
  accentColor,
}: {
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  accentColor?: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-[12px]">
        <span className="font-medium text-[var(--muted)]">{label}</span>
        <span className="font-semibold tabular-nums text-[var(--ink)]">
          {valueLabel}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
        className="frost-slider"
        style={{
          background: accentColor
            ? `linear-gradient(to right, ${accentColor} 0%, ${accentColor} ${Math.max(0, Math.min(100, ((value - min) / Math.max(1e-6, max - min)) * 100))}%, rgba(40,24,20,0.16) ${Math.max(0, Math.min(100, ((value - min) / Math.max(1e-6, max - min)) * 100))}%, rgba(40,24,20,0.16) 100%)`
            : sliderTrackBg(value, min, max),
        }}
      />
    </div>
  );
}
