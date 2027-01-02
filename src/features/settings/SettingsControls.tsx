"use client";

import React, { useState } from "react";
import { Check, Redo2, Undo2 } from "lucide-react";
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
  hasChanges,
  onSave,
  onDiscard,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  confirmTitle = "Save changes?",
  confirmDescription = "Apply your previewed customization across the workspace.",
  confirmLabel = "Save & Apply",
  confirmVariant = "accent",
  confirmDetails,
}: {
  title?: string;
  hasChanges: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onReset?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  confirmTitle?: string;
  confirmDescription?: string;
  confirmLabel?: string;
  confirmVariant?: ConfirmDialogVariant;
  confirmDetails?: string[];
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {onUndo && (
            <button
              type="button"
              data-no-btn-override="true"
              disabled={!canUndo}
              onClick={onUndo}
              title="Undo"
              aria-label="Undo"
              className={cn(
                "glass-pill flex h-8 w-8 items-center justify-center rounded-full transition-opacity",
                canUndo
                  ? "cursor-pointer text-[var(--ink)] hover:bg-white"
                  : "cursor-not-allowed opacity-40 text-[var(--muted)]"
              )}
            >
              <Undo2 className="h-3.5 w-3.5" data-no-icon-override="true" />
            </button>
          )}
          {onRedo && (
            <button
              type="button"
              data-no-btn-override="true"
              disabled={!canRedo}
              onClick={onRedo}
              title="Redo"
              aria-label="Redo"
              className={cn(
                "glass-pill flex h-8 w-8 items-center justify-center rounded-full transition-opacity",
                canRedo
                  ? "cursor-pointer text-[var(--ink)] hover:bg-white"
                  : "cursor-not-allowed opacity-40 text-[var(--muted)]"
              )}
            >
              <Redo2 className="h-3.5 w-3.5" data-no-icon-override="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            <Check className="h-3.5 w-3.5" data-no-icon-override="true" />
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
 * Shared responsive split layout for live previewers across Settings:
 * - Desktop (`>= lg`): 55% Centre Options scrolling full height + 45% Always-Sticky Right Live Preview.
 * - Phone (`< lg`): Sticky upper Preview pane + framed lower scrollable Options tray.
 */
export function PreviewSplitLayout({
  header,
  preview,
  children,
}: {
  header?: React.ReactNode;
  preview: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-[calc(100dvh-176px)] min-h-[440px] flex-col gap-2.5 sm:h-[calc(100dvh-184px)] sm:gap-3.5 lg:grid lg:h-auto lg:min-h-0 lg:grid-cols-[minmax(0,55fr)_minmax(0,45fr)] lg:items-start lg:gap-5">
      {/* Right Box on Desktop (45%) / Top Box on Phone — Always Sticky Full-Card Live Preview */}
      <section className="glass-card order-1 flex max-h-[45dvh] min-w-0 shrink-0 flex-col overflow-hidden p-0 lg:order-2 lg:sticky lg:top-4 lg:max-h-[calc(100vh-36px)]">
        {header && (
          <div className="shrink-0 border-b border-[var(--line)] px-3.5 py-2.5">
            {header}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto">{preview}</div>
      </section>

      {/* Centre Box on Desktop (55%, full-height scroll) / Bottom Box on Phone */}
      <div className="order-2 min-h-[190px] min-w-0 flex-1 overflow-hidden rounded-[22px] border border-white/45 bg-white/14 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] sm:rounded-[28px] sm:p-2 lg:order-1 lg:min-h-0 lg:flex-none lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
        <div className="preview-scroll-mask h-full space-y-4 overflow-y-auto rounded-[18px] px-1 py-1.5 sm:rounded-[20px] sm:px-1.5 sm:py-2 lg:h-auto lg:overflow-visible lg:rounded-none lg:p-0">
          {children}
        </div>
      </div>
    </div>
  );
}

export { RangeSlider as CustomRangeSlider } from "@/components/ui/RangeSlider";
