"use client";

import React from "react";
import { Briefcase, Clock, Download, Layers, Mail, Send } from "lucide-react";
import { QUICK_ACTIONS } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import type { QuickActionItem } from "@/types/dashboard";
import { getCurrencySymbol } from "@/utils/formatters";

const ACTION_ICONS: Record<
  QuickActionItem["icon"],
  React.ComponentType<{ className?: string }>
> = {
  layers: Layers,
  send: Send,
  mail: Mail,
  clock: Clock,
  briefcase: Briefcase,
  download: Download,
};

export function QuickActionsRow({ slotMode = false }: { slotMode?: boolean }) {
  const { invoices, timerRunning, toggleTimer, pushToast, settings } = useStudio();
  const sym = getCurrencySymbol(settings.currency);
  const openInvoiceTotal = invoices
    .filter((inv) => !inv.paid)
    .reduce((sum, inv) => sum + inv.amount, 0);

  const handleAction = (id: string, title: string) => {
    if (id === "start-timer") {
      toggleTimer();
      return;
    }
    pushToast(title, "Quick action ready.");
  };

  const items = QUICK_ACTIONS.map((action) => {
    const Icon = ACTION_ICONS[action.icon];
    let dynamicSubtitle = action.subtitle;
    if (action.id === "send-invoice") {
      dynamicSubtitle =
        openInvoiceTotal > 0
          ? `${sym}${(openInvoiceTotal / 1000).toFixed(1)}K still open`
          : "All invoices paid";
    }
    if (action.id === "start-timer" && timerRunning) {
      dynamicSubtitle = "Timer running now";
    }

    return (
      <button
        key={action.id}
        type="button"
        data-no-btn-override="true"
        data-hover-name={`Quick Action · ${action.title}`}
        onClick={() => handleAction(action.id, action.title)}
        className="glass-card col-span-12 flex cursor-pointer items-center gap-3.5 !rounded-full px-4 py-3 text-left transition-transform hover:-translate-y-0.5 sm:col-span-6 lg:col-span-4"
      >
        <span className="glass-pill flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--ink)]">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="truncate text-[13.5px] font-semibold text-[var(--ink)]">
            {action.id === "start-timer" && timerRunning
              ? "Stop the timer"
              : action.title}
          </div>
          <div className="truncate text-[11.5px] text-[var(--muted)]">
            {dynamicSubtitle}
          </div>
        </div>
      </button>
    );
  });

  if (slotMode) {
    return <div className="grid grid-cols-12 gap-[18px]">{items}</div>;
  }

  return <>{items}</>;
}
