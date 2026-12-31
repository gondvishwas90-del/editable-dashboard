"use client";

import React from "react";
import { Clock, LayoutGrid, Plus, RotateCcw } from "lucide-react";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";

export function PageHeader() {
  const {
    activeNav,
    settings,
    unreadCount,
    pushToast,
    setActiveNav,
    setActivityLogOpen,
    boardEditMode,
    setBoardEditMode,
    resetSettings,
    resetTheme,
  } = useStudio();

  if (activeNav === "themes") {
    return (
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[44px] font-semibold leading-[1.05] tracking-[-1.4px] text-[var(--ink)]">
            Themes
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--muted)]">
            Choose a UI design system, accent colour, or studio environment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={resetTheme}
            className="glass-pill flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-white/75"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset theme</span>
          </button>
          <button
            type="button"
            data-btn="primary"
            onClick={() => setActiveNav("settings")}
            className="cursor-pointer rounded-full bg-[var(--solid)] px-4 py-2.5 text-[13px] font-medium text-[var(--on-solid)] transition-opacity hover:opacity-90"
          >
            Open Settings
          </button>
        </div>
      </header>
    );
  }

  if (activeNav === "settings") {
    return (
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[44px] font-semibold leading-[1.05] tracking-[-1.4px] text-[var(--ink)]">
            Settings
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--muted)]">
            Make the glass yours. Every change is live.
          </p>
        </div>

        <button
          type="button"
          onClick={resetSettings}
          className="glass-pill flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-white/75"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset all settings</span>
        </button>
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
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setActiveNav("dashboard")}
            className="glass-pill cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-white/80"
          >
            Back to Dashboard
          </button>
          <button
            type="button"
            data-btn="primary"
            onClick={() => setActiveNav("settings")}
            className="cursor-pointer rounded-full bg-[var(--solid)] px-4 py-2 text-[13px] font-medium text-[var(--on-solid)] transition-opacity hover:opacity-90"
          >
            Open Settings
          </button>
        </div>
      </header>
    );
  }

  const formattedDate =
    settings.dateFormat === "dmy"
      ? "Tuesday, 29/12/2026"
      : settings.dateFormat === "iso"
        ? "Tuesday, 2026-12-29"
        : "Tuesday, December 29";

  return (
    <header
      data-hover-name="Dashboard Greeting Header"
      className="mb-6 flex flex-wrap items-center justify-between gap-4"
    >
      <div>
        <h1 className="text-[44px] font-semibold leading-[1.05] tracking-[-1.4px] text-[var(--ink)]">
          {settings.profile.greetingPrefix || "Good afternoon"},{" "}
          {settings.profile.displayName || "Code XR"}
        </h1>
        <p className="mt-1.5 text-[13.5px] text-[var(--muted)]">
          {formattedDate} · {unreadCount} things need your attention
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          data-hover-name="Button · Activity log"
          onClick={() => setActivityLogOpen(true)}
          className="glass-pill flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-white/75"
        >
          <Clock className="h-3.5 w-3.5 text-[var(--muted)]" />
          <span>Activity log</span>
        </button>

        <button
          type="button"
          data-btn={boardEditMode ? "accent" : undefined}
          data-no-btn-override="true"
          data-hover-name="Button · Customise overview board"
          onClick={() => setBoardEditMode((v) => !v)}
          className={cn(
            "flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-semibold transition-all",
            boardEditMode
              ? "bg-[var(--accent)] text-white shadow-sm"
              : "glass-pill text-[var(--ink)] hover:bg-white/75"
          )}
        >
          <LayoutGrid className="h-3.5 w-3.5" />
          <span>{boardEditMode ? "Customising" : "Customise"}</span>
        </button>

        <button
          type="button"
          data-btn="primary"
          data-hover-name="Button · Invite a member"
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
