"use client";

import React from "react";
import { useStudio } from "@/contexts/StudioContext";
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
  const { introKey } = useStudio();

  return (
    <div
      key={introKey}
      className="intro-animate grid grid-cols-12 gap-[18px]"
    >
      {/* Row 1: Hero + Today's Schedule */}
      <HeroSprintCard />
      <ScheduleCard />

      {/* Row 2: 4 KPI Cards */}
      <KpiRow />

      {/* Row 3: 6 Quick Action Pills */}
      <QuickActionsRow />

      {/* Row 4: Revenue Stacked Bar + Client Donut */}
      <RevenueChartsRow />

      {/* Row 5: Projects in flight + Time tracker */}
      <ProjectsAndTimerRow />

      {/* Row 6: Team pulse + Focus time + Studio health */}
      <TeamFocusHealthRow />

      {/* Row 7: Tasks heatmap + Up next / PRO + Monthly target */}
      <TasksUpNextTargetRow />

      {/* Row 8: Waiting on payment + Notifications */}
      <BillingAndNotificationsRow />

      {/* Row 9: Latest media + Live activity */}
      <MediaAndActivityRow />

      {/* Row 10: Project pipeline + Top performers */}
      <PipelineAndPerformersRow />
    </div>
  );
}
