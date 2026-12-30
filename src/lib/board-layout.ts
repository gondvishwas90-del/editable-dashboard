import type {
  DashboardBoardCardItem,
  DashboardCardId,
  DashboardCardSpan,
  DashboardWidgetId,
} from "@/types/dashboard";

export interface DashboardCardMeta {
  id: DashboardCardId;
  title: string;
  description: string;
  category: "Overview" | "KPIs" | "Finance" | "Operations" | "Team" | "Activity";
  defaultSpan: DashboardCardSpan;
  allowedSpans: DashboardCardSpan[];
  groupWidgetId: DashboardWidgetId;
}

export const BOARD_SPAN_CLASSES: Record<DashboardCardSpan, string> = {
  3: "col-span-12 sm:col-span-6 lg:col-span-3",
  4: "col-span-12 md:col-span-6 lg:col-span-4",
  5: "col-span-12 lg:col-span-5",
  6: "col-span-12 md:col-span-6 lg:col-span-6",
  7: "col-span-12 lg:col-span-7",
  8: "col-span-12 lg:col-span-8",
  9: "col-span-12 lg:col-span-9",
  12: "col-span-12",
};

export const DASHBOARD_CARD_CATALOG: DashboardCardMeta[] = [
  {
    id: "hero-sprint",
    title: "Sprint Overview Hero",
    description: "Weekly sprint summary banner and live teammate orbit",
    category: "Overview",
    defaultSpan: 8,
    allowedSpans: [6, 7, 8, 9, 12],
    groupWidgetId: "hero-schedule",
  },
  {
    id: "schedule",
    title: "Today's Schedule",
    description: "Calendar strip and upcoming daily calls",
    category: "Overview",
    defaultSpan: 4,
    allowedSpans: [3, 4, 5, 6, 8, 12],
    groupWidgetId: "hero-schedule",
  },
  {
    id: "kpi-projects",
    title: "Active Projects KPI",
    description: "Live active projects count and trend sparkline",
    category: "KPIs",
    defaultSpan: 3,
    allowedSpans: [3, 4, 6],
    groupWidgetId: "kpis",
  },
  {
    id: "kpi-tasks",
    title: "Tasks Done KPI",
    description: "7-day task velocity counter and sparkline",
    category: "KPIs",
    defaultSpan: 3,
    allowedSpans: [3, 4, 6],
    groupWidgetId: "kpis",
  },
  {
    id: "kpi-revenue",
    title: "Revenue 30d KPI",
    description: "30-day revenue metric card and sparkline",
    category: "KPIs",
    defaultSpan: 3,
    allowedSpans: [3, 4, 6],
    groupWidgetId: "kpis",
  },
  {
    id: "kpi-hours",
    title: "Hours Tracked KPI",
    description: "Weekly tracked studio hours and team capacity",
    category: "KPIs",
    defaultSpan: 3,
    allowedSpans: [3, 4, 6],
    groupWidgetId: "kpis",
  },
  {
    id: "quick-actions",
    title: "Quick Actions Bar",
    description: "Shortcut pills for creating projects, invoices & timer",
    category: "Overview",
    defaultSpan: 12,
    allowedSpans: [6, 8, 12],
    groupWidgetId: "quick-actions",
  },
  {
    id: "revenue-chart",
    title: "Revenue & Profit Chart",
    description: "Multi-month stacked paid vs. profit bar graph",
    category: "Finance",
    defaultSpan: 8,
    allowedSpans: [5, 6, 7, 8, 9, 12],
    groupWidgetId: "revenue-charts",
  },
  {
    id: "revenue-client",
    title: "Revenue by Client",
    description: "Client revenue share donut ring and breakdown",
    category: "Finance",
    defaultSpan: 4,
    allowedSpans: [3, 4, 5, 6, 8],
    groupWidgetId: "revenue-charts",
  },
  {
    id: "projects-flight",
    title: "Projects in Flight",
    description: "Sortable table of active client deliverables",
    category: "Operations",
    defaultSpan: 8,
    allowedSpans: [6, 7, 8, 9, 12],
    groupWidgetId: "projects-timer",
  },
  {
    id: "time-tracker",
    title: "Time Tracker",
    description: "Live studio stopwatch and today's time logs",
    category: "Operations",
    defaultSpan: 4,
    allowedSpans: [3, 4, 5, 6, 8],
    groupWidgetId: "projects-timer",
  },
  {
    id: "team-pulse",
    title: "Team Pulse",
    description: "Online teammates and current role availability",
    category: "Team",
    defaultSpan: 4,
    allowedSpans: [3, 4, 5, 6, 8],
    groupWidgetId: "team-focus-health",
  },
  {
    id: "focus-time",
    title: "Daily Focus Gauge",
    description: "Deep work vs. admin time semi-circular gauge",
    category: "Team",
    defaultSpan: 4,
    allowedSpans: [3, 4, 5, 6, 8],
    groupWidgetId: "team-focus-health",
  },
  {
    id: "studio-health",
    title: "Studio Health Rings",
    description: "On-time, utilization & billable health scores",
    category: "Team",
    defaultSpan: 4,
    allowedSpans: [3, 4, 5, 6, 8],
    groupWidgetId: "team-focus-health",
  },
  {
    id: "tasks-heatmap",
    title: "Tasks Completion Heatmap",
    description: "Weekly/monthly task streak intensity grid",
    category: "Operations",
    defaultSpan: 5,
    allowedSpans: [4, 5, 6, 8, 12],
    groupWidgetId: "tasks-upnext-target",
  },
  {
    id: "upnext-pro",
    title: "Up Next & Studio Pro",
    description: "Next scheduled call reminder and workspace plan card",
    category: "Overview",
    defaultSpan: 4,
    allowedSpans: [3, 4, 5, 6, 8],
    groupWidgetId: "tasks-upnext-target",
  },
  {
    id: "monthly-target",
    title: "Monthly Revenue Target",
    description: "Circular progress ring against monthly revenue goal",
    category: "Finance",
    defaultSpan: 3,
    allowedSpans: [3, 4, 5, 6],
    groupWidgetId: "tasks-upnext-target",
  },
  {
    id: "waiting-payment",
    title: "Waiting on Payment",
    description: "Outstanding invoice aging and 1-click mark paid",
    category: "Finance",
    defaultSpan: 7,
    allowedSpans: [5, 6, 7, 8, 12],
    groupWidgetId: "billing-notifications",
  },
  {
    id: "notifications",
    title: "Notifications Feed",
    description: "Filterable mentions, alerts & client reviews",
    category: "Activity",
    defaultSpan: 5,
    allowedSpans: [4, 5, 6, 8, 12],
    groupWidgetId: "billing-notifications",
  },
  {
    id: "latest-media",
    title: "Latest Media Library",
    description: "Featured demo video and recent studio walkthroughs",
    category: "Activity",
    defaultSpan: 8,
    allowedSpans: [6, 7, 8, 9, 12],
    groupWidgetId: "media-activity",
  },
  {
    id: "live-activity",
    title: "Live Activity Feed",
    description: "Real-time comments, uploads and workspace actions",
    category: "Activity",
    defaultSpan: 4,
    allowedSpans: [3, 4, 5, 6, 8],
    groupWidgetId: "media-activity",
  },
  {
    id: "project-pipeline",
    title: "Project Pipeline",
    description: "Stage-by-stage budget and project distribution",
    category: "Operations",
    defaultSpan: 6,
    allowedSpans: [4, 5, 6, 8, 12],
    groupWidgetId: "pipeline-performers",
  },
  {
    id: "top-performers",
    title: "Top Performers",
    description: "30-day team leaderboard by completed tasks",
    category: "Team",
    defaultSpan: 6,
    allowedSpans: [4, 5, 6, 8, 12],
    groupWidgetId: "pipeline-performers",
  },
];

