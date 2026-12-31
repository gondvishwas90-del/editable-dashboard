"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GripHorizontal,
  GripVertical,
  Maximize2,
  Minimize2,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import {
  BOARD_SPAN_CLASSES,
  DASHBOARD_CARD_CATALOG,
  DASHBOARD_CARD_MAP,
  DEFAULT_BOARD_LAYOUT,
  mergeBoardLayout,
} from "@/lib/board-layout";
import type {
  DashboardBoardCardItem,
  DashboardCardId,
  DashboardCardSpan,
  DashboardWidgetId,
} from "@/types/dashboard";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  NotificationsCard,
  WaitingPaymentCard,
} from "./BillingAndNotificationsRow";
import { DashboardHoverPointer } from "./DashboardHoverPointer";
import { HeroSprintCard } from "./HeroSprintCard";
import { KpiCardItem } from "./KpiRow";
import { LatestMediaCard, LiveActivityCard } from "./MediaAndActivityRow";
import { ProjectPipelineCard, TopPerformersCard } from "./PipelineAndPerformersRow";
import { ProjectsInFlightCard, TimeTrackerCard } from "./ProjectsAndTimerRow";
import { QuickActionsRow } from "./QuickActionsRow";
import { RevenueChartCard, RevenueClientCard } from "./RevenueChartsRow";
import { ScheduleCard } from "./ScheduleCard";
import {
  MonthlyTargetCard,
  TasksHeatmapCard,
  UpNextProCard,
} from "./TasksUpNextTargetRow";
import {
  FocusTimeCard,
  StudioHealthCard,
  TeamPulseCard,
} from "./TeamFocusHealthRow";

const COMPACT_VIEW_HIDDEN = new Set<DashboardWidgetId>([
  "media-activity",
  "pipeline-performers",
  "billing-notifications",
]);

function renderBoardCardContent(id: DashboardCardId): React.ReactNode {
  switch (id) {
    case "hero-sprint":
      return <HeroSprintCard slotMode />;
    case "schedule":
      return <ScheduleCard slotMode />;
    case "kpi-projects":
      return <KpiCardItem kpiId="active-projects" slotMode />;
    case "kpi-tasks":
      return <KpiCardItem kpiId="tasks-done" slotMode />;
    case "kpi-revenue":
      return <KpiCardItem kpiId="revenue-30d" slotMode />;
    case "kpi-hours":
      return <KpiCardItem kpiId="hours-tracked" slotMode />;
    case "quick-actions":
      return <QuickActionsRow slotMode />;
    case "revenue-chart":
      return <RevenueChartCard slotMode />;
    case "revenue-client":
      return <RevenueClientCard slotMode />;
    case "projects-flight":
      return <ProjectsInFlightCard slotMode />;
    case "time-tracker":
      return <TimeTrackerCard slotMode />;
    case "team-pulse":
      return <TeamPulseCard slotMode />;
    case "focus-time":
      return <FocusTimeCard slotMode />;
    case "studio-health":
      return <StudioHealthCard slotMode />;
    case "tasks-heatmap":
      return <TasksHeatmapCard slotMode />;
    case "upnext-pro":
      return <UpNextProCard slotMode />;
    case "monthly-target":
      return <MonthlyTargetCard slotMode />;
    case "waiting-payment":
      return <WaitingPaymentCard slotMode />;
    case "notifications":
      return <NotificationsCard slotMode />;
    case "latest-media":
      return <LatestMediaCard slotMode />;
    case "live-activity":
      return <LiveActivityCard slotMode />;
    case "project-pipeline":
      return <ProjectPipelineCard slotMode />;
    case "top-performers":
      return <TopPerformersCard slotMode />;
    default:
      return null;
  }
}

