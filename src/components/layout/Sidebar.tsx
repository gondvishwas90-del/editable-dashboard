"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Bell, MoreHorizontal } from "lucide-react";
import { SEARCH_PLACEHOLDERS, SIDEBAR_SECTIONS } from "@/config/navigation";
import { UI_THEME_MAP } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { NavItemId } from "@/types/dashboard";
import { BrandMark } from "@/components/ui/BrandMark";
import { NAV_ICONS } from "@/components/ui/NavIcon";
import { SidebarNav, type SidebarNavSection } from "@/components/ui/SidebarNav";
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

  const sections = useMemo<SidebarNavSection[]>(
    () =>
      SIDEBAR_SECTIONS.map((sec) => ({
        id: sec.title,
        title: sec.title,
        items: sec.items.map((item) => ({
          id: item.id,
          label: item.label,
          icon: NAV_ICONS[item.id],
          badge: item.badge,
        })),
      })),
    []
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIndex((i) => (i + 1) % SEARCH_PLACEHOLDERS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const renderQuickActions = (compactMobile: boolean) => (
    <>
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
        className={cn(
          "relative flex cursor-pointer items-center justify-center rounded-full border text-[var(--sidebar-ink)] transition-opacity hover:opacity-85",
          compactMobile ? "h-8 w-8" : "h-9 w-9"
        )}
      >
        <Bell className={compactMobile ? "h-3.5 w-3.5" : "h-4 w-4"} />
        {unreadCount > 0 && (
          <span
            className={cn(
              "absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e0484d] px-1 font-semibold text-white",
              compactMobile ? "text-[9.5px]" : "text-[10px]"
            )}
          >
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
        <StudioAvatar
          avatarId="owner"
          size={compactMobile ? 28 : 32}
          online
        />
      </button>

      {notificationsPopoverOpen && <NotificationsPopover />}
      {accountMenuOpen && <AccountMenuPopover />}
    </>
  );

  return (
    <SidebarNav
      sections={sections}
      activeId={activeNav}
      onSelect={(id) => setActiveNav(id as NavItemId)}
      surfaceVariant="sidebar"
      position={settings.sidebarPosition}
      navigationStyle={settings.navigationStyle}
      sidebarBehaviour={settings.sidebarBehaviour}
      sidebarMode={settings.sidebarMode}
      onToggleSidebarMode={toggleSidebarMode}
      floatingPosition={settings.floatingPosition}
      onFloatingPositionChange={setFloatingPosition}
      blurStyle={blurStyle}
      expandedWidthClass="w-[224px]"
      dockWidthClass="w-[68px]"
      asideClassName="h-[calc(100vh-32px)] max-h-[860px]"
      floatingPanelWidth={238}
      floatingBadge={unreadCount}
      navAriaLabel="Main navigation"
      leadingAction={{
        kind: "brand",
        title: settings.profile.displayName || "Code XR",
        subtitle: settings.profile.workspaceName || "Studio workspace",
      }}
      search={{
        kind: "command",
        placeholder: SEARCH_PLACEHOLDERS[placeholderIndex],
        shortcut: "⌘K",
        ariaLabel: "Search or ask (⌘K)",
        onTrigger: () => setCommandOpen(true),
      }}
      headerEndSlot={() => renderQuickActions(false)}
      mobileBarSlot={() => (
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
            {renderQuickActions(true)}
          </div>
        </div>
      )}
      footerSlot={({ showFull, isFloating, isFloatingRightHalf }) => (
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
              !showFull
                ? "justify-center p-2.5"
                : "justify-between px-3 py-2"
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
              !showFull
                ? "justify-center p-1"
                : "justify-between gap-2 px-2 py-1.5"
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
      )}
    />
  );
}
