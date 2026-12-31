"use client";

import React from "react";
import { LogOut, PanelLeftClose, RotateCcw, Settings } from "lucide-react";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";

interface AccountMenuPopoverProps {
  alignRight?: boolean;
}

export function AccountMenuPopover({ alignRight = false }: AccountMenuPopoverProps) {
  const {
    settings,
    setActiveNav,
    setAccountMenuOpen,
    replayIntro,
    toggleSidebarMode,
    pushToast,
  } = useStudio();

  const isDock = settings.sidebarMode === "dock";

  const positionClass =
    settings.sidebarPosition === "header"
      ? "fixed inset-x-3 top-16 lg:inset-x-auto lg:top-full lg:right-0 lg:mt-2.5 lg:absolute"
      : settings.sidebarPosition === "right"
        ? "fixed inset-x-3 bottom-4 lg:inset-x-auto lg:bottom-2 lg:right-[calc(100%+10px)] lg:absolute"
        : settings.sidebarPosition === "floating"
          ? alignRight
            ? "fixed inset-x-3 bottom-4 lg:inset-x-auto lg:bottom-2 lg:right-[calc(100%+10px)] lg:absolute"
            : "fixed inset-x-3 bottom-4 lg:inset-x-auto lg:bottom-2 lg:left-[calc(100%+10px)] lg:absolute"
          : "fixed inset-x-3 bottom-4 lg:inset-x-auto lg:bottom-2 lg:left-[calc(100%+10px)] lg:absolute";

  return (
    <div
      className={cn(
        "studio-modal z-50 rounded-[20px] border border-white/65 bg-[#f8eae3]/95 p-1.5 text-[var(--ink)] shadow-2xl backdrop-blur-xl sm:left-auto sm:right-4 sm:w-[240px] lg:right-auto lg:w-[230px]",
        positionClass
      )}
      role="menu"
    >
      <button
        type="button"
        onClick={() => setActiveNav("settings")}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-[13px] px-3 py-2 text-left text-[13px] font-medium hover:bg-white/75"
      >
        <Settings className="h-4 w-4 text-[var(--muted)]" />
        <span>Settings</span>
      </button>

      <button
        type="button"
        onClick={() => {
          setAccountMenuOpen(false);
          replayIntro();
        }}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-[13px] px-3 py-2 text-left text-[13px] font-medium hover:bg-white/75"
      >
        <RotateCcw className="h-4 w-4 text-[var(--muted)]" />
        <span>Replay intro animation</span>
      </button>

      <button
        type="button"
        onClick={() => {
          setAccountMenuOpen(false);
          toggleSidebarMode();
        }}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-[13px] px-3 py-2 text-left text-[13px] font-medium hover:bg-white/75"
      >
        <PanelLeftClose className="h-4 w-4 text-[var(--muted)]" />
        <span>{isDock ? "Expand navigation" : "Fold sidebar into a dock"}</span>
      </button>

      <div className="my-1 border-t border-[var(--line)]" />

      <button
        type="button"
        onClick={() => {
          setAccountMenuOpen(false);
          pushToast("Signed out preview", "Workspace session remains active in demo mode.");
        }}
        className="flex w-full cursor-pointer items-center gap-2.5 rounded-[13px] px-3 py-2 text-left text-[13px] font-medium text-[var(--red)] hover:bg-white/75"
      >
        <LogOut className="h-4 w-4" />
        <span>Log out</span>
      </button>
    </div>
  );
}
