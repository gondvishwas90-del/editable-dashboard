"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { BrandMark } from "./BrandMark";

export type RailPosition = "left" | "right" | "header" | "floating";
export type RailNavigationStyle = "default" | "icon-only" | "icon-text";
export type RailBehaviour = "expanded" | "collapsed" | "auto";
export type RailMode = "open" | "dock";
export interface RailFloatingPosition {
  x: number;
  y: number;
}

export function useViewportSize() {
  const [viewport, setViewport] = useState({ w: 1280, h: 780 });

  useEffect(() => {
    const sync = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    queueMicrotask(sync);
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);

  return viewport;
}

export function resolveIsDockRail(
  navigationStyle: RailNavigationStyle,
  sidebarBehaviour: RailBehaviour,
  sidebarMode: RailMode,
  viewportWidth: number
): boolean {
  return (
    navigationStyle === "icon-only" ||
    sidebarBehaviour === "collapsed" ||
    (sidebarBehaviour === "auto"
      ? viewportWidth < 1100
      : navigationStyle !== "icon-text" && sidebarMode === "dock")
  );
}

export function getNavLayoutDirectionClass(
  position: RailPosition,
  stackBelowLg = false
): string {
  if (position === "header" || position === "floating") {
    return "flex-col items-stretch";
  }
  if (position === "right") {
    return stackBelowLg
      ? "flex-col lg:flex-row-reverse lg:items-start"
      : "flex-row-reverse items-start";
  }
  return stackBelowLg
    ? "flex-col lg:flex-row lg:items-start"
    : "flex-row items-start";
}

export interface AdaptiveNavHeaderContext {
  isDock: boolean;
}

export interface AdaptiveNavVerticalContext {
  isDock: boolean;
  isRight: boolean;
  isFloating: boolean;
  isDrawer: boolean;
  isFloatingRightHalf: boolean;
  closeFloating: () => void;
}

export interface AdaptiveNavRailProps {
  position: RailPosition;
  navigationStyle: RailNavigationStyle;
  sidebarBehaviour: RailBehaviour;
  sidebarMode: RailMode;
  floatingPosition: RailFloatingPosition;
  onFloatingPositionChange: (pos: RailFloatingPosition) => void;
  blurStyle?: React.CSSProperties;
  surfaceClassName?: string;
  expandedWidthClass?: string;
  dockWidthClass?: string;
  asideClassName?: string;
  headerClassName?: string;
  floatingPanelWidth?: number;
  floatingBadge?: number;
  floatingTriggerIcon?: React.ReactNode;
  floatingCloseClassName?: string;
  renderHeader: (ctx: AdaptiveNavHeaderContext) => React.ReactNode;
  renderVertical: (ctx: AdaptiveNavVerticalContext) => React.ReactNode;
  renderMobileBar?: (ctx: { openDrawer: () => void; isRight: boolean }) => React.ReactNode;
}

/**
 * Shared responsive navigation shell supporting Left, Right, Top Header, and
 * draggable Floating Circle + directional sidecar modes across Dashboard & Settings.
 */
export function AdaptiveNavRail({
  position,
  navigationStyle,
  sidebarBehaviour,
  sidebarMode,
  floatingPosition,
  onFloatingPositionChange,
  blurStyle,
  surfaceClassName = "studio-sidebar",
  expandedWidthClass = "w-[224px]",
  dockWidthClass = "w-[68px]",
  asideClassName = "h-[calc(100vh-32px)] max-h-[860px]",
  headerClassName,
  floatingPanelWidth = 238,
  floatingBadge = 0,
  floatingTriggerIcon,
  floatingCloseClassName = "text-[var(--sidebar-ink)]",
  renderHeader,
  renderVertical,
  renderMobileBar,
}: AdaptiveNavRailProps) {
  const viewport = useViewportSize();
  const [mounted, setMounted] = useState(false);
  const [floatingOpen, setFloatingOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [dragPos, setDragPos] = useState<RailFloatingPosition | null>(null);

  useEffect(() => {
    queueMicrotask(() => setMounted(true));
  }, []);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const isDock = resolveIsDockRail(
    navigationStyle,
    sidebarBehaviour,
    sidebarMode,
    viewport.w
  );
  const isHeader = position === "header";
  const isRight = position === "right";
  const isFloating = position === "floating";

  const circleSize = 56;
  const edgeMargin = 16;
  const rawX = dragPos ? dragPos.x : floatingPosition.x;
  const rawY = dragPos
    ? dragPos.y
    : floatingPosition.y < 0
      ? Math.max(edgeMargin, viewport.h - circleSize - 24)
      : floatingPosition.y;

  const clampedX = Math.max(
    edgeMargin,
    Math.min(viewport.w - circleSize - edgeMargin, rawX)
  );
  const clampedY = Math.max(
    edgeMargin,
    Math.min(viewport.h - circleSize - edgeMargin, rawY)
  );

  const isFloatingRightHalf = clampedX + circleSize / 2 > viewport.w / 2;
  const isFloatingBottomHalf = clampedY + circleSize / 2 > viewport.h / 2;

  const safePanelWidth = Math.max(
    200,
    Math.min(floatingPanelWidth, viewport.w - edgeMargin * 2)
  );
  const panelLeft = isFloatingRightHalf
    ? Math.max(edgeMargin, clampedX + circleSize - safePanelWidth)
    : Math.min(viewport.w - safePanelWidth - edgeMargin, clampedX);

  const handleCirclePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: clampedX,
      origY: clampedY,
      moved: false,
    };
  };

  const handleCirclePointerMove = (
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 5) {
      drag.moved = true;
    }
    if (drag.moved) {
      const nextX = Math.max(
        edgeMargin,
        Math.min(viewport.w - circleSize - edgeMargin, drag.origX + dx)
      );
      const nextY = Math.max(
        edgeMargin,
        Math.min(viewport.h - circleSize - edgeMargin, drag.origY + dy)
      );
      setDragPos({ x: nextX, y: nextY });
    }
  };

  const handleCirclePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const moved = drag.moved;
    dragRef.current = null;

    if (moved && dragPos) {
      onFloatingPositionChange(dragPos);
      setDragPos(null);
    } else {
      setDragPos(null);
      setFloatingOpen((open) => !open);
    }
  };

  if (isHeader) {
    return (
      <header
        className={cn(
          surfaceClassName,
          "relative z-30 flex w-full items-center justify-between gap-2 rounded-[20px] px-3 py-2 sm:gap-3 sm:rounded-[26px] sm:px-4 sm:py-2.5 lg:sticky lg:top-4",
          headerClassName
        )}
        style={blurStyle}
      >
        {renderHeader({ isDock })}
      </header>
    );
  }

  if (isFloating) {
    if (!mounted) return null;
    return createPortal(
      <>
        {floatingOpen && (
          <div
            className="fixed inset-0 z-30"
            onClick={() => setFloatingOpen(false)}
            aria-hidden="true"
          />
        )}

        {floatingOpen && (
          <aside
            className={cn(
              surfaceClassName,
              "fixed z-40 flex flex-col overflow-y-auto rounded-[24px] p-3 shadow-2xl sm:rounded-[28px]"
            )}
            style={{
              ...blurStyle,
              width: safePanelWidth,
              left: panelLeft,
              ...(isFloatingBottomHalf
                ? {
                    bottom: viewport.h - clampedY + 12,
                    maxHeight: Math.max(240, clampedY - 28),
                  }
                : {
                    top: clampedY + circleSize + 12,
                    maxHeight: Math.max(
                      240,
                      viewport.h - clampedY - circleSize - 28
                    ),
                  }),
            }}
          >
            {renderVertical({
              isDock,
              isRight,
              isFloating: true,
              isDrawer: false,
              isFloatingRightHalf,
              closeFloating: () => setFloatingOpen(false),
            })}
          </aside>
        )}

        <button
          type="button"
          data-no-btn-override="true"
          onPointerDown={handleCirclePointerDown}
          onPointerMove={handleCirclePointerMove}
          onPointerUp={handleCirclePointerUp}
          aria-label={floatingOpen ? "Close navigation menu" : "Open navigation menu"}
          title="Drag anywhere · Click to open"
          className={cn(
            surfaceClassName,
            "fixed z-40 flex h-14 w-14 cursor-grab touch-none items-center justify-center rounded-full shadow-2xl transition-transform hover:scale-105 active:cursor-grabbing active:scale-95"
          )}
          style={{
            ...blurStyle,
            left: clampedX,
            top: clampedY,
          }}
        >
          {floatingOpen ? (
            <X className={cn("h-5 w-5", floatingCloseClassName)} />
          ) : (
            floatingTriggerIcon ?? <BrandMark shape="circle" />
          )}

          {!floatingOpen && floatingBadge > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-white/70 bg-[#e0484d] px-1 text-[10px] font-bold text-white">
              {floatingBadge}
            </span>
          )}
        </button>
      </>,
      document.body
    );
  }

  return (
    <>
      {/* Mobile Compact Top Bar + Slide-Over Navigation Drawer (< lg) */}
      <div
        className={cn(
          surfaceClassName,
          "relative z-30 flex w-full items-center justify-between gap-2 rounded-[20px] px-3 py-2 lg:hidden",
          isRight && "flex-row-reverse"
        )}
        style={blurStyle}
      >
        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => setMobileDrawerOpen(true)}
          aria-label="Open navigation menu"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-white/15"
        >
          <Menu className="h-4.5 w-4.5" data-no-icon-override="true" />
        </button>
        {renderMobileBar ? (
          renderMobileBar({
            openDrawer: () => setMobileDrawerOpen(true),
            isRight,
          })
        ) : (
          <BrandMark />
        )}
      </div>

      {mounted &&
        mobileDrawerOpen &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-40 bg-black/35 backdrop-blur-xs lg:hidden"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />

            <aside
              className={cn(
                surfaceClassName,
                "fixed top-3 z-50 flex max-h-[calc(100dvh-24px)] w-[min(284px,calc(100vw-24px))] flex-col overflow-y-auto rounded-[24px] p-3 shadow-2xl lg:hidden",
                isRight ? "right-3" : "left-3"
              )}
              style={{
                backdropFilter: "blur(32px) saturate(1.26)",
                WebkitBackdropFilter: "blur(32px) saturate(1.26)",
                ...blurStyle,
              }}
            >
              {renderVertical({
                isDock: false,
                isRight,
                isFloating: false,
                isDrawer: true,
                isFloatingRightHalf: isRight,
                closeFloating: () => setMobileDrawerOpen(false),
              })}
            </aside>
          </>,
          document.body
        )}

      {/* Desktop Sticky Sidebar (>= lg) */}
      <aside
        className={cn(
          surfaceClassName,
          "relative sticky top-4 z-30 hidden shrink-0 flex-col rounded-[28px] p-3 transition-all duration-300 lg:flex",
          asideClassName,
          isDock ? dockWidthClass : expandedWidthClass
        )}
        style={blurStyle}
      >
        {renderVertical({
          isDock,
          isRight,
          isFloating: false,
          isDrawer: false,
          isFloatingRightHalf: false,
          closeFloating: () => setFloatingOpen(false),
        })}
      </aside>
    </>
  );
}
