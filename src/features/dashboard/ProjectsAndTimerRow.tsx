"use client";

import React, { useMemo } from "react";
import { ArrowRight, ChevronDown, Play, Plus, Square } from "lucide-react";
import { PROJECTS_IN_FLIGHT } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { formatClock, formatTimeLabel } from "@/utils/formatters";
import { AvatarBadge } from "@/components/ui/AvatarBadge";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

export function ProjectsInFlightCard({ slotMode = false }: { slotMode?: boolean }) {
  const {
    settings,
    projectSort,
    setProjectSort,
    setActiveNav,
    pushToast,
  } = useStudio();

  const { tableDisplay, tableStyle } = settings;

  const sortedProjects = useMemo(() => {
    const list = [...PROJECTS_IN_FLIGHT];
    const dir = tableDisplay.defaultSortOrder === "desc" ? -1 : 1;

    if (projectSort === "progress") {
      return list.sort((a, b) => {
        const pctA = a.tasksDone / a.tasksTotal;
        const pctB = b.tasksDone / b.tasksTotal;
        if (pctB !== pctA) return pctB - pctA;
        return a.dueDays - b.dueDays;
      });
    }

    return list
      .sort((a, b) => {
        if (tableDisplay.defaultSortColumn === "name") {
          return a.name.localeCompare(b.name) * dir;
        }
        if (tableDisplay.defaultSortColumn === "client") {
          return a.client.localeCompare(b.client) * dir;
        }
        if (tableDisplay.defaultSortColumn === "progress") {
          return (
            (a.tasksDone / a.tasksTotal - b.tasksDone / b.tasksTotal) * dir
          );
        }
        return (a.dueDays - b.dueDays) * dir;
      })
      .slice(0, tableDisplay.rowsPerPage);
  }, [
    projectSort,
    tableDisplay.defaultSortColumn,
    tableDisplay.defaultSortOrder,
    tableDisplay.rowsPerPage,
  ]);

  const rowHeightClass =
    tableDisplay.rowHeight === "small"
      ? "py-1.5"
      : tableDisplay.rowHeight === "large"
        ? "py-4"
        : "py-2.5";

  return (
      <section
        data-hover-name="Table · Projects in flight"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-8"
        )}
      >
        <div
          className={cn(
            "mb-4 flex flex-wrap items-center justify-between gap-3",
            tableDisplay.stickyHeader && "sticky top-0 z-10"
          )}
        >
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Projects in flight
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              6 live · 94%–100% of their tasks done · 0 due this week
            </p>
          </div>

          <div className="flex items-center gap-2">
            <SegmentedControl<"due" | "progress">
              size="sm"
              value={projectSort}
              onChange={setProjectSort}
              options={[
                { value: "due", label: "Due first" },
                { value: "progress", label: "Furthest along" },
              ]}
            />
            <button
              type="button"
              onClick={() => pushToast("New project", "Project creator opened.")}
              title="Add project"
              className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveNav("projects")}
              title="View all projects"
              className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className={cn(
            "space-y-2.5",
            tableStyle === "bordered" && "divide-y divide-[var(--line-2)] space-y-0 rounded-[20px] border border-[var(--line-2)] overflow-hidden"
          )}
        >
          {sortedProjects.map((proj, index) => {
            const pct = Math.round((proj.tasksDone / proj.tasksTotal) * 100);
            const isTomorrow = proj.dueLabel === "Tomorrow";
            const isSoon = proj.dueLabel === "in 2 days";
            return (
              <div
                key={proj.id}
                data-hover-name={`Project · ${proj.name} (${pct}%)`}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-3 px-3.5 transition-colors",
                  rowHeightClass,
                  tableStyle === "minimal"
                    ? "border-b border-[var(--line)] hover:bg-white/30"
                    : tableStyle === "bordered"
                      ? "bg-white/25 hover:bg-white/45"
                      : "glass-inset rounded-[20px] hover:bg-white/65"
                )}
              >
                {/* Left Identity */}
                <div className="flex min-w-[205px] flex-1 items-center gap-3">
                  {tableDisplay.showRowNumbers && (
                    <span className="w-5 shrink-0 text-center text-[11.5px] font-semibold tabular-nums text-[var(--faint)]">
                      {index + 1}
                    </span>
                  )}
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] text-[13px] font-bold text-white shadow-xs"
                    style={{ backgroundColor: proj.monogramColor }}
                  >
                    {proj.monogram}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-semibold text-[var(--ink)]">
                      {proj.name}
                    </div>
                    {(tableDisplay.visibleColumns.client ||
                      tableDisplay.visibleColumns.status) && (
                      <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-[var(--muted)]">
                        {tableDisplay.visibleColumns.client && (
                          <span>{proj.client}</span>
                        )}
                        {tableDisplay.visibleColumns.client &&
                          tableDisplay.visibleColumns.status && <span>·</span>}
                        {tableDisplay.visibleColumns.status && (
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10.5px] font-medium",
                              proj.status === "In review"
                                ? "bg-[var(--amber-bg)] text-[#9a6507]"
                                : "bg-[var(--red-bg)] text-[var(--accent-deep)]"
                            )}
                          >
                            {proj.status}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                {tableDisplay.visibleColumns.progress && (
                  <div className="w-[140px] shrink-0">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/8">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: "var(--accent)",
                        }}
                      />
                    </div>
                    <div className="mt-1 text-[11px] tabular-nums text-[var(--muted)]">
                      {proj.tasksDone}/{proj.tasksTotal} tasks · {pct}%
                    </div>
                  </div>
                )}

                {/* Overlapping Avatars */}
                {tableDisplay.visibleColumns.team && (
                  <div className="flex items-center -space-x-2">
                    {proj.assignees.map((avatarId) => (
                      <AvatarBadge key={avatarId} avatarId={avatarId} size={26} />
                    ))}
                  </div>
                )}

                {/* Due Pill */}
                {tableDisplay.visibleColumns.due && (
                  <span
                    className={cn(
                      "min-w-[78px] rounded-full px-3 py-1 text-center text-[11.5px] font-medium",
                      isTomorrow || isSoon
                        ? "bg-[#f3e1c2] text-[#7a5010]"
                        : "bg-white/75 text-[var(--muted)]"
                    )}
                  >
                    {proj.dueLabel}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>
  );
}

