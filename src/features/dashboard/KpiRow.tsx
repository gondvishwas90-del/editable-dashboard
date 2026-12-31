"use client";

import React from "react";
import { Briefcase, Check, Clock, DollarSign } from "lucide-react";
import { KPI_CARDS } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { KpiCardData } from "@/types/dashboard";
import { getCurrencySymbol } from "@/utils/formatters";
import { TrendBadge } from "@/components/ui/TrendBadge";

const KPI_ICONS: Record<KpiCardData["icon"], React.ComponentType<{ className?: string }>> = {
  briefcase: Briefcase,
  check: Check,
  dollar: DollarSign,
  clock: Clock,
};

function Sparkline({
  id,
  points,
  color,
  dotFill,
}: {
  id: string;
  points: number[];
  color: string;
  dotFill: string;
}) {
  const width = 96;
  const height = 36;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(1, max - min);

  const coords = points.map((p, idx) => {
    const x = (idx / (points.length - 1)) * (width - 10) + 5;
    const y = height - 7 - ((p - min) / span) * (height - 14);
    return { x, y };
  });

  // Smooth quadratic curve path
  let pathD = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const midX = ((curr.x + next.x) / 2).toFixed(1);
    const midY = ((curr.y + next.y) / 2).toFixed(1);
    pathD += ` Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}, ${midX} ${midY}`;
  }
  const last = coords[coords.length - 1];
  pathD += ` T ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;

  const areaD = `${pathD} L ${last.x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`;

  return (
    <svg width={width} height={height} className="shrink-0 overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.22" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#spark-${id})`} />
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx={last.x}
        cy={last.y}
        r="3.2"
        fill={dotFill}
        stroke={color}
        strokeWidth="2.1"
      />
    </svg>
  );
}

export interface KpiCardProps {
  id: string;
  label: string;
  value: string;
  subtitle: string;
  trend: string;
  trendDirection: "up" | "down";
  sparkline: number[];
  icon: KpiCardData["icon"];
  highlighted?: boolean;
  slotMode?: boolean;
}

/**
 * Pure reusable KPI metric card with trend badge and smooth SVG sparkline.
 */
export function KpiCard({
  id,
  label,
  value,
  subtitle,
  trend,
  trendDirection,
  sparkline,
  icon,
  highlighted = false,
  slotMode = false,
}: KpiCardProps) {
  const Icon = KPI_ICONS[icon];
  const sparkColor = highlighted
    ? "#ffffff"
    : trendDirection === "down"
      ? "#e0484d"
      : "var(--accent)";

  return (
    <article
      data-hover-name={`KPI · ${label}`}
      className={cn(
        "flex h-full flex-col justify-between p-5",
        !slotMode && "col-span-12 sm:col-span-6 lg:col-span-3",
        highlighted ? "kpi-accent-card text-white" : "glass-card text-[var(--ink)]"
      )}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-full",
            highlighted
              ? "border border-white/28 bg-white/18 text-white"
              : "glass-pill text-[var(--ink)]"
          )}
        >
          <Icon className="h-4 w-4" />
        </span>

        <TrendBadge
          label={trend}
          direction={trendDirection}
          inverted={highlighted}
        />
      </div>

      {/* Value */}
      <div className="typo-kpi mt-5 text-[35px] font-semibold leading-none tracking-[-0.035em] tabular-nums">
        {value}
      </div>

      {/* Label + Sparkline */}
      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <div
            className={cn(
              "typo-desc truncate text-[13px] font-semibold",
              highlighted ? "text-white" : "text-[var(--ink)]"
            )}
          >
            {label}
          </div>
          <div
            className={cn(
              "typo-caption mt-0.5 truncate text-[11.5px]",
              highlighted ? "text-white/82" : "text-[var(--muted)]"
            )}
          >
            {subtitle}
          </div>
        </div>

        <Sparkline
          id={id}
          points={sparkline}
          color={sparkColor}
          dotFill={highlighted ? "var(--hero-end)" : "#f9ebe5"}
        />
      </div>
    </article>
  );
}

export function KpiCardItem({
  kpiId,
  slotMode = false,
}: {
  kpiId: string;
  slotMode?: boolean;
}) {
  const { settings } = useStudio();
  const sym = getCurrencySymbol(settings.currency);
  const card = KPI_CARDS.find((c) => c.id === kpiId);
  if (!card) return null;

  const displayValue = card.value.startsWith("$")
    ? `${sym}${card.value.slice(1)}`
    : card.value;
  const displaySubtitle = card.subtitle.replace(/\$/g, sym);

  return (
    <KpiCard
      id={card.id}
      label={card.label}
      value={displayValue}
      subtitle={displaySubtitle}
      trend={card.trend}
      trendDirection={card.trendDirection}
      sparkline={card.sparkline}
      icon={card.icon}
      highlighted={card.highlighted}
      slotMode={slotMode}
    />
  );
}

export function KpiRow() {
  return (
    <>
      {KPI_CARDS.map((card) => (
        <KpiCardItem key={card.id} kpiId={card.id} />
      ))}
    </>
  );
}
