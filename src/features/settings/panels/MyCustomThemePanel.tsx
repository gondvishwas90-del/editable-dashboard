"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Edit3,
  FilePlus2,
  ImagePlus,
  LayoutGrid,
  Palette,
  Pipette,
  Play,
  Save,
  SlidersVertical,
  Sparkles,
  Trash2,
  Type,
  Wand2,
} from "lucide-react";
import {
  ACCENT_ORDER,
  ACCENT_THEMES,
  BACKGROUND_PRESETS,
  UI_THEMES,
  UI_THEME_MAP,
} from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { extractCustomThemeConfig } from "@/lib/custom-theme";
import {
  CURATED_FONT_OPTIONS,
  computeCardShadowCss,
  loadGoogleFont,
  resolveFontFamilyCss,
} from "@/lib/style-vars";
import type {
  AccentId,
  CustomThemeConfig,
  CustomThemePreset,
  SidebarPosition,
  UiThemeId,
} from "@/types/dashboard";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PremiumDropdown } from "@/components/ui/PremiumDropdown";
import {
  CustomRangeSlider,
  PreviewSplitLayout,
  ToggleSwitch,
} from "../SettingsControls";

type BuilderSectionTab =
  | "library"
  | "design"
  | "colors"
  | "background"
  | "components"
  | "typography";

function getContrastInk(hex: string): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#161412" : "#ffffff";
}

function ColorSwatchBar({
  label,
  subtitle,
  color,
  onChange,
  swatches,
  density,
  onDensityChange,
  defaultColor = "#eb5f42",
}: {
  label: string;
  subtitle: string;
  color: string;
  onChange: (hex: string) => void;
  swatches: string[];
  density?: number;
  onDensityChange?: (val: number) => void;
  defaultColor?: string;
}) {
  return (
    <div className="glass-inset flex flex-col justify-between gap-3 rounded-[18px] p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-semibold text-[var(--ink)]">
              {label}
            </span>
            <span className="rounded-full bg-black/8 px-2 py-0.5 text-[10px] font-medium uppercase text-[var(--muted)]">
              {color || "Auto"}
            </span>
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--muted)]">
            {subtitle}
          </div>
        </div>
        {color && (
          <button
            type="button"
            data-no-btn-override="true"
            onClick={() => onChange("")}
            className="cursor-pointer rounded-full bg-black/8 px-2 py-0.5 text-[10.5px] font-medium text-[var(--ink)] hover:bg-black/14"
          >
            Auto
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            data-no-btn-override="true"
            onClick={() => onChange(hex)}
            aria-label={`${label} ${hex}`}
            className={cn(
              "h-5 w-5 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110",
              color.toLowerCase() === hex.toLowerCase() &&
                "ring-2 ring-[var(--accent)] ring-offset-1"
            )}
            style={{ backgroundColor: hex }}
          />
        ))}
        <label className="relative flex h-5 cursor-pointer items-center gap-1 overflow-hidden rounded-full border border-[var(--line-2)] bg-white/85 px-2 text-[10.5px] font-medium text-[#161412]">
          <Pipette className="pointer-events-none h-2.5 w-2.5" />
          <span className="pointer-events-none">HEX</span>
          <input
            type="color"
            value={color || defaultColor}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label={`Custom ${label}`}
          />
        </label>
      </div>

      {typeof density === "number" && onDensityChange && (
        <CustomRangeSlider
          label="Opacity / Density"
          valueLabel={`${density}%`}
          value={density}
          min={10}
          max={100}
          onChange={onDensityChange}
          accentColor={color || undefined}
        />
      )}
    </div>
  );
}

