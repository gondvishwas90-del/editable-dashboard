"use client";

import React from "react";
import { Clock, Plus } from "lucide-react";
import { useStudio } from "@/contexts/StudioContext";

export function PageHeader() {
  const { activeNav, settings, unreadCount, pushToast, setActiveNav } = useStudio();

  if (activeNav === "settings") {
    return (
      <header className="mb-6">
        <h1 className="text-[44px] font-semibold leading-[1.05] tracking-[-1.4px] text-[var(--ink)]">
          Settings
        </h1>
        <p className="mt-1.5 text-[14px] text-[var(--muted)]">
          Make the glass yours. Every change is live.
        </p>
      </header>
    );
  }

  if (activeNav !== "dashboard") {
    const title = activeNav.charAt(0).toUpperCase() + activeNav.slice(1);
    return (
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[44px] font-semibold leading-[1.05] tracking-[-1.4px] text-[var(--ink)]">
            {title}
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--muted)]">
            Workspace view · Focused on Dashboard &amp; Settings first
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveNav("dashboard")}
            className="glass-pill cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-white/80"
          >
            Back to Dashboard
          </button>
          <button
            type="button"
            onClick={() => setActiveNav("settings")}
            className="cursor-pointer rounded-full bg-[var(--solid)] px-4 py-2 text-[13px] font-medium text-[var(--on-solid)] transition-opacity hover:opacity-90"
          >
            Open Settings
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-[44px] font-semibold leading-[1.05] tracking-[-1.4px] text-[var(--ink)]">
          Good afternoon, {settings.profile.displayName || "Code XR"}
        </h1>
        <p className="mt-1.5 text-[13.5px] text-[var(--muted)]">
          Tuesday, December 29 · {unreadCount} things need your attention
        </p>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() =>
            pushToast("Activity log", "Showing latest 5 workspace events below.")
          }
          className="glass-pill flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-white/75"
        >
          <Clock className="h-3.5 w-3.5 text-[var(--muted)]" />
          <span>Activity log</span>
        </button>

        <button
          type="button"
          onClick={() =>
            pushToast("Invite a member", "Team invite dialog ready to configure.")
          }
          className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--solid)] px-4 py-2.5 text-[13px] font-medium text-[var(--on-solid)] shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Invite a member</span>
        </button>
      </div>
    </header>
  );
}
