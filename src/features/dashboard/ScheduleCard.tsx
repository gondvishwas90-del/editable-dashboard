"use client";

import React, { useState } from "react";
import { Calendar, MapPin, Video } from "lucide-react";
import { TODAY_SCHEDULE_EVENTS, WEEK_STRIP_DAYS } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { formatTimeLabel } from "@/utils/formatters";

export function ScheduleCard({ slotMode = false }: { slotMode?: boolean }) {
  const { setActiveNav, settings } = useStudio();
  const [selectedDay, setSelectedDay] = useState(29);

  const stripDays =
    settings.weekStart === "sunday"
      ? [{ dayLetter: "S", dateNumber: 27, hasEvent: false }, ...WEEK_STRIP_DAYS.slice(0, 6)]
      : WEEK_STRIP_DAYS;

  const dateSubtitle =
    settings.dateFormat === "dmy"
      ? "29/12/2026"
      : settings.dateFormat === "iso"
        ? "2026-12-29"
        : "December 2026";

  return (
    <section
      data-hover-name="Card · Today's Schedule"
      className={cn(
        "glass-card flex h-full flex-col justify-between p-5",
        !slotMode && "col-span-12 lg:col-span-4"
      )}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            className="text-[38px] font-semibold leading-none tracking-tight"
            style={{ color: "var(--accent)" }}
          >
            29
          </span>
          <div>
            <div className="text-[16px] font-semibold leading-tight text-[var(--ink)]">
              Tuesday
            </div>
            <div className="text-[12px] text-[var(--muted)]">
              {dateSubtitle} · 3 events
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveNav("schedule")}
          title="Open schedule"
          className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] transition-colors hover:bg-white"
        >
          <Calendar className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 7-day Strip */}
      <div
        data-hover-name="7-Day Schedule Strip"
        className="my-3.5 grid grid-cols-7 gap-1 rounded-[18px] bg-white/35 p-1.5"
      >
        {stripDays.map((day) => {
          const active = selectedDay === day.dateNumber;
          return (
            <button
              key={`${day.dayLetter}-${day.dateNumber}`}
              type="button"
              data-no-btn-override="true"
              onClick={() => setSelectedDay(day.dateNumber)}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-[13px] py-1.5 transition-all",
                active ? "text-white shadow-sm" : "text-[var(--ink)] hover:bg-white/50"
              )}
              style={active ? { backgroundColor: "var(--accent)" } : undefined}
            >
              <span
                className={cn(
                  "text-[10px] font-medium",
                  active ? "text-white/85" : "text-[var(--faint)]"
                )}
              >
                {day.dayLetter}
              </span>
              <span className="mt-0.5 text-[13px] font-semibold leading-none">
                {day.dateNumber}
              </span>
              <span
                className={cn(
                  "mt-1 h-1 w-1 rounded-full",
                  day.hasEvent
                    ? active
                      ? "bg-white"
                      : "bg-[var(--accent)]"
                    : "bg-transparent"
                )}
              />
            </button>
          );
        })}
      </div>

      {/* Event Rows */}
      <div className="space-y-2">
        {TODAY_SCHEDULE_EVENTS.map((ev) => (
          <div
            key={ev.id}
            data-hover-name={`Event · ${ev.title}`}
            className="glass-inset flex items-center justify-between gap-2.5 rounded-[16px] px-3 py-2"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="w-14 shrink-0 text-[11.5px] font-medium tabular-nums text-[var(--muted)]">
                {formatTimeLabel(ev.time, settings.timeFormat)}
              </span>
              <span
                className="h-6 w-[3px] shrink-0 rounded-full"
                style={{ backgroundColor: ev.accentColor }}
              />
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-semibold text-[var(--ink)]">
                  {ev.title}
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[var(--faint)]">
                  {ev.location === "Zoom" ? (
                    <Video className="h-3 w-3" />
                  ) : (
                    <MapPin className="h-3 w-3" />
                  )}
                  <span>{ev.location}</span>
                </div>
              </div>
            </div>

            {ev.isNext && (
              <span className="shrink-0 rounded-full bg-[var(--red-bg)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--red)]">
                Next
              </span>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
