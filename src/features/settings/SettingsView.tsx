"use client";

import React, { useMemo, useState } from "react";
import {
  Accessibility,
  ArrowLeft,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Globe,
  GripHorizontal,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Search,
  SlidersVertical,
  Sparkles,
  Table2,
  Type,
  User,
  Wand2,
  X,
} from "lucide-react";
import { UI_THEME_MAP } from "@/config/themes";
import { WIDGET_APP_CATALOG } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { SettingsCategoryId } from "@/types/dashboard";
import {
  AdaptiveNavRail,
  getNavLayoutDirectionClass,
} from "@/components/ui/AdaptiveNavRail";
import { ColorSwatchPicker } from "@/components/ui/ColorSwatchPicker";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PremiumDropdown } from "@/components/ui/PremiumDropdown";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { SearchInput } from "@/components/ui/SearchInput";
import { SettingRow } from "@/components/ui/SettingRow";
import { WidgetDockSurface } from "@/components/layout/WidgetDock";
import { ThemeGalleryCard } from "@/features/themes/ThemeGalleryCard";
import { PreviewSplitLayout, ToggleSwitch } from "./SettingsControls";
import {
  NotificationsPanel,
  ProfilePanel,
} from "./panels/ProfileAndNotificationsPanels";
import {
  AppearancePanel,
  DashboardCustomizationPanel,
  LayoutNavigationPanel,
} from "./panels/AppearanceLayoutPanels";
import {
  BackgroundPanel,
  TableDataPanel,
} from "./panels/StylingDataPanels";
import { TypographyPanel } from "./panels/TypographyPanel";
import { ComponentStylingPanel } from "./panels/ComponentStylingPanel";
import { AnimationsPanel } from "./panels/AnimationsPanel";
import { MyCustomThemePanel } from "./panels/MyCustomThemePanel";

interface CategoryMeta {
  id: SettingsCategoryId;
  label: string;
  description: string;
  keywords: string;
  icon: React.ComponentType<{ className?: string }>;
}

