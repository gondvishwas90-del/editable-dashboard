"use client";

import React, { useMemo, useState } from "react";
import { ChevronDown, Play, RotateCcw, Search } from "lucide-react";
import {
  ALL_ANIMATION_ITEMS,
  ANIMATION_CATEGORIES,
  ANIMATION_ITEM_MAP,
} from "@/config/animations";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { AnimationCategoryId } from "@/types/dashboard";
import { PreviewSplitLayout, ToggleSwitch } from "../SettingsControls";
import { AnimationPreviewStage } from "./AnimationPreviewStage";

export function AnimationsPanel() {
  const { settings, toggleAnimation, resetAnimations } = useStudio();

  const [expandedCategoryId, setExpandedCategoryId] =
    useState<AnimationCategoryId | null>("page-navigation");
  const [selectedAnimationId, setSelectedAnimationId] =
    useState<string>("page-transition");
  const [filterQuery, setFilterQuery] = useState("");

  const enabledMap = settings.animations?.enabled ?? {};
  const speedMultiplier = settings.animations?.speedMultiplier ?? 1;

  const selectedItem =
    ANIMATION_ITEM_MAP[selectedAnimationId] ?? ALL_ANIMATION_ITEMS[0];

  const filteredCategories = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return ANIMATION_CATEGORIES;
    return ANIMATION_CATEGORIES.map((cat) => {
      const catMatches =
        cat.title.toLowerCase().includes(q) ||
        cat.subtitle.toLowerCase().includes(q);
      const matchingItems = catMatches
        ? cat.items
        : cat.items.filter(
            (it) =>
              it.title.toLowerCase().includes(q) ||
              it.description.toLowerCase().includes(q) ||
              it.durationLabel.toLowerCase().includes(q)
          );
      return { ...cat, items: matchingItems };
    }).filter((cat) => cat.items.length > 0);
  }, [filterQuery]);

  const handleToggleCategory = (catId: AnimationCategoryId) => {
    const cat = ANIMATION_CATEGORIES.find((c) => c.id === catId);
    if (!cat) return;

    const isCurrentlyOpen = expandedCategoryId === catId;
    if (isCurrentlyOpen) {
      setExpandedCategoryId(null);
      return;
    }

    setExpandedCategoryId(catId);
    if (selectedItem.categoryId !== catId && cat.items[0]) {
      setSelectedAnimationId(cat.items[0].id);
    }
  };

  const totalEnabled = ALL_ANIMATION_ITEMS.filter(
    (it) => enabledMap[it.id] ?? it.defaultEnabled
  ).length;

  return (
    <PreviewSplitLayout
      preview={
        <AnimationPreviewStage
          item={selectedItem}
          enabled={enabledMap[selectedItem.id] ?? selectedItem.defaultEnabled}
          onToggleEnabled={() => toggleAnimation(selectedItem.id)}
          speedMultiplier={speedMultiplier}
        />
      }
    >
      {/* Category Filter & Summary Header */}
      <section className="glass-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[var(--ink)]">
              Animation Categories ({ANIMATION_CATEGORIES.length})
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              Tap a category heading to inspect its animations and update the previewer above ·{" "}
              <span className="font-semibold text-[var(--ink)]">
                {totalEnabled}/{ALL_ANIMATION_ITEMS.length} active
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="glass-inset flex items-center gap-2 rounded-full px-3.5 py-1.5">
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filter animations..."
                aria-label="Filter animations"
                className="w-40 bg-transparent text-[12.5px] text-[var(--ink)] outline-none placeholder:text-[var(--faint)]"
              />
            </div>

            <button
              type="button"
              data-no-btn-override="true"
              onClick={resetAnimations}
              className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset animations</span>
            </button>
          </div>
        </div>
      </section>

      {/* Expandable List of All 12 Main Headings */}
      <div className="space-y-3">
        {filteredCategories.map((cat) => {
          const isOpen =
            filterQuery.trim().length > 0 || expandedCategoryId === cat.id;
          const activeCount = cat.items.filter(
            (it) => enabledMap[it.id] ?? it.defaultEnabled
          ).length;
          const hasSelectedChild = selectedItem.categoryId === cat.id;

          return (
            <section
              key={cat.id}
              className={cn(
                "glass-card overflow-hidden transition-all",
                hasSelectedChild && "ring-1 ring-[var(--accent)]/35"
              )}
            >
              {/* Main Category Accordion Heading */}
              <button
                type="button"
                data-no-btn-override="true"
                onClick={() => handleToggleCategory(cat.id)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-white/25"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white shadow-xs"
                    style={{
                      backgroundColor: hasSelectedChild
                        ? "var(--accent)"
                        : "var(--solid)",
                    }}
                  >
                    {cat.number}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[15px] font-semibold text-[var(--ink)]">
                      {cat.title}
                    </div>
                    <div className="truncate text-[12px] text-[var(--muted)]">
                      {cat.subtitle}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[var(--muted)]">
                    {cat.timingLabel}
                  </span>
                  <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--ink)]">
                    {activeCount}/{cat.items.length}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-[var(--muted)] transition-transform duration-200",
                      isOpen && "rotate-180 text-[var(--accent)]"
                    )}
                  />
                </div>
              </button>

              {/* Sub-list of Animations under This Heading */}
              <div
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "pointer-events-none grid-rows-[0fr] opacity-0"
                )}
              >
                <div className="overflow-hidden">
                  <div className="space-y-2 border-t border-[var(--line)] px-5 py-4">
                    {cat.items.map((item, idx) => {
                      const isSelected = selectedAnimationId === item.id;
                      const isEnabled =
                        enabledMap[item.id] ?? item.defaultEnabled;

                      return (
                        <div
                          key={item.id}
                          role="button"
                          tabIndex={isOpen ? 0 : -1}
                          onClick={() => setSelectedAnimationId(item.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedAnimationId(item.id);
                            }
                          }}
                          className={cn(
                            "glass-inset flex cursor-pointer flex-wrap items-center justify-between gap-3 rounded-[16px] px-4 py-3 transition-all duration-200 hover:bg-white/60",
                            isOpen
                              ? "translate-y-0 opacity-100"
                              : "translate-y-1 opacity-0",
                            isSelected &&
                              "ring-2 ring-[var(--accent)] bg-white/55"
                          )}
                          style={{
                            transitionDelay: isOpen ? `${Math.min(idx * 22, 160)}ms` : "0ms",
                          }}
                        >
                          <div className="flex min-w-0 flex-1 items-start gap-3">
                            <span
                              className={cn(
                                "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors",
                                isSelected
                                  ? "text-white"
                                  : "bg-black/8 text-[var(--muted)]"
                              )}
                              style={
                                isSelected
                                  ? { backgroundColor: "var(--accent)" }
                                  : undefined
                              }
                            >
                              <Play className="h-3 w-3" />
                            </span>

                            <div className="min-w-0">
                              <div className="text-[13.5px] font-semibold text-[var(--ink)]">
                                {item.title}
                              </div>
                              <div className="mt-0.5 text-[11.5px] text-[var(--muted)]">
                                {item.description}
                              </div>
                            </div>
                          </div>

                          <div
                            className="flex shrink-0 items-center gap-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="glass-pill rounded-full px-2.5 py-0.5 text-[10.5px] font-medium tabular-nums text-[var(--muted)]">
                              {item.durationLabel}
                            </span>
                            <ToggleSwitch
                              checked={isEnabled}
                              onChange={() => toggleAnimation(item.id)}
                              label={`Enable ${item.title}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        {filteredCategories.length === 0 && (
          <div className="glass-card p-8 text-center text-[13px] text-[var(--muted)]">
            No matching animations found for &ldquo;{filterQuery}&rdquo;.
          </div>
        )}
      </div>
    </PreviewSplitLayout>
  );
}
