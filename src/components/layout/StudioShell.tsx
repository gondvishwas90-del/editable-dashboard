"use client";

import React, { useCallback } from "react";
import { useStudio } from "@/contexts/StudioContext";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { cn } from "@/lib/cn";
import { CommandPalette } from "./CommandPalette";
import { PageHeader } from "./PageHeader";
import { RoomBackdrop } from "./RoomBackdrop";
import { Sidebar } from "./Sidebar";
import { ToastContainer } from "./ToastContainer";

export function StudioShell({ children }: { children: React.ReactNode }) {
  const {
    settings,
    setCommandOpen,
    toggleSidebarMode,
    setNotificationsPopoverOpen,
    setAccountMenuOpen,
  } = useStudio();

  const stageBlurPx = Math.round((settings.glassFrost / 100) * 44);
  const stageFilter = `blur(${stageBlurPx}px) saturate(1.22)`;

  const handleCommandPalette = useCallback(() => {
    setCommandOpen((open) => !open);
  }, [setCommandOpen]);

  const handleEscape = useCallback(() => {
    setCommandOpen(false);
    setNotificationsPopoverOpen(false);
    setAccountMenuOpen(false);
  }, [setCommandOpen, setNotificationsPopoverOpen, setAccountMenuOpen]);

  useKeyboardShortcuts({
    onCommandPalette: handleCommandPalette,
    onToggleSidebar: toggleSidebarMode,
    onEscape: handleEscape,
  });

  const layoutDirection =
    settings.sidebarPosition === "header"
      ? "flex-col items-stretch"
      : settings.sidebarPosition === "right"
        ? "flex-row-reverse items-start"
        : settings.sidebarPosition === "floating"
          ? "flex-col items-stretch"
          : "flex-row items-start";

  return (
    <div className="relative min-h-screen w-full overflow-x-clip px-4 py-4 md:px-10 md:py-6">
      <RoomBackdrop />

      <div
        className={cn(
          "relative z-10 mx-auto flex max-w-[1400px] gap-5",
          layoutDirection
        )}
      >
        <Sidebar />

        <main
          className="studio-stage min-h-[calc(100vh-48px)] min-w-0 flex-1 rounded-[34px] p-6 md:p-8"
          style={{
            backdropFilter: stageFilter,
            WebkitBackdropFilter: stageFilter,
          }}
        >
          <div className="relative z-10">
            <PageHeader />
            {children}
          </div>
        </main>
      </div>

      <CommandPalette />
      <ToastContainer />
    </div>
  );
}
