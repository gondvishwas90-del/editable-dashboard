"use client";

import React from "react";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { DashboardWidgetId } from "@/types/dashboard";
import { BillingAndNotificationsRow } from "./BillingAndNotificationsRow";
import { HeroSprintCard } from "./HeroSprintCard";
import { KpiRow } from "./KpiRow";
import { MediaAndActivityRow } from "./MediaAndActivityRow";
import { PipelineAndPerformersRow } from "./PipelineAndPerformersRow";
import { ProjectsAndTimerRow } from "./ProjectsAndTimerRow";
import { QuickActionsRow } from "./QuickActionsRow";
import { RevenueChartsRow } from "./RevenueChartsRow";
import { ScheduleCard } from "./ScheduleCard";
import { TasksUpNextTargetRow } from "./TasksUpNextTargetRow";
import { TeamFocusHealthRow } from "./TeamFocusHealthRow";

const COMPACT_VIEW_HIDDEN = new Set<DashboardWidgetId>([
  "media-activity",
  "pipeline-performers",
  "billing-notifications",
]);

export function DashboardView() {
  const { introKey, settings } = useStudio();
  const { dashboardCustomization, dashboardLayout } = settings;

  const gapClass =
    settings.gridGap === "compact"
      ? "gap-3"
      : settings.gridGap === "relaxed"
        ? "gap-6"
        : "gap-[18px]";

  const renderWidgetRow = (id: DashboardWidgetId) => {
    if (!dashboardCustomization.visibleWidgets[id]) return null;
    if (
      dashboardCustomization.defaultView === "compact" &&
      COMPACT_VIEW_HIDDEN.has(id)
    ) {
      return null;
    }
    if (id === "kpis" && !dashboardCustomization.showStatistics) return null;
    if (id === "revenue-charts" && !dashboardCustomization.showCharts) return null;

    switch (id) {
      case "hero-schedule":
        return (
          <React.Fragment key={id}>
            <HeroSprintCard />
            <ScheduleCard />
          </React.Fragment>
        );
      case "kpis":
        return <KpiRow key={id} />;
      case "quick-actions":
        return <QuickActionsRow key={id} />;
      case "revenue-charts":
        return <RevenueChartsRow key={id} />;
      case "projects-timer":
        return <ProjectsAndTimerRow key={id} />;
      case "team-focus-health":
        return <TeamFocusHealthRow key={id} />;
      case "tasks-upnext-target":
        return <TasksUpNextTargetRow key={id} />;
      case "billing-notifications":
        return <BillingAndNotificationsRow key={id} />;
      case "media-activity":
        return <MediaAndActivityRow key={id} />;
      case "pipeline-performers":
        return <PipelineAndPerformersRow key={id} />;
      default:
        return null;
    }
  };

  return (
    <div
      key={introKey}
      className={cn(
        "intro-animate",
        dashboardLayout === "list"
          ? cn("flex flex-col", gapClass)
          : cn("grid grid-cols-12", gapClass)
      )}
    >
      {dashboardCustomization.widgetOrder.map((id) => renderWidgetRow(id))}
    </div>
  );
}
