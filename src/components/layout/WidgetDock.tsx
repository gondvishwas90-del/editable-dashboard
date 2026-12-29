"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  Briefcase,
  Calendar,
  FolderKanban,
  GripVertical,
  Home,
  Inbox,
  Layers,
  Minimize2,
  Palette,
  Phone,
  Play,
  ReceiptText,
  Settings,
  SkipForward,
  Square,
  Users,
  Video,
} from "lucide-react";
import { UI_THEME_MAP } from "@/config/themes";
import { WIDGET_APP_CATALOG } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { NavItemId } from "@/types/dashboard";
import { formatClock } from "@/utils/formatters";

const DOCK_ICONS: Record<NavItemId, React.ComponentType<{ className?: string }>> = {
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

export function WidgetDock() {
  const {
    activeNav,
    setActiveNav,
    settings,
    updateWidgetDock,
    setCommandOpen,
    timerRunning,
    timerSeconds,
    selectedTimerProject,
    toggleTimer,
    upNextDismissed,
    dismissUpNext,
    pushToast,
  } = useStudio();

  const dock = settings.widgetDock;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 780 });
  const [dockSize, setDockSize] = useState({ w: 560, h: 92 });
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);

  useEffect(() => {
    const syncViewport = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    queueMicrotask(syncViewport);
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setDockSize({ w: rect.width, h: rect.height });
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [dock.visible, dock.collapsed, dock.displayMode, dock.showLiveWidget, dock.apps.length]);

  if (!dock.visible) return null;

  const usesBlur = UI_THEME_MAP[settings.uiTheme].usesBlur;
  const dockBaseColor = dock.color || "#3d3026";
  const dockBg = `color-mix(in srgb, ${dockBaseColor} ${dock.density}%, transparent)`;
  const dockBlur = usesBlur ? "blur(26px) saturate(1.3)" : undefined;

  const activeApps = dock.apps
    .map((id) => WIDGET_APP_CATALOG.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const totalBadge = activeApps.reduce((sum, app) => sum + (app.badge ?? 0), 0);

  const edgeMargin = 12;
  const effectiveWidth = dock.collapsed ? 56 : Math.min(dockSize.w, viewport.w - edgeMargin * 2);
  const effectiveHeight = dock.collapsed ? 56 : dockSize.h;

  const defaultX = Math.max(edgeMargin, (viewport.w - effectiveWidth) / 2);
  const defaultY = Math.max(edgeMargin, viewport.h - effectiveHeight - 16);

  const rawX = dragPos
    ? dragPos.x
    : dock.position.x < 0
      ? defaultX
      : dock.position.x;
  const rawY = dragPos
    ? dragPos.y
    : dock.position.y < 0
      ? defaultY
      : dock.position.y;

  const clampedX = Math.max(
    edgeMargin,
    Math.min(viewport.w - effectiveWidth - edgeMargin, rawX)
  );
  const clampedY = Math.max(
    edgeMargin,
    Math.min(viewport.h - effectiveHeight - edgeMargin, rawY)
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: clampedX,
      origY: clampedY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 5) {
      drag.moved = true;
      suppressNextClickRef.current = true;
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if capture unavailable
        }
      }
    }
    if (drag.moved) {
      const nextX = Math.max(
        edgeMargin,
        Math.min(viewport.w - effectiveWidth - edgeMargin, drag.origX + dx)
      );
      const nextY = Math.max(
        edgeMargin,
        Math.min(viewport.h - effectiveHeight - edgeMargin, drag.origY + dy)
      );
      setDragPos({ x: nextX, y: nextY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const moved = drag.moved;
    dragRef.current = null;

    if (moved && dragPos) {
      updateWidgetDock({ position: dragPos });
      setDragPos(null);
      setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);
    } else {
      setDragPos(null);
      suppressNextClickRef.current = false;
    }
  };

  const handleClickCapture = (e: React.MouseEvent) => {
    if (suppressNextClickRef.current) {
      e.stopPropagation();
      e.preventDefault();
      suppressNextClickRef.current = false;
    }
  };

  // Collapsed Circle State (movable everywhere)
  if (dock.collapsed) {
    return (
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onClickCapture={handleClickCapture}
        className="fixed z-30 touch-none select-none"
        style={{ left: clampedX, top: clampedY }}
      >
        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => updateWidgetDock({ collapsed: false })}
          title="Drag anywhere · Click to expand widget dock"
          aria-label="Expand widget dock"
          className="relative flex h-14 w-14 cursor-grab items-center justify-center rounded-full border border-white/40 text-white shadow-2xl transition-transform hover:scale-105 active:cursor-grabbing active:scale-95"
          style={{
            background: dockBg,
            backdropFilter: dockBlur,
            WebkitBackdropFilter: dockBlur,
          }}
        >
          <span
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/18 text-white"
            data-studio-icon="true"
          >
            <Layers className="h-5 w-5" />
          </span>
          {totalBadge > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-white/80 bg-[#e0484d] px-1 text-[10px] font-bold text-white">
              {totalBadge}
            </span>
          )}
        </button>
      </div>
    );
  }

  const showNames = dock.displayMode === "icons-names";
  const nearTop = clampedY < 96;

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClickCapture={handleClickCapture}
      className={cn(
        "fixed z-30 flex max-w-[calc(100vw-24px)] touch-none select-none items-center gap-2",
        nearTop ? "flex-col-reverse" : "flex-col"
      )}
      style={{ left: clampedX, top: clampedY }}
    >
      {/* Icons / Icons and names mini toggle */}
      <div
        className="inline-flex items-center rounded-full border border-white/28 p-0.5 text-[11px] font-medium text-white shadow-lg"
        style={{
          background: "rgba(28, 22, 18, 0.58)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        }}
      >
        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => updateWidgetDock({ displayMode: "icons" })}
          className={cn(
            "cursor-pointer rounded-full px-3 py-1 transition-colors",
            !showNames ? "bg-white/22 font-semibold text-white" : "text-white/70 hover:text-white"
          )}
        >
          Icons
        </button>
        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => updateWidgetDock({ displayMode: "icons-names" })}
          className={cn(
            "cursor-pointer rounded-full px-3 py-1 transition-colors",
            showNames ? "bg-white/22 font-semibold text-white" : "text-white/70 hover:text-white"
          )}
        >
          Icons and names
        </button>
      </div>

      {/* Main Frosted Glass Rounded-Corner Capsule Dock */}
      <div
        className={cn(
          "flex max-w-full cursor-grab items-center gap-2 overflow-x-auto border border-white/35 px-2.5 py-2 text-white shadow-[0_22px_50px_-14px_rgba(16,10,8,0.62)] transition-shadow active:cursor-grabbing",
          showNames ? "rounded-[28px]" : "rounded-full"
        )}
        style={{
          background: dockBg,
          backdropFilter: dockBlur,
          WebkitBackdropFilter: dockBlur,
        }}
      >
        {/* Drag Grip Indicator */}
        <span
          className="flex shrink-0 cursor-grab items-center pl-1 text-white/55 hover:text-white/85 active:cursor-grabbing"
          title="Drag anywhere to move dock"
        >
          <GripVertical className="h-4 w-4" />
        </span>

        {/* Left Studio Launcher Orb */}
        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => setCommandOpen(true)}
          title="Quick search (⌘K)"
          className="flex shrink-0 cursor-pointer flex-col items-center gap-1"
        >
          <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/40 shadow-sm transition-transform hover:scale-108">
            <span
              className="absolute inset-y-0 left-0 w-1/2"
              style={{
                background: "linear-gradient(160deg, #5ea8ff 0%, #2468e8 100%)",
              }}
            />
            <span className="absolute inset-y-0 right-0 w-1/2 bg-white" />
            <svg
              viewBox="0 0 24 24"
              className="relative z-10 h-4 w-4"
              fill="none"
              stroke="#1d4ed8"
              strokeWidth="2.8"
              strokeLinecap="round"
            >
              <line x1="9" y1="6" x2="6" y2="18" />
              <line x1="15" y1="6" x2="12" y2="18" />
            </svg>
          </span>
          {showNames && (
            <span className="text-[10px] font-medium text-white/85">Search</span>
          )}
        </button>

        <span className="mx-0.5 h-6 w-px shrink-0 bg-white/22" aria-hidden="true" />

        {/* Dynamic Dock Apps */}
        {activeApps.map((app) => {
          const Icon = DOCK_ICONS[app.id];
          const isActive = activeNav === app.id;
          return (
            <button
              key={app.id}
              type="button"
              data-no-btn-override="true"
              onClick={() => setActiveNav(app.id)}
              title={app.label}
              className="group relative flex shrink-0 cursor-pointer flex-col items-center gap-1"
            >
              <span
                className={cn(
                  "relative flex h-10 w-10 items-center justify-center rounded-full shadow-md transition-transform group-hover:-translate-y-0.5 group-hover:scale-106",
                  isActive && "ring-2 ring-white ring-offset-2 ring-offset-transparent"
                )}
                style={{ background: app.gradient }}
              >
                <Icon
                  className={cn(
                    "h-[18px] w-[18px]",
                    app.lightSurface ? "text-[#e0484d]" : "text-white"
                  )}
                />
                {app.badge !== undefined && (
                  <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full border border-white/80 bg-[#e0484d] px-1 text-[10px] font-bold text-white shadow">
                    {app.badge}
                  </span>
                )}
              </span>

              {showNames && (
                <span className="max-w-[56px] truncate text-[10px] font-medium text-white/90">
                  {app.label}
                </span>
              )}

              {!showNames && isActive && (
                <span
                  className="absolute -bottom-1 h-1 w-1 rounded-full bg-white"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}

        {/* Live Mini Widget Pill (Timer & Call) */}
        {dock.showLiveWidget && (
          <>
            <span className="mx-0.5 h-6 w-px shrink-0 bg-white/22" aria-hidden="true" />

            <div className="flex shrink-0 items-center gap-2.5 rounded-full border border-white/18 bg-black/32 py-1 pr-2.5 pl-1.5">
              <button
                type="button"
                data-no-btn-override="true"
                onClick={toggleTimer}
                title={timerRunning ? "Stop & log timer" : "Start live timer"}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#ef5350] text-white shadow-sm transition-transform hover:scale-105"
              >
                {timerRunning ? (
                  <Square className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Phone className="h-3.5 w-3.5" />
                )}
              </button>

              <div className="min-w-[105px] max-w-[138px] text-left">
                <div className="truncate text-[11.5px] font-semibold leading-tight text-white">
                  {timerRunning
                    ? formatClock(timerSeconds)
                    : upNextDismissed
                      ? "Weekly team retro"
                      : "Client call · Globex"}
                </div>
                <div className="truncate text-[10px] text-white/70">
                  {timerRunning
                    ? selectedTimerProject
                    : upNextDismissed
                      ? "15:00 · Lounge"
                      : "13:15 · Meeting room"}
                </div>
              </div>

              <div className="flex items-center gap-1 text-white/85">
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={toggleTimer}
                  title={timerRunning ? "Stop timer" : "Start timer"}
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:bg-white/15 hover:text-white"
                >
                  {timerRunning ? (
                    <Square className="h-3 w-3 fill-current" />
                  ) : (
                    <Play className="h-3 w-3 fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() =>
                    pushToast(
                      "Joining call",
                      upNextDismissed ? "Weekly team retro" : "Client call · Globex"
                    )
                  }
                  title="Join call"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:bg-white/15 hover:text-white"
                >
                  <Phone className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => {
                    if (!upNextDismissed) {
                      dismissUpNext();
                    } else {
                      setActiveNav("schedule");
                    }
                  }}
                  title="Next / Schedule"
                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:bg-white/15 hover:text-white"
                >
                  <SkipForward className="h-3 w-3" />
                </button>
              </div>
            </div>
          </>
        )}

        {/* Right Collapse to Circle Button */}
        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => updateWidgetDock({ collapsed: true })}
          title="Collapse widget dock into a circle"
          aria-label="Collapse widget dock into a circle"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#1e2129]/90 text-white shadow-md transition-transform hover:scale-106"
        >
          <Minimize2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
