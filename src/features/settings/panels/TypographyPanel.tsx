"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Minus, Pipette, Plus, RotateCcw, Search, Type } from "lucide-react";
import { UI_THEME_MAP } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import {
  CURATED_FONT_OPTIONS,
  DEFAULT_TYPOGRAPHY_ROLES,
  TYPOGRAPHY_ROLE_METAS,
  computeTypographyCssVars,
  getFontDisplayLabel,
  loadGoogleFont,
  resolveFontFamilyCss,
} from "@/lib/style-vars";
import type {
  StudioSettings,
  TypographyRoleKey,
  TypographyRolesMap,
  TypographyRoleStyle,
  TypographyRoleTarget,
} from "@/types/dashboard";
import { PremiumDropdown } from "@/components/ui/PremiumDropdown";
import { PreviewSaveBar, PreviewSplitLayout, ToggleSwitch } from "../SettingsControls";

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

const GLOBAL_WEIGHT_NUM: Record<StudioSettings["fontWeight"], number> = {
  light: 300,
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
};

const NUM_TO_GLOBAL_WEIGHT: Array<{
  value: number;
  globalKey: StudioSettings["fontWeight"];
  label: string;
}> = [
  { value: 300, globalKey: "light", label: "Light (300)" },
  { value: 400, globalKey: "regular", label: "Regular (400)" },
  { value: 500, globalKey: "medium", label: "Medium (500)" },
  { value: 600, globalKey: "semibold", label: "SemiBold (600)" },
  { value: 700, globalKey: "bold", label: "Bold (700)" },
  { value: 800, globalKey: "extrabold", label: "ExtraBold (800)" },
];

const SIZE_PRESETS = [
  10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72,
];

