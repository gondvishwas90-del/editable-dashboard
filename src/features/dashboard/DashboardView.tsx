"use client";

import React from "react";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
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

export function DashboardView() {
  const { introKey, settings } = useStudio();

  const gapClass =
    settings.gridGap === "compact"
      ? "gap-3"
      : settings.gridGap === "relaxed"
        ? "gap-6"
        : "gap-[18px]";

  return (
    <div key={introKey} className={cn("intro-animate grid grid-cols-12", gapClass)}>
      <HeroSprintCard />
      <ScheduleCard />
      <KpiRow />
      <QuickActionsRow />
      <RevenueChartsRow />
      <ProjectsAndTimerRow />
      <TeamFocusHealthRow />
      <TasksUpNextTargetRow />
      <BillingAndNotificationsRow />
      <MediaAndActivityRow />
      <PipelineAndPerformersRow />
    </div>
  );
}
