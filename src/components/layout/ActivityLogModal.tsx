"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Bell,
  Check,
  Clock,
  MessageSquare,
  Plus,
  Search,
  Star,
  Upload,
  X,
} from "lucide-react";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";

type ActivityCategoryFilter = "all" | "updates" | "time" | "alerts";

export function ActivityLogModal() {
  const {
    activityLogOpen,
    setActivityLogOpen,
    activityItems,
    addActivityNote,
    timeLogs,
    notifications,
    setActiveNav,
  } = useStudio();

  const [filter, setFilter] = useState<ActivityCategoryFilter>("all");
  const [query, setQuery] = useState("");
  const [noteInput, setNoteInput] = useState("");

  const entries = useMemo(() => {
    const unified = [
      ...activityItems.map((item) => ({
        id: item.id,
        category: "updates" as const,
        actor: item.actor,
        detail: item.action,
        timeLabel: item.timeLabel,
        iconBg: item.iconBg,
        iconType: item.iconType,
      })),
      ...timeLogs.map((log) => ({
        id: `log-${log.id}`,
        category: "time" as const,
        actor: log.person,
        detail: `logged ${log.duration} on ${log.project}`,
        timeLabel: log.time,
        iconBg: "rgba(235, 95, 66, 0.14)",
        iconType: "clock" as const,
      })),
      ...notifications.map((n) => ({
        id: `notif-${n.id}`,
        category: "alerts" as const,
        actor: n.actor,
        detail: n.text,
        timeLabel: n.timeLabel,
        iconBg: "rgba(61, 132, 245, 0.14)",
        iconType: "alert" as const,
      })),
    ];

    const q = query.trim().toLowerCase();
    return unified.filter((item) => {
      if (filter !== "all" && item.category !== filter) return false;
      if (!q) return true;
      return (
        item.actor.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q) ||
        item.timeLabel.toLowerCase().includes(q)
      );
    });
  }, [activityItems, timeLogs, notifications, filter, query]);

  if (!activityLogOpen) return null;

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addActivityNote(noteInput);
    setNoteInput("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-xs"
      onClick={() => setActivityLogOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Workspace Activity Log"
        onClick={(e) => e.stopPropagation()}
        className="glass-card w-full max-w-[600px] overflow-hidden border border-white/60 p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--red-bg)] text-[var(--accent)]">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[19px] font-semibold tracking-tight text-[var(--ink)]">
                Workspace Activity Log
              </h2>
              <p className="text-[12px] text-[var(--muted)]">
                {entries.length} event{entries.length === 1 ? "" : "s"} across updates, time logs &amp; alerts
              </p>
            </div>
          </div>

          <button
            type="button"
            data-no-btn-override="true"
            onClick={() => setActivityLogOpen(false)}
            aria-label="Close activity log"
            className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search + Filter Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="glass-inset flex min-w-[200px] flex-1 items-center gap-2 rounded-full px-3.5 py-1.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search events or teammates..."
              aria-label="Search activity log"
              className="w-full bg-transparent text-[12.5px] text-[var(--ink)] outline-none placeholder:text-[var(--faint)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "updates", label: "Updates" },
                { id: "time", label: "Time Logs" },
                { id: "alerts", label: "Alerts" },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => setFilter(tab.id)}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors",
                    active
                      ? "bg-[var(--accent)] text-white"
                      : "glass-pill text-[var(--ink)] hover:bg-white"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Add Activity Entry */}
        <form onSubmit={handleAddNote} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Log a quick studio update (e.g. Shipped header redesign)..."
            aria-label="Add activity note"
            className="glass-inset flex-1 rounded-full px-3.5 py-2 text-[12.5px] text-[var(--ink)] outline-none placeholder:text-[var(--faint)]"
          />
          <button
            type="submit"
            data-btn="accent"
            className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-2 text-[12px] font-semibold text-white shadow-xs hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </form>

        {/* Scrollable Timeline */}
        <div className="mt-4 max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
          {entries.length === 0 ? (
            <div className="glass-inset rounded-[16px] py-8 text-center text-[13px] text-[var(--muted)]">
              No matching activity events found.
            </div>
          ) : (
            entries.map((item) => (
              <div
                key={item.id}
                className="glass-inset flex items-start justify-between gap-3 rounded-[16px] px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px]"
                    style={{ background: item.iconBg }}
                  >
                    {item.iconType === "comment" && (
                      <MessageSquare className="h-3.5 w-3.5 text-[#5b6f8f]" />
                    )}
                    {item.iconType === "upload" && (
                      <Upload className="h-3.5 w-3.5 text-[#7b55e8]" />
                    )}
                    {item.iconType === "star" && (
                      <Star className="h-3.5 w-3.5 text-[#e39b12]" />
                    )}
                    {item.iconType === "check" && (
                      <Check className="h-3.5 w-3.5 text-[#1a9e5c]" />
                    )}
                    {item.iconType === "clock" && (
                      <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
                    )}
                    {item.iconType === "alert" && (
                      <Bell className="h-3.5 w-3.5 text-[#3d84f5]" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] leading-snug text-[var(--ink-2)]">
                      <strong className="font-semibold text-[var(--ink)]">
                        {item.actor}
                      </strong>{" "}
                      {item.detail}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 pt-0.5 text-[11px] font-medium text-[var(--faint)]">
                  {item.timeLabel}
                </span>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3.5">
          <button
            type="button"
            onClick={() => {
              setActivityLogOpen(false);
              setActiveNav("activity");
            }}
            className="flex cursor-pointer items-center gap-1.5 text-[12.5px] font-semibold text-[var(--accent)] hover:underline"
          >
            <span>Open full Activity page</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setActivityLogOpen(false)}
            className="glass-pill cursor-pointer rounded-full px-4 py-1.5 text-[12.5px] font-medium text-[var(--ink)] hover:bg-white"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
