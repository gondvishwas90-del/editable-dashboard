"use client";

import React from "react";
import { ArrowRight, Plus } from "lucide-react";
import {
  FOCUS_BREAKDOWN,
  STUDIO_HEALTH_METRICS,
  TEAM_PULSE_MEMBERS,
} from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { StudioAvatar } from "@/components/layout/StudioAvatar";
import { CircularRing } from "@/components/ui/CircularRing";
import { TrendBadge } from "@/components/ui/TrendBadge";

export function TeamPulseCard({ slotMode = false }: { slotMode?: boolean }) {
  const { setActiveNav, pushToast } = useStudio();

  return (
      <section
        data-hover-name="Card · Team Pulse"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 md:col-span-6 lg:col-span-4"
        )}
      >
        <div className="mb-3 flex items-start justify-between">
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Team pulse
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">4 of 6 online</p>
          </div>

          <button
            type="button"
            onClick={() => pushToast("Invite teammate", "New seat invite triggered.")}
            title="Add team member"
            className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          {TEAM_PULSE_MEMBERS.map((member) => (
            <div
              key={member.id}
              data-hover-name={`Member · ${member.name} (${member.online ? "Online" : "Away"})`}
              className="flex items-center justify-between gap-2"
            >
              <div className="flex min-w-0 items-center gap-3">
                <StudioAvatar
                  avatarId={member.avatarId}
                  size={36}
                  online={member.online}
                />
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-semibold text-[var(--ink)]">
                    {member.name}
                  </div>
                  <div className="truncate text-[11.5px] text-[var(--muted)]">
                    {member.role}
                  </div>
                </div>
              </div>

              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                  member.online
                    ? "bg-[var(--green-bg)] text-[var(--green)]"
                    : "bg-white/60 text-[var(--muted)]"
                )}
              >
                • {member.online ? "Online" : "Away"}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setActiveNav("team")}
          className="mt-4 cursor-pointer pt-1 text-center text-[12.5px] font-semibold text-[var(--accent)] hover:underline"
        >
          View all 6 members →
        </button>
      </section>
  );
}

export function FocusTimeCard({ slotMode = false }: { slotMode?: boolean }) {
  const { setActiveNav } = useStudio();

  const radius = 78;
  const halfCirc = Math.PI * radius;
  const deepWorkLen = halfCirc * 0.91;
  const adminLen = halfCirc * 0.09;

  return (
      <section
        data-hover-name="Card · Focus Time Gauge"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 md:col-span-6 lg:col-span-4"
        )}
      >
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Focus time
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              Today · the whole team
            </p>
          </div>

          <button
            type="button"
            onClick={() => setActiveNav("analytics")}
            title="View focus analytics"
            className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Semi-circular Gauge */}
        <div className="relative mx-auto mt-3 flex w-[200px] flex-col items-center">
          <svg viewBox="0 0 200 112" className="w-full overflow-visible">
            <path
              d="M 22 100 A 78 78 0 0 1 178 100"
              fill="none"
              stroke="rgba(40,24,20,0.08)"
              strokeWidth="16"
              strokeLinecap="round"
            />
            {/* Deep work 91% */}
            <path
              d="M 22 100 A 78 78 0 0 1 178 100"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={`${deepWorkLen} ${halfCirc}`}
            />
            {/* Admin 9% tail */}
            <path
              d="M 22 100 A 78 78 0 0 1 178 100"
              fill="none"
              stroke="#e39b12"
              strokeWidth="16"
              strokeLinecap="butt"
              strokeDasharray={`${adminLen} ${halfCirc}`}
              strokeDashoffset={-deepWorkLen}
            />
          </svg>
          <div className="-mt-12 text-center">
            <div className="text-[28px] font-semibold leading-none tracking-tight text-[var(--ink)]">
              6.6h
            </div>
            <div className="mt-1 text-[11.5px] text-[var(--muted)]">tracked</div>
          </div>
        </div>

        {/* Breakdown Rows */}
        <div className="mt-5 space-y-2 text-[12.5px]">
          {FOCUS_BREAKDOWN.map((item) => (
            <div key={item.id} className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[var(--ink-2)]">
                <span
                  className="h-2.5 w-2.5 rounded-[3px]"
                  style={{
                    backgroundColor:
                      item.id === "deep-work" ? "var(--accent)" : item.color,
                  }}
                />
                {item.label}
              </span>
              <div className="flex items-center gap-4 tabular-nums">
                <span className="font-semibold text-[var(--ink)]">{item.duration}</span>
                <span className="w-8 text-right text-[var(--faint)]">{item.percent}%</span>
              </div>
            </div>
          ))}
        </div>
      </section>
  );
}

export function StudioHealthCard({ slotMode = false }: { slotMode?: boolean }) {
  return (
      <section
        data-hover-name="Card · Studio Health"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-4"
        )}
      >
        <div>
          <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
            Studio health
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--muted)]">
            From your tasks, invoices and hours
          </p>
        </div>

        <div className="my-auto grid grid-cols-3 gap-2 pt-4">
          {STUDIO_HEALTH_METRICS.map((metric) => (
            <div
              key={metric.id}
              data-hover-name={`Health Ring · ${metric.label} (${metric.percent}%)`}
              className="flex flex-col items-center text-center"
            >
              <CircularRing
                percent={metric.percent}
                size={76}
                strokeWidth={7}
                color={metric.id === "on-time" ? "var(--accent)" : metric.color}
              >
                <span className="text-[16px] font-semibold text-[var(--ink)]">
                  {metric.percent}%
                </span>
              </CircularRing>

              <span className="mt-2.5 text-[12.5px] font-medium text-[var(--ink)]">
                {metric.label}
              </span>

              <TrendBadge
                label={metric.delta}
                direction={metric.deltaDirection}
                className="mt-1.5 !px-2 !py-0 !text-[10.5px]"
              />
            </div>
          ))}
        </div>
      </section>
  );
}

export function TeamFocusHealthRow() {
  return (
    <>
      <TeamPulseCard />
      <FocusTimeCard />
      <StudioHealthCard />
    </>
  );
}
