"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  FolderKanban,
  Home,
  Layers,
  RotateCcw,
  Settings,
} from "lucide-react";
import { SIDEBAR_SECTIONS } from "@/config/navigation";
import { UI_THEME_MAP } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { useDraftHistory } from "@/hooks/useDraftHistory";
import { cn } from "@/lib/cn";
import type {
  DashboardWidgetId,
  NavItemId,
  SidebarPosition,
  StudioSettings,
} from "@/types/dashboard";
import { BackdropSurface } from "@/components/ui/BackdropSurface";
import { PremiumDropdown } from "@/components/ui/PremiumDropdown";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { PreviewSaveBar, PreviewSplitLayout, ToggleSwitch } from "../SettingsControls";

const WIDGET_LABELS: Record<DashboardWidgetId, { title: string; subtitle: string }> = {
  "hero-schedule": {
    title: "Hero Sprint & Today's Schedule",
    subtitle: "Sprint progress banner and daily meeting strip",
  },
  kpis: {
    title: "KPI Statistics Row",
    subtitle: "Active projects, Tasks done, Revenue 30d & Hours tracked",
  },
  "quick-actions": {
    title: "Quick Actions Row",
    subtitle: "6 shortcut pills (New project, Send invoice, Start timer, etc.)",
  },
  "revenue-charts": {
    title: "Revenue & Client Donut Charts",
    subtitle: "Stacked monthly revenue bar chart and client breakdown",
  },
  "projects-timer": {
    title: "Projects in Flight & Time Tracker",
    subtitle: "Active project rows and live running timer",
  },
  "team-focus-health": {
    title: "Team Pulse, Focus Time & Studio Health",
    subtitle: "Online members, focus gauge and health rings",
  },
  "tasks-upnext-target": {
    title: "Tasks Heatmap, Up Next, Pro & Target",
    subtitle: "Daily task tiles, next call, Pro card and monthly goal",
  },
  "billing-notifications": {
    title: "Waiting on Payment & Notifications",
    subtitle: "Open invoices aging bar and unread notification cards",
  },
  "media-activity": {
    title: "Latest Media & Live Activity",
    subtitle: "Studio video library and live workspace feed",
  },
  "pipeline-performers": {
    title: "Project Pipeline & Top Performers",
    subtitle: "Stage budgets and 30-day team leaderboard",
  },
};

type AppearanceDraft = Pick<
  StudioSettings,
  | "themeMode"
  | "themeScheduleStart"
  | "themeScheduleEnd"
  | "glassFrost"
  | "sidebarFrost"
  | "cardFrost"
  | "interfaceDensity"
  | "surfaceContrast"
>;

function extractAppearanceDraft(s: StudioSettings): AppearanceDraft {
  return {
    themeMode: s.themeMode,
    themeScheduleStart: s.themeScheduleStart,
    themeScheduleEnd: s.themeScheduleEnd,
    glassFrost: s.glassFrost,
    sidebarFrost: s.sidebarFrost,
    cardFrost: s.cardFrost,
    interfaceDensity: s.interfaceDensity,
    surfaceContrast: s.surfaceContrast,
  };
}

