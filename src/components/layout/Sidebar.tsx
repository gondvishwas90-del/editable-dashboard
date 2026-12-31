"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  GripHorizontal,
  MoreHorizontal,
  X,
} from "lucide-react";
import { SEARCH_PLACEHOLDERS, SIDEBAR_SECTIONS } from "@/config/navigation";
import { UI_THEME_MAP } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { AdaptiveNavRail } from "@/components/ui/AdaptiveNavRail";
import { BrandMark } from "@/components/ui/BrandMark";
import { NAV_ICONS } from "@/components/ui/NavIcon";
import { AccountMenuPopover } from "./AccountMenuPopover";
import { NotificationsPopover } from "./NotificationsPopover";
import { StudioAvatar } from "./StudioAvatar";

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

  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  const usesBlur = UI_THEME_MAP[settings.uiTheme].usesBlur;
  const sidebarBlurPx = Math.round((settings.sidebarFrost / 100) * 40);
  const sidebarFilter = usesBlur
    ? `blur(${sidebarBlurPx}px) saturate(1.26)`
    : undefined;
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

  return (
    <AdaptiveNavRail
      position={settings.sidebarPosition}
      navigationStyle={settings.navigationStyle}
      sidebarBehaviour={settings.sidebarBehaviour}
      sidebarMode={settings.sidebarMode}
      floatingPosition={settings.floatingPosition}
      onFloatingPositionChange={setFloatingPosition}
      blurStyle={blurStyle}
      surfaceClassName="studio-sidebar"
      expandedWidthClass="w-[224px]"
      dockWidthClass="w-[68px]"
      asideClassName="h-[calc(100vh-32px)] max-h-[860px]"
      floatingPanelWidth={238}
      floatingBadge={unreadCount}
      renderMobileBar={() => (
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <BrandMark sizeClassName="h-8 w-8" />
            <div className="min-w-0">
              <div className="truncate text-[13.5px] font-semibold leading-tight text-[var(--sidebar-ink)]">
                {settings.profile.displayName || "Code XR"}
              </div>
              <div className="truncate text-[10px] capitalize text-[var(--sidebar-muted)]">
                {activeNav}
              </div>
            </div>
          </div>

          <div className="relative flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              title="Search or ask (⌘K)"
              style={{
                background: "var(--sidebar-search-bg)",
                borderColor: "var(--sidebar-border)",
              }}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border"
            >
              <span
                className="h-4 w-4 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle at 30% 30%, #ffe6f3 0%, #c68fff 38%, #5273ff 72%, #242147 100%)",
                }}
              />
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
              className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border text-[var(--sidebar-ink)]"
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e0484d] px-1 text-[9.5px] font-semibold text-white">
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
              className="flex cursor-pointer items-center rounded-full p-0.5"
            >
              <StudioAvatar avatarId="owner" size={28} online />
            </button>

            {notificationsPopoverOpen && <NotificationsPopover />}
            {accountMenuOpen && <AccountMenuPopover />}
          </div>
        </div>
      )}
      renderHeader={({ isDock }) => (
        <>
          <div className="flex shrink-0 items-center gap-2.5">
            <BrandMark />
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
              <StudioAvatar avatarId="owner" size={32} online />
            </button>

            {notificationsPopoverOpen && <NotificationsPopover />}
            {accountMenuOpen && <AccountMenuPopover />}
          </div>
        </>
      )}
      renderVertical={({
        isDock,
        isRight,
        isFloating,
        isDrawer,
        isFloatingRightHalf,
        closeFloating,
      }) => {
        const showFull = !isDock || isFloating || isDrawer;
        const canClose = isFloating || isDrawer;
        return (
        <>
          {/* Brand Header */}
          <div
            className={cn(
              "flex items-center justify-between gap-2.5 px-1 pt-1 pb-3",
              !showFull && "flex-col justify-center gap-2 px-0"
            )}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <BrandMark />
              {showFull && (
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

            {!canClose && (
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

            {canClose && (
              <div className="flex items-center gap-1">
                {isFloating && !isDrawer && (
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[var(--sidebar-muted)]"
                    title="Drag circle to move anywhere"
                  >
                    <GripHorizontal className="h-3.5 w-3.5" />
                  </span>
                )}
                <button
                  type="button"
                  onClick={closeFloating}
                  aria-label="Close navigation"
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
            onClick={() => {
              if (canClose) closeFloating();
              setCommandOpen(true);
            }}
            title="Search or ask (⌘K)"
            style={{
              background: "var(--sidebar-search-bg)",
              borderColor: "var(--sidebar-border)",
            }}
            className={cn(
              "mb-3 flex cursor-pointer items-center rounded-[14px] border transition-opacity hover:opacity-90",
              !showFull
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
              {showFull && (
                <span className="truncate text-[12px] text-[var(--sidebar-muted)]">
                  {SEARCH_PLACEHOLDERS[placeholderIndex]}
                </span>
              )}
            </div>
            {showFull && (
              <span className="shrink-0 rounded-[7px] border border-[var(--sidebar-border)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--sidebar-muted)]">
                ⌘K
              </span>
            )}
          </button>

          {/* Navigation Sections */}
          <nav className="flex-1 space-y-3 overflow-y-auto pr-0.5" aria-label="Main navigation">
            {SIDEBAR_SECTIONS.map((section) => (
              <div key={section.title}>
                {showFull && (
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
                            if (canClose) closeFloating();
                          }}
                          title={!showFull ? item.label : undefined}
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
                            !showFull
                              ? "justify-center p-2.5"
                              : "justify-between px-3 py-2",
                            isActive
                              ? "font-semibold shadow-sm"
                              : "studio-sidebar-btn-hover font-medium text-[var(--sidebar-ink)] opacity-90 hover:opacity-100"
                          )}
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4 shrink-0" />
                            {showFull && <span>{item.label}</span>}
                          </span>
                          {item.badge !== undefined && (
                            <span
                              className={cn(
                                "inline-flex items-center justify-center rounded-full text-[10.5px] font-semibold",
                                !showFull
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
              title={!showFull ? "Notifications" : undefined}
              className={cn(
                "studio-sidebar-btn-hover relative flex w-full cursor-pointer items-center rounded-full text-[13px] font-medium text-[var(--sidebar-ink)] transition-colors",
                !showFull ? "justify-center p-2.5" : "justify-between px-3 py-2"
              )}
            >
              <span className="flex items-center gap-2.5">
                <Bell className="h-4 w-4 shrink-0" />
                {showFull && <span>Notifications</span>}
              </span>
              {unreadCount > 0 && (
                <span
                  className={cn(
                    "inline-flex items-center justify-center rounded-full bg-[#e0484d] text-[10.5px] font-semibold text-white",
                    !showFull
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
                !showFull ? "justify-center p-1" : "justify-between gap-2 px-2 py-1.5"
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <StudioAvatar avatarId="owner" size={30} online />
                {showFull && (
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
              {showFull && (
                <MoreHorizontal className="h-4 w-4 shrink-0 text-[var(--sidebar-muted)]" />
              )}
            </div>

            {accountMenuOpen && (
              <AccountMenuPopover alignRight={isFloating && isFloatingRightHalf} />
            )}
          </div>
        </>
        );
      }}
    />
  );
}
