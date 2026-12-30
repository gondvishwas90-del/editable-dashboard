"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  GripHorizontal,
  Home,
  Inbox,
  MoreHorizontal,
  Palette,
  ReceiptText,
  Settings,
  Users,
  Video,
  X,
} from "lucide-react";
import { SEARCH_PLACEHOLDERS, SIDEBAR_SECTIONS } from "@/config/navigation";
import { UI_THEME_MAP } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { NavItemId } from "@/types/dashboard";
import { AvatarBadge } from "@/components/ui/AvatarBadge";
import { AccountMenuPopover } from "./AccountMenuPopover";
import { NotificationsPopover } from "./NotificationsPopover";

const NAV_ICONS: Record<NavItemId, React.ComponentType<{ className?: string }>> = {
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

export function Sidebar() {
  const {
    activeNav,
    setActiveNav,
    settings,
    toggleSidebarMode,
    setFloatingPosition,
    setCommandOpen,
    unreadCount,
    notificationsPopoverOpen,
    setNotificationsPopoverOpen,
    accountMenuOpen,
    setAccountMenuOpen,
  } = useStudio();

  const [floatingOpen, setFloatingOpen] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [viewport, setViewport] = useState({ w: 1280, h: 780 });
  const isDock =
    settings.navigationStyle === "icon-only" ||
    settings.sidebarBehaviour === "collapsed" ||
    (settings.sidebarBehaviour === "auto"
      ? viewport.w < 1100
      : settings.navigationStyle !== "icon-text" && settings.sidebarMode === "dock");
  const isHeader = settings.sidebarPosition === "header";
  const isRight = settings.sidebarPosition === "right";
  const isFloating = settings.sidebarPosition === "floating";
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  const usesBlur = UI_THEME_MAP[settings.uiTheme].usesBlur;
  const sidebarBlurPx = Math.round((settings.sidebarFrost / 100) * 40);
  const sidebarFilter = usesBlur ? `blur(${sidebarBlurPx}px) saturate(1.26)` : undefined;
  const blurStyle = sidebarFilter
    ? { backdropFilter: sidebarFilter, WebkitBackdropFilter: sidebarFilter }
    : undefined;

  const flatItems = useMemo(
    () => SIDEBAR_SECTIONS.flatMap((section) => section.items),
    []
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % SEARCH_PLACEHOLDERS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const updateSize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    queueMicrotask(updateSize);
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Resolved floating circle coordinates clamped inside viewport
  const circleSize = 56;
  const edgeMargin = 16;
  const rawX = dragPos
    ? dragPos.x
    : settings.floatingPosition.x;
  const rawY = dragPos
    ? dragPos.y
    : settings.floatingPosition.y < 0
      ? Math.max(edgeMargin, viewport.h - circleSize - 24)
      : settings.floatingPosition.y;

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

  const panelWidth = 238;
  const panelLeft = isFloatingRightHalf
    ? Math.max(edgeMargin, clampedX + circleSize - panelWidth)
    : Math.min(viewport.w - panelWidth - edgeMargin, clampedX);

  const handleCirclePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: clampedX,
      origY: clampedY,
      moved: false,
    };
  };

  const handleCirclePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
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
      setFloatingPosition(dragPos);
      setDragPos(null);
    } else {
      setDragPos(null);
      setFloatingOpen((open) => !open);
    }
  };

  // Horizontal Top Header Layout
  if (isHeader) {
    return (
      <header
        className="studio-sidebar sticky top-4 z-30 flex w-full items-center justify-between gap-3 rounded-[26px] px-4 py-2.5"
        style={blurStyle}
      >
        <div className="flex shrink-0 items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-white shadow-sm"
            style={{ color: "var(--accent)" }}
            data-studio-icon="true"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
              <line x1="9" y1="6" x2="6" y2="18" />
              <line x1="15" y1="6" x2="12" y2="18" />
            </svg>
          </div>
          {!isDock && (
            <div className="hidden sm:block">
              <div className="text-[14px] font-semibold leading-tight tracking-tight text-[var(--sidebar-ink)]">
                {settings.profile.displayName || "Code XR"}
              </div>
              <div className="text-[10.5px] text-[var(--sidebar-muted)]">
                {settings.profile.workspaceName || "Studio workspace"}
              </div>
            </div>
          )}
        </div>

        <nav
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1 py-0.5"
          aria-label="Main navigation"
        >
          {flatItems.map((item) => {
            const Icon = NAV_ICONS[item.id];
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                title={item.label}
                style={
                  isActive
                    ? {
                        background: "var(--sidebar-active-bg)",
                        color: "var(--sidebar-active-ink)",
                      }
                    : undefined
                }
                className={cn(
                  "relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full text-[12.5px] transition-all",
                  isDock ? "p-2.5" : "px-3 py-1.5",
                  isActive
                    ? "font-semibold shadow-sm"
                    : "studio-sidebar-btn-hover font-medium text-[var(--sidebar-ink)] opacity-90 hover:opacity-100"
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {!isDock && <span>{item.label}</span>}
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "inline-flex items-center justify-center rounded-full bg-[#f59e56] text-[10px] font-semibold text-[#1f130c]",
                      isDock
                        ? "absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1"
                        : "h-4 min-w-[16px] px-1"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="relative flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            title="Search or ask (⌘K)"
            style={{
              background: "var(--sidebar-search-bg)",
              borderColor: "var(--sidebar-border)",
            }}
            className="flex cursor-pointer items-center gap-2 rounded-full border px-2.5 py-1.5 text-[12px] text-[var(--sidebar-ink)] transition-opacity hover:opacity-90"
          >
            <span
              className="h-4 w-4 shrink-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 30% 30%, #ffe6f3 0%, #c68fff 38%, #5273ff 72%, #242147 100%)",
              }}
            />
            <span className="hidden rounded-[6px] border border-[var(--sidebar-border)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--sidebar-muted)] xl:inline">
              ⌘K
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAccountMenuOpen(false);
              setNotificationsPopoverOpen((v) => !v);
            }}
            title="Notifications"
            style={{
              background: "var(--sidebar-search-bg)",
              borderColor: "var(--sidebar-border)",
            }}
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border text-[var(--sidebar-ink)] transition-opacity hover:opacity-85"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e0484d] px-1 text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setNotificationsPopoverOpen(false);
              setAccountMenuOpen((v) => !v);
            }}
            title={settings.profile.displayName}
            className="studio-sidebar-btn-hover flex cursor-pointer items-center gap-2 rounded-full p-0.5 transition-colors"
          >
            <AvatarBadge avatarId="owner" size={32} online />
          </button>

          {notificationsPopoverOpen && <NotificationsPopover />}
          {accountMenuOpen && <AccountMenuPopover />}
        </div>
      </header>
    );
  }

  const sidebarContent = (
    <>
      {/* Brand Header */}
      <div
        className={cn(
          "flex items-center justify-between gap-2.5 px-1 pt-1 pb-3",
          isDock && !isFloating && "flex-col justify-center gap-2 px-0"
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-white shadow-sm"
            style={{ color: "var(--accent)" }}
            data-studio-icon="true"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
              <line x1="9" y1="6" x2="6" y2="18" />
              <line x1="15" y1="6" x2="12" y2="18" />
            </svg>
          </div>
          {(!isDock || isFloating) && (
            <div className="min-w-0">
              <div className="truncate text-[14.5px] font-semibold leading-tight tracking-tight text-[var(--sidebar-ink)]">
                {settings.profile.displayName || "Code XR"}
              </div>
              <div className="truncate text-[11px] text-[var(--sidebar-muted)]">
                {settings.profile.workspaceName || "Studio workspace"}
              </div>
            </div>
          )}
        </div>

        {!isFloating && (
          <button
            type="button"
            data-no-btn-override="true"
            onClick={toggleSidebarMode}
            title={isDock ? "Expand sidebar ([)" : "Collapse sidebar ([)"}
            aria-label={isDock ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#161412] shadow-sm transition-transform hover:scale-105"
          >
            {isRight ? (
              isDock ? (
                <ChevronLeft className="h-3.5 w-3.5" data-no-icon-override="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" data-no-icon-override="true" />
              )
            ) : isDock ? (
              <ChevronRight className="h-3.5 w-3.5" data-no-icon-override="true" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" data-no-icon-override="true" />
            )}
          </button>
        )}

        {isFloating && (
          <div className="flex items-center gap-1">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--sidebar-muted)]"
              title="Drag circle to move anywhere"
            >
              <GripHorizontal className="h-3.5 w-3.5" />
            </span>
            <button
              type="button"
              onClick={() => setFloatingOpen(false)}
              aria-label="Close floating navigation"
              className="studio-sidebar-btn-hover flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--sidebar-ink)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Command / Search Trigger */}
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        title="Search or ask (⌘K)"
        style={{
          background: "var(--sidebar-search-bg)",
          borderColor: "var(--sidebar-border)",
        }}
        className={cn(
          "mb-3 flex cursor-pointer items-center rounded-[14px] border transition-opacity hover:opacity-90",
          isDock && !isFloating
            ? "mx-auto h-10 w-10 justify-center p-0"
            : "w-full justify-between gap-2 px-2 py-1.5"
        )}
      >
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="h-5 w-5 shrink-0 rounded-full shadow-inner"
            style={{
              background:
                "radial-gradient(circle at 30% 30%, #ffe6f3 0%, #c68fff 38%, #5273ff 72%, #242147 100%)",
            }}
          />
          {(!isDock || isFloating) && (
            <span className="truncate text-[12px] text-[var(--sidebar-muted)]">
              {SEARCH_PLACEHOLDERS[placeholderIndex]}
            </span>
          )}
        </div>
        {(!isDock || isFloating) && (
          <span className="shrink-0 rounded-[7px] border border-[var(--sidebar-border)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--sidebar-muted)]">
            ⌘K
          </span>
        )}
      </button>

      {/* Navigation Sections */}
      <nav className="flex-1 space-y-3 overflow-y-auto pr-0.5" aria-label="Main navigation">
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.title}>
            {(!isDock || isFloating) && (
              <div className="mb-1 px-2.5 text-[10px] font-semibold tracking-[0.08em] text-[var(--sidebar-muted)]">
                {section.title}
              </div>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = NAV_ICONS[item.id];
                const isActive = activeNav === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveNav(item.id);
                        if (isFloating) setFloatingOpen(false);
                      }}
                      title={isDock && !isFloating ? item.label : undefined}
                      style={
                        isActive
                          ? {
                              background: "var(--sidebar-active-bg)",
                              color: "var(--sidebar-active-ink)",
                            }
                          : undefined
                      }
                      className={cn(
                        "group relative flex w-full cursor-pointer items-center rounded-full text-[13px] transition-all",
                        isDock && !isFloating
                          ? "justify-center p-2.5"
                          : "justify-between px-3 py-2",
                        isActive
                          ? "font-semibold shadow-sm"
                          : "studio-sidebar-btn-hover font-medium text-[var(--sidebar-ink)] opacity-90 hover:opacity-100"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" />
                        {(!isDock || isFloating) && <span>{item.label}</span>}
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            "inline-flex items-center justify-center rounded-full text-[10.5px] font-semibold",
                            isDock && !isFloating
                              ? "absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1"
                              : "h-5 min-w-[20px] px-1.5",
                            "bg-[#f59e56] text-[#1f130c]"
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom Notifications + Profile */}
      <div
        className="relative mt-2 border-t pt-2.5"
        style={{ borderColor: "var(--sidebar-border)" }}
      >
        <button
          type="button"
          onClick={() => {
            setAccountMenuOpen(false);
            setNotificationsPopoverOpen((v) => !v);
          }}
          title={isDock && !isFloating ? "Notifications" : undefined}
          className={cn(
            "studio-sidebar-btn-hover relative flex w-full cursor-pointer items-center rounded-full text-[13px] font-medium text-[var(--sidebar-ink)] transition-colors",
            isDock && !isFloating ? "justify-center p-2.5" : "justify-between px-3 py-2"
          )}
        >
          <span className="flex items-center gap-2.5">
            <Bell className="h-4 w-4 shrink-0" />
            {(!isDock || isFloating) && <span>Notifications</span>}
          </span>
          {unreadCount > 0 && (
            <span
              className={cn(
                "inline-flex items-center justify-center rounded-full bg-[#e0484d] text-[10.5px] font-semibold text-white",
                isDock && !isFloating
                  ? "absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1"
                  : "h-5 min-w-[22px] px-1.5"
              )}
            >
              {unreadCount}
            </span>
          )}
        </button>

        {notificationsPopoverOpen && (
          <NotificationsPopover alignRight={isFloating && isFloatingRightHalf} />
        )}

        <div
          onClick={() => {
            setNotificationsPopoverOpen(false);
            setAccountMenuOpen((v) => !v);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setNotificationsPopoverOpen(false);
              setAccountMenuOpen((v) => !v);
            }
          }}
          className={cn(
            "studio-sidebar-btn-hover mt-1.5 flex cursor-pointer items-center rounded-2xl transition-colors",
            isDock && !isFloating ? "justify-center p-1" : "justify-between gap-2 px-2 py-1.5"
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <AvatarBadge avatarId="owner" size={30} online />
            {(!isDock || isFloating) && (
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-semibold leading-tight text-[var(--sidebar-ink)]">
                  {settings.profile.displayName || "Code XR"}
                </div>
                <div className="truncate text-[11px] text-[var(--sidebar-muted)]">
                  {settings.profile.email || "hello@codexr.studio"}
                </div>
              </div>
            )}
          </div>
          {(!isDock || isFloating) && (
            <MoreHorizontal className="h-4 w-4 shrink-0 text-[var(--sidebar-muted)]" />
          )}
        </div>

        {accountMenuOpen && (
          <AccountMenuPopover alignRight={isFloating && isFloatingRightHalf} />
        )}
      </div>
    </>
  );

  // Draggable Floating Circle + Smart Directional Sidecar Mode
  if (isFloating) {
    return (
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
            className="studio-sidebar fixed z-40 flex flex-col rounded-[28px] p-3 shadow-2xl"
            style={{
              ...blurStyle,
              width: panelWidth,
              left: panelLeft,
              ...(isFloatingBottomHalf
                ? {
                    bottom: viewport.h - clampedY + 12,
                    maxHeight: Math.max(260, clampedY - 28),
                  }
                : {
                    top: clampedY + circleSize + 12,
                    maxHeight: Math.max(260, viewport.h - clampedY - circleSize - 28),
                  }),
            }}
          >
            {sidebarContent}
          </aside>
        )}

        <button
          type="button"
          onPointerDown={handleCirclePointerDown}
          onPointerMove={handleCirclePointerMove}
          onPointerUp={handleCirclePointerUp}
          aria-label={floatingOpen ? "Close navigation menu" : "Open navigation menu"}
          title="Drag anywhere · Click to open"
          className="studio-sidebar fixed z-40 flex h-14 w-14 cursor-grab touch-none items-center justify-center rounded-full shadow-2xl transition-transform hover:scale-105 active:cursor-grabbing active:scale-95"
          style={{
            ...blurStyle,
            left: clampedX,
            top: clampedY,
          }}
        >
          {floatingOpen ? (
            <X className="h-5 w-5 text-[var(--sidebar-ink)]" />
          ) : (
            <div
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm"
              style={{ color: "var(--accent)" }}
              data-studio-icon="true"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
                <line x1="9" y1="6" x2="6" y2="18" />
                <line x1="15" y1="6" x2="12" y2="18" />
              </svg>
            </div>
          )}

          {!floatingOpen && unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-white/70 bg-[#e0484d] px-1 text-[10px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </button>
      </>
    );
  }

  // Vertical Left / Right Floating Sidebar
  return (
    <aside
      className={cn(
        "studio-sidebar relative sticky top-4 z-30 flex h-[calc(100vh-32px)] max-h-[860px] shrink-0 flex-col rounded-[28px] p-3 transition-all duration-300",
        isDock ? "w-[68px]" : "w-[224px]"
      )}
      style={blurStyle}
    >
      {sidebarContent}
    </aside>
  );
}