function AppearancePreview({ draft }: { draft: AppearanceDraft }) {
  const { settings } = useStudio();
  const usesBlur = UI_THEME_MAP[settings.uiTheme].usesBlur;
  const stageBlur = usesBlur
    ? `blur(${Math.round((draft.glassFrost / 100) * 24)}px) saturate(1.2)`
    : undefined;
  const sidebarBlur = usesBlur
    ? `blur(${Math.round((draft.sidebarFrost / 100) * 22)}px) saturate(1.2)`
    : undefined;
  const cardBlur = usesBlur
    ? `blur(${Math.round((draft.cardFrost / 100) * 18)}px)`
    : undefined;

  return (
    <div className="relative flex min-h-[250px] items-center justify-center overflow-hidden p-4 lg:min-h-[300px]">
      <BackdropSurface
        mode={settings.backgroundMode}
        color={settings.backgroundColor}
        pattern={settings.backgroundPattern}
        imageUrl={settings.backgroundImage}
        brightness={settings.backdropBrightness}
        tone={settings.backdropTone}
      />

      <div className="relative z-10 flex w-full gap-2.5">
        <div
          className="studio-sidebar flex w-20 shrink-0 flex-col justify-between rounded-[14px] p-2"
          style={
            sidebarBlur
              ? { backdropFilter: sidebarBlur, WebkitBackdropFilter: sidebarBlur }
              : undefined
          }
        >
          <div className="space-y-1">
            <span className="block rounded-full bg-[var(--sidebar-active-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--sidebar-active-ink)]">
              Overview
            </span>
            <span className="block px-2 text-[9.5px] text-[var(--sidebar-ink)] opacity-80">
              Projects
            </span>
            <span className="block px-2 text-[9.5px] text-[var(--sidebar-ink)] opacity-80">
              Themes
            </span>
          </div>
          <span className="mt-4 px-1 text-[9px] text-[var(--sidebar-muted)] tabular-nums">
            {draft.sidebarFrost}% blur
          </span>
        </div>

        <div
          className="studio-stage min-w-0 flex-1 rounded-[18px] p-3"
          style={
            stageBlur
              ? { backdropFilter: stageBlur, WebkitBackdropFilter: stageBlur }
              : undefined
          }
        >
          <div className="mb-2 flex items-center justify-between text-[10.5px] text-[var(--muted)]">
            <span className="font-semibold text-[var(--ink)]">
              Stage · {draft.glassFrost}%
            </span>
            <span className="capitalize">{draft.surfaceContrast} contrast</span>
          </div>

          <div
            className="glass-card p-3"
            style={
              cardBlur
                ? { backdropFilter: cardBlur, WebkitBackdropFilter: cardBlur }
                : undefined
            }
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[var(--ink)]">
                Frosted Bento Card
              </span>
              <span className="text-[10.5px] font-semibold tabular-nums text-[var(--accent)]">
                {draft.cardFrost}% frost
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[var(--muted)]">
              Padding adapts live with {draft.interfaceDensity} density · {draft.themeMode} mode.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppearancePanel() {
  const { settings, updateSettings, resetAppearance, pushToast } = useStudio();
  const savedDraft = useMemo(() => extractAppearanceDraft(settings), [settings]);
  const {
    draft,
    setDraft,
    undo,
    redo,
    discard,
    canUndo,
    canRedo,
    hasChanges,
  } = useDraftHistory(savedDraft);

  const handleSave = () => {
    updateSettings(draft);
    pushToast(
      "Appearance saved",
      "Applied theme mode, frost blur levels, density & contrast."
    );
  };

  return (
    <PreviewSplitLayout
      header={
        <PreviewSaveBar
          hasChanges={hasChanges}
          onSave={handleSave}
          onDiscard={discard}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
          confirmTitle="Save appearance settings?"
          confirmDescription="Theme mode, frost blur sliders, interface density, and contrast will be saved across your workspace."
          confirmLabel="Save Changes"
          confirmDetails={[
            `Mode: ${draft.themeMode}`,
            `Frost: ${draft.glassFrost}% stage · ${draft.sidebarFrost}% sidebar · ${draft.cardFrost}% cards`,
            `Density: ${draft.interfaceDensity} · Contrast: ${draft.surfaceContrast}`,
          ]}
        />
      }
      preview={<AppearancePreview draft={draft} />}
    >
      <section className="glass-card space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div>
            <h2 className="text-[18px] font-semibold text-[var(--ink)]">
              Theme Mode &amp; Frost
            </h2>
            <p className="text-[12px] text-[var(--muted)]">
              Light/Dark scheduling, glass blur intensities &amp; interface density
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

        {/* Theme Mode */}
        <div className="space-y-3 border-b border-[var(--line)] pb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Theme Mode
              </div>
              <div className="text-[12px] text-[var(--muted)]">
                Choose Light, Dark, follow device System Default, or Auto Schedule
              </div>
            </div>
            <PremiumDropdown<"light" | "dark" | "system" | "schedule">
              size="sm"
              value={draft.themeMode}
              onChange={(themeMode) => setDraft((prev) => ({ ...prev, themeMode }))}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "system", label: "System Default" },
                { value: "schedule", label: "Auto Schedule" },
              ]}
            />
          </div>

          {draft.themeMode === "schedule" && (
            <div className="glass-inset flex flex-wrap items-center gap-4 rounded-[16px] px-4 py-3 text-[12.5px]">
              <span className="font-medium text-[var(--ink)]">Dark hours:</span>
              <label className="flex items-center gap-2 text-[var(--muted)]">
                <span>From</span>
                <input
                  type="time"
                  value={draft.themeScheduleStart}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      themeScheduleStart: e.target.value,
                    }))
                  }
                  className="rounded-[10px] border border-[var(--line-2)] bg-white/70 px-2.5 py-1 text-[var(--ink)]"
                />
              </label>
              <label className="flex items-center gap-2 text-[var(--muted)]">
                <span>Until</span>
                <input
                  type="time"
                  value={draft.themeScheduleEnd}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      themeScheduleEnd: e.target.value,
                    }))
                  }
                  className="rounded-[10px] border border-[var(--line-2)] bg-white/70 px-2.5 py-1 text-[var(--ink)]"
                />
              </label>
            </div>
          )}
        </div>

        {/* 3 Frost Sliders */}
        <div className="grid grid-cols-1 gap-5 border-b border-[var(--line)] pb-6 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
          <RangeSlider
            label="Glass frost"
            subtitle={`Main stage blur — ${draft.glassFrost}%`}
            value={draft.glassFrost}
            min={0}
            max={100}
            onChange={(glassFrost) =>
              setDraft((prev) => ({ ...prev, glassFrost }))
            }
            compactHeader={false}
          />

          <RangeSlider
            label="Sidebar frost"
            subtitle={`Navigation blur — ${draft.sidebarFrost}%`}
            value={draft.sidebarFrost}
            min={0}
            max={100}
            onChange={(sidebarFrost) =>
              setDraft((prev) => ({ ...prev, sidebarFrost }))
            }
            compactHeader={false}
          />

          <RangeSlider
            label="Card frost"
            subtitle={`Dashboard cards — ${draft.cardFrost}%`}
            value={draft.cardFrost}
            min={0}
            max={100}
            onChange={(cardFrost) => setDraft((prev) => ({ ...prev, cardFrost }))}
            compactHeader={false}
          />
        </div>

        {/* Interface Density & Surface Contrast */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Interface Density
            </div>
            <div className="text-[12px] text-[var(--muted)]">
              Control padding and breathing room inside cards
            </div>
          </div>
          <PremiumDropdown<"comfortable" | "standard" | "compact">
            size="sm"
            value={draft.interfaceDensity}
            onChange={(interfaceDensity) =>
              setDraft((prev) => ({ ...prev, interfaceDensity }))
            }
            options={[
              { value: "comfortable", label: "Comfortable" },
              { value: "standard", label: "Standard" },
              { value: "compact", label: "Compact" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Surface contrast
            </div>
            <div className="text-[12px] text-[var(--muted)]">
              Adjust glass translucency balance
            </div>
          </div>
          <PremiumDropdown<"soft" | "balanced" | "crisp">
            size="sm"
            value={draft.surfaceContrast}
            onChange={(surfaceContrast) =>
              setDraft((prev) => ({ ...prev, surfaceContrast }))
            }
            options={[
              { value: "soft", label: "Soft" },
              { value: "balanced", label: "Balanced" },
              { value: "crisp", label: "Crisp" },
            ]}
          />
        </div>
      </section>
    </PreviewSplitLayout>
  );
}

export function DashboardCustomizationPanel() {
  const {
    settings,
    updateDashboardCustomization,
    toggleDashboardWidget,
    moveDashboardWidget,
    resetDashboardLayout,
  } = useStudio();
  const dc = settings.dashboardCustomization;

  return (
    <div className="space-y-5">
      <section className="glass-card divide-y divide-[var(--line)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
          <div>
            <h2 className="text-[18px] font-semibold text-[var(--ink)]">
              Dashboard View &amp; Sections
            </h2>
            <p className="text-[12px] text-[var(--muted)]">
              Choose default view, toggle statistics or charts, or reset layout
            </p>
          </div>
          <button
            type="button"
            onClick={resetDashboardLayout}
            className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Dashboard Layout</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Default Dashboard View
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Overview shows all widgets; Compact focuses on core metrics
            </div>
          </div>
          <PremiumDropdown<"overview" | "compact" | "custom">
            size="sm"
            value={dc.defaultView}
            onChange={(defaultView) => updateDashboardCustomization({ defaultView })}
            options={[
              { value: "overview", label: "Overview" },
              { value: "compact", label: "Compact" },
              { value: "custom", label: "Custom" },
            ]}
          />
        </div>

        <div className="flex items-center justify-between gap-4 py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Show Statistics (KPI Cards)
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Display the 4 top KPI cards on Dashboard
            </div>
          </div>
          <ToggleSwitch
            checked={dc.showStatistics}
            onChange={(showStatistics) =>
              updateDashboardCustomization({ showStatistics })
            }
            label="Show statistics"
          />
        </div>

        <div className="flex items-center justify-between gap-4 py-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Show Charts (Revenue &amp; Client Donut)
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Display stacked revenue bar chart and client donut
            </div>
          </div>
          <ToggleSwitch
            checked={dc.showCharts}
            onChange={(showCharts) => updateDashboardCustomization({ showCharts })}
            label="Show charts"
          />
        </div>

        <div className="flex items-center justify-between gap-4 pt-5">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Hover Name on Pointer
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Follow the cursor with the name of hovered cards, charts &amp; controls on Dashboard
            </div>
          </div>
          <ToggleSwitch
            checked={dc.showHoverLabels}
            onChange={(showHoverLabels) =>
              updateDashboardCustomization({ showHoverLabels })
            }
            label="Hover name on pointer"
          />
        </div>
      </section>

      <section className="glass-card p-6">
        <div className="mb-4">
          <h2 className="text-[18px] font-semibold text-[var(--ink)]">
            Show, Hide &amp; Rearrange Widgets
          </h2>
          <p className="text-[12px] text-[var(--muted)]">
            Reorder rows up/down or toggle individual Dashboard cards
          </p>
        </div>

        <div className="space-y-2.5">
          {dc.widgetOrder.map((widgetId, idx) => {
            const meta = WIDGET_LABELS[widgetId];
            return (
              <div
                key={widgetId}
                className="glass-inset flex flex-wrap items-center justify-between gap-3 rounded-[18px] px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                    {meta.title}
                  </div>
                  <div className="text-[11.5px] text-[var(--muted)]">
                    {meta.subtitle}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveDashboardWidget(widgetId, "up")}
                    title="Move up"
                    className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === dc.widgetOrder.length - 1}
                    onClick={() => moveDashboardWidget(widgetId, "down")}
                    title="Move down"
                    className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <ToggleSwitch
                    checked={dc.visibleWidgets[widgetId]}
                    onChange={() => toggleDashboardWidget(widgetId)}
                    label={`Toggle ${meta.title}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

type LayoutDraft = Pick<
  StudioSettings,
  | "sidebarPosition"
  | "sidebarBehaviour"
  | "sidebarMode"
  | "navigationStyle"
  | "containerWidth"
  | "dashboardLayout"
  | "gridGap"
  | "defaultLandingPage"
  | "customLandingPage"
>;

function extractLayoutDraft(s: StudioSettings): LayoutDraft {
  return {
    sidebarPosition: s.sidebarPosition,
    sidebarBehaviour: s.sidebarBehaviour,
    sidebarMode: s.sidebarMode,
    navigationStyle: s.navigationStyle,
    containerWidth: s.containerWidth,
    dashboardLayout: s.dashboardLayout,
    gridGap: s.gridGap,
    defaultLandingPage: s.defaultLandingPage,
    customLandingPage: s.customLandingPage,
  };
}

function LayoutNavigationPreview({ draft }: { draft: LayoutDraft }) {
  const { settings } = useStudio();
  const [miniFloatingOpen, setMiniFloatingOpen] = useState(false);

  const allNavItems = SIDEBAR_SECTIONS.flatMap((s) => s.items);
  const landingId =
    draft.defaultLandingPage === "custom"
      ? draft.customLandingPage
      : draft.defaultLandingPage === "last-opened"
        ? "last-opened"
        : "dashboard";
  const landingLabel =
    landingId === "last-opened"
      ? "Last Opened Page"
      : allNavItems.find((item) => item.id === landingId)?.label ?? "Dashboard";

  const isCollapsed =
    draft.navigationStyle === "icon-only" ||
    draft.sidebarBehaviour === "collapsed" ||
    (draft.navigationStyle !== "icon-text" &&
      draft.sidebarBehaviour !== "auto" &&
      draft.sidebarMode === "dock");

  const widthClass =
    draft.containerWidth === "compact"
      ? "sm:max-w-[58%]"
      : draft.containerWidth === "standard"
        ? "sm:max-w-[74%]"
        : draft.containerWidth === "wide"
          ? "sm:max-w-[88%]"
          : "max-w-full";

  const miniGapClass =
    draft.gridGap === "compact"
      ? "gap-1"
      : draft.gridGap === "relaxed"
        ? "gap-3"
        : "gap-2";

  const miniItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "projects", label: "Projects", icon: FolderKanban },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  const renderSidebarPreview = () => {
    if (draft.sidebarPosition === "floating") {
      return null;
    }

    if (draft.sidebarPosition === "header") {
      return (
        <div className="studio-sidebar flex items-center justify-between gap-2 rounded-[14px] px-2.5 py-1.5 transition-all duration-300">
          <div className="flex items-center gap-1.5">
            <span
              className="flex h-5 w-5 items-center justify-center rounded-[7px] bg-white text-[9px] font-bold"
              style={{ color: "var(--accent)" }}
            >
              {"//"}
            </span>
            {!isCollapsed && (
              <span className="text-[10px] font-semibold text-[var(--sidebar-ink)]">
                Studio
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {miniItems.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === 0;
              return (
                <span
                  key={item.id}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9.5px] font-medium transition-all sm:px-2",
                    active
                      ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-ink)]"
                      : "text-[var(--sidebar-ink)] opacity-80"
                  )}
                >
                  <Icon className="h-2.5 w-2.5 shrink-0" />
                  {!isCollapsed && <span className="hidden sm:inline">{item.label}</span>}
                </span>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div
        className={cn(
          "studio-sidebar flex shrink-0 flex-col justify-between rounded-[16px] p-2 transition-all duration-300",
          isCollapsed ? "w-[40px] items-center" : "w-[88px] sm:w-[116px]"
        )}
      >
        <div className="w-full space-y-2">
          <div
            className={cn(
              "flex items-center gap-1.5",
              isCollapsed ? "justify-center" : "px-1"
            )}
          >
            <span
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[7px] bg-white text-[9px] font-bold"
              style={{ color: "var(--accent)" }}
            >
              {"//"}
            </span>
            {!isCollapsed && (
              <span className="truncate text-[10px] font-semibold text-[var(--sidebar-ink)]">
                {settings.profile.displayName || "Code XR"}
              </span>
            )}
          </div>

          <div className="space-y-1">
            {miniItems.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === 0;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full py-1 text-[9.5px] font-medium transition-all",
                    isCollapsed ? "justify-center px-1" : "px-2",
                    active
                      ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-ink)] shadow-xs"
                      : "text-[var(--sidebar-ink)] opacity-85"
                  )}
                >
                  <Icon className="h-2.5 w-2.5 shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </div>
              );
            })}
          </div>
        </div>

        <div
          className={cn(
            "mt-2 flex items-center gap-1.5 rounded-full bg-white/15 px-1.5 py-1 text-[9px] text-[var(--sidebar-ink)]",
            isCollapsed && "h-5 w-5 justify-center p-0"
          )}
        >
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-white/80" />
          {!isCollapsed && <span className="truncate">Owner</span>}
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden p-4 lg:min-h-[300px]">
      <BackdropSurface
        mode={settings.backgroundMode}
        color={settings.backgroundColor}
        pattern={settings.backgroundPattern}
        imageUrl={settings.backgroundImage}
        brightness={settings.backdropBrightness}
        tone={settings.backdropTone}
      />

      <div
        className={cn(
          "relative z-10 mx-auto w-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          widthClass
        )}
      >
          <div
            className={cn(
              "relative flex gap-2.5 transition-all duration-300",
              draft.sidebarPosition === "header" ||
                draft.sidebarPosition === "floating"
                ? "flex-col"
                : draft.sidebarPosition === "right"
                  ? "flex-row-reverse"
                  : "flex-row"
            )}
          >
            {renderSidebarPreview()}

            {/* Miniature Stage */}
            <div className="studio-stage min-w-0 flex-1 rounded-[20px] p-3 transition-all duration-300">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold text-[var(--ink)]">
                    {settings.profile.greetingPrefix || "Good afternoon"},{" "}
                    {settings.profile.displayName || "Code XR"}
                  </div>
                  <div className="text-[9.5px] text-[var(--muted)]">
                    Launches to: <strong className="text-[var(--ink)]">{landingLabel}</strong>
                    {draft.sidebarBehaviour === "auto" && " · Auto responsive rail"}
                  </div>
                </div>
                <span
                  className="rounded-full px-2 py-0.5 text-[9px] font-semibold text-white"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  {draft.navigationStyle === "icon-only"
                    ? "Icons only"
                    : draft.navigationStyle === "icon-text"
                      ? "Icon + Text"
                      : isCollapsed
                        ? "Collapsed"
                        : "Expanded"}
                </span>
              </div>

              {/* Miniature Dashboard Cards (Grid vs List + Gap) */}
              <div
                className={cn(
                  "transition-all duration-300",
                  draft.dashboardLayout === "list"
                    ? cn("flex flex-col", miniGapClass)
                    : cn("grid grid-cols-12", miniGapClass)
                )}
              >
                <div
                  className="hero-card col-span-8 flex h-12 items-center justify-between rounded-[12px] px-3 text-white"
                  style={{ borderRadius: "12px" }}
                >
                  <div className="space-y-1">
                    <div className="h-2 w-20 rounded-full bg-white/85" />
                    <div className="h-1.5 w-12 rounded-full bg-white/55" />
                  </div>
                  <div className="h-7 w-7 rounded-full border-2 border-white/85 bg-white/15" />
                </div>

                <div
                  className="glass-card col-span-4 flex h-12 flex-col justify-center gap-1 rounded-[12px] px-2.5"
                  style={{ borderRadius: "12px" }}
                >
                  <div className="h-2 w-10 rounded-full bg-[var(--accent)]/80" />
                  <div className="h-1.5 w-14 rounded-full bg-black/15" />
                </div>

                {[0, 1, 2, 3].map((k) => (
                  <div
                    key={k}
                    className={cn(
                      "col-span-3 flex h-9 flex-col justify-between rounded-[10px] p-2",
                      k === 2 ? "kpi-accent-card text-white" : "glass-card"
                    )}
                    style={{ borderRadius: "10px" }}
                  >
                    <div
                      className={cn(
                        "h-1.5 w-6 rounded-full",
                        k === 2 ? "bg-white/80" : "bg-black/15"
                      )}
                    />
                    <div
                      className={cn(
                        "h-2 w-10 rounded-full",
                        k === 2 ? "bg-white" : "bg-[var(--ink)]/70"
                      )}
                    />
                  </div>
                ))}

                <div
                  className="glass-card col-span-8 flex h-11 items-end gap-1.5 rounded-[12px] px-3 pb-2"
                  style={{ borderRadius: "12px" }}
                >
                  {[45, 70, 55, 85, 65, 95].map((h, i) => (
                    <span
                      key={i}
                      className="flex-1 rounded-t-[4px]"
                      style={{
                        height: `${Math.round((h / 100) * 26)}px`,
                        backgroundColor:
                          i === 5 ? "var(--accent)" : "rgba(22,20,18,0.22)",
                      }}
                    />
                  ))}
                </div>

                <div
                  className="glass-card col-span-4 flex h-11 flex-col justify-center gap-1.5 rounded-[12px] px-2.5"
                  style={{ borderRadius: "12px" }}
                >
                  <div className="h-2 w-full rounded-full bg-black/10" />
                  <div
                    className="h-2 w-2/3 rounded-full"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                </div>
              </div>
            </div>

            {/* Interactive Miniature Floating Orb when Sidebar Position = Floating */}
            {draft.sidebarPosition === "floating" && (
              <div className="absolute bottom-2.5 left-2.5 z-20">
                {miniFloatingOpen && (
                  <div className="studio-sidebar mb-1.5 w-[112px] space-y-1 rounded-[12px] p-1.5 shadow-xl">
                    {miniItems.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.id}
                          className={cn(
                            "flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[9px] font-medium",
                            idx === 0
                              ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active-ink)]"
                              : "text-[var(--sidebar-ink)]"
                          )}
                        >
                          <Icon className="h-2.5 w-2.5 shrink-0" />
                          <span>{item.label}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => setMiniFloatingOpen((v) => !v)}
                  title="Preview floating sidebar orb (click to toggle)"
                  className="studio-sidebar flex h-8 w-8 cursor-pointer items-center justify-center rounded-full shadow-lg transition-transform hover:scale-105"
                >
                  <Layers className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
      </div>
    </div>
  );
}

export function LayoutNavigationPanel() {
  const {
    settings,
    updateSettings,
    replayIntro,
    pushToast,
  } = useStudio();

  const savedDraft = useMemo(() => extractLayoutDraft(settings), [settings]);
  const {
    draft,
    setDraft,
    undo,
    redo,
    discard,
    canUndo,
    canRedo,
    hasChanges,
  } = useDraftHistory(savedDraft);

  const allNavItems = SIDEBAR_SECTIONS.flatMap((s) => s.items);

  const handleSave = () => {
    updateSettings(draft);
    pushToast(
      "Layout & navigation saved",
      `Sidebar ${draft.sidebarPosition} · Width ${draft.containerWidth} · ${draft.dashboardLayout} view`
    );
  };

  return (
    <PreviewSplitLayout
      header={
        <PreviewSaveBar
          hasChanges={hasChanges}
          onSave={handleSave}
          onDiscard={discard}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
          confirmTitle="Save layout & navigation?"
          confirmDescription="Sidebar placement, collapse mode, workspace width, grid gap, and landing page will be applied across the studio."
          confirmLabel="Save Changes"
          confirmDetails={[
            `Sidebar: ${draft.sidebarPosition} (${draft.sidebarBehaviour})`,
            `Nav style: ${draft.navigationStyle} · Width: ${draft.containerWidth}`,
            `Layout: ${draft.dashboardLayout} · Gap: ${draft.gridGap}`,
          ]}
        />
      }
      preview={<LayoutNavigationPreview draft={draft} />}
    >
      <section className="glass-card divide-y divide-[var(--line)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Sidebar Position
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Place navigation on left, right, top header, or draggable floating circle
          </div>
        </div>
        <PremiumDropdown<SidebarPosition>
          size="sm"
          value={draft.sidebarPosition}
          onChange={(sidebarPosition) =>
            setDraft((prev) => ({ ...prev, sidebarPosition }))
          }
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
            Sidebar Behaviour
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Expanded, Collapsed icon rail, or Auto-collapse on narrow screens
          </div>
        </div>
        <PremiumDropdown<"expanded" | "collapsed" | "auto">
          size="sm"
          value={draft.sidebarBehaviour}
          onChange={(sidebarBehaviour) =>
            setDraft((prev) => ({
              ...prev,
              sidebarBehaviour,
              sidebarMode:
                sidebarBehaviour === "collapsed"
                  ? "dock"
                  : sidebarBehaviour === "expanded"
                    ? "open"
                    : prev.sidebarMode,
            }))
          }
          options={[
            { value: "expanded", label: "Expanded" },
            { value: "collapsed", label: "Collapsed" },
            { value: "auto", label: "Auto" },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Navigation Style
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Default navigation, Icon Only, or force Icon + Text labels
          </div>
        </div>
        <PremiumDropdown<"default" | "icon-only" | "icon-text">
          size="sm"
          value={draft.navigationStyle}
          onChange={(navigationStyle) =>
            setDraft((prev) => ({ ...prev, navigationStyle }))
          }
          options={[
            { value: "default", label: "Default" },
            { value: "icon-only", label: "Icon Only" },
            { value: "icon-text", label: "Icon + Text" },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Content Width
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Maximum width of the workspace stage
          </div>
        </div>
        <PremiumDropdown<"compact" | "standard" | "wide" | "full">
          size="sm"
          value={draft.containerWidth}
          onChange={(containerWidth) =>
            setDraft((prev) => ({ ...prev, containerWidth }))
          }
          options={[
            { value: "compact", label: "Compact" },
            { value: "standard", label: "Standard" },
            { value: "wide", label: "Wide" },
            { value: "full", label: "Full Width" },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Dashboard Layout
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Multi-column Bento Grid View or single-column List View
          </div>
        </div>
        <PremiumDropdown<"grid" | "list">
          size="sm"
          value={draft.dashboardLayout}
          onChange={(dashboardLayout) =>
            setDraft((prev) => ({ ...prev, dashboardLayout }))
          }
          options={[
            { value: "grid", label: "Grid View" },
            { value: "list", label: "List View" },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Dashboard Grid Gap
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Spacing between cards on the Dashboard
          </div>
        </div>
        <PremiumDropdown<"compact" | "standard" | "relaxed">
          size="sm"
          value={draft.gridGap}
          onChange={(gridGap) => setDraft((prev) => ({ ...prev, gridGap }))}
          options={[
            { value: "compact", label: "Compact" },
            { value: "standard", label: "Standard" },
            { value: "relaxed", label: "Relaxed" },
          ]}
        />
      </div>

      <div className="space-y-3 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-[14px] font-semibold text-[var(--ink)]">
              Default Landing Page
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Choose which screen opens when you launch the workspace
            </div>
          </div>
          <PremiumDropdown<"dashboard" | "last-opened" | "custom">
            size="sm"
            value={draft.defaultLandingPage}
            onChange={(defaultLandingPage) =>
              setDraft((prev) => ({ ...prev, defaultLandingPage }))
            }
            options={[
              { value: "dashboard", label: "Dashboard" },
              { value: "last-opened", label: "Last Opened" },
              { value: "custom", label: "Custom Page" },
            ]}
          />
        </div>

        {draft.defaultLandingPage === "custom" && (
          <div className="flex items-center justify-end gap-2">
            <span className="text-[12px] text-[var(--muted)]">Custom page:</span>
            <PremiumDropdown<NavItemId>
              size="sm"
              ariaLabel="Custom landing page"
              value={draft.customLandingPage}
              onChange={(customLandingPage) =>
                setDraft((prev) => ({ ...prev, customLandingPage }))
              }
              options={allNavItems.map((item) => ({
                value: item.id,
                label: item.label,
              }))}
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Intro Animation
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
    </PreviewSplitLayout>
  );
}