export function TimeTrackerCard({ slotMode = false }: { slotMode?: boolean }) {
  const {
    settings,
    timerRunning,
    timerSeconds,
    selectedTimerProject,
    setSelectedTimerProject,
    toggleTimer,
    timeLogs,
  } = useStudio();

  return (
      <section
        data-hover-name="Widget · Time Tracker"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-4"
        )}
      >
        <div>
          <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
            Time tracker
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--muted)]">
            6.6h tracked by the team today
          </p>

          {/* Digital Clock */}
          <div className="mt-5 flex items-center justify-center gap-2.5 py-2">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                timerRunning ? "animate-pulse bg-[var(--accent)]" : "bg-[var(--faint)]/50"
              )}
            />
            <span
              className={cn(
                "text-[40px] font-semibold leading-none tracking-[-0.03em] tabular-nums",
                timerRunning ? "text-[var(--ink)]" : "text-[var(--faint)]"
              )}
            >
              {formatClock(timerSeconds)}
            </span>
          </div>

          {/* Project Selector */}
          <div className="relative mt-4">
            <select
              value={selectedTimerProject}
              onChange={(e) => setSelectedTimerProject(e.target.value)}
              aria-label="Select project for timer"
              className="glass-pill w-full cursor-pointer appearance-none rounded-full px-4 py-2.5 pr-9 text-[13px] font-medium text-[var(--ink)] outline-none"
            >
              {PROJECTS_IN_FLIGHT.map((proj) => (
                <option key={proj.id} value={proj.name}>
                  {proj.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          </div>

          {/* Start/Stop CTA */}
          <button
            type="button"
            data-btn="accent"
            data-hover-name={timerRunning ? "Button · Stop and log timer" : "Button · Start the timer"}
            onClick={toggleTimer}
            className="mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-[13.5px] font-semibold text-white shadow-sm transition-transform hover:scale-[1.01]"
            style={{ backgroundColor: "var(--accent)" }}
          >
            {timerRunning ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop and log</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>Start the timer</span>
              </>
            )}
          </button>
        </div>

        {/* Recent Logs */}
        <div className="mt-5 space-y-2.5 border-t border-[var(--line)] pt-4">
          {timeLogs.map((log) => (
            <div
              key={log.id}
              data-hover-name={`Time Log · ${log.project} (${log.duration})`}
              className="flex items-center justify-between gap-2 text-[12px]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <AvatarBadge avatarId={log.avatarId} size={28} />
                <div className="min-w-0">
                  <div className="truncate font-semibold text-[var(--ink)]">
                    {log.project}
                  </div>
                  <div className="truncate text-[11px] text-[var(--faint)]">
                    {log.person} · {formatTimeLabel(log.time, settings.timeFormat)}
                  </div>
                </div>
              </div>
              <span className="shrink-0 font-semibold tabular-nums text-[var(--ink)]">
                {log.duration}
              </span>
            </div>
          ))}
        </div>
      </section>
  );
}

export function ProjectsAndTimerRow() {
  return (
    <>
      <ProjectsInFlightCard />
      <TimeTrackerCard />
    </>
  );
}