function CanvaFontCombobox({
  value,
  onChange,
  allowInherit = false,
  ariaLabel = "Font family",
}: {
  value: string;
  onChange: (font: string) => void;
  allowInherit?: boolean;
  ariaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayLabel = getFontDisplayLabel(value);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CURATED_FONT_OPTIONS;
    return CURATED_FONT_OPTIONS.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.category.toLowerCase().includes(q)
    );
  }, [query]);

  const trimmedQuery = query.trim();
  const hasExactMatch = CURATED_FONT_OPTIONS.some(
    (o) =>
      o.label.toLowerCase() === trimmedQuery.toLowerCase() ||
      o.value.toLowerCase() === trimmedQuery.toLowerCase()
  );

  const selectFont = (fontVal: string) => {
    loadGoogleFont(fontVal);
    onChange(fontVal);
    setQuery("");
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full min-w-0 sm:min-w-[200px] sm:flex-1 sm:max-w-[250px]">
      <div className="glass-inset flex h-10 items-center justify-between gap-1.5 rounded-[12px] border border-[var(--line-2)] px-3 transition-colors focus-within:border-[var(--accent)]">
        <Search className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
        <input
          type="text"
          aria-label={ariaLabel}
          value={open ? query : displayLabel}
          placeholder={open ? "Type font name (e.g. Poppins)..." : displayLabel}
          onFocus={() => {
            setOpen(true);
            setQuery("");
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && trimmedQuery) {
              e.preventDefault();
              if (filteredOptions.length === 1) {
                selectFont(filteredOptions[0].value);
              } else {
                selectFont(trimmedQuery);
              }
            } else if (e.key === "Escape") {
              setOpen(false);
              setQuery("");
            }
          }}
          style={{
            fontFamily: open ? undefined : resolveFontFamilyCss(value, "inter"),
          }}
          className="min-w-0 flex-1 bg-transparent text-[13px] font-medium text-[var(--ink)] outline-none placeholder:text-[var(--faint)]"
        />
        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle font dropdown"
          className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-[var(--muted)] hover:bg-black/8 hover:text-[var(--ink)]"
        >
          <ChevronDown
            className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          />
        </button>
      </div>

      {open && (
        <div className="premium-dropdown-animate studio-modal absolute left-0 right-0 z-50 mt-1.5 max-h-[260px] overflow-y-auto rounded-[14px] border border-[var(--line-2)] bg-white/95 p-1.5 text-[#161412] shadow-2xl backdrop-blur-xl">
          {trimmedQuery && !hasExactMatch && (
            <button
              type="button"
              data-no-btn-override="true"
              onMouseDown={(e) => {
                e.preventDefault();
                selectFont(trimmedQuery);
              }}
              className="mb-1 flex w-full cursor-pointer items-center justify-between rounded-[10px] bg-[var(--accent)]/12 px-2.5 py-2 text-left text-[12.5px] font-semibold text-[var(--accent-deep)] hover:bg-[var(--accent)]/20"
            >
              <span>Use custom font &ldquo;{trimmedQuery}&rdquo;</span>
              <span className="text-[10.5px] uppercase tracking-wider">Enter</span>
            </button>
          )}

          {allowInherit && (!trimmedQuery || "inherit global".includes(trimmedQuery.toLowerCase())) && (
            <button
              type="button"
              data-no-btn-override="true"
              onMouseDown={(e) => {
                e.preventDefault();
                selectFont("inherit");
              }}
              className={cn(
                "flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-left text-[12.5px] hover:bg-black/6",
                value === "inherit" && "bg-black/8 font-semibold"
              )}
            >
              <span>Inherit Global Font</span>
              {value === "inherit" && <Check className="h-3.5 w-3.5 text-[var(--accent)]" />}
            </button>
          )}

          {filteredOptions.map((opt) => {
            const active =
              value.toLowerCase() === opt.value.toLowerCase() ||
              value.toLowerCase() === opt.label.toLowerCase();
            return (
              <button
                key={opt.value}
                type="button"
                data-no-btn-override="true"
                onMouseEnter={() => loadGoogleFont(opt.value)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectFont(opt.value);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-[10px] px-2.5 py-2 text-left text-[13px] hover:bg-black/6",
                  active && "bg-black/8 font-semibold"
                )}
              >
                <span style={{ fontFamily: opt.cssStack }}>{opt.label}</span>
                <span className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider text-black/45">
                    {opt.category}
                  </span>
                  {active && <Check className="h-3.5 w-3.5 text-[var(--accent)]" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CanvaNumberSelector({
  value,
  onChange,
  min,
  max,
  step = 1,
  decimals = 0,
  unit = "",
  presets,
  ariaLabel,
}: {
  value: number;
  onChange: (next: number) => void;
  min: number;
  max: number;
  step?: number;
  decimals?: number;
  unit?: string;
  presets: number[];
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [editingText, setEditingText] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const clampValue = (num: number) => {
    const clamped = Math.max(min, Math.min(max, num));
    return Number(clamped.toFixed(decimals));
  };

  const commitTyped = (raw: string) => {
    const parsed = Number(raw.replace(/[^\d.-]/g, ""));
    if (!Number.isNaN(parsed) && raw.trim() !== "") {
      onChange(clampValue(parsed));
    }
    setEditingText(null);
  };

  const formattedVal = decimals > 0 ? value.toFixed(decimals) : String(value);

  return (
    <div ref={containerRef} className="relative inline-flex">
      <div className="glass-inset inline-flex h-10 items-center rounded-[12px] border border-[var(--line-2)] px-1 focus-within:border-[var(--accent)]">
        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => onChange(clampValue(value - step))}
          aria-label={`Decrease ${ariaLabel}`}
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] text-[var(--ink)] hover:bg-black/8"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center px-1">
          <input
            type="text"
            inputMode="decimal"
            aria-label={ariaLabel}
            value={editingText !== null ? editingText : formattedVal}
            onFocus={(e) => {
              setEditingText(formattedVal);
              e.currentTarget.select();
            }}
            onChange={(e) => {
              const nextRaw = e.target.value;
              setEditingText(nextRaw);
              const parsed = Number(nextRaw);
              if (!Number.isNaN(parsed) && nextRaw.trim() !== "" && !nextRaw.endsWith(".")) {
                if (parsed >= min && parsed <= max) {
                  onChange(clampValue(parsed));
                }
              }
            }}
            onBlur={(e) => commitTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                commitTyped((e.target as HTMLInputElement).value);
                (e.target as HTMLInputElement).blur();
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                onChange(clampValue(value + step));
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                onChange(clampValue(value - step));
              }
            }}
            className="w-11 bg-transparent text-center text-[13px] font-semibold tabular-nums text-[var(--ink)] outline-none"
          />
          {unit && (
            <span className="pr-1 text-[11px] font-medium text-[var(--muted)]">
              {unit}
            </span>
          )}
        </div>

        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => onChange(clampValue(value + step))}
          aria-label={`Increase ${ariaLabel}`}
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-[8px] text-[var(--ink)] hover:bg-black/8"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => setOpen((v) => !v)}
          aria-label={`${ariaLabel} presets`}
          className="ml-0.5 flex h-7 w-6 cursor-pointer items-center justify-center rounded-[8px] text-[var(--muted)] hover:bg-black/8 hover:text-[var(--ink)]"
        >
          <ChevronDown
            className={cn("h-3 w-3 transition-transform", open && "rotate-180")}
          />
        </button>
      </div>

      {open && (
        <div className="premium-dropdown-animate studio-modal absolute right-0 top-full z-50 mt-1.5 max-h-[220px] min-w-[110px] overflow-y-auto rounded-[14px] border border-[var(--line-2)] bg-white/95 p-1 text-[#161412] shadow-2xl backdrop-blur-xl">
          {presets.map((preset) => {
            const active = Math.abs(preset - value) < 0.001;
            const text = decimals > 0 ? preset.toFixed(decimals) : String(preset);
            return (
              <button
                key={preset}
                type="button"
                data-no-btn-override="true"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(clampValue(preset));
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-[9px] px-2.5 py-1.5 text-[12.5px] tabular-nums hover:bg-black/6",
                  active && "bg-black/8 font-semibold text-[var(--accent-deep)]"
                )}
              >
                <span>
                  {text}
                  {unit}
                </span>
                {active && <Check className="h-3 w-3 text-[var(--accent)]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CanvaWeightSelector({
  value,
  onChange,
  ariaLabel = "Font weight",
}: {
  value: number;
  onChange: (weight: number) => void;
  ariaLabel?: string;
}) {
  return (
    <PremiumDropdown<string>
      size="sm"
      className="h-10 min-w-[156px]"
      ariaLabel={ariaLabel}
      value={String(value)}
      onChange={(val) => onChange(Number(val))}
      options={NUM_TO_GLOBAL_WEIGHT.map((w) => ({
        value: String(w.value),
        label: w.label,
      }))}
    />
  );
}

function CanvaColorOpacityControl({
  label,
  subtitle,
  color,
  onColorChange,
  opacity,
  onOpacityChange,
  swatches,
}: {
  label: string;
  subtitle: string;
  color: string;
  onColorChange: (hex: string) => void;
  opacity: number;
  onOpacityChange: (pct: number) => void;
  swatches: string[];
}) {
  const isCustomized = Boolean(color) || opacity !== 100;

  return (
    <div className="glass-inset flex flex-col gap-4 rounded-[20px] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[13.5px] font-semibold text-[var(--ink)]">
              {label}
            </span>
            <span className="rounded-full bg-black/8 px-2 py-0.5 text-[10px] font-medium uppercase text-[var(--muted)]">
              {color || "Auto"}
            </span>
          </div>
          <div className="mt-0.5 text-[11.5px] text-[var(--muted)]">{subtitle}</div>
        </div>

        {isCustomized && (
          <button
            type="button"
            data-no-btn-override="true"
            onClick={() => {
              onColorChange("");
              onOpacityChange(100);
            }}
            className="cursor-pointer rounded-full bg-black/8 px-2.5 py-1 text-[11px] font-medium text-[var(--ink)] hover:bg-black/14"
          >
            Reset
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {swatches.map((hex) => (
            <button
              key={hex}
              type="button"
              data-no-btn-override="true"
              onClick={() => onColorChange(hex)}
              aria-label={`${label} ${hex}`}
              className={cn(
                "h-6 w-6 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110",
                color.toLowerCase() === hex.toLowerCase() &&
                  "ring-2 ring-[var(--accent)] ring-offset-1"
              )}
              style={{ backgroundColor: hex }}
            />
          ))}

          <div className="glass-pill flex h-8 items-center gap-1.5 rounded-[10px] px-2">
            <label className="relative flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-black/15">
              <Pipette className="pointer-events-none h-2.5 w-2.5 text-[#161412]" />
              <input
                type="color"
                value={color || "#161412"}
                onChange={(e) => onColorChange(e.target.value)}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label={`Color picker for ${label}`}
              />
            </label>
            <input
              type="text"
              value={color}
              onChange={(e) => onColorChange(e.target.value)}
              placeholder="#HEX / Auto"
              aria-label={`Type HEX color for ${label}`}
              className="w-20 bg-transparent text-[12px] font-medium text-[var(--ink)] outline-none placeholder:text-[var(--faint)]"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium text-[var(--muted)]">Opacity</span>
          <CanvaNumberSelector
            value={opacity}
            onChange={onOpacityChange}
            min={10}
            max={100}
            step={5}
            unit="%"
            presets={[100, 90, 80, 70, 60, 50, 40]}
            ariaLabel={`${label} opacity`}
          />
        </div>
      </div>
    </div>
  );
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

  useEffect(() => {
    loadGoogleFont(draft.bodyFont);
    for (const role of Object.values(draft.typographyRoles)) {
      if (role?.fontFamily) loadGoogleFont(role.fontFamily);
    }
  }, [draft.bodyFont, draft.typographyRoles]);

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

  const applyAllRoleFont = (fontFamily: string) => {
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

  const activeRoleStyle: TypographyRoleStyle | null =
    selectedRole === "all" ? null : draft.typographyRoles[selectedRole];

  const serifSampleCss =
    draft.serifAccent === "georgia"
      ? 'Georgia, "Times New Roman", serif'
      : draft.serifAccent === "sans"
        ? resolveFontFamilyCss(draft.typographyRoles.h1.fontFamily, draft.bodyFont)
        : 'var(--font-instrument-serif), Georgia, serif';

  const activeToolbarFont =
    selectedRole === "all" ? draft.bodyFont : activeRoleStyle?.fontFamily ?? "inherit";
  const activeToolbarSize =
    selectedRole === "all" ? draft.baseFontSize : activeRoleStyle?.fontSize ?? 14;
  const activeToolbarWeight =
    selectedRole === "all"
      ? GLOBAL_WEIGHT_NUM[draft.fontWeight] ?? 400
      : activeRoleStyle?.fontWeight ?? 400;

  const previewContent = (
    <>
      <PreviewSaveBar
        title="Typography Previewer"
        hasChanges={hasChanges}
        onSave={handleSave}
        onDiscard={handleDiscard}
        onReset={handleResetAllTypography}
        confirmTitle="Save typography changes?"
        confirmDescription="These font, sizing, weight, and colour updates will be saved and applied across your entire workspace."
        confirmLabel="Save & Apply"
        confirmDetails={[
          `Font: ${getFontDisplayLabel(draft.bodyFont)}`,
          `Base: ${draft.baseFontSize}px`,
          `Scale: ${draft.textScale}%`,
          `H1: ${draft.typographyRoles.h1.fontSize}px`,
          `Headings: ${draft.typographyRoles.heading.fontSize}px`,
        ]}
      />

      <div
        data-preview-scope="true"
        style={previewVars as React.CSSProperties}
        className="glass-inset space-y-2 rounded-[18px] p-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
          <span className="font-semibold uppercase tracking-wider text-[var(--faint)]">
            Click any sample text below to edit that type
          </span>
          <span className="glass-pill rounded-full px-2.5 py-0.5 font-medium text-[var(--ink)]">
            Scale {draft.textScale}% · Base {draft.baseFontSize}px
          </span>
        </div>

        <div
          className="space-y-2 rounded-[14px] border border-white/45 bg-white/35 p-3"
          style={{ fontFamily: "var(--typo-body-font)" }}
        >
            {/* H1 Sample */}
            <button
              type="button"
              data-no-btn-override="true"
              data-no-text-override="true"
              onClick={() => setSelectedRole("h1")}
              className={cn(
                "block w-full cursor-pointer rounded-[10px] px-2 py-1 text-left transition-all hover:bg-white/40",
                (selectedRole === "h1" || selectedRole === "all") &&
                  "ring-1 ring-[var(--accent)]/40 bg-white/25"
              )}
            >
              <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                H1 Page Title · {getFontDisplayLabel(draft.typographyRoles.h1.fontFamily)} ({draft.typographyRoles.h1.fontSize}px)
              </div>
              <div
                className="break-words"
                style={{
                  fontFamily: "var(--typo-h1-font)",
                  fontSize: "clamp(20px, 5.4vw, var(--typo-h1-size))",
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

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {/* Heading + Description Sample */}
              <div className="space-y-1.5 md:col-span-2">
                <button
                  type="button"
                  data-no-btn-override="true"
                  data-no-text-override="true"
                  onClick={() => setSelectedRole("heading")}
                  className={cn(
                    "block w-full cursor-pointer rounded-[10px] px-2 py-1 text-left transition-all hover:bg-white/40",
                    (selectedRole === "heading" || selectedRole === "all") &&
                      "ring-1 ring-[var(--accent)]/40 bg-white/25"
                  )}
                >
                  <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Card Heading · {getFontDisplayLabel(draft.typographyRoles.heading.fontFamily)} ({draft.typographyRoles.heading.fontSize}px)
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
                    "block w-full cursor-pointer rounded-[10px] px-2 py-1 text-left transition-all hover:bg-white/40",
                    (selectedRole === "description" || selectedRole === "all") &&
                      "ring-1 ring-[var(--accent)]/40 bg-white/25"
                  )}
                >
                  <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                    Description · {getFontDisplayLabel(draft.typographyRoles.description.fontFamily)} ({draft.typographyRoles.description.fontSize}px)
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
              <div className="flex flex-col justify-between gap-1.5 rounded-[12px] border border-white/50 bg-white/35 p-2.5">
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
                    KPI · {draft.typographyRoles.kpi.fontSize}px
                  </div>
                  <div
                    className={cn("break-words", draft.tabularNumbers ? "tabular-nums" : "")}
                    style={{
                      fontFamily: "var(--typo-kpi-font)",
                      fontSize: "clamp(22px, 5.5vw, var(--typo-kpi-size))",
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
                    Caption · {draft.typographyRoles.caption.fontSize}px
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
      </>
  );

  return (
    <PreviewSplitLayout preview={previewContent}>
      {/* 2. TOP TYPOGRAPHY ELEMENT SELECTOR + CANVA-STYLE FONT TOOLBAR */}
      <section className="glass-card relative z-20 space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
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

        {/* Canva-Style Quick Font Toolbar for the Active Element */}
        <div className="glass-inset flex flex-wrap items-center gap-2.5 rounded-[18px] p-3">
          <CanvaFontCombobox
            value={activeToolbarFont}
            allowInherit={selectedRole !== "all"}
            ariaLabel={`${activeRoleMeta.shortLabel} font family`}
            onChange={(fontFamily) => {
              if (selectedRole === "all") {
                setDraft((prev) => ({ ...prev, bodyFont: fontFamily }));
              } else {
                updateRole(selectedRole, { fontFamily });
              }
            }}
          />

          <CanvaNumberSelector
            value={activeToolbarSize}
            onChange={(nextSize) => {
              if (selectedRole === "all") {
                setDraft((prev) => ({ ...prev, baseFontSize: nextSize }));
              } else {
                updateRole(selectedRole, { fontSize: nextSize });
              }
            }}
            min={selectedRole === "all" ? 10 : 8}
            max={selectedRole === "all" ? 24 : 96}
            step={1}
            unit="px"
            presets={
              selectedRole === "all"
                ? [11, 12, 13, 14, 15, 16, 18, 20, 22]
                : SIZE_PRESETS
            }
            ariaLabel={`${activeRoleMeta.shortLabel} font size`}
          />

          <CanvaWeightSelector
            value={activeToolbarWeight}
            ariaLabel={`${activeRoleMeta.shortLabel} font weight`}
            onChange={(weightNum) => {
              if (selectedRole === "all") {
                const matched = NUM_TO_GLOBAL_WEIGHT.find((w) => w.value === weightNum);
                setDraft((prev) => ({
                  ...prev,
                  fontWeight: matched?.globalKey ?? "regular",
                }));
              } else {
                updateRole(selectedRole, { fontWeight: weightNum });
              }
            }}
          />

          {selectedRole !== "all" && activeRoleStyle ? (
            <button
              type="button"
              data-no-btn-override="true"
              onClick={() =>
                updateRole(selectedRole, DEFAULT_TYPOGRAPHY_ROLES[selectedRole])
              }
              className="glass-pill ml-auto flex h-10 cursor-pointer items-center gap-1.5 rounded-[12px] px-3 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset {activeRoleMeta.shortLabel}</span>
            </button>
          ) : (
            <button
              type="button"
              data-no-btn-override="true"
              onClick={() => applyAllRoleFont("inherit")}
              className="glass-pill ml-auto cursor-pointer rounded-[12px] px-3 py-2 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
              title="Reset per-element fonts to match Global Font Family"
            >
              Sync all types
            </button>
          )}
        </div>
      </section>

      {/* 3A. ALL TYPOGRAPHY CONTROLS (Selectors & Typing Only) */}
      {selectedRole === "all" && (
        <>
          <section className="glass-card relative z-10 divide-y divide-[var(--line)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Text Scaling
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Type or select overall typography zoom percentage ({draft.textScale}%)
                </div>
              </div>
              <CanvaNumberSelector
                value={draft.textScale}
                onChange={(textScale) =>
                  setDraft((prev) => ({ ...prev, textScale }))
                }
                min={75}
                max={150}
                step={5}
                unit="%"
                presets={[80, 90, 95, 100, 105, 110, 115, 120, 125, 135]}
                ariaLabel="Overall text scaling"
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
              <PremiumDropdown<"instrument" | "georgia" | "sans">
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
            <CanvaColorOpacityControl
              label="Global text ink & opacity"
              subtitle="Applies across all headings, body text & controls unless customized per type"
              color={draft.textColor}
              onColorChange={(textColor) => setDraft((prev) => ({ ...prev, textColor }))}
              opacity={draft.textDensity}
              onOpacityChange={(textDensity) =>
                setDraft((prev) => ({ ...prev, textDensity }))
              }
              swatches={["#161412", "#2b303f", "#4a221b", "#1c382c", "#8b62f5", "#f4f7ff"]}
            />
          </section>
        </>
      )}

      {/* 3B. INDIVIDUAL ROLE SPACING & INK CONTROLS (Selectors & Typing Only) */}
      {selectedRole !== "all" && activeRoleStyle && (
        <>
          <section className="glass-card relative z-10 divide-y divide-[var(--line)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Line Height
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Type or choose line spacing for {activeRoleMeta.shortLabel}
                </div>
              </div>
              <CanvaNumberSelector
                value={activeRoleStyle.lineHeight}
                onChange={(lineHeight) => updateRole(selectedRole, { lineHeight })}
                min={0.85}
                max={2.4}
                step={0.05}
                decimals={2}
                presets={[0.95, 1.05, 1.15, 1.25, 1.35, 1.5, 1.65, 1.8, 2.0]}
                ariaLabel={`${activeRoleMeta.shortLabel} line height`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Letter Spacing
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Type or choose character tracking in pixels
                </div>
              </div>
              <CanvaNumberSelector
                value={activeRoleStyle.letterSpacing}
                onChange={(letterSpacing) =>
                  updateRole(selectedRole, { letterSpacing })
                }
                min={-4}
                max={8}
                step={0.1}
                decimals={1}
                unit="px"
                presets={[-2.0, -1.4, -0.8, -0.3, 0, 0.2, 0.5, 1.0, 1.5, 2.0]}
                ariaLabel={`${activeRoleMeta.shortLabel} letter spacing`}
              />
            </div>
          </section>

          <section className="glass-card p-6">
            <CanvaColorOpacityControl
              label={`${activeRoleMeta.shortLabel} colour & opacity`}
              subtitle={`Custom ink and opacity only for ${activeRoleMeta.label}`}
              color={activeRoleStyle.color}
              onColorChange={(color) => updateRole(selectedRole, { color })}
              opacity={activeRoleStyle.opacity}
              onOpacityChange={(opacity) => updateRole(selectedRole, { opacity })}
              swatches={["#161412", "#2b303f", "#4a221b", "#1c382c", "#8b62f5", "#ffffff"]}
            />
          </section>
        </>
      )}
    </PreviewSplitLayout>
  );
}
