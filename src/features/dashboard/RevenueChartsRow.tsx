"use client";

import React, { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { CLIENT_REVENUE_SLICES, REVENUE_SERIES } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { RevenueTimeframe } from "@/types/dashboard";
import { getCurrencySymbol } from "@/utils/formatters";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

export function RevenueChartCard({ slotMode = false }: { slotMode?: boolean }) {
  const { revenueTimeframe, setRevenueTimeframe, settings, pushToast } = useStudio();
  const sym = getCurrencySymbol(settings.currency);
  const [hoveredMonth, setHoveredMonth] = useState<string | null>(null);

  const series = REVENUE_SERIES[revenueTimeframe];

  const totals = useMemo(() => {
    const paid = series.reduce((acc, pt) => acc + pt.cost + pt.profit, 0);
    const profit = series.reduce((acc, pt) => acc + pt.profit, 0);
    return { paid, profit };
  }, [series]);

  const maxY = 105;
  const yTicks = [105, 79, 53, 26, 0];

  const periodText =
    revenueTimeframe === "3m"
      ? "3 months"
      : revenueTimeframe === "12m"
        ? "12 months"
        : "6 months";

  return (
      <section
        data-hover-name="Chart · Stacked Revenue Bar Graph"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-8"
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
              Revenue
            </h3>
            <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">
              {sym}
              {totals.paid}K paid and {sym}
              {totals.profit}K profit in the last {periodText}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl<RevenueTimeframe>
              size="sm"
              value={revenueTimeframe}
              onChange={setRevenueTimeframe}
              options={[
                { value: "3m", label: "3 months" },
                { value: "6m", label: "6 months" },
                { value: "12m", label: "12 months" },
              ]}
            />

            <button
              type="button"
              data-btn="primary"
              onClick={() =>
                pushToast("New invoice", "Invoice composer ready to open.")
              }
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--solid)] px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--on-solid)] shadow-xs transition-opacity hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New invoice</span>
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center gap-4 text-[12px] text-[var(--muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--accent)" }}
            />
            Profit
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--solid)]" />
            Cost
          </span>
        </div>

        {/* Chart Area (horizontally scrollable on phones when 12m is dense) */}
        <div className="relative mt-4 flex h-[225px] items-end gap-2 pt-4 sm:gap-3">
          {/* Y-axis ticks & dashed lines */}
          <div className="flex h-full shrink-0 flex-col justify-between pb-6 pr-1 text-right text-[11px] tabular-nums text-[var(--faint)] sm:pr-2">
            {yTicks.map((tick) => (
              <span key={tick}>{tick === 0 ? "0" : `${tick}K`}</span>
            ))}
          </div>

          <div className="min-w-0 flex-1 overflow-x-auto pb-1">
            <div
              className={cn(
                "relative flex h-[205px] flex-col justify-end pb-6",
                revenueTimeframe === "12m" ? "min-w-[420px] sm:min-w-0" : "min-w-[240px]"
              )}
            >
              {/* Horizontal grid lines */}
              <div className="pointer-events-none absolute inset-x-0 top-1 bottom-6 flex flex-col justify-between">
                {yTicks.map((tick) => (
                  <div
                    key={tick}
                    className={cn(
                      "w-full border-t",
                      tick === 0
                        ? "border-[var(--line-2)]"
                        : "border-dashed border-[var(--line)]"
                    )}
                  />
                ))}
              </div>

              {/* Columns */}
              <div className="relative z-10 flex h-full items-end justify-around gap-1.5 px-1 sm:gap-2 sm:px-2">
                {series.map((pt) => {
                  const costPct = (pt.cost / maxY) * 100;
                  const profitPct = (pt.profit / maxY) * 100;
                  const isHovered = hoveredMonth === pt.month;
                  const highlightBar = isHovered || pt.isCurrent;
                  const total = pt.cost + pt.profit;

                  return (
                    <div
                      key={pt.month}
                      data-hover-name={`Revenue · ${pt.month} (${sym}${total}K)`}
                      onMouseEnter={() => setHoveredMonth(pt.month)}
                      onMouseLeave={() => setHoveredMonth(null)}
                      onClick={() =>
                        setHoveredMonth((prev) => (prev === pt.month ? null : pt.month))
                      }
                      className="group relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end"
                    >
                      {/* Hover/Tap tooltip */}
                      {isHovered && (
                        <div className="studio-tooltip pointer-events-none absolute -top-3 z-20 whitespace-nowrap rounded-[10px] px-2.5 py-1 text-[11px] font-medium shadow-lg">
                          {pt.month}: {sym}
                          {total}K ({sym}
                          {pt.profit}K profit)
                        </div>
                      )}

                      <div
                        className={cn(
                          "flex w-full flex-col justify-end gap-[3px] transition-transform",
                          revenueTimeframe === "12m" ? "max-w-[26px]" : "max-w-[44px]",
                          isHovered && "-translate-y-0.5"
                        )}
                        style={{ height: "100%" }}
                      >
                        <div
                          className={cn(
                            settings.chartStyle === "solid"
                              ? "profit-bar-solid"
                              : "profit-bar-stripes",
                            "w-full rounded-[10px] transition-all",
                            highlightBar &&
                              "shadow-[0_0_24px_color-mix(in_srgb,var(--accent)_45%,transparent)]"
                          )}
                          style={{ height: `${profitPct}%` }}
                        />
                        <div
                          className="w-full rounded-[10px] bg-[var(--solid)]"
                          style={{ height: `${costPct}%` }}
                        />
                      </div>

                      <span
                        className={cn(
                          "absolute -bottom-6 text-[11px] sm:text-[11.5px]",
                          pt.isCurrent
                            ? "font-semibold text-[var(--ink)]"
                            : "text-[var(--faint)]"
                        )}
                      >
                        {pt.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}

export function RevenueClientCard({ slotMode = false }: { slotMode?: boolean }) {
  const { settings } = useStudio();
  const sym = getCurrencySymbol(settings.currency);
  const [hoveredClientId, setHoveredClientId] = useState<string | null>(null);

  const totalClientPaid = useMemo(
    () => CLIENT_REVENUE_SLICES.reduce((sum, s) => sum + s.amountK, 0),
    []
  );
  const hoveredSlice = CLIENT_REVENUE_SLICES.find((s) => s.id === hoveredClientId);

  const donutRadius = 68;
  const donutStroke = 22;
  const donutCirc = 2 * Math.PI * donutRadius;
  const gapPx = 3;

  const donutSegments = useMemo(() => {
    return CLIENT_REVENUE_SLICES.map((slice, idx) => {
      const prevLength = CLIENT_REVENUE_SLICES.slice(0, idx).reduce(
        (sum, prev) => sum + (prev.amountK / totalClientPaid) * donutCirc,
        0
      );
      const length = (slice.amountK / totalClientPaid) * donutCirc;
      const dashArray = `${Math.max(0, length - gapPx)} ${donutCirc}`;
      const dashOffset = -prevLength;
      return { ...slice, dashArray, dashOffset };
    });
  }, [totalClientPaid, donutCirc]);

  return (
      <section
        data-hover-name="Chart · Revenue by Client Donut"
        className={cn(
          "glass-card flex h-full flex-col justify-between p-6",
          !slotMode && "col-span-12 lg:col-span-4"
        )}
      >
        <div>
          <h3 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
            Revenue by client
          </h3>
          <p className="mt-0.5 text-[12px] text-[var(--muted)]">
            Paid in the last 6 months · point at a slice
          </p>
        </div>

        {/* Donut Ring */}
        <div className="my-5 flex items-center justify-center">
          <div className="relative flex h-[172px] w-[172px] items-center justify-center">
            <svg viewBox="0 0 172 172" className="h-full w-full -rotate-90">
              {donutSegments.map((seg) => {
                const isHovered = hoveredClientId === seg.id;
                return (
                  <circle
                    key={seg.id}
                    cx="86"
                    cy="86"
                    r={donutRadius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth={isHovered ? donutStroke + 4 : donutStroke}
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    className="cursor-pointer transition-all duration-200"
                    opacity={
                      hoveredClientId && hoveredClientId !== seg.id ? 0.55 : 1
                    }
                    onMouseEnter={() => setHoveredClientId(seg.id)}
                    onMouseLeave={() => setHoveredClientId(null)}
                    onClick={() =>
                      setHoveredClientId((prev) => (prev === seg.id ? null : seg.id))
                    }
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[26px] font-semibold leading-none tracking-tight text-[var(--ink)] tabular-nums">
                {hoveredSlice ? `${sym}${hoveredSlice.amountK}K` : `${sym}315K`}
              </span>
              <span className="mt-1 text-[11.5px] text-[var(--muted)]">
                {hoveredSlice ? hoveredSlice.client : "paid"}
              </span>
            </div>
          </div>
        </div>

        {/* 2-Column Legend */}
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-[12px]">
          {CLIENT_REVENUE_SLICES.map((slice) => (
            <div
              key={slice.id}
              data-hover-name={`Client Share · ${slice.client} (${sym}${slice.amountK}K)`}
              onMouseEnter={() => setHoveredClientId(slice.id)}
              onMouseLeave={() => setHoveredClientId(null)}
              onClick={() =>
                setHoveredClientId((prev) => (prev === slice.id ? null : slice.id))
              }
              className="flex cursor-pointer items-center justify-between gap-1.5"
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: slice.color }}
                />
                <span className="truncate text-[var(--muted)]">{slice.client}</span>
              </span>
              <span className="shrink-0 font-semibold tabular-nums text-[var(--ink)]">
                {sym}
                {slice.amountK}K
              </span>
            </div>
          ))}
        </div>
      </section>
  );
}

export function RevenueChartsRow() {
  return (
    <>
      <RevenueChartCard />
      <RevenueClientCard />
    </>
  );
}