export const DASHBOARD_CARD_MAP: Record<DashboardCardId, DashboardCardMeta> =
  DASHBOARD_CARD_CATALOG.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<DashboardCardId, DashboardCardMeta>
  );

export const DEFAULT_BOARD_LAYOUT: DashboardBoardCardItem[] =
  DASHBOARD_CARD_CATALOG.map((meta) => ({
    id: meta.id,
    visible: true,
    colSpan: meta.defaultSpan,
    compact: false,
  }));

export function mergeBoardLayout(
  saved?: DashboardBoardCardItem[]
): DashboardBoardCardItem[] {
  if (!saved || saved.length === 0) {
    return DEFAULT_BOARD_LAYOUT.map((item) => ({ ...item }));
  }
  const seen = new Set<DashboardCardId>();
  const merged: DashboardBoardCardItem[] = [];

  for (const item of saved) {
    const meta = DASHBOARD_CARD_MAP[item.id];
    if (!meta || seen.has(item.id)) continue;
    seen.add(item.id);
    const validSpan = meta.allowedSpans.includes(item.colSpan)
      ? item.colSpan
      : meta.defaultSpan;
    merged.push({
      id: item.id,
      visible: typeof item.visible === "boolean" ? item.visible : true,
      colSpan: validSpan,
      compact: Boolean(item.compact),
    });
  }

  for (const meta of DASHBOARD_CARD_CATALOG) {
    if (!seen.has(meta.id)) {
      merged.push({
        id: meta.id,
        visible: true,
        colSpan: meta.defaultSpan,
        compact: false,
      });
    }
  }

  return merged;
}