export function DashboardView() {
  const {
    introKey,
    settings,
    boardEditMode,
    setBoardEditMode,
    saveBoardLayout,
  } = useStudio();
  const { dashboardCustomization, dashboardLayout } = settings;

  const savedBoard = useMemo(
    () => mergeBoardLayout(dashboardCustomization.boardLayout),
    [dashboardCustomization.boardLayout]
  );

  const [draftBoard, setDraftBoard] = useState<DashboardBoardCardItem[]>(savedBoard);
  const [prevEditMode, setPrevEditMode] = useState(boardEditMode);
  const [addDrawerOpen, setAddDrawerOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [draggedCardId, setDraggedCardId] = useState<DashboardCardId | null>(null);
  const [dragOverCardId, setDragOverCardId] = useState<DashboardCardId | null>(null);

  const resizeStateRef = useRef<{
    cardId: DashboardCardId;
    startX: number;
    startSpan: DashboardCardSpan;
  } | null>(null);

  // Sync draft when entering edit mode or exiting edit mode
  if (boardEditMode && !prevEditMode) {
    setPrevEditMode(true);
    setDraftBoard(savedBoard.map((item) => ({ ...item })));
    setAddDrawerOpen(false);
  } else if (!boardEditMode && prevEditMode) {
    setPrevEditMode(false);
    setAddDrawerOpen(false);
    setDraggedCardId(null);
    setDragOverCardId(null);
  }

  const activeBoard = boardEditMode ? draftBoard : savedBoard;
  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(draftBoard) !== JSON.stringify(savedBoard),
    [draftBoard, savedBoard]
  );

  const hiddenCards = useMemo(
    () => draftBoard.filter((item) => !item.visible),
    [draftBoard]
  );

  const gapClass =
    settings.gridGap === "compact"
      ? "gap-3"
      : settings.gridGap === "relaxed"
        ? "gap-6"
        : "gap-[18px]";

  const reorderDraft = (fromId: DashboardCardId, toId: DashboardCardId) => {
    if (fromId === toId) return;
    setDraftBoard((prev) => {
      const next = [...prev];
      const fromIdx = next.findIndex((i) => i.id === fromId);
      const toIdx = next.findIndex((i) => i.id === toId);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const nudgeCard = (id: DashboardCardId, dir: -1 | 1) => {
    setDraftBoard((prev) => {
      const visibleList = prev.filter((c) => c.visible);
      const vIdx = visibleList.findIndex((c) => c.id === id);
      const targetVis = visibleList[vIdx + dir];
      if (!targetVis) return prev;
      const next = [...prev];
      const fromIdx = next.findIndex((c) => c.id === id);
      const toIdx = next.findIndex((c) => c.id === targetVis.id);
      if (fromIdx < 0 || toIdx < 0) return prev;
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const stepCardSpan = (id: DashboardCardId, delta: -1 | 1) => {
    const meta = DASHBOARD_CARD_MAP[id];
    if (!meta) return;
    setDraftBoard((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const idx = meta.allowedSpans.indexOf(item.colSpan);
        const currIdx = idx >= 0 ? idx : meta.allowedSpans.indexOf(meta.defaultSpan);
        const nextIdx = Math.max(
          0,
          Math.min(meta.allowedSpans.length - 1, currIdx + delta)
        );
        return { ...item, colSpan: meta.allowedSpans[nextIdx] };
      })
    );
  };

  const setCardVisibility = (id: DashboardCardId, visible: boolean) => {
    setDraftBoard((prev) =>
      prev.map((item) => (item.id === id ? { ...item, visible } : item))
    );
  };

  const handleStartEdgeResize = (
    e: React.PointerEvent<HTMLDivElement>,
    cardId: DashboardCardId,
    startSpan: DashboardCardSpan
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const meta = DASHBOARD_CARD_MAP[cardId];
    if (!meta) return;

    resizeStateRef.current = { cardId, startX: e.clientX, startSpan };

    const handleMove = (ev: PointerEvent) => {
      const state = resizeStateRef.current;
      if (!state) return;
      const dx = ev.clientX - state.startX;
      const spanSteps = Math.round(dx / 90);
      const baseIdx = meta.allowedSpans.indexOf(state.startSpan);
      const safeBase = baseIdx >= 0 ? baseIdx : 0;
      const nextIdx = Math.max(
        0,
        Math.min(meta.allowedSpans.length - 1, safeBase + spanSteps)
      );
      const nextSpan = meta.allowedSpans[nextIdx];
      setDraftBoard((prev) =>
        prev.map((item) =>
          item.id === state.cardId ? { ...item, colSpan: nextSpan } : item
        )
      );
    };

    const handleUp = () => {
      resizeStateRef.current = null;
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  const changeSummary = useMemo(() => {
    const summary: string[] = [];
    const visCount = draftBoard.filter((i) => i.visible).length;
    const prevVisCount = savedBoard.filter((i) => i.visible).length;
    summary.push(`${visCount} cards visible`);
    if (visCount !== prevVisCount) {
      const diff = visCount - prevVisCount;
      summary.push(diff > 0 ? `+${diff} added` : `${Math.abs(diff)} removed`);
    }
    const resizedCount = draftBoard.filter((item) => {
      const old = savedBoard.find((s) => s.id === item.id);
      return old && old.colSpan !== item.colSpan;
    }).length;
    if (resizedCount > 0) summary.push(`${resizedCount} resized`);
    const reordered = draftBoard.some((item, i) => savedBoard[i]?.id !== item.id);
    if (reordered) summary.push("Reordered");
    return summary;
  }, [draftBoard, savedBoard]);

  const visibleBoardItems = activeBoard.filter((item) => {
    if (!item.visible) return false;
    const meta = DASHBOARD_CARD_MAP[item.id];
    if (!meta) return false;
    if (!boardEditMode) {
      if (!dashboardCustomization.visibleWidgets[meta.groupWidgetId]) return false;
      if (
        dashboardCustomization.defaultView === "compact" &&
        COMPACT_VIEW_HIDDEN.has(meta.groupWidgetId)
      ) {
        return false;
      }
      if (meta.groupWidgetId === "kpis" && !dashboardCustomization.showStatistics) {
        return false;
      }
      if (
        meta.groupWidgetId === "revenue-charts" &&
        !dashboardCustomization.showCharts
      ) {
        return false;
      }
    }
    return true;
  });

  return (
    <div key={introKey} className="intro-animate space-y-4">
      <DashboardHoverPointer />
      {/* Board Customiser Control Bar */}
      {boardEditMode && (
        <div className="glass-card border border-[var(--accent)]/40 p-3 shadow-md sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold text-white"
                style={{ backgroundColor: "var(--accent)" }}
              >
                <GripHorizontal className="h-3.5 w-3.5" />
                <span>Board Customiser</span>
              </span>
              <span className="text-[12.5px] font-medium text-[var(--ink)]">
                {visibleBoardItems.length} of {draftBoard.length} cards active
              </span>
              <span className="hidden text-[12px] text-[var(--muted)] xl:inline">
                · Drag cards to move · Drag right edge or use −/+ to resize · × to remove
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-no-btn-override="true"
                onClick={() => setAddDrawerOpen((v) => !v)}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all",
                  addDrawerOpen
                    ? "bg-[var(--solid)] text-[var(--on-solid)]"
                    : "glass-pill text-[var(--ink)] hover:bg-white"
                )}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>
                  Add / Manage cards
                  {hiddenCards.length > 0 ? ` (${hiddenCards.length} hidden)` : ""}
                </span>
              </button>

              <button
                type="button"
                data-no-btn-override="true"
                onClick={() =>
                  setDraftBoard(DEFAULT_BOARD_LAYOUT.map((item) => ({ ...item })))
                }
                className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset default</span>
              </button>

              <button
                type="button"
                data-no-btn-override="true"
                onClick={() => {
                  setDraftBoard(savedBoard.map((item) => ({ ...item })));
                  setBoardEditMode(false);
                }}
                className="glass-pill cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
              >
                Discard
              </button>

              <button
                type="button"
                data-btn="accent"
                data-no-btn-override="true"
                onClick={() => {
                  if (!hasUnsavedChanges) {
                    setBoardEditMode(false);
                    return;
                  }
                  setConfirmSaveOpen(true);
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 text-[12.5px] font-semibold text-white shadow-sm hover:opacity-95"
              >
                <Check className="h-3.5 w-3.5" />
                <span>{hasUnsavedChanges ? "Save Layout" : "Done"}</span>
              </button>
            </div>
          </div>

          {/* Add / Manage Hidden Cards Tray */}
          {addDrawerOpen && (
            <div className="mt-4 border-t border-[var(--line)] pt-4">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <div className="text-[12px] font-semibold text-[var(--ink)]">
                  Available Overview Cards ({DASHBOARD_CARD_CATALOG.length})
                </div>
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => setAddDrawerOpen(false)}
                  className="text-[11.5px] font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  Hide tray
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {draftBoard.map((item) => {
                  const meta = DASHBOARD_CARD_MAP[item.id];
                  if (!meta) return null;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-no-btn-override="true"
                      onClick={() => setCardVisibility(item.id, !item.visible)}
                      className={cn(
                        "flex cursor-pointer items-center justify-between gap-2 rounded-[14px] border px-3 py-2 text-left transition-all",
                        item.visible
                          ? "border-[var(--accent)]/40 bg-white/70 text-[var(--ink)]"
                          : "glass-inset opacity-80 hover:opacity-100"
                      )}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[12px] font-semibold text-[var(--ink)]">
                          {meta.title}
                        </div>
                        <div className="truncate text-[10.5px] text-[var(--muted)]">
                          {meta.category} · {item.colSpan}/12 cols
                        </div>
                      </div>
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold",
                          item.visible
                            ? "bg-[var(--accent)] text-white"
                            : "bg-black/10 text-[var(--ink)]"
                        )}
                      >
                        {item.visible ? (
                          <Check className="h-3.5 w-3.5" data-no-icon-override="true" />
                        ) : (
                          <Plus className="h-3.5 w-3.5" data-no-icon-override="true" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 12-Column Overview Grid */}
      <div
        className={cn(
          dashboardLayout === "list"
            ? cn("flex flex-col", gapClass)
            : cn("grid grid-cols-12 items-stretch", gapClass)
        )}
      >
        {visibleBoardItems.map((item) => {
          const meta = DASHBOARD_CARD_MAP[item.id];
          if (!meta) return null;
          const spanClass =
            dashboardLayout === "list"
              ? "w-full"
              : BOARD_SPAN_CLASSES[item.colSpan] ?? "col-span-12 lg:col-span-4";
          const spanIdx = meta.allowedSpans.indexOf(item.colSpan);
          const canShrink = spanIdx > 0;
          const canGrow = spanIdx >= 0 && spanIdx < meta.allowedSpans.length - 1;
          const isDragTarget =
            boardEditMode && dragOverCardId === item.id && draggedCardId !== item.id;

          return (
            <div
              key={item.id}
              draggable={boardEditMode}
              onDragStart={(e) => {
                if (!boardEditMode) return;
                setDraggedCardId(item.id);
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", item.id);
              }}
              onDragOver={(e) => {
                if (!boardEditMode || !draggedCardId) return;
                e.preventDefault();
                if (dragOverCardId !== item.id) {
                  setDragOverCardId(item.id);
                }
              }}
              onDragLeave={() => {
                if (dragOverCardId === item.id) {
                  setDragOverCardId(null);
                }
              }}
              onDrop={(e) => {
                if (!boardEditMode) return;
                e.preventDefault();
                const fromId =
                  draggedCardId ||
                  (e.dataTransfer.getData("text/plain") as DashboardCardId);
                if (fromId) {
                  reorderDraft(fromId, item.id);
                }
                setDraggedCardId(null);
                setDragOverCardId(null);
              }}
              onDragEnd={() => {
                setDraggedCardId(null);
                setDragOverCardId(null);
              }}
              className={cn(
                "relative min-w-0 transition-all",
                spanClass,
                boardEditMode &&
                  "rounded-[var(--r-card,30px)] ring-2 ring-dashed ring-[var(--accent)]/45",
                draggedCardId === item.id && "opacity-55 scale-[0.985]",
                isDragTarget &&
                  "ring-2 ring-solid ring-[var(--accent)] scale-[1.01] shadow-xl"
              )}
            >
              {/* Edit Mode Overlay Controls Bar */}
              {boardEditMode && (
                <>
                  <div className="pointer-events-auto absolute -top-2.5 right-2 left-2 z-30 flex flex-wrap items-center justify-between gap-1.5 sm:right-3 sm:left-3 sm:gap-2">
                    <div className="flex min-w-0 items-center gap-1 rounded-full border border-white/75 bg-white/95 px-2 py-0.5 text-[10.5px] font-semibold text-[#161412] shadow-md backdrop-blur-md sm:px-2.5 sm:text-[11px]">
                      <GripVertical className="hidden h-3.5 w-3.5 shrink-0 cursor-grab text-[var(--accent)] lg:block" />
                      <span className="max-w-[115px] truncate sm:max-w-[140px]">
                        {meta.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-white/75 bg-white/95 px-1.5 py-0.5 text-[#161412] shadow-md backdrop-blur-md sm:gap-1">
                      <button
                        type="button"
                        data-no-btn-override="true"
                        onClick={() => nudgeCard(item.id, -1)}
                        title="Move earlier"
                        aria-label={`Move ${meta.title} earlier`}
                        className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full hover:bg-black/8"
                      >
                        <ArrowLeft className="h-3 w-3" data-no-icon-override="true" />
                      </button>
                      <button
                        type="button"
                        data-no-btn-override="true"
                        onClick={() => nudgeCard(item.id, 1)}
                        title="Move later"
                        aria-label={`Move ${meta.title} later`}
                        className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full hover:bg-black/8"
                      >
                        <ArrowRight className="h-3 w-3" data-no-icon-override="true" />
                      </button>

                      <span className="mx-0.5 hidden h-3 w-px bg-black/15 lg:inline-block" />

                      <button
                        type="button"
                        data-no-btn-override="true"
                        disabled={!canShrink}
                        onClick={() => stepCardSpan(item.id, -1)}
                        title="Make narrower"
                        aria-label={`Shrink ${meta.title}`}
                        className="hidden h-5 w-5 cursor-pointer items-center justify-center rounded-full hover:bg-black/8 disabled:cursor-not-allowed disabled:opacity-30 lg:flex"
                      >
                        <Minimize2 className="h-3 w-3" data-no-icon-override="true" />
                      </button>
                      <span className="hidden px-1 text-[10.5px] font-bold tabular-nums text-[var(--accent)] lg:inline">
                        {item.colSpan}/12
                      </span>
                      <button
                        type="button"
                        data-no-btn-override="true"
                        disabled={!canGrow}
                        onClick={() => stepCardSpan(item.id, 1)}
                        title="Make wider"
                        aria-label={`Widen ${meta.title}`}
                        className="hidden h-5 w-5 cursor-pointer items-center justify-center rounded-full hover:bg-black/8 disabled:cursor-not-allowed disabled:opacity-30 lg:flex"
                      >
                        <Maximize2 className="h-3 w-3" data-no-icon-override="true" />
                      </button>

                      <span className="mx-0.5 h-3 w-px bg-black/15" />

                      <button
                        type="button"
                        data-no-btn-override="true"
                        onClick={() => setCardVisibility(item.id, false)}
                        title="Remove from board"
                        aria-label={`Remove ${meta.title}`}
                        className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#e0484d] hover:bg-[#e0484d]/15"
                      >
                        <X className="h-3.5 w-3.5" data-no-icon-override="true" />
                      </button>
                    </div>
                  </div>

                  {/* Interactive Right-Edge Horizontal Resize Drag Handle (desktop >= lg) */}
                  {dashboardLayout !== "list" && meta.allowedSpans.length > 1 && (
                    <div
                      role="separator"
                      aria-orientation="vertical"
                      title="Drag left/right to resize card width"
                      onPointerDown={(e) =>
                        handleStartEdgeResize(e, item.id, item.colSpan)
                      }
                      className="group absolute top-6 right-0 bottom-6 z-20 hidden w-3 cursor-ew-resize items-center justify-center lg:flex"
                    >
                      <span className="h-10 w-1 rounded-full bg-[var(--accent)]/45 transition-all group-hover:h-16 group-hover:w-1.5 group-hover:bg-[var(--accent)]" />
                    </div>
                  )}
                </>
              )}

              {renderBoardCardContent(item.id)}
            </div>
          );
        })}

        {visibleBoardItems.length === 0 && (
          <div className="glass-card col-span-12 p-10 text-center">
            <div className="text-[16px] font-semibold text-[var(--ink)]">
              All overview cards are currently hidden
            </div>
            <p className="mt-1 text-[13px] text-[var(--muted)]">
              Click &ldquo;Add / Manage cards&rdquo; above or reset to bring cards back.
            </p>
            <button
              type="button"
              data-no-btn-override="true"
              onClick={() =>
                setDraftBoard(DEFAULT_BOARD_LAYOUT.map((item) => ({ ...item })))
              }
              className="mt-4 cursor-pointer rounded-full bg-[var(--accent)] px-5 py-2 text-[13px] font-semibold text-white"
            >
              Restore all cards
            </button>
          </div>
        )}
      </div>

      {/* Confirmation Popup before saving customized Overview Layout */}
      <ConfirmDialog
        open={confirmSaveOpen}
        onClose={() => setConfirmSaveOpen(false)}
        onConfirm={() => saveBoardLayout(draftBoard)}
        title="Save dashboard board layout?"
        description="Your card arrangement, widths, and visibility changes will be saved across reloads."
        confirmLabel="Save Layout"
        details={changeSummary}
      />
    </div>
  );
}
