"use client";

import React from "react";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { StudioAvatar } from "./StudioAvatar";

interface NotificationsPopoverProps {
  alignRight?: boolean;
}

export function NotificationsPopover({ alignRight = false }: NotificationsPopoverProps) {
  const {
    settings,
    visibleNotifications,
    markAllNotificationsRead,
    setNotificationsPopoverOpen,
    setActiveNav,
  } = useStudio();

  const positionClass =
    settings.sidebarPosition === "header"
      ? "fixed inset-x-3 top-16 lg:inset-x-auto lg:top-full lg:right-0 lg:mt-2.5 lg:absolute"
      : settings.sidebarPosition === "right"
        ? "fixed inset-x-3 bottom-4 lg:inset-x-auto lg:bottom-14 lg:right-0 lg:absolute"
        : settings.sidebarPosition === "floating"
          ? alignRight
            ? "fixed inset-x-3 bottom-4 lg:inset-x-auto lg:bottom-14 lg:right-0 lg:absolute"
            : "fixed inset-x-3 bottom-4 lg:inset-x-auto lg:bottom-14 lg:left-0 lg:absolute"
          : "fixed inset-x-3 bottom-4 lg:inset-x-auto lg:bottom-14 lg:left-0 lg:absolute";

  return (
    <div
      className={cn(
        "studio-modal z-50 max-h-[75dvh] overflow-y-auto rounded-[22px] border border-white/65 bg-[#f8eae3]/95 p-3.5 text-[var(--ink)] shadow-2xl backdrop-blur-xl sm:left-auto sm:right-4 sm:w-[300px] lg:right-auto lg:w-[300px]",
        positionClass
      )}
      role="dialog"
      aria-label="Notifications"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <span className="text-[13.5px] font-semibold">Notifications</span>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="cursor-pointer text-[11.5px] font-medium text-[var(--accent)] hover:underline"
        >
          Mark all as read
        </button>
      </div>

      <div className="space-y-2">
        {visibleNotifications.slice(0, 4).map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-2.5 rounded-[14px] bg-white/65 p-2.5 text-[12px]"
          >
            <StudioAvatar avatarId={item.avatarId} size={28} />
            <div className="min-w-0 flex-1">
              <p className="leading-snug text-[var(--ink-2)]">
                <span className="font-semibold text-[var(--ink)]">{item.actor}</span>{" "}
                {item.text}
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--faint)]">{item.timeLabel}</p>
            </div>
          </div>
        ))}
        {visibleNotifications.length === 0 && (
          <div className="rounded-[14px] bg-white/55 p-4 text-center text-[12px] text-[var(--muted)]">
            {settings.notifications.inAppAlerts
              ? "You're all caught up."
              : "In-app notifications are muted in Settings."}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          setNotificationsPopoverOpen(false);
          setActiveNav("activity");
        }}
        className="mt-2.5 w-full cursor-pointer rounded-full bg-white/75 py-1.5 text-center text-[12px] font-medium text-[var(--ink)] hover:bg-white"
      >
        View all activity →
      </button>
    </div>
  );
}
