"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Type } from "lucide-react";
import { UI_THEME_MAP } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import {
  DEFAULT_TYPOGRAPHY_ROLES,
  TYPOGRAPHY_ROLE_METAS,
  computeTypographyCssVars,
  resolveFontFamilyCss,
} from "@/lib/style-vars";
import type {
  StudioSettings,
  TypographyRoleKey,
  TypographyRolesMap,
  TypographyRoleStyle,
  TypographyRoleTarget,
} from "@/types/dashboard";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import {
  ColorDensityCard,
  type ColorDensityConfig,
  CustomRangeSlider,
  PreviewSaveBar,
  ToggleSwitch,
} from "../SettingsControls";

type TypoDraft = Pick<
  StudioSettings,
  | "bodyFont"
  | "serifAccent"
  | "baseFontSize"
  | "fontWeight"
  | "textScale"
  | "tabularNumbers"
  | "textColor"
  | "textDensity"
  | "typographyRoles"
>;

function extractTypoDraft(s: StudioSettings): TypoDraft {
  return {
    bodyFont: s.bodyFont,
    serifAccent: s.serifAccent,
    baseFontSize: s.baseFontSize,
    fontWeight: s.fontWeight,
    textScale: s.textScale,
    tabularNumbers: s.tabularNumbers,
    textColor: s.textColor,
    textDensity: s.textDensity,
    typographyRoles: {
      h1: { ...s.typographyRoles.h1 },
      heading: { ...s.typographyRoles.heading },
      description: { ...s.typographyRoles.description },
      kpi: { ...s.typographyRoles.kpi },
      caption: { ...s.typographyRoles.caption },
    },
  };
}

