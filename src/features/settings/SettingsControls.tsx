"use client";

import React, { useState } from "react";
import { Check, Eye, Pin, PinOff, RotateCcw } from "lucide-react";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { ConfirmDialog, type ConfirmDialogVariant } from "@/components/ui/ConfirmDialog";
import { ColorSwatchPicker } from "@/components/ui/ColorSwatchPicker";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { sliderTrackBg } from "@/utils/color";

export { sliderTrackBg };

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

      <ColorSwatchPicker
        swatches={ctrl.swatches}
        value={ctrl.color}
        onChange={ctrl.setColor}
        labelPrefix={ctrl.label}
      />

      <RangeSlider
        label="Density"
        valueLabel={`${ctrl.density}%`}
        value={ctrl.density}
        min={0}
        max={100}
        onChange={ctrl.setDensity}
        accentColor={activeColor}
        ariaLabel={`${ctrl.label} density`}
      />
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
      <div className="space-y-4 sm:space-y-5">
        <section className="glass-card p-3.5 sm:p-5">
          {pinButton}
          {preview}
        </section>
        <div className="space-y-4 sm:space-y-5">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-176px)] min-h-[440px] flex-col gap-2.5 sm:h-[calc(100dvh-184px)] sm:gap-3.5 lg:h-[calc(100vh-156px)] lg:min-h-[540px]">
      {/* Fixed Upper Preview Pane — always sticks at top without overlapping or underlapping */}
      <section className="glass-card max-h-[45dvh] shrink-0 overflow-y-auto p-3 sm:p-3.5 lg:max-h-none lg:overflow-visible">
        {pinButton}
        <div>{preview}</div>
      </section>

      {/* Framed Lower Scrollable Options Tray — stays cleanly below preview */}
      <div className="min-h-[190px] flex-1 overflow-hidden rounded-[22px] border border-white/45 bg-white/14 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:rounded-[28px] sm:p-2 lg:min-h-[260px]">
        <div className="preview-scroll-mask h-full space-y-4 overflow-y-auto rounded-[18px] px-1 py-1.5 sm:rounded-[20px] sm:px-1.5 sm:py-2">
          {children}
        </div>
      </div>
    </div>
  );
}

export { RangeSlider as CustomRangeSlider } from "@/components/ui/RangeSlider";
