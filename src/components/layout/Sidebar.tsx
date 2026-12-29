"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  Home,
  Inbox,
  MoreHorizontal,
  ReceiptText,
  Settings,
  Users,
  Video,
} from "lucide-react";
import { SEARCH_PLACEHOLDERS, SIDEBAR_SECTIONS } from "@/config/navigation";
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
  settings: Settings,
};

export function Sidebar() {
  const {
    activeNav,
    setActiveNav,
    settings,
    toggleSidebarMode,
    setCommandOpen,
    unreadCount,
    notificationsPopoverOpen,
    setNotificationsPopoverOpen,
    accountMenuOpen,
    setAccountMenuOpen,
  } = useStudio();

  const isDock = settings.sidebarMode === "dock";
  const isHeader = settings.sidebarPosition === "header";
  const isRight = settings.sidebarPosition === "right";
  const sidebarBlurPx = Math.round((settings.sidebarFrost / 100) * 40);
  const sidebarFilter = `blur(${sidebarBlurPx}px) saturate(1.26)`;
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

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

  // Horizontal Top Header Layout
  if (isHeader) {
    return (
      <header
        className="studio-sidebar sticky top-4 z-30 flex w-full items-center justify-between gap-3 rounded-[26px] px-4 py-2.5 text-white"
        style={{
          backdropFilter: sidebarFilter,
          WebkitBackdropFilter: sidebarFilter,
        }}
      >
        {/* Brand */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-white shadow-sm"
            style={{ color: "var(--accent)" }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
              <line x1="9" y1="6" x2="6" y2="18" />
              <line x1="15" y1="6" x2="12" y2="18" />
            </svg>
          </div>
          {!isDock && (
            <div className="hidden sm:block">
              <div className="text-[14px] font-semibold leading-tight tracking-tight text-white">
                {settings.profile.displayName || "Code XR"}
              </div>
              <div className="text-[10.5px] text-white/65">Studio workspace</div>
            </div>
          )}
        </div>

        {/* Horizontal Nav Links */}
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
                className={cn(
                  "relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full text-[12.5px] transition-all",
                  isDock ? "p-2.5" : "px-3 py-1.5",
                  isActive
                    ? "bg-white font-semibold text-[#161412] shadow-sm"
                    : "font-medium text-white/88 hover:bg-white/14 hover:text-white"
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

        {/* Right Controls: Search ⌘K, Notifications, Account */}
        <div className="relative flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            title="Search or ask (⌘K)"
            className="flex cursor-pointer items-center gap-2 rounded-full border border-white/18 bg-black/20 px-2.5 py-1.5 text-[12px] text-white/82 transition-colors hover:bg-black/30"
          >
            <span
              className="h-4 w-4 shrink-0 rounded-full"
              style={{
                background:
                  "radial-gradient(circle at 30% 30%, #ffe6f3 0%, #c68fff 38%, #5273ff 72%, #242147 100%)",
              }}
            />
            <span className="hidden rounded-[6px] border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-white/80 xl:inline">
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
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/16 bg-white/10 text-white transition-colors hover:bg-white/20"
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
            className="flex cursor-pointer items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-white/12"
          >
            <AvatarBadge avatarId="owner" size={32} online />
          </button>

          {notificationsPopoverOpen && <NotificationsPopover />}
          {accountMenuOpen && <AccountMenuPopover />}
        </div>
      </header>
    );
  }

  // Vertical Left / Right Floating Sidebar
  return (
    <aside
      className={cn(
        "studio-sidebar relative sticky top-4 z-30 flex h-[calc(100vh-32px)] max-h-[860px] shrink-0 flex-col rounded-[28px] p-3 text-white transition-all duration-300",
        isDock ? "w-[68px]" : "w-[224px]"
      )}
      style={{
        backdropFilter: sidebarFilter,
        WebkitBackdropFilter: sidebarFilter,
      }}
    >
      {/* Collapse / Expand toggle button overlapping inner edge */}
      <button
        type="button"
        onClick={toggleSidebarMode}
        title={isDock ? "Expand sidebar ([)" : "Fold sidebar into a dock ([)"}
        aria-label={isDock ? "Expand sidebar" : "Collapse sidebar"}
        className={cn(
          "absolute top-8 z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white text-[#161412] shadow-md transition-transform hover:scale-105",
          isRight ? "-left-3.5" : "-right-3.5"
        )}
      >
        {isRight ? (
          isDock ? (
            <ChevronLeft className="h-3.5 w-3.5" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5" />
          )
        ) : isDock ? (
          <ChevronRight className="h-3.5 w-3.5" />
        ) : (
          <ChevronLeft className="h-3.5 w-3.5" />
        )}
      </button>

      {/* Brand Header */}
      <div
        className={cn(
          "flex items-center gap-2.5 px-1 pt-1 pb-3",
          isDock && "justify-center px-0"
        )}
      >
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-white shadow-sm"
          style={{ color: "var(--accent)" }}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
            <line x1="9" y1="6" x2="6" y2="18" />
            <line x1="15" y1="6" x2="12" y2="18" />
          </svg>
        </div>
        {!isDock && (
          <div className="min-w-0">
            <div className="truncate text-[14.5px] font-semibold leading-tight tracking-tight text-white">
              {settings.profile.displayName || "Code XR"}
            </div>
            <div className="truncate text-[11px] text-white/65">Studio workspace</div>
          </div>
        )}
      </div>

      {/* Command / Search Trigger */}
      <button
        type="button"
        onClick={() => setCommandOpen(true)}
        title="Search or ask (⌘K)"
        className={cn(
          "mb-3 flex cursor-pointer items-center rounded-[14px] border border-white/15 bg-black/20 transition-colors hover:bg-black/30",
          isDock ? "mx-auto h-10 w-10 justify-center p-0" : "w-full justify-between gap-2 px-2 py-1.5"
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
          {!isDock && (
            <span className="truncate text-[12px] text-white/78">
              {SEARCH_PLACEHOLDERS[placeholderIndex]}
            </span>
          )}
        </div>
        {!isDock && (
          <span className="shrink-0 rounded-[7px] border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-white/75">
            ⌘K
          </span>
        )}
      </button>

      {/* Navigation Sections */}
      <nav className="flex-1 space-y-3 overflow-y-auto pr-0.5" aria-label="Main navigation">
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.title}>
            {!isDock && (
              <div className="mb-1 px-2.5 text-[10px] font-semibold tracking-[0.08em] text-white/55">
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
                      onClick={() => setActiveNav(item.id)}
                      title={isDock ? item.label : undefined}
                      className={cn(
                        "group relative flex w-full cursor-pointer items-center rounded-full text-[13px] transition-all",
                        isDock ? "justify-center p-2.5" : "justify-between px-3 py-2",
                        isActive
                          ? "bg-white font-semibold text-[#161412] shadow-sm"
                          : "font-medium text-white/88 hover:bg-white/12 hover:text-white"
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isActive ? "text-[#161412]" : "text-white/80 group-hover:text-white"
                          )}
                        />
                        {!isDock && <span>{item.label}</span>}
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={cn(
                            "inline-flex items-center justify-center rounded-full text-[10.5px] font-semibold",
                            isDock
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
      <div className="relative mt-2 border-t border-white/12 pt-2.5">
        <button
          type="button"
          onClick={() => {
            setAccountMenuOpen(false);
            setNotificationsPopoverOpen((v) => !v);
          }}
          title={isDock ? "Notifications" : undefined}
          className={cn(
            "relative flex w-full cursor-pointer items-center rounded-full text-[13px] font-medium text-white/90 transition-colors hover:bg-white/12",
            isDock ? "justify-center p-2.5" : "justify-between px-3 py-2"
          )}
        >
          <span className="flex items-center gap-2.5">
            <Bell className="h-4 w-4 shrink-0 text-white/85" />
            {!isDock && <span>Notifications</span>}
          </span>
          {unreadCount > 0 && (
            <span
              className={cn(
                "inline-flex items-center justify-center rounded-full bg-[#e0484d] text-[10.5px] font-semibold text-white",
                isDock
                  ? "absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1"
                  : "h-5 min-w-[22px] px-1.5"
              )}
            >
              {unreadCount}
            </span>
          )}
        </button>

        {notificationsPopoverOpen && <NotificationsPopover />}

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
            "mt-1.5 flex cursor-pointer items-center rounded-2xl transition-colors hover:bg-white/12",
            isDock ? "justify-center p-1" : "justify-between gap-2 px-2 py-1.5"
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <AvatarBadge avatarId="owner" size={30} online />
            {!isDock && (
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-semibold leading-tight text-white">
                  {settings.profile.displayName || "Code XR"}
                </div>
                <div className="truncate text-[11px] text-white/65">
                  {settings.profile.email || "hello@codexr.studio"}
                </div>
              </div>
            )}
          </div>
          {!isDock && <MoreHorizontal className="h-4 w-4 shrink-0 text-white/65" />}
        </div>

        {accountMenuOpen && <AccountMenuPopover />}
      </div>
    </aside>
  );
}
