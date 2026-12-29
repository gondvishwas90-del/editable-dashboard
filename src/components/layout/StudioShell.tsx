"use client";

import React, { useCallback } from "react";
import { UI_THEME_MAP } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { cn } from "@/lib/cn";
import { CommandPalette } from "./CommandPalette";
import { PageHeader } from "./PageHeader";
import { RoomBackdrop } from "./RoomBackdrop";
import { Sidebar } from "./Sidebar";
import { ToastContainer } from "./ToastContainer";
import { WidgetDock } from "./WidgetDock";

export function StudioShell({ children }: { children: React.ReactNode }) {
  const {
    activeNav,
    settings,
    setCommandOpen,
    toggleSidebarMode,
    setNotificationsPopoverOpen,
    setAccountMenuOpen,
  } = useStudio();

  const usesBlur = UI_THEME_MAP[settings.uiTheme].usesBlur;
  const stageBlurPx = Math.round((settings.glassFrost / 100) * 44);
  const stageFilter = usesBlur ? `blur(${stageBlurPx}px) saturate(1.22)` : undefined;
  const stageBlurStyle = stageFilter
    ? { backdropFilter: stageFilter, WebkitBackdropFilter: stageFilter }
    : undefined;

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

  const maxWidthClass =
    settings.containerWidth === "wide"
      ? "max-w-[1580px]"
      : settings.containerWidth === "full"
        ? "max-w-full"
        : "max-w-[1400px]";

  // Dedicated full-screen Settings experience (separate from Dashboard shell)
  if (activeNav === "settings") {
    return (
      <div className="relative min-h-screen w-full overflow-x-clip px-4 py-4 md:px-10 md:py-6">
        <RoomBackdrop />

        <div className={cn("relative z-10 mx-auto w-full", maxWidthClass)}>
          <main
            className="studio-stage min-h-[calc(100vh-48px)] w-full rounded-[34px] p-4 md:p-6"
            style={stageBlurStyle}
          >
            <div className="relative z-10">{children}</div>
          </main>
        </div>

        <CommandPalette />
        <ToastContainer />
      </div>
    );
  }

  const layoutDirection =
    settings.sidebarPosition === "header"
      ? "flex-col items-stretch"
      : settings.sidebarPosition === "right"
        ? "flex-row-reverse items-start"
        : settings.sidebarPosition === "floating"
          ? "flex-col items-stretch"
          : "flex-row items-start";

  return (
    <div
      className={cn(
        "relative min-h-screen w-full overflow-x-clip px-4 py-4 md:px-10 md:py-6",
        settings.widgetDock.visible && !settings.widgetDock.collapsed && "pb-28 md:pb-28"
      )}
    >
      <RoomBackdrop />

      <div className={cn("relative z-10 mx-auto flex gap-5", maxWidthClass, layoutDirection)}>
        <Sidebar />

        <main
          className="studio-stage min-h-[calc(100vh-48px)] min-w-0 flex-1 rounded-[34px] p-6 md:p-8"
          style={stageBlurStyle}
        >
          <div className="relative z-10">
            <PageHeader />
            {children}
          </div>
        </main>
      </div>

      <CommandPalette />
      <WidgetDock />
      <ToastContainer />
    </div>
  );
}
