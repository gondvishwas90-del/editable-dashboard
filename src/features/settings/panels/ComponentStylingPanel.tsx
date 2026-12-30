"use client";

import React, { useMemo, useState } from "react";
import { Check, Pipette, Sparkles } from "lucide-react";
import { ACCENT_ORDER, ACCENT_THEMES, UI_THEME_MAP } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { computeCardShadowCss } from "@/lib/style-vars";
import type { AccentId, StudioSettings } from "@/types/dashboard";
import { PremiumDropdown } from "@/components/ui/PremiumDropdown";
import {
  ColorDensityCard,
  type ColorDensityConfig,
  CustomRangeSlider,
  PreviewSaveBar,
  PreviewSplitLayout,
} from "../SettingsControls";

type CompDraft = Pick<
  StudioSettings,
  | "accentId"
  | "customAccentColor"
  | "cardRadius"
  | "cardBorderColor"
  | "cardBorderWidth"
  | "cardBorderOpacity"
  | "cardDepth"
  | "cardAppearance"
  | "buttonAppearance"
  | "buttonRadius"
  | "buttonIntensity"
  | "shadowLevel"
  | "shadowStrength"
  | "chartStyle"
  | "inputStyle"
  | "dropdownStyle"
  | "tableStyle"
  | "checkboxStyle"
  | "toggleStyle"
  | "modalStyle"
  | "tooltipStyle"
  | "dividerStyle"
  | "backgroundCardColor"
  | "backgroundCardDensity"
  | "cardColor"
  | "cardDensity"
  | "buttonColor"
  | "buttonDensity"
  | "iconColor"
  | "iconDensity"
>;

function extractCompDraft(s: StudioSettings): CompDraft {
  return {
    accentId: s.accentId,
    customAccentColor: s.customAccentColor,
    cardRadius: s.cardRadius,
    cardBorderColor: s.cardBorderColor,
    cardBorderWidth: s.cardBorderWidth,
    cardBorderOpacity: s.cardBorderOpacity,
    cardDepth: s.cardDepth,
    cardAppearance: s.cardAppearance,
    buttonAppearance: s.buttonAppearance,
    buttonRadius: s.buttonRadius,
    buttonIntensity: s.buttonIntensity,
    shadowLevel: s.shadowLevel,
    shadowStrength: s.shadowStrength,
    chartStyle: s.chartStyle,
    inputStyle: s.inputStyle,
    dropdownStyle: s.dropdownStyle,
    tableStyle: s.tableStyle,
    checkboxStyle: s.checkboxStyle,
    toggleStyle: s.toggleStyle,
    modalStyle: s.modalStyle,
    tooltipStyle: s.tooltipStyle,
    dividerStyle: s.dividerStyle,
    backgroundCardColor: s.backgroundCardColor,
    backgroundCardDensity: s.backgroundCardDensity,
    cardColor: s.cardColor,
    cardDensity: s.cardDensity,
    buttonColor: s.buttonColor,
    buttonDensity: s.buttonDensity,
    iconColor: s.iconColor,
    iconDensity: s.iconDensity,
  };
}

function getContrastInk(hex: string): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#161412" : "#ffffff";
}

