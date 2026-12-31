"use client";

import React, { useMemo } from "react";
import { ArrowRight, BellOff, Check, MessageSquare, Paperclip, Plus, Star } from "lucide-react";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { NotificationFilter } from "@/types/dashboard";
import { formatCurrency, getCurrencySymbol } from "@/utils/formatters";
import { StudioAvatar } from "@/components/layout/StudioAvatar";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

export function WaitingPaymentCard({ slotMode = false }: { slotMode?: boolean }) {
  const {
    settings,
    invoices,
    markInvoicePaid,
    setActiveNav,
    pushToast,
  } = useStudio();

  const sym = getCurrencySymbol(settings.currency);
  const openInvoices = invoices.filter((inv) => !inv.paid);
  const outstandingTotal = openInvoices.reduce((sum, inv) => sum + inv.amount, 0);

  return (
      <section
        data-hover-name="Card · Waiting on Payment"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-7"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Waiting on payment
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              {openInvoices.length} open invoices · 0 overdue
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => pushToast("New invoice", "Invoice draft opened.")}
              title="New invoice"
              className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveNav("invoices")}
              title="View all invoices"
              className="glass-pill flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--ink)] hover:bg-white"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-baseline gap-2">
          <span className="typo-kpi text-[36px] font-semibold leading-none tracking-tight text-[var(--ink)] tabular-nums">
            {formatCurrency(outstandingTotal, settings.currency)}
          </span>
          <span className="typo-caption text-[12.5px] text-[var(--muted)]">outstanding</span>
        </div>

        {/* Aging Horizontal Bar */}
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-black/8">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: outstandingTotal > 0 ? "100%" : "0%",
              backgroundColor: "var(--teal)",
            }}
          />
        </div>

        {/* Aging Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11.5px]">
          <span className="flex items-center gap-1.5 text-[var(--muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--teal)]" />
            Not due yet{" "}
            <strong className="font-semibold text-[var(--ink)]">
              {sym}
              {(outstandingTotal / 1000).toFixed(1)}K
            </strong>
          </span>
          <span className="flex items-center gap-1.5 text-[var(--muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--amber)]" />
            1–30 days late{" "}
            <strong className="font-semibold text-[var(--ink)]">{sym}0</strong>
          </span>
          <span className="flex items-center gap-1.5 text-[var(--muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            31–60 days late{" "}
            <strong className="font-semibold text-[var(--ink)]">{sym}0</strong>
          </span>
          <span className="flex items-center gap-1.5 text-[var(--muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--red)]" />
            Over 60 days{" "}
            <strong className="font-semibold text-[var(--ink)]">{sym}0</strong>
          </span>
        </div>

        {/* Invoice Rows */}
        <div className="mt-5 space-y-2.5">
          {openInvoices.map((inv) => (
            <div
              key={inv.id}
              data-hover-name={`Invoice · ${inv.client} (${inv.invoiceNumber})`}
              className="glass-inset flex flex-wrap items-center justify-between gap-2.5 rounded-[20px] px-3.5 py-2.5 sm:flex-nowrap sm:gap-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] text-[13px] font-bold text-white"
                  style={{ backgroundColor: inv.monogramColor }}
                >
                  {inv.monogram}
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-semibold text-[var(--ink)]">
                    {inv.client}
                  </div>
                  <div className="truncate text-[11.5px] text-[var(--muted)]">
                    {inv.invoiceNumber} · {inv.dueLabel}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="text-[14px] font-semibold tabular-nums text-[var(--ink)]">
                  {formatCurrency(inv.amount, settings.currency)}
                </span>
                <button
                  type="button"
                  onClick={() => markInvoicePaid(inv.id)}
                  title="Mark as paid"
                  className="glass-pill studio-check flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--green)] transition-colors hover:bg-white"
                >
                  <Check className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          {openInvoices.length === 0 && (
            <div className="glass-inset rounded-[20px] px-4 py-4 text-center text-[13px] text-[var(--muted)]">
              All open invoices are paid. Nice work!
            </div>
          )}
        </div>
      </section>
  );
}

export function NotificationsCard({ slotMode = false }: { slotMode?: boolean }) {
  const {
    settings,
    visibleNotifications: allVisibleNotifications,
    unreadCount,
    notificationFilter,
    setNotificationFilter,
    dismissNotification,
    markAllNotificationsRead,
  } = useStudio();

  const visibleNotifications = useMemo(() => {
    if (notificationFilter === "all") return allVisibleNotifications;
    return allVisibleNotifications.filter((n) => n.filterGroup === notificationFilter);
  }, [allVisibleNotifications, notificationFilter]);

  return (
      <section
        data-hover-name="Card · Notifications"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-5"
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Notifications
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              {unreadCount} unread
            </p>
          </div>

          <button
            type="button"
            data-btn="primary"
            onClick={markAllNotificationsRead}
            title="Mute / mark all read"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--solid)] text-white shadow-xs transition-opacity hover:opacity-90"
          >
            <BellOff className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-3">
          <SegmentedControl<NotificationFilter>
            size="sm"
            value={notificationFilter}
            onChange={setNotificationFilter}
            options={[
              { value: "all", label: "All" },
              { value: "mentions", label: "Mentions" },
              { value: "files", label: "Files" },
            ]}
          />
        </div>

        <div className="mt-3.5 space-y-2">
          {visibleNotifications.map((item) => (
            <div
              key={item.id}
              data-hover-name={`Notification · ${item.actor}`}
              className="glass-inset flex items-center justify-between gap-2.5 rounded-[18px] px-3 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative shrink-0">
                  <StudioAvatar avatarId={item.avatarId} size={34} />
                  <span
                    className="absolute -right-0.5 -bottom-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-white text-white"
                    style={{ backgroundColor: item.badgeColor }}
                  >
                    {item.category === "File" ? (
                      <Paperclip className="h-2.5 w-2.5" />
                    ) : item.timeLabel.includes("Review") ? (
                      <Star className="h-2.5 w-2.5 fill-current" />
                    ) : (
                      <MessageSquare className="h-2.5 w-2.5" />
                    )}
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="typo-desc truncate text-[12.5px] text-[var(--ink-2)]">
                    <strong className="font-semibold text-[var(--ink)]">
                      {item.actor}
                    </strong>{" "}
                    {item.text}
                  </p>
                  <p className="typo-caption mt-0.5 text-[11px] text-[var(--faint)]">
                    {item.timeLabel}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => dismissNotification(item.id)}
                title="Mark notification read"
                className={cn(
                  "studio-check flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--red-bg)] text-[var(--accent)] transition-transform hover:scale-105"
                )}
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          {visibleNotifications.length === 0 && (
            <div className="glass-inset rounded-[18px] py-6 text-center text-[12.5px] text-[var(--muted)]">
              {settings.notifications.inAppAlerts
                ? "No notifications in this filter."
                : "In-app notifications are muted in Settings."}
            </div>
          )}
        </div>
      </section>
  );
}

export function BillingAndNotificationsRow() {
  return (
    <>
      <WaitingPaymentCard />
      <NotificationsCard />
    </>
  );
}
