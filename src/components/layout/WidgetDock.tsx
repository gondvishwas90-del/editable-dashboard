"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  Briefcase,
  Calendar,
  ChevronRight,
  FolderKanban,
  Home,
  Inbox,
  Layers,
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
import { formatClock, formatTimeLabel } from "@/utils/formatters";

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

export function WidgetDockSurface({ preview = false }: { preview?: boolean }) {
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
  const usesBlur = UI_THEME_MAP[settings.uiTheme].usesBlur;
  const dockBaseColor = dock.color || "#3d3026";
  const dockBg = `color-mix(in srgb, ${dockBaseColor} ${dock.density}%, transparent)`;
  const dockBlur = usesBlur ? "blur(26px) saturate(1.3)" : undefined;

  const activeApps = dock.apps
    .map((id) => WIDGET_APP_CATALOG.find((item) => item.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const totalBadge = activeApps.reduce((sum, app) => sum + (app.badge ?? 0), 0);
  const showNames = dock.displayMode === "icons-names";

  return (
    <div
      className={cn(
        "relative flex max-w-full items-center border border-white/35 p-1.5 text-white shadow-[0_22px_50px_-14px_rgba(16,10,8,0.62),inset_0_1px_0_rgba(255,255,255,0.28)] transition-[border-radius,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        preview ? "cursor-default" : "cursor-grab active:cursor-grabbing",
        dock.collapsed
          ? "rounded-full"
          : showNames
            ? "rounded-[26px] pl-2.5"
            : "rounded-full pl-2.5"
      )}
      style={{
        background: dockBg,
        backdropFilter: dockBlur,
        WebkitBackdropFilter: dockBlur,
      }}
    >
      {/* Collapsible Tray anchored to the left of the persistent dock orb */}
      <div
        aria-hidden={dock.collapsed}
        className={cn(
          "grid items-center transition-[grid-template-columns,opacity,margin] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          dock.collapsed
            ? "pointer-events-none mr-0 grid-cols-[0fr] opacity-0"
            : "mr-2 grid-cols-[1fr] opacity-100"
        )}
      >
        <div className="flex min-w-0 items-center gap-2 overflow-hidden py-0.5 pl-0.5">
          {/* Left Studio Launcher Orb */}
          <button
            type="button"
            tabIndex={dock.collapsed ? -1 : 0}
            data-no-btn-override="true"
            onClick={() => !preview && setCommandOpen(true)}
            title="Quick search (⌘K)"
            className="flex shrink-0 cursor-pointer flex-col items-center gap-1"
          >
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/40 shadow-sm transition-transform hover:scale-105">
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
                tabIndex={dock.collapsed ? -1 : 0}
                data-no-btn-override="true"
                onClick={() => !preview && setActiveNav(app.id)}
                title={app.label}
                className="group relative flex shrink-0 cursor-pointer flex-col items-center gap-1"
              >
                <span
                  className={cn(
                    "relative flex h-10 w-10 items-center justify-center rounded-full shadow-md transition-transform group-hover:-translate-y-0.5 group-hover:scale-105",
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
                  tabIndex={dock.collapsed ? -1 : 0}
                  data-no-btn-override="true"
                  onClick={() => !preview && toggleTimer()}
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
                        ? `${formatTimeLabel("15:00", settings.timeFormat)} · Lounge`
                        : `${formatTimeLabel("13:15", settings.timeFormat)} · Meeting room`}
                  </div>
                </div>

                <div className="flex items-center gap-1 text-white/85">
                  <button
                    type="button"
                    tabIndex={dock.collapsed ? -1 : 0}
                    data-no-btn-override="true"
                    onClick={() => !preview && toggleTimer()}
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
                    tabIndex={dock.collapsed ? -1 : 0}
                    data-no-btn-override="true"
                    onClick={() =>
                      !preview &&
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
                    tabIndex={dock.collapsed ? -1 : 0}
                    data-no-btn-override="true"
                    onClick={() => {
                      if (preview) return;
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
        </div>
      </div>

      {/* Persistent Right Dock Orb (tray collapses directly under this stationary icon) */}
      <button
        type="button"
        data-no-btn-override="true"
        onClick={() => updateWidgetDock({ collapsed: !dock.collapsed })}
        title={
          dock.collapsed
            ? preview
              ? "Click to expand preview"
              : "Drag anywhere · Click to expand widget dock"
            : "Collapse widget dock under this icon"
        }
        aria-label={dock.collapsed ? "Expand widget dock" : "Collapse widget dock"}
        aria-expanded={!dock.collapsed}
        className="relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/28 bg-gradient-to-b from-[#2b303c] to-[#161920] text-white shadow-[0_8px_18px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform hover:scale-105 active:scale-95"
      >
        <Layers
          className={cn(
            "absolute h-[18px] w-[18px] transition-all duration-250",
            dock.collapsed
              ? "scale-100 rotate-0 opacity-100"
              : "scale-75 -rotate-90 opacity-0"
          )}
        />
        <ChevronRight
          className={cn(
            "absolute h-[18px] w-[18px] transition-all duration-250",
            dock.collapsed
              ? "scale-75 rotate-90 opacity-0"
              : "scale-100 rotate-0 opacity-100"
          )}
        />
        {dock.collapsed && totalBadge > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full border border-white/85 bg-[#e0484d] px-1 text-[10px] font-bold text-white shadow">
            {totalBadge}
          </span>
        )}
      </button>
    </div>
  );
}

export function WidgetDock() {
  const { settings, updateWidgetDock } = useStudio();
  const dock = settings.widgetDock;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 780 });
  const [expandedSize, setExpandedSize] = useState({ w: 580, h: 52 });
  const [dragAnchor, setDragAnchor] = useState<{ rightEdge: number; centerY: number } | null>(null);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origRightEdge: number;
    origCenterY: number;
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
    if (!el || dock.collapsed) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 120 && rect.height > 0) {
        setExpandedSize({ w: rect.width, h: rect.height });
      }
    };
    const timerId = window.setTimeout(measure, 320);
    measure();
    const observer = new ResizeObserver(() => {
      if (!dock.collapsed) measure();
    });
    observer.observe(el);
    return () => {
      window.clearTimeout(timerId);
      observer.disconnect();
    };
  }, [dock.visible, dock.collapsed, dock.displayMode, dock.showLiveWidget, dock.apps.length]);

  if (!dock.visible) return null;

  const edgeMargin = 12;
  const circleSize = 54;
  const expandedW = Math.min(expandedSize.w, viewport.w - edgeMargin * 2);
  const expandedH = expandedSize.h;
  const effectiveWidth = dock.collapsed ? circleSize : expandedW;
  const effectiveHeight = dock.collapsed ? circleSize : expandedH;

  // Keep right edge anchored so expanding/collapsing tucks cleanly under the persistent right icon
  const centeredLeft = Math.max(edgeMargin, (viewport.w - expandedW) / 2);
  const defaultRightEdge = centeredLeft + expandedW;
  const defaultCenterY = Math.max(
    edgeMargin + expandedH / 2,
    viewport.h - 16 - expandedH / 2
  );

  const rawRightEdge = dragAnchor
    ? dragAnchor.rightEdge
    : dock.position.x < 0
      ? defaultRightEdge
      : dock.position.x;
  const rawCenterY = dragAnchor
    ? dragAnchor.centerY
    : dock.position.y < 0
      ? defaultCenterY
      : dock.position.y;

  const clampedRightEdge = Math.max(
    effectiveWidth + edgeMargin,
    Math.min(viewport.w - edgeMargin, rawRightEdge)
  );
  const clampedCenterY = Math.max(
    effectiveHeight / 2 + edgeMargin,
    Math.min(viewport.h - effectiveHeight / 2 - edgeMargin, rawCenterY)
  );

  const rightDist = Math.max(edgeMargin, viewport.w - clampedRightEdge);
  const topPos = Math.max(edgeMargin, clampedCenterY - effectiveHeight / 2);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origRightEdge: clampedRightEdge,
      origCenterY: clampedCenterY,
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
      const nextRightEdge = Math.max(
        effectiveWidth + edgeMargin,
        Math.min(viewport.w - edgeMargin, drag.origRightEdge + dx)
      );
      const nextCenterY = Math.max(
        effectiveHeight / 2 + edgeMargin,
        Math.min(viewport.h - effectiveHeight / 2 - edgeMargin, drag.origCenterY + dy)
      );
      setDragAnchor({ rightEdge: nextRightEdge, centerY: nextCenterY });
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

    if (moved && dragAnchor) {
      updateWidgetDock({
        position: { x: dragAnchor.rightEdge, y: dragAnchor.centerY },
      });
      setDragAnchor(null);
      setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);
    } else {
      setDragAnchor(null);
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

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClickCapture={handleClickCapture}
      className={cn(
        "fixed z-30 max-w-[calc(100vw-24px)] touch-none select-none",
        !dragAnchor && "transition-[top,right] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      )}
      style={{ right: rightDist, top: topPos }}
    >
      <WidgetDockSurface />
    </div>
  );
}
