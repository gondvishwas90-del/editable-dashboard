"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Accessibility,
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Globe,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  LayoutGrid,
  Palette,
  Pipette,
  Plus,
  RotateCcw,
  Search,
  SlidersVertical,
  Sparkles,
  Type,
  User,
  X,
} from "lucide-react";
import {
  ACCENT_ORDER,
  ACCENT_THEMES,
  BACKGROUND_PRESETS,
} from "@/config/themes";
import { WIDGET_APP_CATALOG } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { SettingsCategoryId, SidebarPosition } from "@/types/dashboard";
import { AvatarBadge } from "@/components/ui/AvatarBadge";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ThemeGalleryCard } from "@/features/themes/ThemeGalleryCard";
import { WidgetDockSurface } from "@/components/layout/WidgetDock";

interface CategoryMeta {
  id: SettingsCategoryId;
  label: string;
  description: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface ColorDensityConfig {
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

const SETTINGS_CATEGORIES: CategoryMeta[] = [
  {
    id: "profile",
    label: "Profile",
    description: "How you appear across the workspace",
    keywords: "profile name workspace email role greeting avatar",
    icon: User,
  },
  {
    id: "appearance",
    label: "Appearance",
    description: "Accent colour, glass frost & surface contrast",
    keywords: "appearance frost glass sidebar card contrast accent colour",
    icon: Palette,
  },
  {
    id: "theme",
    label: "Theme",
    description: "12 UI design systems & reset",
    keywords: "theme minimalism skeuomorphism neumorphism glassmorphism claymorphism soft liquid glass aurora gradient bento neomorphic",
    icon: Sparkles,
  },
  {
    id: "widgets",
    label: "Widgets",
    description: "Floating app dock, apps, colour & circle shape",
    keywords: "widgets dock bar hide show add remove apps color density circle rounded collapse expand icons names",
    icon: Layers,
  },
  {
    id: "layout",
    label: "Layout & Navigation",
    description: "Sidebar mode, position, grid spacing & container width",
    keywords: "layout navigation sidebar dock left right header floating drag grid gap width intro",
    icon: LayoutGrid,
  },
  {
    id: "typography",
    label: "Typography",
    description: "Font family, text size, tabular numbers & text colour",
    keywords: "typography font inter system serif size tabular numbers text color colour density ink",
    icon: Type,
  },
  {
    id: "styling",
    label: "Component Styling",
    description: "Radius, borders, elevation, chart bars & component colours",
    keywords: "component styling radius border shadow elevation chart striped solid button color card color icon color background card density",
    icon: SlidersVertical,
  },
  {
    id: "background",
    label: "Background",
    description: "Studio wallpaper presets, custom upload, tone & brightness",
    keywords: "background image photo wallpaper upload brightness warm tone room",
    icon: ImageIcon,
  },
  {
    id: "accessibility",
    label: "Accessibility",
    description: "Motion sensitivity, high contrast & keyboard focus rings",
    keywords: "accessibility reduce motion contrast focus outline keyboard",
    icon: Accessibility,
  },
  {
    id: "regional",
    label: "Regional Preferences",
    description: "Currency format, date display, clock & week start",
    keywords: "regional currency usd eur gbp inr date time 12h 24h week monday sunday",
    icon: Globe,
  },
];

function sliderTrackBg(value: number, min: number, max: number, color = "var(--accent)"): string {
  const ratio = Math.max(0, Math.min(1, (value - min) / Math.max(1, max - min)));
  const stop = `calc(11px + (100% - 22px) * ${ratio.toFixed(4)})`;
  return `linear-gradient(to right, ${color} 0%, ${color} ${stop}, rgba(40,24,20,0.16) ${stop}, rgba(40,24,20,0.16) 100%)`;
}

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-7 w-12 shrink-0 cursor-pointer rounded-full p-0.5 transition-colors",
        checked ? "bg-[var(--accent)]" : "bg-black/15"
      )}
    >
      <span
        className={cn(
          "block h-6 w-6 rounded-full bg-white shadow-sm transition-transform",
          checked ? "translate-x-5" : "translate-x-0"
        )}
      />
    </button>
  );
}

