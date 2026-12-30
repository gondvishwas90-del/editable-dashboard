"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Briefcase,
  Calendar,
  FolderKanban,
  Home,
  Inbox,
  Palette,
  ReceiptText,
  Settings,
  Users,
  Video,
} from "lucide-react";
import { SIDEBAR_SECTIONS } from "@/config/navigation";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { NavItemId } from "@/types/dashboard";

const ICONS: Record<NavItemId, React.ComponentType<{ className?: string }>> = {
  dashboard: Home,
  analytics: BarChart3,
  projects: FolderKanban,
  clients: Briefcase,
  invoices: ReceiptText,
  team: Users,
  schedule: Calendar,
  inbox: Inbox,
  media: Video,
  activity: Activity,
  themes: Palette,
  settings: Settings,
};

export function CommandPalette() {
  const { commandOpen, setCommandOpen, setActiveNav, activeNav } = useStudio();
  const [query, setQuery] = useState("");

  const allItems = useMemo(
    () => SIDEBAR_SECTIONS.flatMap((s) => s.items),
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter((item) => item.label.toLowerCase().includes(q));
  }, [allItems, query]);

  if (!commandOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/28 px-4 pt-20 backdrop-blur-xs"
      onClick={() => setCommandOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="studio-modal w-full max-w-[540px] overflow-hidden rounded-[24px] border border-white/70 bg-[#f6e6df]/95 shadow-2xl backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center gap-3 border-b border-[var(--line)] px-4 py-3.5">
          <span
            className="h-6 w-6 shrink-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 30% 30%, #ffe6f3 0%, #c68fff 38%, #5273ff 72%, #242147 100%)",
            }}
          />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, clients, invoices..."
            className="w-full bg-transparent text-[15px] text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
          />
          <button
            type="button"
            onClick={() => setCommandOpen(false)}
            className="cursor-pointer rounded-[8px] border border-[var(--line)] bg-white/70 px-2 py-0.5 text-[11px] font-medium text-[var(--muted)]"
          >
            esc
          </button>
        </div>

        {/* Navigation List */}
        <div className="max-h-[380px] overflow-y-auto p-2">
          {filtered.map((item, idx) => {
            const Icon = ICONS[item.id];
            const isActive = item.id === activeNav && idx === 0 && !query;
            const highlighted = isActive || (idx === 0 && Boolean(query));
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setQuery("");
                }}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-[14px] px-3 py-2.5 text-left text-[13.5px] transition-colors",
                  highlighted
                    ? "bg-[var(--solid)] text-white"
                    : "text-[var(--ink)] hover:bg-black/5"
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      highlighted ? "text-white" : "text-[var(--muted)]"
                    )}
                  />
                  <span className="font-medium">{item.label}</span>
                </span>
                <span
                  className={cn(
                    "rounded-[6px] px-1.5 py-0.5 text-[11px]",
                    highlighted
                      ? "bg-white/15 text-white/90"
                      : "bg-black/5 text-[var(--muted)]"
                  )}
                >
                  {idx + 1}
                </span>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <div className="py-8 text-center text-[13px] text-[var(--muted)]">
              No matching views found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