export function MyCustomThemePanel() {
  const {
    settings,
    saveCustomThemePreset,
    applyCustomThemePreset,
    deleteCustomThemePreset,
    duplicateCustomThemePreset,
    pushToast,
  } = useStudio();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const presets = useMemo(
    () => settings.customThemes ?? [],
    [settings.customThemes]
  );

  const [editingPresetId, setEditingPresetId] = useState<string | null>(
    settings.activeCustomThemeId ?? null
  );
  const [themeName, setThemeName] = useState<string>(() => {
    const active = (settings.customThemes ?? []).find(
      (p) => p.id === settings.activeCustomThemeId
    );
    return active?.name || "My Studio Theme";
  });
  const [draftConfig, setDraftConfig] = useState<CustomThemeConfig>(() =>
    extractCustomThemeConfig(settings)
  );
  const [baselineConfig, setBaselineConfig] = useState<CustomThemeConfig>(() =>
    extractCustomThemeConfig(settings)
  );
  const [sectionTab, setSectionTab] = useState<BuilderSectionTab>("library");
  const [libraryFilter, setLibraryFilter] = useState<"all" | "saved" | "draft">(
    "all"
  );
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [confirmDeleteTarget, setConfirmDeleteTarget] =
    useState<CustomThemePreset | null>(null);

  useEffect(() => {
    loadGoogleFont(draftConfig.bodyFont);
  }, [draftConfig.bodyFont]);

  const setCfg = <K extends keyof CustomThemeConfig>(
    key: K,
    value: CustomThemeConfig[K]
  ) => {
    setDraftConfig((prev) => ({ ...prev, [key]: value }));
  };

  const hasUnsaved =
    JSON.stringify(draftConfig) !== JSON.stringify(baselineConfig);

  const editingPreset = presets.find((p) => p.id === editingPresetId) ?? null;

  const filteredPresets = useMemo(() => {
    if (libraryFilter === "all") return presets;
    return presets.filter((p) => p.status === libraryFilter);
  }, [presets, libraryFilter]);

  const handleLoadFromPreset = (preset: CustomThemePreset) => {
    setEditingPresetId(preset.id);
    setThemeName(preset.name);
    setDraftConfig({ ...preset.config });
    setBaselineConfig({ ...preset.config });
    pushToast("Loaded into builder", `${preset.name} (${preset.status})`);
  };

  const handleCaptureCurrent = () => {
    const snap = extractCustomThemeConfig(settings);
    setDraftConfig(snap);
    setBaselineConfig(snap);
    pushToast("Captured active look", "Loaded live workspace settings into builder.");
  };

  const handleNewTheme = () => {
    const snap = extractCustomThemeConfig(settings);
    setEditingPresetId(null);
    setThemeName(`Custom Preset ${presets.length + 1}`);
    setDraftConfig(snap);
    setBaselineConfig(snap);
  };

  const handleSaveDraft = () => {
    const saved = saveCustomThemePreset({
      id: editingPresetId ?? undefined,
      name: themeName,
      status: "draft",
      config: draftConfig,
      applyNow: false,
    });
    setEditingPresetId(saved.id);
    setThemeName(saved.name);
    setBaselineConfig({ ...draftConfig });
  };

  const handleSaveAndApply = () => {
    const saved = saveCustomThemePreset({
      id: editingPresetId ?? undefined,
      name: themeName,
      status: "saved",
      config: draftConfig,
      applyNow: true,
    });
    setEditingPresetId(saved.id);
    setThemeName(saved.name);
    setBaselineConfig({ ...draftConfig });
  };

  const handleUploadBg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraftConfig((prev) => ({
          ...prev,
          backgroundMode: "default",
          backgroundImage: reader.result as string,
        }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Preview Style Computation
  const accentMeta = ACCENT_THEMES[draftConfig.accentId] ?? ACCENT_THEMES.ember;
  const uiMeta = UI_THEME_MAP[draftConfig.uiTheme] ?? UI_THEME_MAP.glassmorphism;
  const isDark = Boolean(uiMeta.isDark) || draftConfig.themeMode === "dark";

  const accentHex = draftConfig.customAccentColor || accentMeta.accent;
  const accentDeepHex = draftConfig.customAccentColor || accentMeta.accentDeep;
  const resolvedFontCss = resolveFontFamilyCss("inherit", draftConfig.bodyFont);
  const resolvedWeight =
    draftConfig.fontWeight === "light"
      ? 300
      : draftConfig.fontWeight === "medium"
        ? 500
        : draftConfig.fontWeight === "semibold"
          ? 600
          : draftConfig.fontWeight === "bold"
            ? 700
            : draftConfig.fontWeight === "extrabold"
              ? 800
              : 400;

  const previewInk = draftConfig.textColor
    ? `color-mix(in srgb, ${draftConfig.textColor} ${draftConfig.textDensity}%, transparent)`
    : isDark
      ? "#f4f7ff"
      : "#161412";
  const previewMuted = draftConfig.textColor
    ? `color-mix(in srgb, ${draftConfig.textColor} ${Math.round(draftConfig.textDensity * 0.68)}%, transparent)`
    : isDark
      ? "rgba(244,247,255,0.72)"
      : "#554f48";

  const previewStageBg = draftConfig.backgroundCardColor
    ? `color-mix(in srgb, ${draftConfig.backgroundCardColor} ${draftConfig.backgroundCardDensity}%, transparent)`
    : isDark
      ? "rgba(18, 20, 32, 0.72)"
      : uiMeta.previewBg;

  const previewCardBg = draftConfig.cardColor
    ? `color-mix(in srgb, ${draftConfig.cardColor} ${draftConfig.cardDensity}%, transparent)`
    : isDark
      ? "rgba(30, 34, 52, 0.78)"
      : uiMeta.previewCard;

  const previewSidebarBg = draftConfig.transparentSidebar
    ? `color-mix(in srgb, ${accentDeepHex} ${Math.max(42, Math.round(draftConfig.sidebarFrost * 0.72))}%, rgba(28,16,12,0.72))`
    : accentDeepHex;

  const previewBorderColor = draftConfig.cardBorderColor
    ? `color-mix(in srgb, ${draftConfig.cardBorderColor} ${draftConfig.cardBorderOpacity}%, transparent)`
    : `rgba(255, 255, 255, ${(draftConfig.cardBorderOpacity / 100).toFixed(2)})`;

  const previewBtnRadius =
    draftConfig.buttonRadius >= 28 ? "9999px" : `${draftConfig.buttonRadius}px`;
  const btnBaseColor = draftConfig.buttonColor || accentHex;
  const previewPrimaryBtn: React.CSSProperties =
    draftConfig.buttonAppearance === "outline"
      ? {
          borderRadius: previewBtnRadius,
          background: "transparent",
          color: btnBaseColor,
          border: `1.5px solid ${btnBaseColor}`,
        }
      : draftConfig.buttonAppearance === "soft"
        ? {
            borderRadius: previewBtnRadius,
            background: `color-mix(in srgb, ${btnBaseColor} 22%, rgba(255,255,255,0.78))`,
            color: accentDeepHex,
            border: `1px solid color-mix(in srgb, ${btnBaseColor} 35%, transparent)`,
          }
        : {
            borderRadius: previewBtnRadius,
            background: `color-mix(in srgb, ${btnBaseColor} ${draftConfig.buttonDensity}%, transparent)`,
            color: draftConfig.buttonColor
              ? getContrastInk(draftConfig.buttonColor)
              : "#ffffff",
            opacity: 0.45 + (draftConfig.buttonIntensity / 100) * 0.55,
          };

  const backgroundPatternCss =
    draftConfig.backgroundMode === "pattern"
      ? draftConfig.backgroundPattern === "dots"
        ? "radial-gradient(rgba(0,0,0,0.14) 1px, transparent 1px)"
        : draftConfig.backgroundPattern === "grid"
          ? "linear-gradient(rgba(0,0,0,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.08) 1px, transparent 1px)"
          : draftConfig.backgroundPattern === "diagonal"
            ? "repeating-linear-gradient(-45deg, rgba(0,0,0,0.06) 0 1px, transparent 1px 10px)"
            : "radial-gradient(circle at 20% 25%, rgba(235,95,66,0.22), transparent 55%)"
      : undefined;

  const summaryPills = [
    `Name: ${themeName.trim() || "Untitled"}`,
    `UI: ${uiMeta.label}`,
    `Mode: ${draftConfig.themeMode}`,
    `Accent: ${draftConfig.customAccentColor || accentMeta.label}`,
    `Font: ${draftConfig.bodyFont}`,
    `Sidebar: ${draftConfig.sidebarPosition}`,
  ];

  const previewNode = (
    <div className="space-y-2.5">
      {/* Top Action Toolbar: Name + Draft + Save & Apply */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--line)] pb-2.5">
        <div className="flex min-w-[200px] flex-1 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)]">
            <Wand2 className="h-3.5 w-3.5" data-no-icon-override="true" />
          </span>
          <input
            type="text"
            value={themeName}
            onChange={(e) => setThemeName(e.target.value)}
            placeholder="Name your custom theme..."
            aria-label="Custom theme name"
            className="glass-inset min-w-[160px] flex-1 rounded-full px-3.5 py-1.5 text-[13px] font-semibold text-[var(--ink)] outline-none placeholder:text-[var(--faint)]"
          />
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide",
              editingPreset?.status === "draft"
                ? "bg-[var(--amber-bg)] text-[var(--amber)]"
                : editingPreset
                  ? "bg-[var(--green-bg)] text-[var(--green)]"
                  : "glass-pill text-[var(--muted)]"
            )}
          >
            {editingPreset
              ? editingPreset.status === "draft"
                ? "Draft"
                : "Saved"
              : "New"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-no-btn-override="true"
            onClick={handleCaptureCurrent}
            className="glass-pill cursor-pointer rounded-full px-3 py-1.5 text-[11.5px] font-medium text-[var(--ink)] hover:bg-white"
          >
            Capture Current
          </button>
          <button
            type="button"
            data-no-btn-override="true"
            onClick={handleNewTheme}
            className="glass-pill flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[11.5px] font-medium text-[var(--ink)] hover:bg-white"
          >
            <FilePlus2 className="h-3 w-3" data-no-icon-override="true" />
            <span>New</span>
          </button>
          <button
            type="button"
            data-no-btn-override="true"
            onClick={handleSaveDraft}
            className="glass-pill flex cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:bg-white"
          >
            <Save className="h-3 w-3" data-no-icon-override="true" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            data-btn="accent"
            data-no-btn-override="true"
            onClick={() => setConfirmSaveOpen(true)}
            className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 text-[12px] font-semibold text-white shadow-sm hover:opacity-95"
          >
            <Check className="h-3.5 w-3.5" data-no-icon-override="true" />
            <span>Save &amp; Apply</span>
          </button>
        </div>
      </div>

      {/* Live Miniature Full-Dashboard Preview */}
      <div
        data-preview-scope="true"
        className="relative overflow-hidden rounded-[18px] border border-white/45 p-3"
        style={{
          backgroundColor:
            draftConfig.backgroundMode !== "default"
              ? draftConfig.backgroundColor
              : undefined,
          backgroundImage: backgroundPatternCss,
          backgroundSize:
            draftConfig.backgroundPattern === "dots" ||
            draftConfig.backgroundPattern === "grid"
              ? "14px 14px"
              : undefined,
          fontFamily: resolvedFontCss,
          fontWeight: resolvedWeight,
        }}
      >
        {draftConfig.backgroundMode === "default" && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={draftConfig.backgroundImage || "/images/room-backdrop.jpg"}
              alt=""
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              style={{
                filter: `brightness(${(draftConfig.backdropBrightness / 100).toFixed(2)}) saturate(${draftConfig.backdropTone === "golden" ? 1.25 : draftConfig.backdropTone === "warm" ? 1.12 : 1})`,
              }}
            />
          </>
        )}

        <div
          className={cn(
            "relative z-10 flex gap-2.5",
            draftConfig.sidebarPosition === "header"
              ? "flex-col"
              : draftConfig.sidebarPosition === "right"
                ? "flex-row-reverse"
                : "flex-row"
          )}
        >
          {/* Mini Sidebar Preview (left/right/header; compact badge if floating) */}
          {draftConfig.sidebarPosition === "floating" ? (
            <span
              className="absolute bottom-2 left-2 z-20 flex h-7 w-7 items-center justify-center rounded-full border border-white/50 text-white shadow-md"
              style={{ backgroundColor: accentHex }}
              title="Floating circle navigation"
            >
              <Sparkles className="h-3.5 w-3.5" data-no-icon-override="true" />
            </span>
          ) : (
            <div
              className={cn(
                "shrink-0 rounded-[14px] border border-white/35 p-2 text-white transition-all",
                draftConfig.sidebarPosition === "header"
                  ? "flex items-center justify-between"
                  : draftConfig.sidebarMode === "dock"
                    ? "flex w-10 flex-col items-center gap-1.5"
                    : "flex w-28 flex-col gap-1.5"
              )}
              style={{
                background: previewSidebarBg,
                backdropFilter: draftConfig.transparentSidebar
                  ? `blur(${Math.round((draftConfig.sidebarFrost / 100) * 18)}px)`
                  : undefined,
              }}
            >
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
                style={{ backgroundColor: accentHex }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                {draftConfig.sidebarMode !== "dock" && "Dashboard"}
              </span>
              {draftConfig.sidebarPosition !== "header" &&
                draftConfig.sidebarMode !== "dock" && (
                  <>
                    <span className="px-2 text-[9.5px] opacity-75">Analytics</span>
                    <span className="px-2 text-[9.5px] opacity-75">Projects</span>
                  </>
                )}
            </div>
          )}

          {/* Mini Stage Frame */}
          <div
            className={cn(
              "min-w-0 flex-1 rounded-[18px] border border-white/50 transition-all",
              draftConfig.interfaceDensity === "compact"
                ? "p-2"
                : draftConfig.interfaceDensity === "comfortable"
                  ? "p-4"
                  : "p-3"
            )}
            style={{
              background: previewStageBg,
              backdropFilter: `blur(${Math.round((draftConfig.glassFrost / 100) * 20)}px)`,
            }}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div
                  className="leading-tight tracking-tight"
                  style={{
                    color: previewInk,
                    fontWeight: resolvedWeight >= 600 ? resolvedWeight : 600,
                    fontSize: `${Math.round(15 * (draftConfig.baseFontSize / 14) * (draftConfig.textScale / 100))}px`,
                  }}
                >
                  {themeName.trim() || "My Custom Theme"}
                </div>
                <div
                  style={{
                    color: previewMuted,
                    fontSize: `${Math.round(10.5 * (draftConfig.baseFontSize / 14) * (draftConfig.textScale / 100))}px`,
                  }}
                >
                  Live full-workspace preview · {uiMeta.label} · {draftConfig.themeMode} · {draftConfig.interfaceDensity}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-no-btn-override="true"
                  className="px-2.5 py-1 text-[10.5px] font-semibold"
                  style={previewPrimaryBtn}
                >
                  Save CTA
                </button>
                <span
                  className="border border-white/55 bg-white/60 px-2.5 py-1 text-[10.5px] font-medium"
                  style={{ borderRadius: previewBtnRadius, color: previewInk }}
                >
                  Pill
                </span>
              </div>
            </div>

            <div
              className={cn(
                "grid grid-cols-1 sm:grid-cols-3",
                draftConfig.gridGap === "compact"
                  ? "gap-1.5"
                  : draftConfig.gridGap === "relaxed"
                    ? "gap-3"
                    : "gap-2"
              )}
            >
              {/* Sample Hero / Accent Card */}
              <div
                className="flex flex-col justify-between p-2.5 text-white"
                style={{
                  borderRadius: `${Math.min(20, draftConfig.cardRadius)}px`,
                  background: `linear-gradient(135deg, ${accentHex}, ${accentDeepHex})`,
                }}
              >
                <div className="flex items-center justify-between text-[9.5px] font-semibold opacity-90">
                  <span>Sprint Revenue</span>
                  <Sparkles
                    className="h-3 w-3"
                    data-no-icon-override="true"
                    style={{
                      color: draftConfig.iconColor || "#ffffff",
                      opacity: draftConfig.iconDensity / 100,
                    }}
                  />
                </div>
                <div
                  className={cn(
                    "mt-1 text-[17px] font-semibold leading-none",
                    draftConfig.tabularNumbers && "tabular-nums"
                  )}
                >
                  $95,250
                </div>
              </div>

              {/* Sample Glass Card + Bars */}
              <div
                className="sm:col-span-2 flex items-center justify-between gap-3 p-2.5"
                style={{
                  background: previewCardBg,
                  borderRadius: `${Math.min(20, draftConfig.cardRadius)}px`,
                  border:
                    draftConfig.cardAppearance === "flat"
                      ? "0px solid transparent"
                      : `${draftConfig.cardAppearance === "bordered" ? Math.max(1.5, draftConfig.cardBorderWidth) : draftConfig.cardBorderWidth}px solid ${previewBorderColor}`,
                  boxShadow: computeCardShadowCss(
                    draftConfig.cardAppearance,
                    draftConfig.shadowStrength
                  ),
                }}
              >
                <div className="min-w-0 space-y-1">
                  <div
                    className="truncate"
                    style={{
                      color: previewInk,
                      fontWeight: resolvedWeight >= 600 ? resolvedWeight : 600,
                      fontSize: `${Math.round(11.5 * (draftConfig.baseFontSize / 14) * (draftConfig.textScale / 100))}px`,
                    }}
                  >
                    Card Surface &amp; Text
                  </div>
                  <div
                    className="truncate"
                    style={{
                      color: previewMuted,
                      fontSize: `${Math.round(10 * (draftConfig.baseFontSize / 14) * (draftConfig.textScale / 100))}px`,
                    }}
                  >
                    Border {draftConfig.cardAppearance === "flat" ? 0 : draftConfig.cardBorderWidth}px · Frost {draftConfig.cardFrost}% · {draftConfig.dividerStyle} divider
                  </div>
                  <input
                    type="text"
                    readOnly
                    value="Input sample"
                    aria-label="Preview input"
                    className="mt-1 w-28 px-2 py-0.5 text-[10px] outline-none"
                    style={{
                      color: previewInk,
                      borderRadius: previewBtnRadius,
                      background:
                        draftConfig.inputStyle === "outlined"
                          ? "transparent"
                          : draftConfig.inputStyle === "filled"
                            ? "rgba(40,24,20,0.1)"
                            : "rgba(255,255,255,0.65)",
                      border:
                        draftConfig.inputStyle === "filled"
                          ? "1px solid transparent"
                          : "1px solid rgba(120,100,90,0.28)",
                    }}
                  />
                </div>

                <div className="flex h-11 items-end gap-1">
                  {[42, 74, 58, 92, 78].map((pct, i) => (
                    <span
                      key={i}
                      className="w-2.5 rounded-[3px]"
                      style={{
                        height: `${Math.round(pct * 0.42)}px`,
                        backgroundColor: accentHex,
                        backgroundImage:
                          draftConfig.chartStyle === "striped"
                            ? "repeating-linear-gradient(-45deg, rgba(255,255,255,0.38) 0 1.5px, transparent 1.5px 5px)"
                            : undefined,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const sectionTabs: {
    id: BuilderSectionTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "library", label: `Saved & Drafts (${presets.length})`, icon: Sparkles },
    { id: "design", label: "Design & Mode", icon: LayoutGrid },
    { id: "colors", label: "Colours & Frost", icon: Palette },
    { id: "background", label: "Background & Nav", icon: Play },
    { id: "components", label: "Components", icon: SlidersVertical },
    { id: "typography", label: "Typography", icon: Type },
  ];

  return (
    <>
      <PreviewSplitLayout preview={previewNode}>
        {/* Builder Category Switcher */}
        <section className="glass-card p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {sectionTabs.map((tab) => {
                const Icon = tab.icon;
                const active = sectionTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    data-btn={active ? "accent" : undefined}
                    data-no-btn-override="true"
                    onClick={() => setSectionTab(tab.id)}
                    className={cn(
                      "flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all",
                      active
                        ? "bg-[var(--accent)] text-white shadow-xs"
                        : "glass-pill text-[var(--ink)] hover:bg-white"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" data-no-icon-override="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {hasUnsaved && (
              <span className="rounded-full bg-[var(--amber-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--amber)]">
                Unsaved edits in builder
              </span>
            )}
          </div>
        </section>

        {/* TAB 0: SAVED CUSTOM THEMES & DRAFTS LIBRARY */}
        {sectionTab === "library" && (
          <section className="glass-card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
              <div>
                <h2 className="text-[18px] font-semibold text-[var(--ink)]">
                  Saved Presets &amp; Drafts
                </h2>
                <p className="text-[12px] text-[var(--muted)]">
                  Apply any saved theme instantly, or resume editing a draft
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {(["all", "saved", "draft"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    data-no-btn-override="true"
                    onClick={() => setLibraryFilter(f)}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-semibold capitalize",
                      libraryFilter === f
                        ? "bg-[var(--accent)] text-white"
                        : "glass-pill text-[var(--ink)]"
                    )}
                  >
                    {f === "all" ? `All (${presets.length})` : f}
                  </button>
                ))}
              </div>
            </div>

            {filteredPresets.length === 0 ? (
              <div className="glass-inset rounded-[20px] p-8 text-center">
                <div className="text-[15px] font-semibold text-[var(--ink)]">
                  No custom presets in this view yet
                </div>
                <p className="mx-auto mt-1 max-w-[420px] text-[12.5px] text-[var(--muted)]">
                  Customize colours, frost, background, components, or fonts in the tabs above,
                  give your theme a name, and click <strong>Save Draft</strong> or{" "}
                  <strong>Save &amp; Apply</strong>.
                </p>
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => setSectionTab("colors")}
                  className="mt-4 cursor-pointer rounded-full bg-[var(--accent)] px-4 py-2 text-[12.5px] font-semibold text-white"
                >
                  Start designing a theme
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {filteredPresets.map((preset) => {
                  const pAccent =
                    preset.config.customAccentColor ||
                    ACCENT_THEMES[preset.config.accentId]?.accent ||
                    "#eb5f42";
                  const pUi = UI_THEME_MAP[preset.config.uiTheme];
                  const isActive = settings.activeCustomThemeId === preset.id;

                  return (
                    <div
                      key={preset.id}
                      className={cn(
                        "glass-inset flex flex-col justify-between gap-3 rounded-[20px] p-4",
                        isActive &&
                          "ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-transparent"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className="h-8 w-8 shrink-0 rounded-[10px] border border-white/60 shadow-xs"
                            style={{
                              background: `linear-gradient(135deg, ${pAccent}, ${pUi?.previewCard || "#ffffff"})`,
                            }}
                          />
                          <div className="min-w-0">
                            <div className="truncate text-[14px] font-semibold text-[var(--ink)]">
                              {preset.name}
                            </div>
                            <div className="truncate text-[11px] text-[var(--muted)]">
                              {pUi?.label || "Custom"} · {preset.config.themeMode} ·{" "}
                              {new Date(preset.updatedAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>

                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase",
                            preset.status === "draft"
                              ? "bg-[var(--amber-bg)] text-[var(--amber)]"
                              : isActive
                                ? "bg-[var(--accent)] text-white"
                                : "bg-[var(--green-bg)] text-[var(--green)]"
                          )}
                        >
                          {isActive
                            ? "Active"
                            : preset.status === "draft"
                              ? "Draft"
                              : "Saved"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-2.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            data-no-btn-override="true"
                            onClick={() => handleLoadFromPreset(preset)}
                            className="glass-pill flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium text-[var(--ink)] hover:bg-white"
                          >
                            <Edit3 className="h-3 w-3" data-no-icon-override="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            data-no-btn-override="true"
                            onClick={() => duplicateCustomThemePreset(preset.id)}
                            title="Duplicate"
                            className="glass-pill flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
                          >
                            <Copy className="h-3 w-3" data-no-icon-override="true" />
                          </button>
                          <button
                            type="button"
                            data-no-btn-override="true"
                            onClick={() => setConfirmDeleteTarget(preset)}
                            title="Delete"
                            className="glass-pill flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--red)] hover:bg-white"
                          >
                            <Trash2 className="h-3 w-3" data-no-icon-override="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          data-no-btn-override="true"
                          onClick={() => applyCustomThemePreset(preset.id)}
                          className="cursor-pointer rounded-full bg-[var(--accent)] px-3.5 py-1 text-[11.5px] font-semibold text-white shadow-xs hover:opacity-95"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* TAB 1: BASE DESIGN SYSTEM & MODE */}
        {sectionTab === "design" && (
          <section className="glass-card divide-y divide-[var(--line)] p-6">
            <div className="pb-5">
              <div className="mb-3">
                <div className="text-[15px] font-semibold text-[var(--ink)]">
                  Base UI Design System
                </div>
                <div className="text-[12px] text-[var(--muted)]">
                  Start from any visual foundation ({UI_THEMES.length} styles)
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {UI_THEMES.map((t) => {
                  const active = draftConfig.uiTheme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      data-no-btn-override="true"
                      onClick={() => setCfg("uiTheme", t.id as UiThemeId)}
                      className={cn(
                        "glass-inset cursor-pointer rounded-[14px] px-3 py-2 text-left transition-all",
                        active &&
                          "ring-2 ring-[var(--accent)] bg-white/70"
                      )}
                    >
                      <div className="truncate text-[12.5px] font-semibold text-[var(--ink)]">
                        {t.label}
                      </div>
                      <div className="truncate text-[10.5px] text-[var(--muted)]">
                        {t.tagline}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div>
                <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                  Theme Mode
                </div>
                <div className="text-[11.5px] text-[var(--muted)]">
                  Light, Dark, System Default, or Schedule
                </div>
              </div>
              <PremiumDropdown<"light" | "dark" | "system" | "schedule">
                size="sm"
                value={draftConfig.themeMode}
                onChange={(v) => setCfg("themeMode", v)}
                options={[
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                  { value: "system", label: "System Default" },
                  { value: "schedule", label: "Auto Schedule" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div>
                <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                  Interface Density
                </div>
                <div className="text-[11.5px] text-[var(--muted)]">
                  Card inner padding &amp; spacing rhythm
                </div>
              </div>
              <PremiumDropdown<"comfortable" | "standard" | "compact">
                size="sm"
                value={draftConfig.interfaceDensity}
                onChange={(v) => setCfg("interfaceDensity", v)}
                options={[
                  { value: "comfortable", label: "Comfortable" },
                  { value: "standard", label: "Standard" },
                  { value: "compact", label: "Compact" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
              <div>
                <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                  Surface Contrast
                </div>
                <div className="text-[11.5px] text-[var(--muted)]">
                  Translucent glass balance
                </div>
              </div>
              <PremiumDropdown<"soft" | "balanced" | "crisp">
                size="sm"
                value={draftConfig.surfaceContrast}
                onChange={(v) => setCfg("surfaceContrast", v)}
                options={[
                  { value: "soft", label: "Soft" },
                  { value: "balanced", label: "Balanced" },
                  { value: "crisp", label: "Crisp" },
                ]}
              />
            </div>
          </section>
        )}

        {/* TAB 2: ACCENT, COLOURS & FROST */}
        {sectionTab === "colors" && (
          <div className="space-y-4">
            <section className="glass-card space-y-5 p-6">
              <div>
                <div className="mb-2.5 text-[14px] font-semibold text-[var(--ink)]">
                  Accent Colour (Preset or HEX)
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {ACCENT_ORDER.map((id: AccentId) => {
                    const th = ACCENT_THEMES[id];
                    const active =
                      !draftConfig.customAccentColor && draftConfig.accentId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        data-no-btn-override="true"
                        onClick={() =>
                          setDraftConfig((prev) => ({
                            ...prev,
                            accentId: id,
                            customAccentColor: "",
                          }))
                        }
                        className={cn(
                          "flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium",
                          active
                            ? "border-[var(--ink)] bg-white text-[#161412]"
                            : "border-white/50 bg-white/45 text-[var(--ink)]"
                        )}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full"
                          style={{ backgroundColor: th.swatch }}
                        />
                        <span>{th.label}</span>
                      </button>
                    );
                  })}

                  <label className="relative flex cursor-pointer items-center gap-1.5 overflow-hidden rounded-full border border-[var(--line-2)] bg-white/85 px-3 py-1 text-[11.5px] font-medium text-[#161412]">
                    <Pipette className="pointer-events-none h-3 w-3" />
                    <span className="pointer-events-none">
                      {draftConfig.customAccentColor || "Pick HEX"}
                    </span>
                    <input
                      type="color"
                      value={draftConfig.customAccentColor || "#eb5f42"}
                      onChange={(e) => setCfg("customAccentColor", e.target.value)}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 border-t border-[var(--line)] pt-5 md:grid-cols-3">
                <CustomRangeSlider
                  label="Glass frost"
                  valueLabel={`${draftConfig.glassFrost}%`}
                  value={draftConfig.glassFrost}
                  min={0}
                  max={100}
                  onChange={(v) => setCfg("glassFrost", v)}
                  accentColor={accentHex}
                />
                <CustomRangeSlider
                  label="Sidebar frost"
                  valueLabel={`${draftConfig.sidebarFrost}%`}
                  value={draftConfig.sidebarFrost}
                  min={0}
                  max={100}
                  onChange={(v) => setCfg("sidebarFrost", v)}
                  accentColor={accentHex}
                />
                <CustomRangeSlider
                  label="Card frost"
                  valueLabel={`${draftConfig.cardFrost}%`}
                  value={draftConfig.cardFrost}
                  min={0}
                  max={100}
                  onChange={(v) => setCfg("cardFrost", v)}
                  accentColor={accentHex}
                />
              </div>
            </section>

            <section className="glass-card p-6">
              <div className="mb-4 text-[15px] font-semibold text-[var(--ink)]">
                Surface, Button, Border, Icon &amp; Text Colours
              </div>
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                <ColorSwatchBar
                  label="Background stage tint"
                  subtitle="Outer glass board colour"
                  color={draftConfig.backgroundCardColor}
                  onChange={(v) => setCfg("backgroundCardColor", v)}
                  density={draftConfig.backgroundCardDensity}
                  onDensityChange={(v) => setCfg("backgroundCardDensity", v)}
                  swatches={["#fff6f2", "#f5f5f3", "#e6ebf2", "#efe9f7", "#12162c", "#2d2019"]}
                  defaultColor="#fff6f2"
                />
                <ColorSwatchBar
                  label="Cards tint"
                  subtitle="Inner cards background & opacity"
                  color={draftConfig.cardColor}
                  onChange={(v) => setCfg("cardColor", v)}
                  density={draftConfig.cardDensity}
                  onDensityChange={(v) => setCfg("cardDensity", v)}
                  swatches={["#ffffff", "#f7e6df", "#e6ebf2", "#efe9f7", "#1f2437", "#eb5f42"]}
                  defaultColor="#ffffff"
                />
                <ColorSwatchBar
                  label="Buttons tint"
                  subtitle="Primary & action pills"
                  color={draftConfig.buttonColor}
                  onChange={(v) => setCfg("buttonColor", v)}
                  density={draftConfig.buttonDensity}
                  onDensityChange={(v) => setCfg("buttonDensity", v)}
                  swatches={["#171513", "#eb5f42", "#27b880", "#3d84f5", "#8b62f5", "#9b2343"]}
                />
                <ColorSwatchBar
                  label="Card border colour"
                  subtitle="Outline stroke around bento cards"
                  color={draftConfig.cardBorderColor}
                  onChange={(v) => setCfg("cardBorderColor", v)}
                  swatches={["#ffffff", "#e5d5ca", "#eb5f42", "#3d84f5", "#8b62f5", "#171513"]}
                />
                <ColorSwatchBar
                  label="Icons tint"
                  subtitle="Navigation & widget icons"
                  color={draftConfig.iconColor}
                  onChange={(v) => setCfg("iconColor", v)}
                  density={draftConfig.iconDensity}
                  onDensityChange={(v) => setCfg("iconDensity", v)}
                  swatches={["#161412", "#eb5f42", "#27b880", "#3d84f5", "#8b62f5", "#ffffff"]}
                  defaultColor="#161412"
                />
                <ColorSwatchBar
                  label="Text ink tint"
                  subtitle="Headings, body text & labels"
                  color={draftConfig.textColor}
                  onChange={(v) => setCfg("textColor", v)}
                  density={draftConfig.textDensity}
                  onDensityChange={(v) => setCfg("textDensity", v)}
                  swatches={["#161412", "#2b303f", "#4a221b", "#1c382c", "#8b62f5", "#f4f7ff"]}
                  defaultColor="#161412"
                />
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: BACKGROUND & NAVIGATION */}
        {sectionTab === "background" && (
          <section className="glass-card space-y-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Background Mode
                </div>
                <div className="text-[11.5px] text-[var(--muted)]">
                  Room wallpaper, solid fill, custom HEX, or texture pattern
                </div>
              </div>
              <PremiumDropdown<"default" | "solid" | "custom" | "pattern">
                size="sm"
                value={draftConfig.backgroundMode}
                onChange={(v) => setCfg("backgroundMode", v)}
                options={[
                  { value: "default", label: "Studio Image" },
                  { value: "solid", label: "Solid Color" },
                  { value: "custom", label: "Custom HEX" },
                  { value: "pattern", label: "Pattern" },
                ]}
              />
            </div>

            {draftConfig.backgroundMode !== "default" && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
                <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                  Background Fill Colour
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {["#d9c6b4", "#ede8e2", "#cbd5e1", "#1e293b", "#2a231d", "#f5d8ce"].map(
                    (hex) => (
                      <button
                        key={hex}
                        type="button"
                        data-no-btn-override="true"
                        onClick={() => setCfg("backgroundColor", hex)}
                        className={cn(
                          "h-6 w-6 cursor-pointer rounded-full border border-black/15",
                          draftConfig.backgroundColor.toLowerCase() === hex.toLowerCase() &&
                            "ring-2 ring-[var(--accent)] ring-offset-1"
                        )}
                        style={{ backgroundColor: hex }}
                      />
                    )
                  )}
                  <input
                    type="color"
                    value={draftConfig.backgroundColor}
                    onChange={(e) => setCfg("backgroundColor", e.target.value)}
                    aria-label="Custom background HEX"
                    className="h-7 w-9 cursor-pointer rounded-[8px] border border-[var(--line-2)]"
                  />
                </div>
              </div>
            )}

            {draftConfig.backgroundMode === "pattern" && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
                <span className="text-[13.5px] font-semibold text-[var(--ink)]">
                  Pattern Texture
                </span>
                <PremiumDropdown<"dots" | "grid" | "diagonal" | "mesh">
                  size="sm"
                  value={draftConfig.backgroundPattern}
                  onChange={(v) => setCfg("backgroundPattern", v)}
                  options={[
                    { value: "dots", label: "Dots" },
                    { value: "grid", label: "Grid" },
                    { value: "diagonal", label: "Diagonal" },
                    { value: "mesh", label: "Mesh" },
                  ]}
                />
              </div>
            )}

            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13.5px] font-semibold text-[var(--ink)]">
                  Wallpaper Preset or Custom Image
                </span>
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => fileInputRef.current?.click()}
                  className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
                >
                  <ImagePlus className="h-3.5 w-3.5" data-no-icon-override="true" />
                  <span>Upload photo</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadBg}
                  className="hidden"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {BACKGROUND_PRESETS.map((preset) => {
                  const active =
                    draftConfig.backgroundMode === "default" &&
                    draftConfig.backgroundImage === preset.url;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-no-btn-override="true"
                      onClick={() =>
                        setDraftConfig((prev) => ({
                          ...prev,
                          backgroundMode: "default",
                          backgroundImage: preset.url,
                        }))
                      }
                      className={cn(
                        "relative h-18 cursor-pointer overflow-hidden rounded-[14px] border text-left",
                        active
                          ? "border-[var(--accent)] ring-2 ring-[var(--accent)]"
                          : "border-white/60"
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                      <span className="absolute inset-x-2.5 bottom-1.5 truncate text-[11px] font-semibold text-white">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 border-t border-[var(--line)] pt-4 md:grid-cols-2">
              <CustomRangeSlider
                label="Backdrop brightness"
                valueLabel={`${draftConfig.backdropBrightness}%`}
                value={draftConfig.backdropBrightness}
                min={70}
                max={120}
                onChange={(v) => setCfg("backdropBrightness", v)}
                accentColor={accentHex}
              />
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[var(--ink)]">
                  Room Tone
                </span>
                <PremiumDropdown<"warm" | "natural" | "golden">
                  size="sm"
                  value={draftConfig.backdropTone}
                  onChange={(v) => setCfg("backdropTone", v)}
                  options={[
                    { value: "warm", label: "Warm" },
                    { value: "natural", label: "Natural" },
                    { value: "golden", label: "Golden" },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-[var(--line)] pt-4 md:grid-cols-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[var(--ink)]">
                  Sidebar Position
                </span>
                <PremiumDropdown<SidebarPosition>
                  size="sm"
                  value={draftConfig.sidebarPosition}
                  onChange={(v) => setCfg("sidebarPosition", v)}
                  options={[
                    { value: "left", label: "Left" },
                    { value: "right", label: "Right" },
                    { value: "header", label: "Header" },
                    { value: "floating", label: "Floating" },
                  ]}
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[var(--ink)]">
                  Transparent Sidebar
                </span>
                <ToggleSwitch
                  checked={draftConfig.transparentSidebar}
                  onChange={(v) => setCfg("transparentSidebar", v)}
                  label="Transparent sidebar"
                />
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: COMPONENT STYLING & CUSTOM BARS */}
        {sectionTab === "components" && (
          <section className="glass-card divide-y divide-[var(--line)] p-6">
            <div className="space-y-4 pb-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-[14px] font-semibold text-[var(--ink)]">
                  Card Appearance &amp; Depth
                </span>
                <PremiumDropdown<"flat" | "bordered" | "elevated">
                  size="sm"
                  value={draftConfig.cardAppearance}
                  onChange={(v) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      cardAppearance: v,
                      cardDepth: v === "flat" ? 12 : v === "bordered" ? 34 : 58,
                      cardBorderWidth:
                        v === "flat" ? 0 : v === "bordered" ? 1.5 : 1,
                      cardBorderOpacity:
                        v === "bordered" ? 85 : prev.cardBorderOpacity,
                      shadowStrength: v === "flat" ? 0 : v === "bordered" ? 14 : 46,
                    }))
                  }
                  options={[
                    { value: "flat", label: "Flat Cards" },
                    { value: "bordered", label: "Bordered Cards" },
                    { value: "elevated", label: "Elevated Cards" },
                  ]}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <CustomRangeSlider
                  label="Card depth"
                  valueLabel={`${draftConfig.cardDepth}%`}
                  value={draftConfig.cardDepth}
                  min={0}
                  max={100}
                  onChange={(v) => setCfg("cardDepth", v)}
                  accentColor={accentHex}
                />
                <CustomRangeSlider
                  label="Shadow strength"
                  valueLabel={`${draftConfig.shadowStrength}%`}
                  value={draftConfig.shadowStrength}
                  min={0}
                  max={100}
                  onChange={(v) => setCfg("shadowStrength", v)}
                  accentColor={accentHex}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 py-5 md:grid-cols-3">
              <CustomRangeSlider
                label="Card radius"
                valueLabel={`${draftConfig.cardRadius}px`}
                value={draftConfig.cardRadius}
                min={0}
                max={36}
                onChange={(v) => setCfg("cardRadius", v)}
                accentColor={accentHex}
              />
              <CustomRangeSlider
                label="Border thickness"
                valueLabel={`${draftConfig.cardBorderWidth}px`}
                value={draftConfig.cardBorderWidth}
                min={0}
                max={3}
                step={0.5}
                onChange={(v) => setCfg("cardBorderWidth", v)}
                accentColor={accentHex}
              />
              <CustomRangeSlider
                label="Border opacity"
                valueLabel={`${draftConfig.cardBorderOpacity}%`}
                value={draftConfig.cardBorderOpacity}
                min={0}
                max={100}
                onChange={(v) => setCfg("cardBorderOpacity", v)}
                accentColor={accentHex}
              />
            </div>

            <div className="space-y-4 py-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-[14px] font-semibold text-[var(--ink)]">
                  Button Appearance
                </span>
                <PremiumDropdown<"solid" | "outline" | "soft">
                  size="sm"
                  value={draftConfig.buttonAppearance}
                  onChange={(v) => setCfg("buttonAppearance", v)}
                  options={[
                    { value: "solid", label: "Solid" },
                    { value: "outline", label: "Outline" },
                    { value: "soft", label: "Soft" },
                  ]}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <CustomRangeSlider
                  label="Button intensity"
                  valueLabel={`${draftConfig.buttonIntensity}%`}
                  value={draftConfig.buttonIntensity}
                  min={15}
                  max={100}
                  onChange={(v) => setCfg("buttonIntensity", v)}
                  accentColor={accentHex}
                />
                <CustomRangeSlider
                  label="Button radius"
                  valueLabel={
                    draftConfig.buttonRadius >= 28
                      ? "Pill"
                      : `${draftConfig.buttonRadius}px`
                  }
                  value={draftConfig.buttonRadius}
                  min={4}
                  max={32}
                  onChange={(v) => setCfg("buttonRadius", v)}
                  accentColor={accentHex}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-5 md:grid-cols-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[var(--ink)]">
                  Chart Bars
                </span>
                <PremiumDropdown<"striped" | "solid">
                  size="sm"
                  value={draftConfig.chartStyle}
                  onChange={(v) => setCfg("chartStyle", v)}
                  options={[
                    { value: "striped", label: "Striped" },
                    { value: "solid", label: "Solid" },
                  ]}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[var(--ink)]">
                  Inputs
                </span>
                <PremiumDropdown<"default" | "outlined" | "filled">
                  size="sm"
                  value={draftConfig.inputStyle}
                  onChange={(v) => setCfg("inputStyle", v)}
                  options={[
                    { value: "default", label: "Default" },
                    { value: "outlined", label: "Outlined" },
                    { value: "filled", label: "Filled" },
                  ]}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[var(--ink)]">
                  Dividers
                </span>
                <PremiumDropdown<"none" | "subtle" | "visible">
                  size="sm"
                  value={draftConfig.dividerStyle}
                  onChange={(v) => setCfg("dividerStyle", v)}
                  options={[
                    { value: "none", label: "None" },
                    { value: "subtle", label: "Subtle" },
                    { value: "visible", label: "Visible" },
                  ]}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[var(--ink)]">
                  Table Style
                </span>
                <PremiumDropdown<"default" | "bordered" | "minimal">
                  size="sm"
                  value={draftConfig.tableStyle}
                  onChange={(v) => setCfg("tableStyle", v)}
                  options={[
                    { value: "default", label: "Default" },
                    { value: "bordered", label: "Bordered" },
                    { value: "minimal", label: "Minimal" },
                  ]}
                />
              </div>
            </div>
          </section>
        )}

        {/* TAB 5: TYPOGRAPHY & LAYOUT */}
        {sectionTab === "typography" && (
          <section className="glass-card divide-y divide-[var(--line)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
              <div>
                <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                  Font Family
                </div>
                <div className="text-[11.5px] text-[var(--muted)]">
                  Choose from curated studio typefaces
                </div>
              </div>
              <PremiumDropdown<string>
                size="sm"
                value={draftConfig.bodyFont}
                onChange={(v) => setCfg("bodyFont", v)}
                options={CURATED_FONT_OPTIONS.map((f) => ({
                  value: f.value,
                  label: `${f.label} (${f.category})`,
                }))}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 py-4 md:grid-cols-2">
              <CustomRangeSlider
                label="Base font size"
                valueLabel={`${draftConfig.baseFontSize}px`}
                value={draftConfig.baseFontSize}
                min={12}
                max={18}
                step={0.5}
                onChange={(v) => setCfg("baseFontSize", v)}
                accentColor={accentHex}
              />
              <CustomRangeSlider
                label="Text scale"
                valueLabel={`${draftConfig.textScale}%`}
                value={draftConfig.textScale}
                min={85}
                max={125}
                onChange={(v) => setCfg("textScale", v)}
                accentColor={accentHex}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
              <span className="text-[13.5px] font-semibold text-[var(--ink)]">
                Font Weight &amp; Serif Accent
              </span>
              <div className="flex flex-wrap gap-2">
                <PremiumDropdown<CustomThemeConfig["fontWeight"]>
                  size="sm"
                  value={draftConfig.fontWeight}
                  onChange={(v) => setCfg("fontWeight", v)}
                  options={[
                    { value: "light", label: "Light" },
                    { value: "regular", label: "Regular" },
                    { value: "medium", label: "Medium" },
                    { value: "semibold", label: "Semibold" },
                    { value: "bold", label: "Bold" },
                    { value: "extrabold", label: "Extra Bold" },
                  ]}
                />
                <PremiumDropdown<"instrument" | "georgia" | "sans">
                  size="sm"
                  value={draftConfig.serifAccent}
                  onChange={(v) => setCfg("serifAccent", v)}
                  options={[
                    { value: "instrument", label: "Instrument Serif" },
                    { value: "georgia", label: "Georgia" },
                    { value: "sans", label: "Match Sans" },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 pt-4 md:grid-cols-2">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[var(--ink)]">
                  Container Width
                </span>
                <PremiumDropdown<"compact" | "standard" | "wide" | "full">
                  size="sm"
                  value={draftConfig.containerWidth}
                  onChange={(v) => setCfg("containerWidth", v)}
                  options={[
                    { value: "compact", label: "Compact" },
                    { value: "standard", label: "Standard" },
                    { value: "wide", label: "Wide" },
                    { value: "full", label: "Full Width" },
                  ]}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-semibold text-[var(--ink)]">
                  Tabular Numbers
                </span>
                <ToggleSwitch
                  checked={draftConfig.tabularNumbers}
                  onChange={(v) => setCfg("tabularNumbers", v)}
                  label="Tabular numbers"
                />
              </div>
            </div>
          </section>
        )}
      </PreviewSplitLayout>

      {/* Confirmation Dialog before Saving & Applying Custom Theme */}
      <ConfirmDialog
        open={confirmSaveOpen}
        onClose={() => setConfirmSaveOpen(false)}
        onConfirm={handleSaveAndApply}
        title="Save & apply custom theme?"
        description={`"${themeName.trim() || "Untitled Custom Theme"}" will be saved to My Custom Theme presets and applied across your entire workspace.`}
        confirmLabel="Save & Apply"
        details={summaryPills}
      />

      {/* Confirmation Dialog before Deleting a Custom Preset */}
      <ConfirmDialog
        open={Boolean(confirmDeleteTarget)}
        onClose={() => setConfirmDeleteTarget(null)}
        onConfirm={() => {
          if (confirmDeleteTarget) {
            deleteCustomThemePreset(confirmDeleteTarget.id);
            if (editingPresetId === confirmDeleteTarget.id) {
              setEditingPresetId(null);
            }
          }
        }}
        variant="danger"
        title="Delete custom theme?"
        description={`Remove "${confirmDeleteTarget?.name ?? ""}" permanently from your saved themes & drafts?`}
        confirmLabel="Delete Theme"
      />
    </>
  );
}