function ColorDensityCard({ ctrl }: { ctrl: ColorDensityConfig }) {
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
            background: sliderTrackBg(ctrl.density, 0, 100, activeColor),
          }}
        />
      </div>
    </div>
  );
}

export function SettingsView() {
  const {
    setActiveNav,
    activeSettingsCategory,
    setActiveSettingsCategory,
    settings,
    updateSettings,
    resetSettings,
    resetAppearance,
    setAccentId,
    setGlassFrost,
    setSidebarFrost,
    setCardFrost,
    setBackgroundCardColor,
    setBackgroundCardDensity,
    setCardColor,
    setCardDensity,
    setButtonColor,
    setButtonDensity,
    setIconColor,
    setIconDensity,
    setTextColor,
    setTextDensity,
    setBackgroundImage,
    setReduceMotion,
    setSidebarMode,
    setSidebarPosition,
    updateWidgetDock,
    addWidgetApp,
    removeWidgetApp,
    resetWidgetDock,
    updateProfile,
    replayIntro,
    pushToast,
  } = useStudio();

  const [searchQuery, setSearchQuery] = useState("");
  const [moreOpen, setMoreOpen] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SETTINGS_CATEGORIES;
    return SETTINGS_CATEGORIES.filter(
      (cat) =>
        cat.label.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.keywords.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const activeCategoryMeta =
    SETTINGS_CATEGORIES.find((c) => c.id === activeSettingsCategory) ?? {
      id: "more" as const,
      label: "More & Presets",
      description: "Reset defaults and keyboard shortcuts",
      keywords: "",
      icon: RotateCcw,
    };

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
    <div className="intro-animate flex flex-col gap-5 lg:flex-row lg:items-start">
      {/* Left Settings Navigation Rail */}
      <aside className="glass-card w-full shrink-0 p-4 lg:sticky lg:top-6 lg:w-[272px]">
        <button
          type="button"
          onClick={() => setActiveNav("dashboard")}
          className="glass-pill mb-3.5 flex w-full cursor-pointer items-center justify-between rounded-full px-3.5 py-2 text-[13px] font-semibold text-[var(--ink)] transition-colors hover:bg-white/80"
        >
          <span className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Dashboard</span>
          </span>
        </button>

        <div className="glass-inset mb-4 flex items-center gap-2.5 rounded-full px-3.5 py-2">
          <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find a setting..."
            aria-label="Find a setting"
            className="w-full bg-transparent text-[13px] text-[var(--ink)] outline-none placeholder:text-[var(--faint)]"
          />
        </div>

        <nav className="space-y-1" aria-label="Settings categories">
          {filteredCategories.map((cat) => {
            const Icon = cat.icon;
            const active = activeSettingsCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                data-btn={active ? "accent" : undefined}
                onClick={() => setActiveSettingsCategory(cat.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2.5 text-left text-[13.5px] transition-all",
                  active
                    ? "font-semibold text-white shadow-sm"
                    : "font-medium text-[var(--ink-2)] hover:bg-white/45 hover:text-[var(--ink)]"
                )}
                style={active ? { backgroundColor: "var(--accent)" } : undefined}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-white" : "text-[var(--muted)]"
                  )}
                />
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}

          {filteredCategories.length === 0 && (
            <div className="px-3 py-4 text-center text-[12px] text-[var(--muted)]">
              No matching setting categories.
            </div>
          )}
        </nav>

        <div className="mt-4 border-t border-[var(--line)] pt-3">
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className="flex w-full cursor-pointer items-center justify-between px-3 py-1.5 text-[11px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase hover:text-[var(--ink)]"
          >
            <span>MORE</span>
            {moreOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>

          {moreOpen && (
            <div className="mt-1 space-y-1">
              <button
                type="button"
                data-btn={activeSettingsCategory === "more" ? "accent" : undefined}
                onClick={() => setActiveSettingsCategory("more")}
                className={cn(
                  "flex w-full cursor-pointer items-center gap-3 rounded-full px-4 py-2 text-left text-[13px] transition-all",
                  activeSettingsCategory === "more"
                    ? "font-semibold text-white shadow-sm"
                    : "font-medium text-[var(--ink-2)] hover:bg-white/45"
                )}
                style={
                  activeSettingsCategory === "more"
                    ? { backgroundColor: "var(--accent)" }
                    : undefined
                }
              >
                <RotateCcw
                  className={cn(
                    "h-4 w-4 shrink-0",
                    activeSettingsCategory === "more"
                      ? "text-white"
                      : "text-[var(--muted)]"
                  )}
                />
                <span>Reset &amp; Shortcuts</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Right Settings Detail Stage */}
      <div className="min-w-0 flex-1 space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-4 px-1">
          <div>
            <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-1.1px] text-[var(--ink)]">
              {activeCategoryMeta.label}
            </h1>
            <p className="mt-1 text-[13.5px] text-[var(--muted)]">
              {activeCategoryMeta.description} · Every change is live
            </p>
          </div>

          <button
            type="button"
            onClick={resetSettings}
            className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-medium text-[var(--ink)] hover:bg-white/80"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset all</span>
          </button>
        </header>

        {/* 1. PROFILE */}
        {activeSettingsCategory === "profile" && (
          <section className="glass-card p-6">
            <div className="flex flex-wrap items-center gap-4 border-b border-[var(--line)] pb-6">
              <AvatarBadge
                avatarId="owner"
                size={68}
                ringColor="var(--accent)"
                className="shrink-0"
              />
              <div>
                <div className="text-[18px] font-semibold text-[var(--ink)]">
                  {settings.profile.displayName || "Code XR"}
                </div>
                <div className="text-[13px] text-[var(--muted)]">
                  {settings.profile.role || "Owner"} ·{" "}
                  {settings.profile.workspaceName || "Studio workspace"}
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
                  Display name
                </span>
                <input
                  type="text"
                  value={settings.profile.displayName}
                  onChange={(e) => updateProfile({ displayName: e.target.value })}
                  className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
                  Workspace name
                </span>
                <input
                  type="text"
                  value={settings.profile.workspaceName}
                  onChange={(e) => updateProfile({ workspaceName: e.target.value })}
                  className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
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
                  className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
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
                  className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-[12px] font-medium text-[var(--muted)]">
                  Dashboard greeting prefix
                </span>
                <input
                  type="text"
                  value={settings.profile.greetingPrefix}
                  onChange={(e) => updateProfile({ greetingPrefix: e.target.value })}
                  className="glass-inset w-full rounded-[16px] px-4 py-2.5 text-[14px] font-medium text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                />
              </label>
            </div>
          </section>
        )}

        {/* 2. APPEARANCE (Clean: Frost sliders, Surface contrast, UI Design Theme) */}
        {activeSettingsCategory === "appearance" && (
          <div className="space-y-5">
            <section className="glass-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
                <div>
                  <h2 className="text-[18px] font-semibold text-[var(--ink)]">
                    Frost &amp; Surface
                  </h2>
                  <p className="text-[12px] text-[var(--muted)]">
                    Tune stage, sidebar &amp; card glass blur intensities
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetAppearance}
                  className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset appearance</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 border-b border-[var(--line)] py-6 md:grid-cols-3">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Glass frost
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Main stage blur — {settings.glassFrost}%
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={settings.glassFrost}
                    onChange={(e) => setGlassFrost(Number(e.target.value))}
                    className="frost-slider mt-3.5"
                    style={{
                      background: sliderTrackBg(settings.glassFrost, 0, 100),
                    }}
                  />
                </div>

                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Sidebar frost
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Navigation blur — {settings.sidebarFrost}%
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={settings.sidebarFrost}
                    onChange={(e) => setSidebarFrost(Number(e.target.value))}
                    className="frost-slider mt-3.5"
                    style={{
                      background: sliderTrackBg(settings.sidebarFrost, 0, 100),
                    }}
                  />
                </div>

                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Card frost
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Dashboard cards — {settings.cardFrost}%
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={settings.cardFrost}
                    onChange={(e) => setCardFrost(Number(e.target.value))}
                    className="frost-slider mt-3.5"
                    style={{
                      background: sliderTrackBg(settings.cardFrost, 0, 100),
                    }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Surface contrast
                  </div>
                  <div className="text-[12px] text-[var(--muted)]">
                    Adjust glass translucency balance
                  </div>
                </div>
                <SegmentedControl<"soft" | "balanced" | "crisp">
                  size="sm"
                  value={settings.surfaceContrast}
                  onChange={(surfaceContrast) => updateSettings({ surfaceContrast })}
                  options={[
                    { value: "soft", label: "Soft" },
                    { value: "balanced", label: "Balanced" },
                    { value: "crisp", label: "Crisp" },
                  ]}
                />
              </div>
            </section>
          </div>
        )}

        {/* 2B. THEME (Separate Category) */}
        {activeSettingsCategory === "theme" && <ThemeGalleryCard />}

        {/* 2C. WIDGETS (Dedicated Widget Dock Setup) */}
        {activeSettingsCategory === "widgets" && (
          <div className="space-y-5">
            {/* Live Preview inside Settings so changes are visible immediately */}
            <section className="glass-card p-6">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-[18px] font-semibold text-[var(--ink)]">
                    Live preview
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Every change below updates this preview and the floating dock live
                  </p>
                </div>
                <span className="glass-pill rounded-full px-3 py-1 text-[11px] font-semibold text-[var(--ink)]">
                  {!settings.widgetDock.visible
                    ? "Hidden"
                    : settings.widgetDock.collapsed
                      ? "Circle"
                      : settings.widgetDock.displayMode === "icons-names"
                        ? "Icons & names"
                        : "Icons"}
                </span>
              </div>

              <div className="relative flex min-h-[126px] items-center justify-center overflow-hidden rounded-[22px] border border-white/40 p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.backgroundImage || "/images/room-backdrop.jpg"}
                  alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                  style={{ filter: "brightness(0.88) saturate(1.1)" }}
                />
                <div className="relative z-10 flex max-w-full items-center justify-center">
                  {settings.widgetDock.visible ? (
                    <WidgetDockSurface preview />
                  ) : (
                    <div className="rounded-full border border-white/30 bg-black/45 px-4 py-2 text-[12.5px] font-medium text-white backdrop-blur-md">
                      Widget dock is hidden — turn on &ldquo;Show widget dock&rdquo; below
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="glass-card divide-y divide-[var(--line)] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
                <div>
                  <h2 className="text-[18px] font-semibold text-[var(--ink)]">
                    Widget Dock
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Show, hide, collapse to a circle, or expand into a rounded dock bar
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetWidgetDock}
                  className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset widgets</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 py-5">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Show widget dock
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Hide or display the floating bottom studio dock
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.widgetDock.visible}
                  onChange={(visible) => updateWidgetDock({ visible })}
                  label="Show widget dock"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Dock shape
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Collapse into a circle button or expand into a rounded-corner bar
                  </div>
                </div>
                <SegmentedControl<"expanded" | "circle">
                  value={settings.widgetDock.collapsed ? "circle" : "expanded"}
                  onChange={(val) =>
                    updateWidgetDock({ collapsed: val === "circle" })
                  }
                  options={[
                    { value: "expanded", label: "Expanded" },
                    { value: "circle", label: "Circle" },
                  ]}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    App labels
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Show icons only, or icons with app names underneath
                  </div>
                </div>
                <SegmentedControl<"icons" | "icons-names">
                  value={settings.widgetDock.displayMode}
                  onChange={(displayMode) => updateWidgetDock({ displayMode })}
                  options={[
                    { value: "icons", label: "Icons" },
                    { value: "icons-names", label: "Icons and names" },
                  ]}
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-5">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Live timer &amp; call widget
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Include the interactive timer and next meeting pill inside the dock
                  </div>
                </div>
                <ToggleSwitch
                  checked={settings.widgetDock.showLiveWidget}
                  onChange={(showLiveWidget) => updateWidgetDock({ showLiveWidget })}
                  label="Live timer and call widget"
                />
              </div>
            </section>

            <section className="glass-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] pb-5">
                <div>
                  <h2 className="text-[18px] font-semibold text-[var(--ink)]">
                    Dock colour &amp; density
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Customize the widget dock background colour and opacity ({settings.widgetDock.color || "Auto"})
                  </p>
                </div>

                {(settings.widgetDock.color || settings.widgetDock.density !== 82) && (
                  <button
                    type="button"
                    data-no-btn-override="true"
                    onClick={() => updateWidgetDock({ color: "", density: 82 })}
                    className="cursor-pointer rounded-full bg-black/8 px-3 py-1 text-[11.5px] font-medium text-[var(--ink)] hover:bg-black/14"
                  >
                    Reset
                  </button>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {["#3d3026", "#171513", "#66122b", "#203d6e", "#1c543e", "#ffffff"].map(
                  (hex) => (
                    <button
                      key={hex}
                      type="button"
                      data-no-btn-override="true"
                      onClick={() => updateWidgetDock({ color: hex })}
                      aria-label={`Dock color ${hex}`}
                      className={cn(
                        "h-7 w-7 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110",
                        settings.widgetDock.color.toLowerCase() === hex.toLowerCase() &&
                          "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-transparent"
                      )}
                      style={{ backgroundColor: hex }}
                    />
                  )
                )}

                <label className="relative flex h-7 cursor-pointer items-center gap-1.5 overflow-hidden rounded-full border border-[var(--line-2)] bg-white/85 px-3 text-[11.5px] font-medium text-[#161412]">
                  <Pipette className="pointer-events-none h-3 w-3" />
                  <span className="pointer-events-none">Pick</span>
                  <input
                    type="color"
                    value={settings.widgetDock.color || "#3d3026"}
                    onChange={(e) => updateWidgetDock({ color: e.target.value })}
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    aria-label="Custom widget dock color"
                  />
                </label>
              </div>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-[12px] text-[var(--muted)]">
                  <span>Dock density</span>
                  <span className="font-semibold tabular-nums text-[var(--ink)]">
                    {settings.widgetDock.density}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.widgetDock.density}
                  onChange={(e) =>
                    updateWidgetDock({ density: Number(e.target.value) })
                  }
                  aria-label="Widget dock density"
                  className="frost-slider"
                  style={{
                    background: sliderTrackBg(
                      settings.widgetDock.density,
                      0,
                      100,
                      settings.widgetDock.color || "var(--accent)"
                    ),
                  }}
                />
              </div>
            </section>

            <section className="glass-card p-6">
              <h2 className="text-[18px] font-semibold text-[var(--ink)]">
                Add or remove dock apps
              </h2>
              <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                Choose which workspace apps appear inside the floating Widget Dock
              </p>

              <div className="mt-4">
                <div className="mb-2 text-[11.5px] font-semibold uppercase tracking-wider text-[var(--faint)]">
                  In dock ({settings.widgetDock.apps.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {settings.widgetDock.apps.map((appId) => {
                    const app = WIDGET_APP_CATALOG.find((a) => a.id === appId);
                    if (!app) return null;
                    return (
                      <div
                        key={app.id}
                        className="glass-inset flex items-center gap-2 rounded-full py-1.5 pr-2 pl-2.5 text-[12.5px] font-medium text-[var(--ink)]"
                      >
                        <span
                          className="h-3 w-3 rounded-full"
                          style={{ background: app.gradient }}
                        />
                        <span>{app.label}</span>
                        <button
                          type="button"
                          data-no-btn-override="true"
                          onClick={() => removeWidgetApp(app.id)}
                          aria-label={`Remove ${app.label} from dock`}
                          className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-black/8 text-[var(--muted)] hover:bg-black/15 hover:text-[var(--ink)]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })}
                  {settings.widgetDock.apps.length === 0 && (
                    <span className="text-[12px] text-[var(--muted)]">
                      No apps pinned. Add apps below.
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <div className="mb-2 text-[11.5px] font-semibold uppercase tracking-wider text-[var(--faint)]">
                  Available apps
                </div>
                <div className="flex flex-wrap gap-2">
                  {WIDGET_APP_CATALOG.filter(
                    (app) => !settings.widgetDock.apps.includes(app.id)
                  ).map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      data-no-btn-override="true"
                      onClick={() => addWidgetApp(app.id)}
                      className="glass-pill flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] font-medium text-[var(--ink)] transition-transform hover:-translate-y-0.5"
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ background: app.gradient }}
                      />
                      <span>{app.label}</span>
                      <Plus className="h-3.5 w-3.5 text-[var(--accent)]" />
                    </button>
                  ))}
                  {WIDGET_APP_CATALOG.every((app) =>
                    settings.widgetDock.apps.includes(app.id)
                  ) && (
                    <span className="text-[12px] text-[var(--muted)]">
                      All studio apps are currently added to your dock.
                    </span>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}

        {/* 3. LAYOUT & NAVIGATION */}
        {activeSettingsCategory === "layout" && (
          <section className="glass-card divide-y divide-[var(--line)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Sidebar mode
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Open with labels, or fold into a compact dock (Shortcut: [)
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

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Sidebar position
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Place navigation on left, right, header, or as a draggable floating circle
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

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Dashboard grid gap
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Spacing between bento cards on the Dashboard
                </div>
              </div>
              <SegmentedControl<"compact" | "standard" | "relaxed">
                size="sm"
                value={settings.gridGap}
                onChange={(gridGap) => updateSettings({ gridGap })}
                options={[
                  { value: "compact", label: "Compact" },
                  { value: "standard", label: "Standard" },
                  { value: "relaxed", label: "Relaxed" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Container width
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Maximum width of the workspace stage
                </div>
              </div>
              <SegmentedControl<"standard" | "wide" | "full">
                size="sm"
                value={settings.containerWidth}
                onChange={(containerWidth) => updateSettings({ containerWidth })}
                options={[
                  { value: "standard", label: "Standard" },
                  { value: "wide", label: "Wide" },
                  { value: "full", label: "Full screen" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Intro animation
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Return to Dashboard and replay the board entrance
                </div>
              </div>
              <button
                type="button"
                onClick={replayIntro}
                className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium text-[var(--ink)] hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Replay</span>
              </button>
            </div>
          </section>
        )}

        {/* 4. TYPOGRAPHY (Font, Serif Accent, Size, Tabular Numbers + Text Color & Density) */}
        {activeSettingsCategory === "typography" && (
          <div className="space-y-5">
            <section className="glass-card divide-y divide-[var(--line)] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Interface font
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Primary typeface used across cards, labels and tables
                  </div>
                </div>
                <SegmentedControl<"inter" | "system">
                  size="sm"
                  value={settings.bodyFont}
                  onChange={(bodyFont) => updateSettings({ bodyFont })}
                  options={[
                    { value: "inter", label: "Inter" },
                    { value: "system", label: "System UI" },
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

              <div className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Base text size
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Global UI text scale ({settings.baseFontSize}px)
                  </div>
                </div>
                <SegmentedControl<"13" | "14" | "15">
                  size="sm"
                  value={String(settings.baseFontSize) as "13" | "14" | "15"}
                  onChange={(v) =>
                    updateSettings({ baseFontSize: Number(v) as 13 | 14 | 15 })
                  }
                  options={[
                    { value: "13", label: "Compact (13px)" },
                    { value: "14", label: "Default (14px)" },
                    { value: "15", label: "Large (15px)" },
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
        )}

        {/* 5. COMPONENT STYLING (Shape, Borders, Elevation, Chart + Component Colours & Density) */}
        {activeSettingsCategory === "styling" && (
          <div className="space-y-5">
            <section className="glass-card divide-y divide-[var(--line)] p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Card corner radius
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Roundness of dashboard bento cards ({settings.cardRadius}px)
                  </div>
                </div>
                <SegmentedControl<"16" | "24" | "30">
                  size="sm"
                  value={String(settings.cardRadius) as "16" | "24" | "30"}
                  onChange={(v) =>
                    updateSettings({ cardRadius: Number(v) as 16 | 24 | 30 })
                  }
                  options={[
                    { value: "16", label: "Sharp (16px)" },
                    { value: "24", label: "Soft (24px)" },
                    { value: "30", label: "Studio (30px)" },
                  ]}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Border visibility
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Specular edge highlight intensity on cards
                  </div>
                </div>
                <SegmentedControl<"subtle" | "standard" | "crisp">
                  size="sm"
                  value={settings.borderVisibility}
                  onChange={(borderVisibility) => updateSettings({ borderVisibility })}
                  options={[
                    { value: "subtle", label: "Subtle" },
                    { value: "standard", label: "Standard" },
                    { value: "crisp", label: "Crisp" },
                  ]}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 py-5">
                <div>
                  <div className="text-[14px] font-semibold text-[var(--ink)]">
                    Card elevation
                  </div>
                  <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Depth shadow behind floating cards
                  </div>
                </div>
                <SegmentedControl<"flat" | "soft" | "deep">
                  size="sm"
                  value={settings.cardElevation}
                  onChange={(cardElevation) => updateSettings({ cardElevation })}
                  options={[
                    { value: "flat", label: "Flat" },
                    { value: "soft", label: "Soft" },
                    { value: "deep", label: "Deep" },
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

            <section className="glass-card p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[18px] font-semibold text-[var(--ink)]">
                    Component colours &amp; density
                  </h2>
                  <p className="text-[12px] text-[var(--muted)]">
                    Customize Highlight accent, Background card, Cards, Button and Icon colours
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="mr-1 text-[11.5px] font-medium text-[var(--muted)]">
                    Highlight:
                  </span>
                  {ACCENT_ORDER.map((id) => {
                    const theme = ACCENT_THEMES[id];
                    const active = settings.accentId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        data-no-btn-override="true"
                        onClick={() => setAccentId(id)}
                        aria-label={`Select ${theme.label} highlight`}
                        title={theme.label}
                        className={cn(
                          "h-6 w-6 cursor-pointer rounded-full transition-transform hover:scale-110",
                          active &&
                            "ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-transparent"
                        )}
                        style={{ backgroundColor: theme.swatch }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {componentColorControls.map((ctrl) => (
                  <ColorDensityCard key={ctrl.id} ctrl={ctrl} />
                ))}
              </div>
            </section>
          </div>
        )}

        {/* 6. BACKGROUND */}
        {activeSettingsCategory === "background" && (
          <section className="glass-card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[15px] font-semibold text-[var(--ink)]">
                  Background image
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Choose a studio room or upload your own wallpaper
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
                const active = settings.backgroundImage === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    data-no-btn-override="true"
                    onClick={() => {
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

            <div className="grid grid-cols-1 gap-6 pt-6 md:grid-cols-2">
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
          </section>
        )}

        {/* 7. ACCESSIBILITY */}
        {activeSettingsCategory === "accessibility" && (
          <section className="glass-card divide-y divide-[var(--line)] p-6">
            <div className="flex items-center justify-between gap-4 pb-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Reduce motion
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Turns off entrance and hover animations across the workspace
                </div>
              </div>
              <ToggleSwitch
                checked={settings.reduceMotion}
                onChange={setReduceMotion}
                label="Reduce motion"
              />
            </div>

            <div className="flex items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  High contrast text
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Strengthens ink contrast against translucent glass surfaces
                </div>
              </div>
              <ToggleSwitch
                checked={settings.highContrast}
                onChange={(highContrast) => updateSettings({ highContrast })}
                label="High contrast text"
              />
            </div>

            <div className="flex items-center justify-between gap-4 pt-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Enhanced focus outlines
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Shows bold accent focus rings when navigating via keyboard
                </div>
              </div>
              <ToggleSwitch
                checked={settings.enhancedFocus}
                onChange={(enhancedFocus) => updateSettings({ enhancedFocus })}
                label="Enhanced focus outlines"
              />
            </div>
          </section>
        )}

        {/* 8. REGIONAL PREFERENCES */}
        {activeSettingsCategory === "regional" && (
          <section className="glass-card divide-y divide-[var(--line)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Currency
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Display symbol for invoices, revenue &amp; targets
                </div>
              </div>
              <SegmentedControl<"USD" | "EUR" | "GBP" | "INR">
                size="sm"
                value={settings.currency}
                onChange={(currency) => updateSettings({ currency })}
                options={[
                  { value: "USD", label: "USD ($)" },
                  { value: "EUR", label: "EUR (€)" },
                  { value: "GBP", label: "GBP (£)" },
                  { value: "INR", label: "INR (₹)" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Date format
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  How dates appear in the Dashboard header &amp; schedule
                </div>
              </div>
              <SegmentedControl<"mdy" | "dmy" | "iso">
                size="sm"
                value={settings.dateFormat}
                onChange={(dateFormat) => updateSettings({ dateFormat })}
                options={[
                  { value: "mdy", label: "Dec 29" },
                  { value: "dmy", label: "29/12/2026" },
                  { value: "iso", label: "2026-12-29" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Time format
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  12-hour or 24-hour clock in schedule &amp; logs
                </div>
              </div>
              <SegmentedControl<"12h" | "24h">
                size="sm"
                value={settings.timeFormat}
                onChange={(timeFormat) => updateSettings({ timeFormat })}
                options={[
                  { value: "12h", label: "12-hour" },
                  { value: "24h", label: "24-hour" },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Week starts on
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  First column in the Schedule strip &amp; Tasks heatmap
                </div>
              </div>
              <SegmentedControl<"monday" | "sunday">
                size="sm"
                value={settings.weekStart}
                onChange={(weekStart) => updateSettings({ weekStart })}
                options={[
                  { value: "monday", label: "Monday" },
                  { value: "sunday", label: "Sunday" },
                ]}
              />
            </div>
          </section>
        )}

        {/* 9. MORE */}
        {activeSettingsCategory === "more" && (
          <section className="glass-card divide-y divide-[var(--line)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Reset appearance only
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Restore accent, theme, custom colours, frost and background
                </div>
              </div>
              <button
                type="button"
                onClick={resetAppearance}
                className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium text-[var(--ink)] hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset appearance</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Reset all settings
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Restore every preference and clear saved local storage
                </div>
              </div>
              <button
                type="button"
                onClick={resetSettings}
                className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium text-[var(--red)] hover:bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset all</span>
              </button>
            </div>

            <div className="pt-5">
              <div className="mb-3 text-[14px] font-semibold text-[var(--ink)]">
                Keyboard shortcuts
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {[
                  { key: "⌘K / Ctrl+K", desc: "Open command palette" },
                  { key: "[", desc: "Toggle sidebar dock" },
                  { key: "Esc", desc: "Close menus & modals" },
                ].map((s) => (
                  <div
                    key={s.key}
                    className="glass-inset flex items-center justify-between rounded-[14px] px-3.5 py-2.5 text-[12px]"
                  >
                    <span className="text-[var(--muted)]">{s.desc}</span>
                    <kbd className="rounded-[6px] bg-black/8 px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--ink)]">
                      {s.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
