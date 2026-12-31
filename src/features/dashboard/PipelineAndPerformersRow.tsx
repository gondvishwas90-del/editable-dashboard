"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import {
  PROJECT_PIPELINE_STAGES,
  TOP_PERFORMERS,
} from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { getCurrencySymbol } from "@/utils/formatters";
import { StudioAvatar } from "@/components/layout/StudioAvatar";

const RANK_BADGES: Record<number, string> = {
  1: "bg-[#f2ca52] text-[#593c00]",
  2: "bg-[#dde2e7] text-[#3d454d]",
  3: "bg-[#e3a56b] text-[#522905]",
};

export function ProjectPipelineCard({ slotMode = false }: { slotMode?: boolean }) {
  const { setActiveNav, settings } = useStudio();
  const sym = getCurrencySymbol(settings.currency);

  return (
      <section
        data-hover-name="Card · Project Pipeline"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-6"
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Project pipeline
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              Projects and budget at each stage
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveNav("projects")}
            title="View project pipeline"
            className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          {PROJECT_PIPELINE_STAGES.map((stage) => (
            <div
              key={stage.id}
              data-hover-name={`Pipeline Stage · ${stage.label} (${stage.count})`}
              className="grid grid-cols-[minmax(84px,auto)_1fr_20px_44px] items-center gap-2 text-[12.5px] sm:grid-cols-[110px_1fr_24px_48px] sm:gap-3 sm:text-[13px]"
            >
              <span className="flex items-center gap-2 font-medium text-[var(--ink)]">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      stage.id === "shipped" ? "var(--accent)" : stage.color,
                  }}
                />
                {stage.label}
              </span>

              <div className="h-2 w-full overflow-hidden rounded-full bg-black/7">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${stage.percent}%`,
                    backgroundColor:
                      stage.id === "shipped" ? "var(--accent)" : stage.color,
                  }}
                />
              </div>

              <span className="text-right font-semibold tabular-nums text-[var(--ink)]">
                {stage.count}
              </span>
              <span className="text-right tabular-nums text-[var(--muted)]">
                {sym}{stage.budgetK}K
              </span>
            </div>
          ))}
        </div>
      </section>
  );
}

export function TopPerformersCard({ slotMode = false }: { slotMode?: boolean }) {
  const maxTasks = TOP_PERFORMERS[0]?.tasks || 17;

  return (
      <section
        data-hover-name="Card · Top Performers"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-6"
        )}
      >
        <div className="mb-4">
          <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
            Top performers
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--muted)]">
            Tasks finished in the last 30 days
          </p>
        </div>

        <div className="space-y-3">
          {TOP_PERFORMERS.map((person) => {
            const barWidth = Math.round((person.tasks / maxTasks) * 100);
            return (
              <div
                key={person.id}
                data-hover-name={`Performer · ${person.name} (${person.tasks} tasks)`}
                className="grid grid-cols-[22px_30px_1fr_56px_24px] items-center gap-2 sm:grid-cols-[24px_34px_1fr_96px_26px] sm:gap-2.5"
              >
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold",
                    RANK_BADGES[person.rank] ?? "bg-white/65 text-[var(--muted)]"
                  )}
                >
                  {person.rank}
                </span>

                <StudioAvatar avatarId={person.avatarId} size={32} />

                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold text-[var(--ink)]">
                    {person.name}
                  </div>
                  <div className="truncate text-[11px] text-[var(--muted)]">
                    {person.roleSummary}
                  </div>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-black/7">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${barWidth}%`,
                      backgroundColor: "var(--accent)",
                    }}
                  />
                </div>

                <span className="text-right text-[13px] font-semibold tabular-nums text-[var(--ink)]">
                  {person.tasks}
                </span>
              </div>
            );
          })}
        </div>
      </section>
  );
}

export function PipelineAndPerformersRow() {
  return (
    <>
      <ProjectPipelineCard />
      <TopPerformersCard />
    </>
  );
}