const SETTINGS_CATEGORIES: CategoryMeta[] = [
  {
    id: "profile",
    label: "Profile",
    description: "Photo, name, username, password & account details",
    keywords: "profile photo picture name email phone username password account logout role workspace",
    icon: User,
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Email, in-app, push alerts, sound & frequency",
    keywords: "notifications alerts email push in-app sound task reminder system frequency summary",
    icon: Bell,
  },
  {
    id: "appearance",
    label: "Appearance",
    description: "Theme mode, accent colour, density, card/button look & frost",
    keywords: "appearance light dark system schedule accent forest ocean teal ember violet rose slate indigo custom hex density border radius card flat elevated button solid outline soft shadow frost glass",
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
    id: "custom-theme",
    label: "My Custom Theme",
    description: "Create, preview, draft & save named custom presets",
    keywords: "my custom theme preset create builder draft name colours frost background font components save apply",
    icon: Wand2,
  },
  {
    id: "animations",
    label: "Animations",
    description: "12 motion categories, interactive preview & timing guidelines",
    keywords: "animations page transition sidebar dashboard data chart graph card 3d tilt flip table row button magnetic ripple loader shimmer scroll parallax gradient mesh svg form notification profile timing",
    icon: Play,
  },
  {
    id: "widgets",
    label: "Widgets",
    description: "Floating app dock, apps, colour & circle shape",
    keywords: "widgets dock bar hide show add remove apps color density circle rounded collapse expand icons names",
    icon: Layers,
  },
  {
    id: "dashboard",
    label: "Dashboard",
    description: "Show/hide cards, reorder widgets, charts & stats",
    keywords: "dashboard customization widgets cards reorder move charts statistics default view reset layout grid list",
    icon: LayoutDashboard,
  },
  {
    id: "layout",
    label: "Layout & Navigation",
    description: "Sidebar behaviour, position, nav style, width & landing page",
    keywords: "layout navigation sidebar expanded collapsed auto left right header floating icon only width compact standard wide full dashboard grid list landing page",
    icon: LayoutGrid,
  },
  {
    id: "typography",
    label: "Typography",
    description: "Font family, size, weight, text scaling & colour",
    keywords: "typography font inter roboto system serif size small medium large weight regular bold scaling 90 100 110 120 tabular numbers text colour",
    icon: Type,
  },
  {
    id: "styling",
    label: "Component Styling",
    description: "Inputs, dropdowns, tables, checkboxes, toggles, modals & colours",
    keywords: "component styling input outlined filled dropdown table minimal bordered checkbox square rounded toggle compact modal tooltip divider radius shadow",
    icon: SlidersVertical,
  },
  {
    id: "background",
    label: "Background",
    description: "Default room, solid or custom colour, patterns, upload & sidebar glass",
    keywords: "background default solid color custom hex pattern upload image wallpaper transparent sidebar brightness tone",
    icon: ImageIcon,
  },
  {
    id: "table",
    label: "Table & Data Display",
    description: "Rows per page, row height, columns, sticky header & sorting",
    keywords: "table data display rows page 10 25 50 100 row height columns sticky header sort ascending descending row numbers projects",
    icon: Table2,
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

export function SettingsView() {
  const {
    setActiveNav,
    activeSettingsCategory,
    setActiveSettingsCategory,
    settings,
    updateSettings,
    resetSettings,
    resetAppearance,
    setReduceMotion,
    toggleSidebarMode,
    setFloatingPosition,
    updateWidgetDock,
    addWidgetApp,
    removeWidgetApp,
    resetWidgetDock,
  } = useStudio();

  const [searchQuery, setSearchQuery] = useState("");
  const [widgetAppSearch, setWidgetAppSearch] = useState("");
  const [moreOpen, setMoreOpen] = useState(true);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const normalizedAppQuery = widgetAppSearch.trim().toLowerCase();
  const pinnedDockApps = useMemo(
    () =>
      settings.widgetDock.apps
        .map((id) => WIDGET_APP_CATALOG.find((a) => a.id === id))
        .filter((app): app is NonNullable<typeof app> => Boolean(app))
        .filter(
          (app) =>
            !normalizedAppQuery ||
            app.label.toLowerCase().includes(normalizedAppQuery) ||
            app.id.toLowerCase().includes(normalizedAppQuery)
        ),
    [settings.widgetDock.apps, normalizedAppQuery]
  );
  const availableDockApps = useMemo(
    () =>
      WIDGET_APP_CATALOG.filter(
        (app) => !settings.widgetDock.apps.includes(app.id)
      ).filter(
        (app) =>
          !normalizedAppQuery ||
          app.label.toLowerCase().includes(normalizedAppQuery) ||
          app.id.toLowerCase().includes(normalizedAppQuery)
      ),
    [settings.widgetDock.apps, normalizedAppQuery]
  );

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

  const usesBlur = UI_THEME_MAP[settings.uiTheme].usesBlur;
  const sidebarBlurPx = Math.round((settings.sidebarFrost / 100) * 40);
  const railBlurFilter = usesBlur
    ? `blur(${sidebarBlurPx}px) saturate(1.26)`
    : undefined;
  const railBlurStyle = railBlurFilter
    ? { backdropFilter: railBlurFilter, WebkitBackdropFilter: railBlurFilter }
    : undefined;

  const stageBlurPx = Math.round((settings.glassFrost / 100) * 44);
  const stageFilter = usesBlur
    ? `blur(${stageBlurPx}px) saturate(1.22)`
    : undefined;
  const stageBlurStyle = stageFilter
    ? { backdropFilter: stageFilter, WebkitBackdropFilter: stageFilter }
    : undefined;

  return (
    <div
      className={cn(
        "intro-animate flex gap-3 sm:gap-5",
        getNavLayoutDirectionClass(settings.sidebarPosition, true)
      )}
    >
      {/* Adaptive Settings Navigation Rail — mirrors Sidebar Position & Mode */}
      <AdaptiveNavRail
        position={settings.sidebarPosition}
        navigationStyle={settings.navigationStyle}
        sidebarBehaviour={settings.sidebarBehaviour}
        sidebarMode={settings.sidebarMode}
        floatingPosition={settings.floatingPosition}
        onFloatingPositionChange={setFloatingPosition}
        blurStyle={railBlurStyle}
        surfaceClassName="glass-card"
        expandedWidthClass="w-full lg:w-[262px]"
        dockWidthClass="w-full lg:w-[68px]"
        asideClassName="lg:max-h-[calc(100vh-48px)] lg:overflow-y-auto"
        headerClassName="px-3.5 py-2"
        floatingPanelWidth={262}
        floatingCloseClassName="text-[var(--ink)]"
        floatingTriggerIcon={
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm"
            style={{ color: "var(--accent)" }}
            data-studio-icon="true"
          >
            <SlidersVertical className="h-4 w-4" data-no-icon-override="true" />
          </span>
        }
        renderMobileBar={() => (
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <span className="truncate text-[13.5px] font-semibold text-[var(--ink)]">
              {activeCategoryMeta.label}
            </span>
            <button
              type="button"
              onClick={() => setActiveNav("dashboard")}
              className="glass-pill flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-semibold text-[var(--ink)] hover:bg-white/80"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Dashboard</span>
            </button>
          </div>
        )}
        renderHeader={({ isDock }) => (
          <>
            <button
              type="button"
              onClick={() => setActiveNav("dashboard")}
              title="Back to Dashboard"
              className={cn(
                "glass-pill flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full text-[12px] font-semibold text-[var(--ink)] transition-colors hover:bg-white/80",
                isDock ? "h-9 w-9 justify-center p-0" : "px-3 py-1.5"
              )}
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              {!isDock && <span>Dashboard</span>}
            </button>

            <nav
              className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1 py-0.5"
              aria-label="Settings categories"
            >
              {filteredCategories.map((cat) => {
                const Icon = cat.icon;
                const active = activeSettingsCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    data-btn={active ? "accent" : undefined}
                    onClick={() => setActiveSettingsCategory(cat.id)}
                    title={cat.label}
                    className={cn(
                      "flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full text-[12px] transition-all",
                      isDock ? "p-2.5" : "px-3 py-1.5",
                      active
                        ? "font-semibold text-white shadow-sm"
                        : "font-medium text-[var(--ink-2)] hover:bg-white/45 hover:text-[var(--ink)]"
                    )}
                    style={active ? { backgroundColor: "var(--accent)" } : undefined}
                  >
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        active ? "text-white" : "text-[var(--muted)]"
                      )}
                    />
                    {!isDock && <span>{cat.label}</span>}
                  </button>
                );
              })}

              <button
                type="button"
                data-btn={activeSettingsCategory === "more" ? "accent" : undefined}
                onClick={() => setActiveSettingsCategory("more")}
                title="Reset & Shortcuts"
                className={cn(
                  "flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full text-[12px] transition-all",
                  isDock ? "p-2.5" : "px-3 py-1.5",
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
                    "h-3.5 w-3.5 shrink-0",
                    activeSettingsCategory === "more"
                      ? "text-white"
                      : "text-[var(--muted)]"
                  )}
                />
                {!isDock && <span>Reset &amp; Shortcuts</span>}
              </button>
            </nav>

            {!isDock && (
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Find a setting..."
                ariaLabel="Find a setting"
                className="hidden w-44 shrink-0 xl:flex"
                clearable={false}
              />
            )}
          </>
        )}
        renderVertical={({ isDock, isRight, isFloating, isDrawer, closeFloating }) => {
          const compact = isDock && !isFloating && !isDrawer;
          const canClose = isFloating || isDrawer;
          return (
            <>
              <div
                className={cn(
                  "mb-2 flex items-center gap-2",
                  compact ? "flex-col justify-center" : "justify-between"
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (canClose) closeFloating();
                    setActiveNav("dashboard");
                  }}
                  title="Back to Dashboard"
                  className={cn(
                    "glass-pill flex cursor-pointer items-center rounded-full text-[12.5px] font-semibold text-[var(--ink)] transition-colors hover:bg-white/80",
                    compact
                      ? "h-9 w-9 justify-center p-0"
                      : "flex-1 justify-between px-3.5 py-1.5"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                    {!compact && <span>Back to Dashboard</span>}
                  </span>
                </button>

                {!canClose && (
                  <button
                    type="button"
                    data-no-btn-override="true"
                    onClick={toggleSidebarMode}
                    title={isDock ? "Expand sidebar ([)" : "Collapse sidebar ([)"}
                    aria-label={isDock ? "Expand sidebar" : "Collapse sidebar"}
                    className="hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#161412] shadow-sm transition-transform hover:scale-105 lg:flex"
                  >
                    {isRight ? (
                      isDock ? (
                        <ChevronLeft className="h-3.5 w-3.5" data-no-icon-override="true" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" data-no-icon-override="true" />
                      )
                    ) : isDock ? (
                      <ChevronRight className="h-3.5 w-3.5" data-no-icon-override="true" />
                    ) : (
                      <ChevronLeft className="h-3.5 w-3.5" data-no-icon-override="true" />
                    )}
                  </button>
                )}

                {canClose && (
                  <div className="flex items-center gap-1">
                    {isFloating && !isDrawer && (
                      <span
                        className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--muted)]"
                        title="Drag circle to move anywhere"
                      >
                        <GripHorizontal className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={closeFloating}
                      aria-label="Close settings menu"
                      className="glass-pill flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--ink)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {compact ? (
                <button
                  type="button"
                  onClick={toggleSidebarMode}
                  title="Expand & search settings"
                  aria-label="Expand and search settings"
                  className="glass-inset mx-auto mb-2.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              ) : (
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Find a setting..."
                  ariaLabel="Find a setting"
                  className="mb-2.5"
                  clearable={false}
                />
              )}

              <nav className="space-y-0.5" aria-label="Settings categories">
                {filteredCategories.map((cat) => {
                  const Icon = cat.icon;
                  const active = activeSettingsCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      data-btn={active ? "accent" : undefined}
                      onClick={() => {
                        setActiveSettingsCategory(cat.id);
                        if (canClose) closeFloating();
                      }}
                      title={compact ? cat.label : undefined}
                      className={cn(
                        "flex w-full cursor-pointer items-center rounded-full text-left text-[12.5px] transition-all",
                        compact ? "justify-center p-2.5" : "gap-2.5 px-3.5 py-1.5",
                        active
                          ? "font-semibold text-white shadow-sm"
                          : "font-medium text-[var(--ink-2)] hover:bg-white/45 hover:text-[var(--ink)]"
                      )}
                      style={active ? { backgroundColor: "var(--accent)" } : undefined}
                    >
                      <Icon
                        className={cn(
                          "h-3.5 w-3.5 shrink-0",
                          active ? "text-white" : "text-[var(--muted)]"
                        )}
                      />
                      {!compact && <span className="truncate">{cat.label}</span>}
                    </button>
                  );
                })}

                {filteredCategories.length === 0 && !compact && (
                  <div className="px-3 py-4 text-center text-[12px] text-[var(--muted)]">
                    No matching setting categories.
                  </div>
                )}
              </nav>

              <div className="mt-2.5 border-t border-[var(--line)] pt-2">
                {!compact && (
                  <button
                    type="button"
                    onClick={() => setMoreOpen((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between px-3 py-1 text-[10.5px] font-semibold tracking-[0.08em] text-[var(--muted)] uppercase hover:text-[var(--ink)]"
                  >
                    <span>MORE</span>
                    {moreOpen ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}

                {(moreOpen || compact) && (
                  <div className="mt-0.5 space-y-0.5">
                    <button
                      type="button"
                      data-btn={activeSettingsCategory === "more" ? "accent" : undefined}
                      onClick={() => {
                        setActiveSettingsCategory("more");
                        if (canClose) closeFloating();
                      }}
                      title={compact ? "Reset & Shortcuts" : undefined}
                      className={cn(
                        "flex w-full cursor-pointer items-center rounded-full text-left text-[12.5px] transition-all",
                        compact ? "justify-center p-2.5" : "gap-2.5 px-3.5 py-1.5",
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
                          "h-3.5 w-3.5 shrink-0",
                          activeSettingsCategory === "more"
                            ? "text-white"
                            : "text-[var(--muted)]"
                        )}
                      />
                      {!compact && <span>Reset &amp; Shortcuts</span>}
                    </button>
                  </div>
                )}
              </div>
            </>
          );
        }}
      />

      {/* Settings Detail Stage */}
      <main
        className={cn(
          "studio-stage min-w-0 flex-1 overflow-x-clip rounded-[26px] p-3.5 sm:rounded-[34px] sm:p-5 md:p-6",
          settings.containerWidth === "full"
            ? "sm:min-h-[calc(100vh-24px)]"
            : "sm:min-h-[calc(100vh-48px)]"
        )}
        style={stageBlurStyle}
      >
        <div className="relative z-10 space-y-4">
          <header className="flex flex-wrap items-center justify-between gap-4 px-1">
          <div>
            <h1 className="text-[36px] font-semibold leading-[1.08] tracking-[-1.1px] text-[var(--ink)]">
              {activeCategoryMeta.label}
            </h1>
            <p className="mt-1 text-[13.5px] text-[var(--muted)]">
              {activeCategoryMeta.description} · Every change is live
            </p>
          </div>
          {settings.sidebarPosition === "floating" && (
            <button
              type="button"
              onClick={() => setActiveNav("dashboard")}
              className="glass-pill flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-semibold text-[var(--ink)] transition-colors hover:bg-white/80"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Dashboard</span>
            </button>
          )}
        </header>

        {activeSettingsCategory === "profile" && <ProfilePanel />}
        {activeSettingsCategory === "notifications" && <NotificationsPanel />}
        {activeSettingsCategory === "appearance" && <AppearancePanel />}
        {activeSettingsCategory === "theme" && <ThemeGalleryCard />}
        {activeSettingsCategory === "custom-theme" && <MyCustomThemePanel />}
        {activeSettingsCategory === "animations" && <AnimationsPanel />}

        {activeSettingsCategory === "widgets" && (
          <PreviewSplitLayout
            preview={
              <>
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

                <div className="relative flex min-h-[116px] items-center justify-center overflow-hidden rounded-[20px] border border-white/40 p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={settings.backgroundImage || "/images/room-backdrop.jpg"}
                    alt=""
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    style={{ filter: "brightness(0.88) saturate(1.1)" }}
                  />
                  <div className="relative z-10 mx-auto flex w-full max-w-[660px] items-center justify-end">
                    {settings.widgetDock.visible ? (
                      <WidgetDockSurface preview />
                    ) : (
                      <div className="rounded-full border border-white/30 bg-black/45 px-4 py-2 text-[12.5px] font-medium text-white backdrop-blur-md">
                        Widget dock is hidden — turn on &ldquo;Show widget dock&rdquo; below
                      </div>
                    )}
                  </div>
                </div>
              </>
            }
          >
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
                <PremiumDropdown<"expanded" | "circle">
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
                <PremiumDropdown<"icons" | "icons-names">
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

              <ColorSwatchPicker
                swatches={["#3d3026", "#171513", "#66122b", "#203d6e", "#1c543e", "#ffffff"]}
                value={settings.widgetDock.color}
                onChange={(color) => updateWidgetDock({ color })}
                defaultHex="#3d3026"
                labelPrefix="Dock color"
                size="md"
                className="mt-5 gap-2.5"
              />

              <RangeSlider
                label="Dock density"
                valueLabel={`${settings.widgetDock.density}%`}
                value={settings.widgetDock.density}
                min={0}
                max={100}
                onChange={(density) => updateWidgetDock({ density })}
                ariaLabel="Widget dock density"
                className="mt-5"
              />
            </section>

            <section className="glass-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-[18px] font-semibold text-[var(--ink)]">
                    Add or remove dock apps
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[var(--muted)]">
                    Choose which workspace apps appear inside the floating Widget Dock
                  </p>
                </div>

                <SearchInput
                  value={widgetAppSearch}
                  onChange={setWidgetAppSearch}
                  placeholder="Search apps..."
                  ariaLabel="Search dock apps"
                  className="w-full py-2 sm:w-[240px]"
                />
              </div>

              <div className="mt-4">
                <div className="mb-2 text-[11.5px] font-semibold uppercase tracking-wider text-[var(--faint)]">
                  In dock ({pinnedDockApps.length}
                  {normalizedAppQuery ? ` matching of ${settings.widgetDock.apps.length}` : ""})
                </div>
                <div className="flex flex-wrap gap-2">
                  {pinnedDockApps.map((app) => (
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
                  ))}
                  {pinnedDockApps.length === 0 && (
                    <span className="text-[12px] text-[var(--muted)]">
                      {normalizedAppQuery
                        ? `No pinned apps match "${widgetAppSearch.trim()}".`
                        : "No apps pinned. Add apps below."}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <div className="mb-2 text-[11.5px] font-semibold uppercase tracking-wider text-[var(--faint)]">
                  Available apps ({availableDockApps.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableDockApps.map((app) => (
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
                  {availableDockApps.length === 0 && (
                    <span className="text-[12px] text-[var(--muted)]">
                      {normalizedAppQuery
                        ? `No available apps match "${widgetAppSearch.trim()}".`
                        : "All studio apps are currently added to your dock."}
                    </span>
                  )}
                </div>
              </div>
            </section>
          </PreviewSplitLayout>
        )}

        {activeSettingsCategory === "dashboard" && <DashboardCustomizationPanel />}
        {activeSettingsCategory === "layout" && <LayoutNavigationPanel />}
        {activeSettingsCategory === "typography" && <TypographyPanel />}
        {activeSettingsCategory === "styling" && <ComponentStylingPanel />}
        {activeSettingsCategory === "background" && <BackgroundPanel />}
        {activeSettingsCategory === "table" && <TableDataPanel />}

        {activeSettingsCategory === "accessibility" && (
          <section className="glass-card divide-y divide-[var(--line)] p-6">
            <SettingRow
              title="Reduce motion"
              description="Turns off entrance and hover animations across the workspace"
              className="pb-5"
              wrapControls={false}
            >
              <ToggleSwitch
                checked={settings.reduceMotion}
                onChange={setReduceMotion}
                label="Reduce motion"
              />
            </SettingRow>

            <SettingRow
              title="High contrast text"
              description="Strengthens ink contrast against translucent glass surfaces"
              className="py-5"
              wrapControls={false}
            >
              <ToggleSwitch
                checked={settings.highContrast}
                onChange={(highContrast) => updateSettings({ highContrast })}
                label="High contrast text"
              />
            </SettingRow>

            <SettingRow
              title="Enhanced focus outlines"
              description="Shows bold accent focus rings when navigating via keyboard"
              className="pt-5"
              wrapControls={false}
            >
              <ToggleSwitch
                checked={settings.enhancedFocus}
                onChange={(enhancedFocus) => updateSettings({ enhancedFocus })}
                label="Enhanced focus outlines"
              />
            </SettingRow>
          </section>
        )}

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
              <PremiumDropdown<"USD" | "EUR" | "GBP" | "INR">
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
              <PremiumDropdown<"mdy" | "dmy" | "iso">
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
              <PremiumDropdown<"12h" | "24h">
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
              <PremiumDropdown<"monday" | "sunday">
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
                onClick={() => setResetConfirmOpen(true)}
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
      </main>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={resetSettings}
        variant="danger"
        title="Reset all studio settings?"
        description="This restores every theme, typography, component styling, layout, and background preference back to factory defaults."
        confirmLabel="Reset Everything"
      />
    </div>
  );
}