export function TypographyPanel() {
  const { settings, updateSettings, pushToast } = useStudio();

  const savedDraft = useMemo(() => extractTypoDraft(settings), [settings]);
  const [draft, setDraft] = useState<TypoDraft>(() => extractTypoDraft(settings));
  const [prevSavedKey, setPrevSavedKey] = useState(() =>
    JSON.stringify(extractTypoDraft(settings))
  );
  const [selectedRole, setSelectedRole] = useState<TypographyRoleTarget>("all");

  const currentSavedKey = JSON.stringify(savedDraft);
  if (currentSavedKey !== prevSavedKey) {
    setPrevSavedKey(currentSavedKey);
    setDraft(savedDraft);
  }

  const hasChanges = JSON.stringify(draft) !== currentSavedKey;

  const isDarkSurface =
    Boolean(UI_THEME_MAP[settings.uiTheme]?.isDark) ||
    settings.themeMode === "dark";

  const previewVars = useMemo(
    () =>
      computeTypographyCssVars(
        {
          ...draft,
          highContrast: settings.highContrast,
        },
        isDarkSurface
      ),
    [draft, settings.highContrast, isDarkSurface]
  );

  const handleSave = () => {
    updateSettings({
      bodyFont: draft.bodyFont,
      serifAccent: draft.serifAccent,
      baseFontSize: draft.baseFontSize,
      fontWeight: draft.fontWeight,
      textScale: draft.textScale,
      tabularNumbers: draft.tabularNumbers,
      textColor: draft.textColor,
      textDensity: draft.textDensity,
      typographyRoles: draft.typographyRoles,
    });
    pushToast("Typography saved", "Applied your typography styles across the dashboard.");
  };

  const handleDiscard = () => {
    setDraft(savedDraft);
  };

  const handleResetAllTypography = () => {
    setDraft({
      bodyFont: "inter",
      serifAccent: "instrument",
      baseFontSize: 14,
      fontWeight: "regular",
      textScale: 100,
      tabularNumbers: true,
      textColor: "",
      textDensity: 100,
      typographyRoles: {
        h1: { ...DEFAULT_TYPOGRAPHY_ROLES.h1 },
        heading: { ...DEFAULT_TYPOGRAPHY_ROLES.heading },
        description: { ...DEFAULT_TYPOGRAPHY_ROLES.description },
        kpi: { ...DEFAULT_TYPOGRAPHY_ROLES.kpi },
        caption: { ...DEFAULT_TYPOGRAPHY_ROLES.caption },
      },
    });
  };

  const updateRole = (
    role: TypographyRoleKey,
    patch: Partial<TypographyRoleStyle>
  ) => {
    setDraft((prev) => ({
      ...prev,
      typographyRoles: {
        ...prev.typographyRoles,
        [role]: {
          ...prev.typographyRoles[role],
          ...patch,
        },
      },
    }));
  };

  const applyAllRoleFont = (fontFamily: TypographyRoleStyle["fontFamily"]) => {
    const updatedRoles = (Object.keys(draft.typographyRoles) as TypographyRoleKey[]).reduce(
      (acc, k) => {
        acc[k] = { ...draft.typographyRoles[k], fontFamily };
        return acc;
      },
      {} as TypographyRolesMap
    );
    setDraft((prev) => ({
      ...prev,
      typographyRoles: updatedRoles,
    }));
  };

  const activeRoleMeta =
    TYPOGRAPHY_ROLE_METAS.find((m) => m.id === selectedRole) ??
    TYPOGRAPHY_ROLE_METAS[0];

  const textColorControl: ColorDensityConfig = {
    id: "text",
    label: "Global text ink & opacity",
    subtitle: "Applies across all headings, body text & controls unless customized per type",
    color: draft.textColor,
    setColor: (textColor) => setDraft((prev) => ({ ...prev, textColor })),
    density: draft.textDensity,
    setDensity: (textDensity) => setDraft((prev) => ({ ...prev, textDensity })),
    defaultDensity: 100,
    swatches: ["#161412", "#2b303f", "#4a221b", "#1c382c", "#8b62f5", "#f4f7ff"],
  };

  const activeRoleStyle: TypographyRoleStyle | null =
    selectedRole === "all" ? null : draft.typographyRoles[selectedRole];

  const roleColorControl: ColorDensityConfig | null =
    selectedRole !== "all" && activeRoleStyle
      ? {
          id: `role-${selectedRole}`,
          label: `${activeRoleMeta.shortLabel} colour & opacity`,
          subtitle: `Custom ink and opacity only for ${activeRoleMeta.label}`,
          color: activeRoleStyle.color,
          setColor: (color) => updateRole(selectedRole, { color }),
          density: activeRoleStyle.opacity,
          setDensity: (opacity) => updateRole(selectedRole, { opacity }),
          defaultDensity: 100,
          swatches: ["#161412", "#2b303f", "#4a221b", "#1c382c", "#8b62f5", "#ffffff"],
        }
      : null;

  const serifSampleCss =
    draft.serifAccent === "georgia"
      ? 'Georgia, "Times New Roman", serif'
      : draft.serifAccent === "sans"
        ? resolveFontFamilyCss(draft.typographyRoles.h1.fontFamily, draft.bodyFont)
        : 'var(--font-instrument-serif), Georgia, serif';

  return (
    <div className="space-y-5">
      {/* 1. LIVE TYPOGRAPHY PREVIEWER + SAVE / DISCARD */}
      <section className="glass-card p-6">
        <PreviewSaveBar
          title="Typography Previewer"
          hasChanges={hasChanges}
          onSave={handleSave}
          onDiscard={handleDiscard}
          onReset={handleResetAllTypography}
        />

        <div
          data-preview-scope="true"
          style={previewVars as React.CSSProperties}
          className="glass-inset space-y-4 rounded-[22px] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <span className="font-semibold uppercase tracking-wider text-[var(--faint)]">
              Click any sample text below to edit that type
            </span>
            <span className="glass-pill rounded-full px-2.5 py-0.5 font-medium text-[var(--ink)]">
              Scale {draft.textScale}% · Base {draft.baseFontSize}px
            </span>
          </div>

          <div
            className="space-y-4 rounded-[18px] border border-white/45 bg-white/35 p-5"
            style={{ fontFamily: "var(--typo-body-font)" }}
          >
            {/* H1 Sample */}
            <button
              type="button"
              data-no-btn-override="true"
              data-no-text-override="true"
              onClick={() => setSelectedRole("h1")}
              className={cn(
                "block w-full cursor-pointer rounded-[12px] px-2.5 py-1.5 text-left transition-all hover:bg-white/40",
                (selectedRole === "h1" || selectedRole === "all") &&
                  "ring-1 ring-[var(--accent)]/40 bg-white/25"
              )}
            >
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                H1 Page Title
              </div>
              <div
                style={{
                  fontFamily: "var(--typo-h1-font)",
                  fontSize: "var(--typo-h1-size)",
                  fontWeight: "var(--typo-h1-weight)",
                  lineHeight: "var(--typo-h1-lh)",
                  letterSpacing: "var(--typo-h1-ls)",
                  color: "var(--typo-h1-color)",
                }}
              >
                Good afternoon,{" "}
                <span
                  style={{
                    fontFamily: serifSampleCss,
                    fontStyle: draft.serifAccent === "sans" ? "normal" : "italic",
                    fontWeight: draft.serifAccent === "sans" ? undefined : 400,
                  }}
                >
                  Code XR
                </span>
              </div>
            </button>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Heading + Description Sample */}
              <div className="space-y-2 md:col-span-2">
                <button
                  type="button"
                  data-no-btn-override="true"
                  data-no-text-override="true"
                  onClick={() => setSelectedRole("heading")}
                  className={cn(
                    "block w-full cursor-pointer rounded-[12px] px-2.5 py-1.5 text-left transition-all hover:bg-white/40",
                    (selectedRole === "heading" || selectedRole === "all") &&
                      "ring-1 ring-[var(--accent)]/40 bg-white/25"
                  )}
                >
                  <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Card Heading (H2 / H3)
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--typo-heading-font)",
                      fontSize: "var(--typo-heading-size)",
                      fontWeight: "var(--typo-heading-weight)",
                      lineHeight: "var(--typo-heading-lh)",
                      letterSpacing: "var(--typo-heading-ls)",
                      color: "var(--typo-heading-color)",
                    }}
                  >
                    Revenue &amp; Active Pipeline
                  </div>
                </button>

                <button
                  type="button"
                  data-no-btn-override="true"
                  data-no-text-override="true"
                  onClick={() => setSelectedRole("description")}
                  className={cn(
                    "block w-full cursor-pointer rounded-[12px] px-2.5 py-1.5 text-left transition-all hover:bg-white/40",
                    (selectedRole === "description" || selectedRole === "all") &&
                      "ring-1 ring-[var(--accent)]/40 bg-white/25"
                  )}
                >
                  <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Description &amp; Body
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--typo-description-font)",
                      fontSize: "var(--typo-description-size)",
                      fontWeight: "var(--typo-description-weight)",
                      lineHeight: "var(--typo-description-lh)",
                      letterSpacing: "var(--typo-description-ls)",
                      color: "var(--typo-description-color)",
                    }}
                  >
                    Monthly net margin reached 34.2% across 6 active client sprints with 91% on-time delivery.
                  </div>
                </button>
              </div>

              {/* KPI + Caption Sample */}
              <div className="flex flex-col justify-between gap-2 rounded-[14px] border border-white/50 bg-white/35 p-3">
                <button
                  type="button"
                  data-no-btn-override="true"
                  data-no-text-override="true"
                  onClick={() => setSelectedRole("kpi")}
                  className={cn(
                    "block w-full cursor-pointer rounded-[10px] px-2 py-1 text-left transition-all hover:bg-white/45",
                    (selectedRole === "kpi" || selectedRole === "all") &&
                      "ring-1 ring-[var(--accent)]/40 bg-white/25"
                  )}
                >
                  <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    KPI Metric
                  </div>
                  <div
                    className={draft.tabularNumbers ? "tabular-nums" : ""}
                    style={{
                      fontFamily: "var(--typo-kpi-font)",
                      fontSize: "var(--typo-kpi-size)",
                      fontWeight: "var(--typo-kpi-weight)",
                      lineHeight: "var(--typo-kpi-lh)",
                      letterSpacing: "var(--typo-kpi-ls)",
                      color: "var(--typo-kpi-color)",
                    }}
                  >
                    $48,250
                  </div>
                </button>

                <button
                  type="button"
                  data-no-btn-override="true"
                  data-no-text-override="true"
                  onClick={() => setSelectedRole("caption")}
                  className={cn(
                    "block w-full cursor-pointer rounded-[10px] px-2 py-1 text-left transition-all hover:bg-white/45",
                    (selectedRole === "caption" || selectedRole === "all") &&
                      "ring-1 ring-[var(--accent)]/40 bg-white/25"
                  )}
                >
                  <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Caption &amp; Label
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--typo-caption-font)",
                      fontSize: "var(--typo-caption-size)",
                      fontWeight: "var(--typo-caption-weight)",
                      lineHeight: "var(--typo-caption-lh)",
                      letterSpacing: "var(--typo-caption-ls)",
                      color: "var(--typo-caption-color)",
                    }}
                  >
                    UPDATED 4 MINS AGO · SPRINT 26
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TOP TYPOGRAPHY ROLE SELECTOR BAR */}
      <section className="glass-card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Type className="h-4 w-4 text-[var(--accent)]" />
            <h2 className="text-[16px] font-semibold text-[var(--ink)]">
              Select Typography Element
            </h2>
          </div>
          <span className="text-[12px] text-[var(--muted)]">
            {activeRoleMeta.description}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {TYPOGRAPHY_ROLE_METAS.map((meta) => {
            const active = selectedRole === meta.id;
            return (
              <button
                key={meta.id}
                type="button"
                data-btn={active ? "accent" : undefined}
                data-no-btn-override="true"
                onClick={() => setSelectedRole(meta.id)}
                className={cn(
                  "cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all",
                  active
                    ? "bg-[var(--accent)] text-white shadow-sm"
                    : "glass-pill text-[var(--ink)] hover:bg-white/80"
                )}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3A. ALL TYPOGRAPHY CONTROLS */}
      {selectedRole === "all" && (
        <>
          <section className="glass-card divide-y divide-[var(--line)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Font Family (Global)
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Primary typeface used across cards, labels and tables
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <SegmentedControl<"inter" | "roboto" | "system">
                  size="sm"
                  value={draft.bodyFont}
                  onChange={(bodyFont) =>
                    setDraft((prev) => ({ ...prev, bodyFont }))
                  }
                  options={[
                    { value: "inter", label: "Inter" },
                    { value: "roboto", label: "Roboto" },
                    { value: "system", label: "System Default" },
                  ]}
                />
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => applyAllRoleFont("inherit")}
                  className="glass-pill cursor-pointer rounded-full px-3 py-1.5 text-[11.5px] font-medium text-[var(--ink)] hover:bg-white"
                  title="Reset per-element fonts to match Global Font Family"
                >
                  Sync all types
                </button>
              </div>
            </div>

            <div className="space-y-3 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Base Font Size
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Smoothly tune base size ({draft.baseFontSize}px) or pick a preset
                  </div>
                </div>
                <SegmentedControl<"13" | "14" | "15">
                  size="sm"
                  value={
                    draft.baseFontSize === 13 ||
                    draft.baseFontSize === 14 ||
                    draft.baseFontSize === 15
                      ? (String(draft.baseFontSize) as "13" | "14" | "15")
                      : "14"
                  }
                  onChange={(v) =>
                    setDraft((prev) => ({
                      ...prev,
                      baseFontSize: Number(v),
                    }))
                  }
                  options={[
                    { value: "13", label: "Small (13)" },
                    { value: "14", label: "Medium (14)" },
                    { value: "15", label: "Large (15)" },
                  ]}
                />
              </div>
              <CustomRangeSlider
                label="Custom base font size"
                valueLabel={`${draft.baseFontSize}px`}
                value={draft.baseFontSize}
                min={12}
                max={18}
                step={0.5}
                onChange={(baseFontSize) =>
                  setDraft((prev) => ({ ...prev, baseFontSize }))
                }
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Font Weight
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Default body copy weight
                </div>
              </div>
              <SegmentedControl<"regular" | "medium" | "bold">
                size="sm"
                value={draft.fontWeight}
                onChange={(fontWeight) =>
                  setDraft((prev) => ({ ...prev, fontWeight }))
                }
                options={[
                  { value: "regular", label: "Regular" },
                  { value: "medium", label: "Medium" },
                  { value: "bold", label: "Bold" },
                ]}
              />
            </div>

            <div className="space-y-3 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Text Scaling
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Zoom typography proportionally across all types ({draft.textScale}%)
                  </div>
                </div>
                <SegmentedControl<"90" | "100" | "110" | "120">
                  size="sm"
                  value={
                    [90, 100, 110, 120].includes(draft.textScale)
                      ? (String(draft.textScale) as "90" | "100" | "110" | "120")
                      : "100"
                  }
                  onChange={(v) =>
                    setDraft((prev) => ({ ...prev, textScale: Number(v) }))
                  }
                  options={[
                    { value: "90", label: "90%" },
                    { value: "100", label: "100%" },
                    { value: "110", label: "110%" },
                    { value: "120", label: "120%" },
                  ]}
                />
              </div>
              <CustomRangeSlider
                label="Custom overall scale"
                valueLabel={`${draft.textScale}%`}
                value={draft.textScale}
                min={85}
                max={125}
                onChange={(textScale) =>
                  setDraft((prev) => ({ ...prev, textScale }))
                }
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Hero serif accent
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Italic display accent used inside the Hero headline
                </div>
              </div>
              <SegmentedControl<"instrument" | "georgia" | "sans">
                size="sm"
                value={draft.serifAccent}
                onChange={(serifAccent) =>
                  setDraft((prev) => ({ ...prev, serifAccent }))
                }
                options={[
                  { value: "instrument", label: "Instrument" },
                  { value: "georgia", label: "Georgia" },
                  { value: "sans", label: "Match Sans" },
                ]}
              />
            </div>

            <div className="flex items-center justify-between gap-4 pt-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Tabular numbers
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Align KPI counters, timer digits and revenue columns cleanly
                </div>
              </div>
              <ToggleSwitch
                checked={draft.tabularNumbers}
                onChange={(tabularNumbers) =>
                  setDraft((prev) => ({ ...prev, tabularNumbers }))
                }
                label="Tabular numbers"
              />
            </div>
          </section>

          <section className="glass-card p-6">
            <ColorDensityCard ctrl={textColorControl} />
          </section>
        </>
      )}

      {/* 3B. INDIVIDUAL ROLE TYPOGRAPHY CONTROLS */}
      {selectedRole !== "all" && activeRoleStyle && roleColorControl && (
        <>
          <section className="glass-card divide-y divide-[var(--line)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <div>
                <h3 className="text-[17px] font-semibold text-[var(--ink)]">
                  {activeRoleMeta.label}
                </h3>
                <p className="text-[12px] text-[var(--muted)]">
                  {activeRoleMeta.description}
                </p>
              </div>
              <button
                type="button"
                data-no-btn-override="true"
                onClick={() =>
                  updateRole(selectedRole, DEFAULT_TYPOGRAPHY_ROLES[selectedRole])
                }
                className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset {activeRoleMeta.shortLabel}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Font Family
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Choose a dedicated typeface or inherit Global Font Family
                </div>
              </div>
              <SegmentedControl<TypographyRoleStyle["fontFamily"]>
                size="sm"
                value={activeRoleStyle.fontFamily}
                onChange={(fontFamily) => updateRole(selectedRole, { fontFamily })}
                options={[
                  { value: "inherit", label: "Inherit" },
                  { value: "inter", label: "Inter" },
                  { value: "roboto", label: "Roboto" },
                  { value: "system", label: "System" },
                  { value: "instrument", label: "Instrument" },
                  { value: "georgia", label: "Georgia" },
                ]}
              />
            </div>

            <div className="py-5">
              <CustomRangeSlider
                label="Font Size"
                valueLabel={`${activeRoleStyle.fontSize}px`}
                value={activeRoleStyle.fontSize}
                min={activeRoleMeta.minPx}
                max={activeRoleMeta.maxPx}
                onChange={(fontSize) => updateRole(selectedRole, { fontSize })}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Font Weight
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Weight applied specifically to {activeRoleMeta.shortLabel}
                </div>
              </div>
              <SegmentedControl<"400" | "500" | "600" | "700">
                size="sm"
                value={String(activeRoleStyle.fontWeight) as "400" | "500" | "600" | "700"}
                onChange={(v) =>
                  updateRole(selectedRole, {
                    fontWeight: Number(v) as 400 | 500 | 600 | 700,
                  })
                }
                options={[
                  { value: "400", label: "Regular" },
                  { value: "500", label: "Medium" },
                  { value: "600", label: "Semibold" },
                  { value: "700", label: "Bold" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 pt-5 md:grid-cols-2">
              <CustomRangeSlider
                label="Line Height"
                valueLabel={activeRoleStyle.lineHeight.toFixed(2)}
                value={activeRoleStyle.lineHeight}
                min={0.95}
                max={1.85}
                step={0.05}
                onChange={(lineHeight) => updateRole(selectedRole, { lineHeight })}
              />
              <CustomRangeSlider
                label="Letter Spacing"
                valueLabel={`${activeRoleStyle.letterSpacing > 0 ? "+" : ""}${activeRoleStyle.letterSpacing.toFixed(1)}px`}
                value={activeRoleStyle.letterSpacing}
                min={-2}
                max={2}
                step={0.1}
                onChange={(letterSpacing) =>
                  updateRole(selectedRole, { letterSpacing })
                }
              />
            </div>
          </section>

          <section className="glass-card p-6">
            <ColorDensityCard ctrl={roleColorControl} />
          </section>
        </>
      )}
    </div>
  );
}
