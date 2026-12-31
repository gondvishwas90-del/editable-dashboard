"use client";

import React from "react";
import { ArrowUpRight, Check, X, Zap } from "lucide-react";
import {
  MONTHLY_HEATMAP,
  TASKS_HEATMAP_DAYS,
  TODAY_SCHEDULE_EVENTS,
  WEEKLY_HEATMAP,
} from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { formatCurrency, formatTimeLabel, getCurrencySymbol } from "@/utils/formatters";
import { CircularRing } from "@/components/ui/CircularRing";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { TrendBadge } from "@/components/ui/TrendBadge";

const HEAT_LEVELS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "rgba(40, 24, 20, 0.06)",
  1: "color-mix(in srgb, var(--accent) 22%, rgba(255,255,255,0.45))",
  2: "color-mix(in srgb, var(--accent) 42%, rgba(255,255,255,0.28))",
  3: "color-mix(in srgb, var(--accent) 68%, transparent)",
  4: "var(--accent)",
};

export function TasksHeatmapCard({ slotMode = false }: { slotMode?: boolean }) {
  const { settings, tasksView, setTasksView } = useStudio();

  const rawCells = tasksView === "weekly" ? WEEKLY_HEATMAP : MONTHLY_HEATMAP;
  const startIndex = settings.weekStart === "sunday" ? 4 : 5;
  const dayHeaders = [
    ...TASKS_HEATMAP_DAYS.slice(startIndex),
    ...TASKS_HEATMAP_DAYS.slice(0, startIndex),
  ];
  const cells = Array.from({ length: Math.ceil(rawCells.length / 7) }, (_, rowIdx) => {
    const row = rawCells.slice(rowIdx * 7, rowIdx * 7 + 7);
    return [...row.slice(startIndex), ...row.slice(0, startIndex)];
  }).flat();

  return (
      <section
        data-hover-name="Card · Tasks Completion Heatmap"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-5"
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Tasks
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              Completed each day
            </p>
          </div>

          <SegmentedControl<"weekly" | "monthly">
            size="sm"
            value={tasksView}
            onChange={setTasksView}
            options={[
              { value: "weekly", label: "Weekly" },
              { value: "monthly", label: "Monthly" },
            ]}
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="typo-kpi text-[36px] font-semibold leading-none tracking-tight text-[var(--ink)] tabular-nums">
              {tasksView === "weekly" ? "19" : "68"}
            </span>
            <span className="typo-caption text-[12.5px] text-[var(--muted)]">
              {tasksView === "weekly" ? "of 19 done this week" : "of 74 done this month"}
            </span>
          </div>

          <TrendBadge label="↗ 375%" direction="up" />
        </div>

        {/* 7x6 Tile Grid */}
        <div className="mt-4">
          <div className="mb-1.5 grid grid-cols-7 gap-1.5 text-center text-[10.5px] font-medium text-[var(--faint)]">
            {dayHeaders.map((d, i) => (
              <span key={`${d}-${i}`}>{d}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {cells.map((cell, idx) => (
              <div
                key={idx}
                title={`${cell.count} tasks completed`}
                className="h-5 rounded-[6px] border border-white/25 transition-colors"
                style={{ background: HEAT_LEVELS[cell.intensity] }}
              />
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="glass-pill rounded-full px-2.5 py-1 font-semibold text-[var(--ink)]">
              {tasksView === "weekly" ? "19" : "68"}{" "}
              <span className="font-normal text-[var(--muted)]">done</span>
            </span>
            <span className="glass-pill rounded-full px-2.5 py-1 font-semibold text-[var(--ink)]">
              {tasksView === "weekly" ? "0" : "6"}{" "}
              <span className="font-normal text-[var(--muted)]">still open</span>
            </span>
          </div>

          <div className="flex items-center gap-1 text-[10.5px] text-[var(--faint)]">
            <span>Less</span>
            {([0, 1, 2, 3, 4] as const).map((lvl) => (
              <span
                key={lvl}
                className="h-2.5 w-2.5 rounded-[3px]"
                style={{ background: HEAT_LEVELS[lvl] }}
              />
            ))}
            <span>More</span>
          </div>
        </div>
      </section>
  );
}

export function UpNextProCard({ slotMode = false }: { slotMode?: boolean }) {
  const { settings, upNextDismissed, dismissUpNext, pushToast } = useStudio();
  const sym = getCurrencySymbol(settings.currency);
  const nextEvent = TODAY_SCHEDULE_EVENTS.find((e) => e.isNext);

  return (
      <div
        className={cn(
          "flex h-full flex-col gap-[18px]",
          !slotMode && "col-span-12 md:col-span-6 lg:col-span-4"
        )}
      >
        {/* Up Next Mini Card */}
        <section
          data-hover-name="Card · Up Next Meeting"
          className="glass-card p-4"
        >
          <div className="mb-2.5 flex items-center justify-between text-[11px]">
            <span
              className="flex items-center gap-1.5 font-semibold tracking-wider uppercase"
              style={{ color: "var(--accent)" }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: "var(--accent)" }}
              />
              UP NEXT
            </span>
            <span className="text-[var(--muted)]">
              {upNextDismissed ? "1 left today" : "2 left today"}
            </span>
          </div>

          {!upNextDismissed && nextEvent ? (
            <div className="glass-inset flex flex-wrap items-center justify-between gap-2.5 rounded-[18px] px-3 py-2.5">
              <div className="shrink-0">
                <div className="text-[13px] font-semibold tabular-nums text-[var(--ink)]">
                  {formatTimeLabel(nextEvent.time, settings.timeFormat)}
                </div>
                <div className="text-[10.5px] font-medium text-[var(--accent)]">
                  in {nextEvent.minutesUntil} min
                </div>
              </div>

              <div className="min-w-0 flex-1 border-l border-[var(--line)] pl-2.5">
                <div className="truncate text-[12.5px] font-semibold text-[var(--ink)]">
                  {nextEvent.title}
                </div>
                <div className="truncate text-[11px] text-[var(--faint)]">
                  {nextEvent.attendee}...
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  data-btn="accent"
                  onClick={() =>
                    pushToast("Joining call", `${nextEvent.title} on Zoom`)
                  }
                  className="cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-semibold text-white shadow-xs transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  Join
                </button>
                <button
                  type="button"
                  onClick={dismissUpNext}
                  aria-label="Skip event"
                  className="glass-pill flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>
          ) : (
            <div className="glass-inset rounded-[18px] px-3 py-3 text-center text-[12px] text-[var(--muted)]">
              Next up: Weekly team retro at {formatTimeLabel("15:00", settings.timeFormat)}
            </div>
          )}
        </section>

        {/* Dark PRO Promo Card */}
        <section
          data-hover-name="Card · Code XR Pro Plan"
          className="pro-card flex flex-1 flex-col justify-between p-5 text-white"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold tracking-wide text-white"
              style={{ backgroundColor: "var(--accent)" }}
            >
              <Zap className="h-3 w-3 fill-current" />
              PRO
            </span>

            <span className="text-[12px] text-white/75">
              <strong className="text-[16px] font-semibold text-white">{sym}12</strong> / seat / mo
            </span>
          </div>

          <h3 className="mt-3 text-[20px] font-semibold tracking-tight text-white">
            Unlock the full studio
          </h3>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {["Unlimited team", "1 TB storage", "4K video", "Priority support"].map(
              (perk) => (
                <div
                  key={perk}
                  className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/10 px-2.5 py-1 text-[11px] text-white/90"
                >
                  <Check className="h-3 w-3 shrink-0 text-[var(--accent-2)]" />
                  <span className="truncate">{perk}</span>
                </div>
              )
            )}
          </div>

          <button
            type="button"
            data-btn="primary"
            onClick={() =>
              pushToast("Code XR Pro", "Plan comparison & checkout opened.")
            }
            className="mt-4 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-[13px] font-semibold text-[#161412] shadow-sm transition-transform hover:scale-[1.01]"
          >
            <ArrowUpRight className="h-3.5 w-3.5" />
            <span>Upgrade to Pro</span>
          </button>
        </section>
      </div>
  );
}

export function MonthlyTargetCard({ slotMode = false }: { slotMode?: boolean }) {
  const { settings } = useStudio();
  const sym = getCurrencySymbol(settings.currency);

  return (
      <section
        data-hover-name="Card · Monthly Target Goal"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 md:col-span-6 lg:col-span-3"
        )}
      >
        <div>
          <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
            Monthly target
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--muted)]">
            {formatCurrency(95250, settings.currency)} paid against the{" "}
            {formatCurrency(55000, settings.currency)} goal
          </p>
        </div>

        <div className="my-4 flex items-center justify-center">
          <CircularRing
            percent={100}
            size={146}
            strokeWidth={11}
            color="var(--accent-2)"
            showMarkerDot
          >
            <span className="text-[28px] font-semibold leading-none tracking-tight text-[var(--ink)]">
              100%
            </span>
            <span className="mt-1 text-[11.5px] text-[var(--muted)]">of the goal</span>
          </CircularRing>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { top: `${sym}0`, bottom: "Still to go" },
            { top: "2", bottom: "Days left" },
            { top: "Met", bottom: "Per day" },
          ].map((stat) => (
            <div
              key={stat.bottom}
              className="glass-inset rounded-[16px] px-2 py-2.5 text-center"
            >
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                {stat.top}
              </div>
              <div className="mt-0.5 text-[10.5px] leading-tight text-[var(--muted)]">
                {stat.bottom}
              </div>
            </div>
          ))}
        </div>
      </section>
  );
}

export function TasksUpNextTargetRow() {
  return (
    <>
      <TasksHeatmapCard />
      <UpNextProCard />
      <MonthlyTargetCard />
    </>
  );
}
