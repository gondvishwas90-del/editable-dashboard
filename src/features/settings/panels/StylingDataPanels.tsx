"use client";

import React, { useRef } from "react";
import { Check, ImagePlus, Pipette, RotateCcw } from "lucide-react";
import {
  ACCENT_ORDER,
  ACCENT_THEMES,
  BACKGROUND_PRESETS,
} from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import {
  ColorDensityCard,
  type ColorDensityConfig,
  ToggleSwitch,
  sliderTrackBg,
} from "../SettingsControls";

export function TypographyPanel() {
  const { settings, updateSettings, setTextColor, setTextDensity } = useStudio();

  const textColorControl: ColorDensityConfig = {
    id: "text",
    label: "Text color",
    subtitle: "Headings, labels and body text ink across the workspace",
    color: settings.textColor,
    setColor: setTextColor,
    density: settings.textDensity,
    setDensity: setTextDensity,
    defaultDensity: 100,
    swatches: ["#161412", "#2b303f", "#4a221b", "#1c382c", "#8b62f5", "#f4f7ff"],
  };

  return (
    <div className="space-y-5">
      <section className="glass-card divide-y divide-[var(--line)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Font Family
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Primary typeface used across cards, labels and tables
            </div>
          </div>
          <SegmentedControl<"inter" | "roboto" | "system">
            size="sm"
            value={settings.bodyFont}
            onChange={(bodyFont) => updateSettings({ bodyFont })}
            options={[
              { value: "inter", label: "Inter" },
              { value: "roboto", label: "Roboto" },
              { value: "system", label: "System Default" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Font Size
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Base size before scaling ({settings.baseFontSize}px)
            </div>
          </div>
          <SegmentedControl<"13" | "14" | "15">
            size="sm"
            value={String(settings.baseFontSize) as "13" | "14" | "15"}
            onChange={(v) =>
              updateSettings({ baseFontSize: Number(v) as 13 | 14 | 15 })
            }
            options={[
              { value: "13", label: "Small" },
              { value: "14", label: "Medium" },
              { value: "15", label: "Large" },
            ]}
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
            value={settings.fontWeight}
            onChange={(fontWeight) => updateSettings({ fontWeight })}
            options={[
              { value: "regular", label: "Regular" },
              { value: "medium", label: "Medium" },
              { value: "bold", label: "Bold" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Text Scaling
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Zoom overall typography readability ({settings.textScale}%)
            </div>
          </div>
          <SegmentedControl<"90" | "100" | "110" | "120">
            size="sm"
            value={String(settings.textScale) as "90" | "100" | "110" | "120"}
            onChange={(v) =>
              updateSettings({ textScale: Number(v) as 90 | 100 | 110 | 120 })
            }
            options={[
              { value: "90", label: "90%" },
              { value: "100", label: "100%" },
              { value: "110", label: "110%" },
              { value: "120", label: "120%" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Hero serif accent
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Italic display accent used in the hero headline
            </div>
          </div>
          <SegmentedControl<"instrument" | "georgia" | "sans">
            size="sm"
            value={settings.serifAccent}
            onChange={(serifAccent) => updateSettings({ serifAccent })}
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
            checked={settings.tabularNumbers}
            onChange={(tabularNumbers) => updateSettings({ tabularNumbers })}
            label="Tabular numbers"
          />
        </div>
      </section>

      <section className="glass-card p-6">
        <div className="mb-4">
          <h2 className="text-[18px] font-semibold text-[var(--ink)]">
            Text colour &amp; density
          </h2>
          <p className="text-[12px] text-[var(--muted)]">
            Customize global text ink and opacity across headings, labels and controls
          </p>
        </div>
        <ColorDensityCard ctrl={textColorControl} />
      </section>
    </div>
  );
}

export function ComponentStylingPanel() {
  const {
    settings,
    updateSettings,
    setAccentId,
    setCustomAccentColor,
    setBackgroundCardColor,
    setBackgroundCardDensity,
    setCardColor,
    setCardDensity,
    setButtonColor,
    setButtonDensity,
    setIconColor,
    setIconDensity,
  } = useStudio();

  const componentColorControls: ColorDensityConfig[] = [
    {
      id: "background-card",
      label: "Background card color",
      subtitle: "Outer stage tint & density",
      color: settings.backgroundCardColor,
      setColor: setBackgroundCardColor,
      density: settings.backgroundCardDensity,
      setDensity: setBackgroundCardDensity,
      defaultDensity: 85,
      swatches: ["#fff6f2", "#f5f5f3", "#e6ebf2", "#efe9f7", "#12162c", "#2d2019"],
    },
    {
      id: "card",
      label: "Cards color",
      subtitle: "Inner cards tint & density",
      color: settings.cardColor,
      setColor: setCardColor,
      density: settings.cardDensity,
      setDensity: setCardDensity,
      defaultDensity: 85,
      swatches: ["#ffffff", "#f7e6df", "#e6ebf2", "#efe9f7", "#1f2437", "#eb5f42"],
    },
    {
      id: "button",
      label: "Button color",
      subtitle: "Action pills & primary controls",
      color: settings.buttonColor,
      setColor: setButtonColor,
      density: settings.buttonDensity,
      setDensity: setButtonDensity,
      defaultDensity: 100,
      swatches: ["#171513", "#eb5f42", "#27b880", "#3d84f5", "#8b62f5", "#9b2343"],
    },
    {
      id: "icon",
      label: "Icon color",
      subtitle: "Navigation & widget icons",
      color: settings.iconColor,
      setColor: setIconColor,
      density: settings.iconDensity,
      setDensity: setIconDensity,
      defaultDensity: 100,
      swatches: ["#161412", "#eb5f42", "#27b880", "#3d84f5", "#8b62f5", "#ffffff"],
    },
  ];

  return (
    <div className="space-y-5">
      {/* Accent Color Presets + Custom HEX */}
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
            {ACCENT_ORDER.map((id) => {
              const theme = ACCENT_THEMES[id];
              const active = !settings.customAccentColor && settings.accentId === id;
              return (
                <button
                  key={id}
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => setAccentId(id)}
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
                {settings.customAccentColor || "HEX"}
              </span>
              <input
                type="color"
                value={settings.customAccentColor || "#eb5f42"}
                onChange={(e) => setCustomAccentColor(e.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Custom HEX accent color"
              />
            </label>
          </div>
        </div>
      </section>

      {/* Cards, Buttons, Radius & Shadows */}
      <section className="glass-card divide-y divide-[var(--line)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Border Radius
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Sharp, Small, Medium, or Rounded card corners ({settings.cardRadius}px)
            </div>
          </div>
          <SegmentedControl<"0" | "10" | "18" | "30">
            size="sm"
            value={String(settings.cardRadius) as "0" | "10" | "18" | "30"}
            onChange={(v) =>
              updateSettings({ cardRadius: Number(v) as 0 | 10 | 18 | 30 })
            }
            options={[
              { value: "0", label: "Sharp" },
              { value: "10", label: "Small" },
              { value: "18", label: "Medium" },
              { value: "30", label: "Rounded" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Card Appearance
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Flat Cards, Bordered Cards, or Elevated Cards
            </div>
          </div>
          <SegmentedControl<"flat" | "bordered" | "elevated">
            size="sm"
            value={settings.cardAppearance}
            onChange={(cardAppearance) => updateSettings({ cardAppearance })}
            options={[
              { value: "flat", label: "Flat" },
              { value: "bordered", label: "Bordered" },
              { value: "elevated", label: "Elevated" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Button Appearance
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Solid Buttons, Outline Buttons, or Soft Buttons
            </div>
          </div>
          <SegmentedControl<"solid" | "outline" | "soft">
            size="sm"
            value={settings.buttonAppearance}
            onChange={(buttonAppearance) => updateSettings({ buttonAppearance })}
            options={[
              { value: "solid", label: "Solid" },
              { value: "outline", label: "Outline" },
              { value: "soft", label: "Soft" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Shadow Settings
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Depth shadow intensity behind cards
            </div>
          </div>
          <SegmentedControl<"none" | "subtle" | "medium">
            size="sm"
            value={settings.shadowLevel}
            onChange={(shadowLevel) => updateSettings({ shadowLevel })}
            options={[
              { value: "none", label: "No Shadow" },
              { value: "subtle", label: "Subtle" },
              { value: "medium", label: "Medium" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Revenue bar style
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Diagonal striped or solid profit bars on the Revenue chart
            </div>
          </div>
          <SegmentedControl<"striped" | "solid">
            size="sm"
            value={settings.chartStyle}
            onChange={(chartStyle) => updateSettings({ chartStyle })}
            options={[
              { value: "striped", label: "Striped" },
              { value: "solid", label: "Solid" },
            ]}
          />
        </div>
      </section>

      {/* Granular UI Component Styles */}
      <section className="glass-card divide-y divide-[var(--line)] p-6">
        <div className="pb-4">
          <h2 className="text-[18px] font-semibold text-[var(--ink)]">
            UI Component Styles
          </h2>
          <p className="text-[12px] text-[var(--muted)]">
            Consistent styling across inputs, dropdowns, tables, modals &amp; dividers
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <span className="text-[13.5px] font-semibold text-[var(--ink)]">
            Input Field Style
          </span>
          <SegmentedControl<"default" | "outlined" | "filled">
            size="sm"
            value={settings.inputStyle}
            onChange={(inputStyle) => updateSettings({ inputStyle })}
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
          <SegmentedControl<"default" | "outlined" | "filled">
            size="sm"
            value={settings.dropdownStyle}
            onChange={(dropdownStyle) => updateSettings({ dropdownStyle })}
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
          <SegmentedControl<"default" | "bordered" | "minimal">
            size="sm"
            value={settings.tableStyle}
            onChange={(tableStyle) => updateSettings({ tableStyle })}
            options={[
              { value: "default", label: "Default" },
              { value: "bordered", label: "Bordered" },
              { value: "minimal", label: "Minimal" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-center gap-2.5">
            <span
              className="studio-check flex h-5 w-5 items-center justify-center rounded-full text-white"
              style={{ backgroundColor: "var(--accent)" }}
              aria-hidden="true"
            >
              <Check className="h-3 w-3" />
            </span>
            <span className="text-[13.5px] font-semibold text-[var(--ink)]">
              Checkbox &amp; Toggle Style
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <SegmentedControl<"square" | "rounded">
              size="sm"
              value={settings.checkboxStyle}
              onChange={(checkboxStyle) => updateSettings({ checkboxStyle })}
              options={[
                { value: "square", label: "Square Check" },
                { value: "rounded", label: "Rounded Check" },
              ]}
            />
            <SegmentedControl<"default" | "compact">
              size="sm"
              value={settings.toggleStyle}
              onChange={(toggleStyle) => updateSettings({ toggleStyle })}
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
            <SegmentedControl<"standard" | "rounded">
              size="sm"
              value={settings.modalStyle}
              onChange={(modalStyle) => updateSettings({ modalStyle })}
              options={[
                { value: "standard", label: "Standard Modal" },
                { value: "rounded", label: "Rounded Modal" },
              ]}
            />
            <SegmentedControl<"light" | "dark">
              size="sm"
              value={settings.tooltipStyle}
              onChange={(tooltipStyle) => updateSettings({ tooltipStyle })}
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
          <SegmentedControl<"none" | "subtle" | "visible">
            size="sm"
            value={settings.dividerStyle}
            onChange={(dividerStyle) => updateSettings({ dividerStyle })}
            options={[
              { value: "none", label: "None" },
              { value: "subtle", label: "Subtle" },
              { value: "visible", label: "Visible" },
            ]}
          />
        </div>
      </section>

      {/* Component Colours & Density */}
      <section className="glass-card p-6">
        <div className="mb-4">
          <h2 className="text-[18px] font-semibold text-[var(--ink)]">
            Component colours &amp; density
          </h2>
          <p className="text-[12px] text-[var(--muted)]">
            Customize Background card, Cards, Button and Icon colours individually
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {componentColorControls.map((ctrl) => (
            <ColorDensityCard key={ctrl.id} ctrl={ctrl} />
          ))}
        </div>
      </section>
    </div>
  );
}

export function BackgroundPanel() {
  const { settings, updateSettings, setBackgroundImage, pushToast } = useStudio();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadBackground = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateSettings({ backgroundMode: "default" });
        setBackgroundImage(reader.result);
        pushToast("Background updated", file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-5">
      <section className="glass-card space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div>
            <div className="text-[15px] font-semibold text-[var(--ink)]">
              Background Mode
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Use default room photos, solid colour, custom HEX, or subtle patterns
            </div>
          </div>

          <SegmentedControl<"default" | "solid" | "custom" | "pattern">
            size="sm"
            value={settings.backgroundMode}
            onChange={(backgroundMode) => updateSettings({ backgroundMode })}
            options={[
              { value: "default", label: "Studio Image" },
              { value: "solid", label: "Solid Color" },
              { value: "custom", label: "Custom HEX" },
              { value: "pattern", label: "Pattern" },
            ]}
          />
        </div>

        {(settings.backgroundMode === "solid" ||
          settings.backgroundMode === "custom" ||
          settings.backgroundMode === "pattern") && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Background Color
              </div>
              <div className="text-[12px] text-[var(--muted)]">
                Base colour behind glass panels ({settings.backgroundColor})
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {["#d9c6b4", "#ede8e2", "#cbd5e1", "#1e293b", "#2a231d", "#f5d8ce"].map(
                (hex) => (
                  <button
                    key={hex}
                    type="button"
                    data-no-btn-override="true"
                    onClick={() => updateSettings({ backgroundColor: hex })}
                    className={cn(
                      "h-7 w-7 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110",
                      settings.backgroundColor.toLowerCase() === hex.toLowerCase() &&
                        "ring-2 ring-[var(--accent)] ring-offset-2"
                    )}
                    style={{ backgroundColor: hex }}
                  />
                )
              )}

              <label className="relative flex h-7 cursor-pointer items-center gap-1.5 overflow-hidden rounded-full border border-[var(--line-2)] bg-white/85 px-3 text-[11.5px] font-medium text-[#161412]">
                <Pipette className="pointer-events-none h-3 w-3" />
                <span className="pointer-events-none">Pick HEX</span>
                <input
                  type="color"
                  value={settings.backgroundColor}
                  onChange={(e) =>
                    updateSettings({
                      backgroundColor: e.target.value,
                      backgroundMode:
                        settings.backgroundMode === "pattern"
                          ? "pattern"
                          : "custom",
                    })
                  }
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </label>
            </div>
          </div>
        )}

        {settings.backgroundMode === "pattern" && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Background Pattern
              </div>
              <div className="text-[12px] text-[var(--muted)]">
                Choose a subtle architectural texture
              </div>
            </div>
            <SegmentedControl<"dots" | "grid" | "diagonal" | "mesh">
              size="sm"
              value={settings.backgroundPattern}
              onChange={(backgroundPattern) => updateSettings({ backgroundPattern })}
              options={[
                { value: "dots", label: "Dots" },
                { value: "grid", label: "Grid" },
                { value: "diagonal", label: "Diagonal" },
                { value: "mesh", label: "Mesh" },
              ]}
            />
          </div>
        )}

        {/* Studio Room Image Presets + Upload */}
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Background image
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Choose a studio room or upload your own photo
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--ink)] hover:bg-white"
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

          <div className="grid grid-cols-2 gap-3 border-b border-[var(--line)] pb-6 sm:grid-cols-3">
            {BACKGROUND_PRESETS.map((preset) => {
              const active =
                settings.backgroundMode === "default" &&
                settings.backgroundImage === preset.url;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => {
                    updateSettings({ backgroundMode: "default" });
                    setBackgroundImage(preset.url);
                    pushToast("Background changed", preset.label);
                  }}
                  className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-[18px] border text-left transition-transform hover:-translate-y-0.5",
                    active
                      ? "border-[var(--accent)] ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-transparent"
                      : "border-white/60"
                  )}
                >
                  <div className="relative h-24 w-full overflow-hidden">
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
                    <span className="absolute inset-x-3 bottom-2 truncate text-[12px] font-semibold text-white">
                      {preset.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 border-b border-[var(--line)] py-5 md:grid-cols-2">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Backdrop brightness
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Ambient room exposure — {settings.backdropBrightness}%
              </div>
              <input
                type="range"
                min={70}
                max={120}
                value={settings.backdropBrightness}
                onChange={(e) =>
                  updateSettings({ backdropBrightness: Number(e.target.value) })
                }
                className="frost-slider mt-3.5"
                style={{
                  background: sliderTrackBg(settings.backdropBrightness, 70, 120),
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Room warmth tone
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Color temperature of the backdrop
                </div>
              </div>
              <SegmentedControl<"warm" | "natural" | "golden">
                size="sm"
                value={settings.backdropTone}
                onChange={(backdropTone) => updateSettings({ backdropTone })}
                options={[
                  { value: "warm", label: "Warm" },
                  { value: "natural", label: "Natural" },
                  { value: "golden", label: "Golden" },
                ]}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-5">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Transparent Sidebar
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Enable frosted-glass translucency on the navigation sidebar
              </div>
            </div>
            <ToggleSwitch
              checked={settings.transparentSidebar}
              onChange={(transparentSidebar) =>
                updateSettings({ transparentSidebar })
              }
              label="Transparent sidebar"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export function TableDataPanel() {
  const { settings, updateTableDisplay, resetTableDisplay } = useStudio();
  const td = settings.tableDisplay;

  const toggleCol = (col: keyof typeof td.visibleColumns) => {
    updateTableDisplay({
      visibleColumns: {
        ...td.visibleColumns,
        [col]: !td.visibleColumns[col],
      },
    });
  };

  return (
    <section className="glass-card divide-y divide-[var(--line)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
        <div>
          <h2 className="text-[18px] font-semibold text-[var(--ink)]">
            Table &amp; Data Display
          </h2>
          <p className="text-[12px] text-[var(--muted)]">
            Applies live to Projects in flight and workspace data tables
          </p>
        </div>
        <button
          type="button"
          onClick={resetTableDisplay}
          className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset table</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Default Rows Per Page
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Maximum rows shown per table view
          </div>
        </div>
        <SegmentedControl<"10" | "25" | "50" | "100">
          size="sm"
          value={String(td.rowsPerPage) as "10" | "25" | "50" | "100"}
          onChange={(v) =>
            updateTableDisplay({ rowsPerPage: Number(v) as 10 | 25 | 50 | 100 })
          }
          options={[
            { value: "10", label: "10" },
            { value: "25", label: "25" },
            { value: "50", label: "50" },
            { value: "100", label: "100" },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Table Row Height
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Vertical spacing of rows
          </div>
        </div>
        <SegmentedControl<"small" | "medium" | "large">
          size="sm"
          value={td.rowHeight}
          onChange={(rowHeight) => updateTableDisplay({ rowHeight })}
          options={[
            { value: "small", label: "Small" },
            { value: "medium", label: "Medium" },
            { value: "large", label: "Large" },
          ]}
        />
      </div>

      <div className="py-5">
        <div className="mb-3">
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Show / Hide Table Columns
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Toggle columns inside Projects in flight
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "client", label: "Client" },
              { key: "status", label: "Status" },
              { key: "progress", label: "Progress" },
              { key: "team", label: "Team Avatars" },
              { key: "due", label: "Due Date" },
            ] as const
          ).map((col) => {
            const active = td.visibleColumns[col.key];
            return (
              <button
                key={col.key}
                type="button"
                data-no-btn-override="true"
                onClick={() => toggleCol(col.key)}
                className={cn(
                  "studio-check flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
                  active
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : "glass-inset text-[var(--muted)]"
                )}
              >
                {active && <Check className="h-3.5 w-3.5" />}
                <span>{col.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Default Sorting &amp; Order
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Choose primary sort column and direction
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl<"due" | "name" | "client" | "progress">
            size="sm"
            value={td.defaultSortColumn}
            onChange={(defaultSortColumn) => updateTableDisplay({ defaultSortColumn })}
            options={[
              { value: "due", label: "Due" },
              { value: "name", label: "Name" },
              { value: "client", label: "Client" },
              { value: "progress", label: "Progress" },
            ]}
          />
          <SegmentedControl<"asc" | "desc">
            size="sm"
            value={td.defaultSortOrder}
            onChange={(defaultSortOrder) => updateTableDisplay({ defaultSortOrder })}
            options={[
              { value: "asc", label: "Asc" },
              { value: "desc", label: "Desc" },
            ]}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Sticky Table Header
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Keep table header visible while scrolling
          </div>
        </div>
        <ToggleSwitch
          checked={td.stickyHeader}
          onChange={(stickyHeader) => updateTableDisplay({ stickyHeader })}
          label="Sticky table header"
        />
      </div>

      <div className="flex items-center justify-between gap-4 pt-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Show Row Numbers
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Display numbered index before each table row
          </div>
        </div>
        <ToggleSwitch
          checked={td.showRowNumbers}
          onChange={(showRowNumbers) => updateTableDisplay({ showRowNumbers })}
          label="Show row numbers"
        />
      </div>
    </section>
  );
}
