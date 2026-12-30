import type { StudioSettings } from "@/types/dashboard";

const CURRENCY_LOCALES: Record<StudioSettings["currency"], string> = {
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
  INR: "en-IN",
};

const CURRENCY_SYMBOLS: Record<StudioSettings["currency"], string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  INR: "₹",
};

export function getCurrencySymbol(currency: StudioSettings["currency"] = "USD"): string {
  return CURRENCY_SYMBOLS[currency] ?? "$";
}

export function formatCurrency(
  amount: number,
  currency: StudioSettings["currency"] = "USD"
): string {
  return new Intl.NumberFormat(CURRENCY_LOCALES[currency] ?? "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTimeLabel(
  time24: string,
  timeFormat: StudioSettings["timeFormat"] = "24h"
): string {
  if (timeFormat === "24h") return time24;
  const match = time24.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return time24;
  const hour24 = Number(match[1]);
  const mins = match[2];
  if (Number.isNaN(hour24)) return time24;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${mins} ${period}`;
}

export function formatClock(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, "0")).join(":");
}

export function formatCompactDuration(totalSeconds: number): string {
  const mins = Math.max(1, Math.round(totalSeconds / 60));
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  return rem === 0 ? `${hrs}h` : `${hrs}h ${rem}m`;
}