export function ComponentStylingPanel() {
  const { settings, updateSettings, pushToast } = useStudio();

  const savedDraft = useMemo(() => extractCompDraft(settings), [settings]);
  const [draft, setDraft] = useState<CompDraft>(() => extractCompDraft(settings));
  const [prevSavedKey, setPrevSavedKey] = useState(() =>
    JSON.stringify(extractCompDraft(settings))
  );
  const [sampleChecked, setSampleChecked] = useState(true);
  const [sampleToggled, setSampleToggled] = useState(true);

  const currentSavedKey = JSON.stringify(savedDraft);
  if (currentSavedKey !== prevSavedKey) {
    setPrevSavedKey(currentSavedKey);
    setDraft(savedDraft);
  }

  const hasChanges = JSON.stringify(draft) !== currentSavedKey;

  const isDarkSurface =
    Boolean(UI_THEME_MAP[settings.uiTheme]?.isDark) ||
    settings.themeMode === "dark";

  const activeAccent =
    draft.customAccentColor ||
    ACCENT_THEMES[draft.accentId]?.accent ||
    "#eb5f42";
  const activeAccentDeep =
    draft.customAccentColor ||
    ACCENT_THEMES[draft.accentId]?.accentDeep ||
    "#b63c23";

  const handleSave = () => {
    updateSettings(draft);
    pushToast(
      "Component styling saved",
      "Applied card, border, button and shadow settings."
    );
  };

  const handleDiscard = () => {
    setDraft(savedDraft);
  };

  const handleReset = () => {
    setDraft({
      accentId: "ember",
      customAccentColor: "",
      cardRadius: 30,
      cardBorderColor: "",
      cardBorderWidth: 1,
      cardBorderOpacity: 62,
      cardDepth: 52,
      cardAppearance: "elevated",
      buttonAppearance: "solid",
      buttonRadius: 32,
      buttonIntensity: 85,
      shadowLevel: "subtle",
      shadowStrength: 42,
      chartStyle: "striped",
      inputStyle: "default",
      dropdownStyle: "default",
      tableStyle: "default",
      checkboxStyle: "rounded",
      toggleStyle: "default",
      modalStyle: "rounded",
      tooltipStyle: "dark",
      dividerStyle: "subtle",
      backgroundCardColor: "",
      backgroundCardDensity: 85,
      cardColor: "",
      cardDensity: 85,
      buttonColor: "",
      buttonDensity: 100,
      iconColor: "",
      iconDensity: 100,
    });
  };

  const previewBtnRadius =
    draft.buttonRadius >= 28 ? "9999px" : `${draft.buttonRadius}px`;
  const resolvedBtnColor = draft.buttonColor || activeAccent;
  const resolvedBtnInk = draft.buttonColor
    ? getContrastInk(draft.buttonColor)
    : "#ffffff";

  const previewPrimaryBtnStyle: React.CSSProperties =
    draft.buttonAppearance === "outline"
      ? {
          borderRadius: previewBtnRadius,
          background: "transparent",
          color: resolvedBtnColor,
          border: `1.5px solid color-mix(in srgb, ${resolvedBtnColor} ${draft.buttonIntensity}%, transparent)`,
        }
      : draft.buttonAppearance === "soft"
        ? {
            borderRadius: previewBtnRadius,
            background: `color-mix(in srgb, ${resolvedBtnColor} ${Math.round(draft.buttonIntensity * 0.28)}%, rgba(255,255,255,0.75))`,
            color: activeAccentDeep,
            border: `1px solid color-mix(in srgb, ${resolvedBtnColor} ${Math.round(draft.buttonIntensity * 0.42)}%, transparent)`,
          }
        : {
            borderRadius: previewBtnRadius,
            background: `color-mix(in srgb, ${resolvedBtnColor} ${Math.round(draft.buttonDensity)}%, transparent)`,
            color: resolvedBtnInk,
            opacity: 0.45 + (draft.buttonIntensity / 100) * 0.55,
            border: `1px solid color-mix(in srgb, ${resolvedBtnColor} 55%, rgba(255,255,255,0.35))`,
          };

  const previewCardBg = draft.cardColor
    ? `color-mix(in srgb, ${draft.cardColor} ${draft.cardDensity}%, transparent)`
    : isDarkSurface
      ? `rgba(28, 25, 24, ${(0.55 + (draft.cardDensity / 100) * 0.35).toFixed(2)})`
      : `linear-gradient(155deg, color-mix(in srgb, ${activeAccent} ${Math.round(4 + (draft.cardDepth / 100) * 8)}%, rgba(255, 250, 248, ${(0.45 + (draft.cardDensity / 100) * 0.42).toFixed(2)})), rgba(255, 236, 228, ${(0.3 + (draft.cardDensity / 100) * 0.35).toFixed(2)}))`;

  const previewBorderColor = draft.cardBorderColor
    ? `color-mix(in srgb, ${draft.cardBorderColor} ${draft.cardBorderOpacity}%, transparent)`
    : draft.cardAppearance === "bordered"
      ? `color-mix(in srgb, var(--ink) ${Math.round(draft.cardBorderOpacity * 0.36)}%, rgba(255,255,255,${(draft.cardBorderOpacity / 100).toFixed(2)}))`
      : `rgba(255, 255, 255, ${(draft.cardBorderOpacity / 100).toFixed(2)})`;

  const previewStageBg = draft.backgroundCardColor
    ? `color-mix(in srgb, ${draft.backgroundCardColor} ${draft.backgroundCardDensity}%, transparent)`
    : isDarkSurface
      ? "rgba(18, 16, 15, 0.56)"
      : `rgba(255, 246, 242, ${(draft.backgroundCardDensity / 100) * 0.52})`;

  const previewDividerColor =
    draft.dividerStyle === "none"
      ? "transparent"
      : draft.dividerStyle === "visible"
        ? "rgba(40, 24, 20, 0.28)"
        : "rgba(40, 24, 20, 0.12)";

  const componentColorControls: ColorDensityConfig[] = [
    {
      id: "background-card",
      label: "Background card color",
      subtitle: "Outer stage tint & density",
      color: draft.backgroundCardColor,
      setColor: (backgroundCardColor) =>
        setDraft((prev) => ({ ...prev, backgroundCardColor })),
      density: draft.backgroundCardDensity,
      setDensity: (backgroundCardDensity) =>
        setDraft((prev) => ({ ...prev, backgroundCardDensity })),
      defaultDensity: 85,
      swatches: ["#fff6f2", "#f5f5f3", "#e6ebf2", "#efe9f7", "#12162c", "#2d2019"],
    },
    {
      id: "card",
      label: "Cards color",
      subtitle: "Inner cards tint & density",
      color: draft.cardColor,
      setColor: (cardColor) => setDraft((prev) => ({ ...prev, cardColor })),
      density: draft.cardDensity,
      setDensity: (cardDensity) =>
        setDraft((prev) => ({ ...prev, cardDensity })),
      defaultDensity: 85,
      swatches: ["#ffffff", "#f7e6df", "#e6ebf2", "#efe9f7", "#1f2437", "#eb5f42"],
    },
    {
      id: "button",
      label: "Button color",
      subtitle: "Action pills & primary controls",
      color: draft.buttonColor,
      setColor: (buttonColor) => setDraft((prev) => ({ ...prev, buttonColor })),
      density: draft.buttonDensity,
      setDensity: (buttonDensity) =>
        setDraft((prev) => ({ ...prev, buttonDensity })),
      defaultDensity: 100,
      swatches: ["#171513", "#eb5f42", "#27b880", "#3d84f5", "#8b62f5", "#9b2343"],
    },
    {
      id: "icon",
      label: "Icon color",
      subtitle: "Navigation & widget icons",
      color: draft.iconColor,
      setColor: (iconColor) => setDraft((prev) => ({ ...prev, iconColor })),
      density: draft.iconDensity,
      setDensity: (iconDensity) =>
        setDraft((prev) => ({ ...prev, iconDensity })),
      defaultDensity: 100,
      swatches: ["#161412", "#eb5f42", "#27b880", "#3d84f5", "#8b62f5", "#ffffff"],
    },
    {
      id: "border",
      label: "Border color",
      subtitle: "Stage, cards & inset outlines",
      color: draft.cardBorderColor,
      setColor: (cardBorderColor) =>
        setDraft((prev) => ({ ...prev, cardBorderColor })),
      density: draft.cardBorderOpacity,
      setDensity: (cardBorderOpacity) =>
        setDraft((prev) => ({ ...prev, cardBorderOpacity })),
      defaultDensity: 62,
      swatches: ["#ffffff", "#e5d5c8", "#161412", "#eb5f42", "#3d84f5", "#8b62f5"],
    },
  ];

  const resolvedIconColor = draft.iconColor || "var(--ink)";

  const previewContent = (
    <>
      <PreviewSaveBar
        title="Component Styling Previewer"
        hasChanges={hasChanges}
        onSave={handleSave}
        onDiscard={handleDiscard}
        onReset={handleReset}
        confirmTitle="Save component styling?"
        confirmDescription="Card borders, corner radius, button styles, shadows, and colours will be saved and applied live everywhere."
        confirmLabel="Save & Apply"
        confirmDetails={[
          `Card: ${draft.cardAppearance}`,
          `Radius: ${draft.cardRadius}px`,
          `Border: ${draft.cardBorderWidth}px (${draft.cardBorderOpacity}%)`,
          `Buttons: ${draft.buttonAppearance}`,
          `Shadow: ${draft.shadowStrength}%`,
        ]}
      />

      <div
        data-preview-scope="true"
        className="relative overflow-hidden rounded-[20px] border border-white/40 p-3.5"
      >
        {/* Studio wallpaper behind preview */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={settings.backgroundImage || "/images/room-backdrop.jpg"}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ filter: "brightness(0.9) saturate(1.1)" }}
        />

        {/* Outer frosted stage frame */}
        <div
          className="relative z-10 rounded-[18px] border border-white/50 p-3.5 backdrop-blur-xl transition-all"
          style={{ background: previewStageBg }}
        >
          {/* Preview Card */}
          <div
            className="mx-auto max-w-[660px] p-4 backdrop-blur-lg transition-all"
              style={{
                background: previewCardBg,
                borderRadius: `${draft.cardRadius}px`,
                border: `${draft.cardBorderWidth}px solid ${previewBorderColor}`,
                boxShadow: computeCardShadowCss(
                  draft.cardAppearance,
                  draft.shadowStrength
                ),
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full"
                    style={{
                      background: `color-mix(in srgb, ${activeAccent} 18%, rgba(255,255,255,0.65))`,
                    }}
                  >
                    <Sparkles
                      className="h-4 w-4"
                      data-no-icon-override="true"
                      style={{
                        color: draft.iconColor || activeAccent,
                        opacity: draft.iconDensity / 100,
                      }}
                    />
                  </span>
                  <div>
                    <div className="text-[15px] font-semibold text-[var(--ink)]">
                      Sample Card Surface
                    </div>
                    <div className="text-[11.5px] text-[var(--muted)]">
                      Radius {draft.cardRadius}px · Border {draft.cardBorderWidth}px ({draft.cardBorderOpacity}%) · Shadow {draft.shadowStrength}%
                    </div>
                  </div>
                </div>

                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    background:
                      draft.tooltipStyle === "dark"
                        ? "#171513"
                        : "rgba(255,255,255,0.92)",
                    color: draft.tooltipStyle === "dark" ? "#ffffff" : "#161412",
                  }}
                >
                  {draft.tooltipStyle === "dark" ? "Dark Tooltip" : "Light Tooltip"}
                </span>
              </div>

              <div
                className="my-4 h-px w-full transition-colors"
                style={{ backgroundColor: previewDividerColor }}
              />

              {/* Inputs & Mini Bar Preview */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  defaultValue="Studio Search..."
                  aria-label="Sample input"
                  className="px-3 py-2 text-[12.5px] text-[var(--ink)] outline-none"
                  style={{
                    borderRadius: previewBtnRadius,
                    background:
                      draft.inputStyle === "outlined"
                        ? "transparent"
                        : draft.inputStyle === "filled"
                          ? "rgba(40,24,20,0.09)"
                          : "rgba(255,255,255,0.65)",
                    border:
                      draft.inputStyle === "filled"
                        ? "1px solid transparent"
                        : draft.inputStyle === "outlined"
                          ? "1.5px solid var(--line-2)"
                          : "1px solid rgba(255,255,255,0.65)",
                  }}
                />
                <select
                  aria-label="Sample dropdown"
                  defaultValue="6m"
                  className="px-3 py-2 text-[12.5px] text-[var(--ink)] outline-none"
                  style={{
                    borderRadius: previewBtnRadius,
                    background:
                      draft.dropdownStyle === "outlined"
                        ? "transparent"
                        : draft.dropdownStyle === "filled"
                          ? "rgba(40,24,20,0.09)"
                          : "rgba(255,255,255,0.65)",
                    border:
                      draft.dropdownStyle === "filled"
                        ? "1px solid transparent"
                        : draft.dropdownStyle === "outlined"
                          ? "1.5px solid var(--line-2)"
                          : "1px solid rgba(255,255,255,0.65)",
                  }}
                >
                  <option value="6m">Last 6 months</option>
                  <option value="12m">Last 12 months</option>
                </select>

                {/* Striped vs Solid Chart Preview */}
                <div className="flex items-end gap-1.5 rounded-[12px] bg-white/35 px-3 py-2">
                  {[38, 64, 52, 86, 72].map((h, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-[4px]"
                      style={{
                        height: `${Math.round(h * 0.28)}px`,
                        backgroundColor: activeAccent,
                        backgroundImage:
                          draft.chartStyle === "striped"
                            ? "repeating-linear-gradient(-45deg, rgba(255,255,255,0.36) 0px, rgba(255,255,255,0.36) 2px, transparent 2px, transparent 7px)"
                            : undefined,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Buttons + Checkbox + Toggle */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-no-btn-override="true"
                    className="cursor-default px-4 py-1.5 text-[12px] font-semibold shadow-xs transition-all"
                    style={previewPrimaryBtnStyle}
                  >
                    Primary ({draft.buttonAppearance})
                  </button>
                  <button
                    type="button"
                    data-no-btn-override="true"
                    className="glass-pill cursor-default px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] transition-all"
                    style={{ borderRadius: previewBtnRadius }}
                  >
                    Secondary
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    data-no-btn-override="true"
                    onClick={() => setSampleChecked((v) => !v)}
                    aria-label="Sample checkbox"
                    className={cn(
                      "flex h-5 w-5 cursor-pointer items-center justify-center border transition-all",
                      draft.checkboxStyle === "rounded" ? "rounded-[6px]" : "rounded-[2px]"
                    )}
                    style={{
                      backgroundColor: sampleChecked ? activeAccent : "rgba(255,255,255,0.65)",
                      borderColor: sampleChecked ? activeAccent : "var(--line-2)",
                      color: "#ffffff",
                    }}
                  >
                    {sampleChecked && <Check className="h-3 w-3" data-no-icon-override="true" />}
                  </button>

                  <button
                    type="button"
                    data-no-btn-override="true"
                    onClick={() => setSampleToggled((v) => !v)}
                    aria-label="Sample toggle"
                    className={cn(
                      "relative cursor-pointer rounded-full p-0.5 transition-colors",
                      draft.toggleStyle === "compact" ? "h-5 w-9" : "h-6 w-11"
                    )}
                    style={{
                      backgroundColor: sampleToggled
                        ? activeAccent
                        : "rgba(40,24,20,0.18)",
                    }}
                  >
                    <span
                      className={cn(
                        "block rounded-full bg-white shadow-sm transition-transform",
                        draft.toggleStyle === "compact" ? "h-4 w-4" : "h-5 w-5",
                        sampleToggled
                          ? draft.toggleStyle === "compact"
                            ? "translate-x-4"
                            : "translate-x-5"
                          : "translate-x-0"
                      )}
                    />
                  </button>

                  <span
                    className="text-[11px] font-medium"
                    style={{
                      color: resolvedIconColor,
                      opacity: draft.iconDensity / 100,
                    }}
                  >
                    Interactive
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
  );

  return (
    <PreviewSplitLayout preview={previewContent}>
      {/* 2. CUSTOM BARS FOR CARD, BORDER, BUTTON & SHADOW */}
      <section className="glass-card divide-y divide-[var(--line)] p-6">
        {/* Card Appearance + Surface Depth Custom Bar */}
        <div className="space-y-4 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Card Appearance
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Pick a base preset or drag the depth custom bar ({draft.cardDepth}%)
              </div>
            </div>
            <PremiumDropdown<"flat" | "bordered" | "elevated">
              size="sm"
              value={draft.cardAppearance}
              onChange={(cardAppearance) =>
                setDraft((prev) => ({
                  ...prev,
                  cardAppearance,
                  cardDepth:
                    cardAppearance === "flat"
                      ? 12
                      : cardAppearance === "bordered"
                        ? 34
                        : 58,
                  cardBorderWidth:
                    cardAppearance === "flat"
                      ? 0
                      : cardAppearance === "bordered"
                        ? 1.5
                        : 1,
                  cardBorderOpacity:
                    cardAppearance === "bordered" ? 85 : prev.cardBorderOpacity,
                  shadowStrength:
                    cardAppearance === "flat"
                      ? 0
                      : cardAppearance === "bordered"
                        ? 14
                        : 46,
                }))
              }
              options={[
                { value: "flat", label: "Flat" },
                { value: "bordered", label: "Bordered" },
                { value: "elevated", label: "Elevated" },
              ]}
            />
          </div>

          <CustomRangeSlider
            label="Custom card depth & surface elevation"
            valueLabel={`${draft.cardDepth}%`}
            value={draft.cardDepth}
            min={0}
            max={100}
            onChange={(cardDepth) => setDraft((prev) => ({ ...prev, cardDepth }))}
            accentColor={activeAccent}
          />
        </div>

        {/* Card Border Thickness, Opacity & Radius Custom Bars */}
        <div className="space-y-4 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Card Border &amp; Corner Radius
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Adjust corner roundness, border thickness &amp; border opacity freely
              </div>
            </div>
            <PremiumDropdown<"0" | "10" | "18" | "30">
              size="sm"
              value={
                [0, 10, 18, 30].includes(draft.cardRadius)
                  ? (String(draft.cardRadius) as "0" | "10" | "18" | "30")
                  : "30"
              }
              onChange={(v) =>
                setDraft((prev) => ({ ...prev, cardRadius: Number(v) }))
              }
              options={[
                { value: "0", label: "Sharp" },
                { value: "10", label: "Small" },
                { value: "18", label: "Medium" },
                { value: "30", label: "Rounded" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <CustomRangeSlider
              label="Card corner radius"
              valueLabel={`${draft.cardRadius}px`}
              value={draft.cardRadius}
              min={0}
              max={36}
              onChange={(cardRadius) =>
                setDraft((prev) => ({ ...prev, cardRadius }))
              }
              accentColor={activeAccent}
            />
            <CustomRangeSlider
              label="Card border thickness"
              valueLabel={`${draft.cardBorderWidth}px`}
              value={draft.cardBorderWidth}
              min={0}
              max={3}
              step={0.5}
              onChange={(cardBorderWidth) =>
                setDraft((prev) => ({ ...prev, cardBorderWidth }))
              }
              accentColor={activeAccent}
            />
            <CustomRangeSlider
              label="Card border opacity"
              valueLabel={`${draft.cardBorderOpacity}%`}
              value={draft.cardBorderOpacity}
              min={0}
              max={100}
              onChange={(cardBorderOpacity) =>
                setDraft((prev) => ({ ...prev, cardBorderOpacity }))
              }
              accentColor={activeAccent}
            />
          </div>
        </div>

        {/* Button Appearance + Custom Bars */}
        <div className="space-y-4 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Button Appearance
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Solid, Outline, or Soft preset + custom fill intensity and roundness
              </div>
            </div>
            <PremiumDropdown<"solid" | "outline" | "soft">
              size="sm"
              value={draft.buttonAppearance}
              onChange={(buttonAppearance) =>
                setDraft((prev) => ({ ...prev, buttonAppearance }))
              }
              options={[
                { value: "solid", label: "Solid" },
                { value: "outline", label: "Outline" },
                { value: "soft", label: "Soft" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <CustomRangeSlider
              label="Button intensity / fill weight"
              valueLabel={`${draft.buttonIntensity}%`}
              value={draft.buttonIntensity}
              min={15}
              max={100}
              onChange={(buttonIntensity) =>
                setDraft((prev) => ({ ...prev, buttonIntensity }))
              }
              accentColor={activeAccent}
            />
            <CustomRangeSlider
              label="Button corner radius"
              valueLabel={
                draft.buttonRadius >= 28 ? "Pill" : `${draft.buttonRadius}px`
              }
              value={draft.buttonRadius}
              min={4}
              max={32}
              onChange={(buttonRadius) =>
                setDraft((prev) => ({ ...prev, buttonRadius }))
              }
              accentColor={activeAccent}
            />
          </div>
        </div>

        {/* Shadow Settings + Custom Strength Bar */}
        <div className="space-y-4 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Shadow Settings
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Choose a preset or fine-tune shadow spread &amp; opacity ({draft.shadowStrength}%)
              </div>
            </div>
            <PremiumDropdown<"none" | "subtle" | "medium">
              size="sm"
              value={draft.shadowLevel}
              onChange={(shadowLevel) =>
                setDraft((prev) => ({
                  ...prev,
                  shadowLevel,
                  shadowStrength:
                    shadowLevel === "none"
                      ? 0
                      : shadowLevel === "medium"
                        ? 80
                        : 42,
                }))
              }
              options={[
                { value: "none", label: "No Shadow" },
                { value: "subtle", label: "Subtle" },
                { value: "medium", label: "Medium" },
              ]}
            />
          </div>

          <CustomRangeSlider
            label="Custom shadow strength"
            valueLabel={`${draft.shadowStrength}%`}
            value={draft.shadowStrength}
            min={0}
            max={100}
            onChange={(shadowStrength) =>
              setDraft((prev) => ({ ...prev, shadowStrength }))
            }
            accentColor={activeAccent}
          />
        </div>
      </section>

      {/* 3. ACCENT COLOR */}
      <section className="glass-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-[18px] font-semibold text-[var(--ink)]">
              Accent Color
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              Select a studio preset or pick any custom HEX accent colour
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ACCENT_ORDER.map((id: AccentId) => {
              const theme = ACCENT_THEMES[id];
              const active = !draft.customAccentColor && draft.accentId === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-no-btn-override="true"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      accentId: id,
                      customAccentColor: "",
                    }))
                  }
                  title={theme.label}
                  className={cn(
                    "flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-transform hover:scale-105",
                    active
                      ? "border-[var(--ink)] bg-white text-[#161412] shadow-xs"
                      : "border-white/50 bg-white/45 text-[var(--ink)]"
                  )}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: theme.swatch }}
                  />
                  <span>{theme.label}</span>
                </button>
              );
            })}

            <label className="relative flex cursor-pointer items-center gap-1.5 overflow-hidden rounded-full border border-[var(--line-2)] bg-white/85 px-3 py-1 text-[11.5px] font-medium text-[#161412]">
              <Pipette className="pointer-events-none h-3 w-3" />
              <span className="pointer-events-none">
                {draft.customAccentColor || "HEX"}
              </span>
              <input
                type="color"
                value={draft.customAccentColor || "#eb5f42"}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    customAccentColor: e.target.value,
                  }))
                }
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Custom HEX accent color"
              />
            </label>
          </div>
        </div>
      </section>

      {/* 4. GRANULAR UI COMPONENT STYLES */}
      <section className="glass-card divide-y divide-[var(--line)] p-6">
        <div className="pb-4">
          <h2 className="text-[18px] font-semibold text-[var(--ink)]">
            UI Component Styles
          </h2>
          <p className="text-[12px] text-[var(--muted)]">
            Customize inputs, dropdowns, tables, charts, modals &amp; dividers
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <span className="text-[13.5px] font-semibold text-[var(--ink)]">
            Revenue Bar Style
          </span>
          <PremiumDropdown<"striped" | "solid">
            size="sm"
            value={draft.chartStyle}
            onChange={(chartStyle) => setDraft((prev) => ({ ...prev, chartStyle }))}
            options={[
              { value: "striped", label: "Striped" },
              { value: "solid", label: "Solid" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <span className="text-[13.5px] font-semibold text-[var(--ink)]">
            Input Field Style
          </span>
          <PremiumDropdown<"default" | "outlined" | "filled">
            size="sm"
            value={draft.inputStyle}
            onChange={(inputStyle) => setDraft((prev) => ({ ...prev, inputStyle }))}
            options={[
              { value: "default", label: "Default" },
              { value: "outlined", label: "Outlined" },
              { value: "filled", label: "Filled" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <span className="text-[13.5px] font-semibold text-[var(--ink)]">
            Dropdown Style
          </span>
          <PremiumDropdown<"default" | "outlined" | "filled">
            size="sm"
            value={draft.dropdownStyle}
            onChange={(dropdownStyle) =>
              setDraft((prev) => ({ ...prev, dropdownStyle }))
            }
            options={[
              { value: "default", label: "Default" },
              { value: "outlined", label: "Outlined" },
              { value: "filled", label: "Filled" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <span className="text-[13.5px] font-semibold text-[var(--ink)]">
            Table Style
          </span>
          <PremiumDropdown<"default" | "bordered" | "minimal">
            size="sm"
            value={draft.tableStyle}
            onChange={(tableStyle) => setDraft((prev) => ({ ...prev, tableStyle }))}
            options={[
              { value: "default", label: "Default" },
              { value: "bordered", label: "Bordered" },
              { value: "minimal", label: "Minimal" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <span className="text-[13.5px] font-semibold text-[var(--ink)]">
            Checkbox &amp; Toggle Style
          </span>
          <div className="flex flex-wrap gap-2">
            <PremiumDropdown<"square" | "rounded">
              size="sm"
              value={draft.checkboxStyle}
              onChange={(checkboxStyle) =>
                setDraft((prev) => ({ ...prev, checkboxStyle }))
              }
              options={[
                { value: "square", label: "Square Check" },
                { value: "rounded", label: "Rounded Check" },
              ]}
            />
            <PremiumDropdown<"default" | "compact">
              size="sm"
              value={draft.toggleStyle}
              onChange={(toggleStyle) =>
                setDraft((prev) => ({ ...prev, toggleStyle }))
              }
              options={[
                { value: "default", label: "Default Toggle" },
                { value: "compact", label: "Compact Toggle" },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <span className="text-[13.5px] font-semibold text-[var(--ink)]">
            Modal &amp; Tooltip Style
          </span>
          <div className="flex flex-wrap gap-2">
            <PremiumDropdown<"standard" | "rounded">
              size="sm"
              value={draft.modalStyle}
              onChange={(modalStyle) => setDraft((prev) => ({ ...prev, modalStyle }))}
              options={[
                { value: "standard", label: "Standard Modal" },
                { value: "rounded", label: "Rounded Modal" },
              ]}
            />
            <PremiumDropdown<"light" | "dark">
              size="sm"
              value={draft.tooltipStyle}
              onChange={(tooltipStyle) =>
                setDraft((prev) => ({ ...prev, tooltipStyle }))
              }
              options={[
                { value: "light", label: "Light Tooltip" },
                { value: "dark", label: "Dark Tooltip" },
              ]}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
          <span className="text-[13.5px] font-semibold text-[var(--ink)]">
            Divider Style
          </span>
          <PremiumDropdown<"none" | "subtle" | "visible">
            size="sm"
            value={draft.dividerStyle}
            onChange={(dividerStyle) =>
              setDraft((prev) => ({ ...prev, dividerStyle }))
            }
            options={[
              { value: "none", label: "None" },
              { value: "subtle", label: "Subtle" },
              { value: "visible", label: "Visible" },
            ]}
          />
        </div>
      </section>

      {/* 5. COMPONENT COLOURS & DENSITY */}
      <section className="glass-card p-6">
        <div className="mb-4">
          <h2 className="text-[18px] font-semibold text-[var(--ink)]">
            Component colours &amp; density
          </h2>
          <p className="text-[12px] text-[var(--muted)]">
            Adjust Background card, Cards, Button, Icon and Border colours individually in preview
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {componentColorControls.map((ctrl) => (
            <ColorDensityCard key={ctrl.id} ctrl={ctrl} />
          ))}
        </div>
      </section>
    </PreviewSplitLayout>
  );
}
