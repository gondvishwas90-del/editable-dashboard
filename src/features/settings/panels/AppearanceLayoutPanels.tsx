"use client";

import React from "react";
import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";
import { SIDEBAR_SECTIONS } from "@/config/navigation";
import { useStudio } from "@/contexts/StudioContext";
import type { DashboardWidgetId, NavItemId, SidebarPosition } from "@/types/dashboard";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ToggleSwitch, sliderTrackBg } from "../SettingsControls";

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

export function AppearancePanel() {
  const {
    settings,
    updateSettings,
    setGlassFrost,
    setSidebarFrost,
    setCardFrost,
    resetAppearance,
  } = useStudio();

  return (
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
          <SegmentedControl<"light" | "dark" | "system" | "schedule">
            size="sm"
            value={settings.themeMode}
            onChange={(themeMode) => updateSettings({ themeMode })}
            options={[
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
              { value: "system", label: "System Default" },
              { value: "schedule", label: "Auto Schedule" },
            ]}
          />
        </div>

        {settings.themeMode === "schedule" && (
          <div className="glass-inset flex flex-wrap items-center gap-4 rounded-[16px] px-4 py-3 text-[12.5px]">
            <span className="font-medium text-[var(--ink)]">Dark hours:</span>
            <label className="flex items-center gap-2 text-[var(--muted)]">
              <span>From</span>
              <input
                type="time"
                value={settings.themeScheduleStart}
                onChange={(e) =>
                  updateSettings({ themeScheduleStart: e.target.value })
                }
                className="rounded-[10px] border border-[var(--line-2)] bg-white/70 px-2.5 py-1 text-[var(--ink)]"
              />
            </label>
            <label className="flex items-center gap-2 text-[var(--muted)]">
              <span>Until</span>
              <input
                type="time"
                value={settings.themeScheduleEnd}
                onChange={(e) =>
                  updateSettings({ themeScheduleEnd: e.target.value })
                }
                className="rounded-[10px] border border-[var(--line-2)] bg-white/70 px-2.5 py-1 text-[var(--ink)]"
              />
            </label>
          </div>
        )}
      </div>

      {/* 3 Frost Sliders */}
      <div className="grid grid-cols-1 gap-6 border-b border-[var(--line)] pb-6 md:grid-cols-3">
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
            style={{ background: sliderTrackBg(settings.glassFrost, 0, 100) }}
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
            style={{ background: sliderTrackBg(settings.sidebarFrost, 0, 100) }}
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
            style={{ background: sliderTrackBg(settings.cardFrost, 0, 100) }}
          />
        </div>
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
        <SegmentedControl<"comfortable" | "standard" | "compact">
          size="sm"
          value={settings.interfaceDensity}
          onChange={(interfaceDensity) => updateSettings({ interfaceDensity })}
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
          <SegmentedControl<"overview" | "compact" | "custom">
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

        <div className="flex items-center justify-between gap-4 pt-5">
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

export function LayoutNavigationPanel() {
  const {
    settings,
    updateSettings,
    setSidebarMode,
    setSidebarPosition,
    replayIntro,
  } = useStudio();

  const allNavItems = SIDEBAR_SECTIONS.flatMap((s) => s.items);

  return (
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
            Sidebar Behaviour
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Expanded, Collapsed icon rail, or Auto-collapse on narrow screens
          </div>
        </div>
        <SegmentedControl<"expanded" | "collapsed" | "auto">
          size="sm"
          value={settings.sidebarBehaviour}
          onChange={(sidebarBehaviour) => {
            updateSettings({ sidebarBehaviour });
            if (sidebarBehaviour === "collapsed") setSidebarMode("dock");
            if (sidebarBehaviour === "expanded") setSidebarMode("open");
          }}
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
        <SegmentedControl<"default" | "icon-only" | "icon-text">
          size="sm"
          value={settings.navigationStyle}
          onChange={(navigationStyle) => updateSettings({ navigationStyle })}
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
        <SegmentedControl<"compact" | "standard" | "wide" | "full">
          size="sm"
          value={settings.containerWidth}
          onChange={(containerWidth) => updateSettings({ containerWidth })}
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
        <SegmentedControl<"grid" | "list">
          size="sm"
          value={settings.dashboardLayout}
          onChange={(dashboardLayout) => updateSettings({ dashboardLayout })}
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
          <SegmentedControl<"dashboard" | "last-opened" | "custom">
            size="sm"
            value={settings.defaultLandingPage}
            onChange={(defaultLandingPage) => updateSettings({ defaultLandingPage })}
            options={[
              { value: "dashboard", label: "Dashboard" },
              { value: "last-opened", label: "Last Opened" },
              { value: "custom", label: "Custom Page" },
            ]}
          />
        </div>

        {settings.defaultLandingPage === "custom" && (
          <div className="flex items-center justify-end gap-2">
            <span className="text-[12px] text-[var(--muted)]">Custom page:</span>
            <select
              value={settings.customLandingPage}
              onChange={(e) =>
                updateSettings({ customLandingPage: e.target.value as NavItemId })
              }
              className="glass-pill rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--ink)] outline-none"
            >
              {allNavItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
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
  );
}
