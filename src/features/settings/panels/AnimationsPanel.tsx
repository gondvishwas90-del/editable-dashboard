"use client";

import React, { useMemo, useState } from "react";
import { Check, ChevronDown, Play, Search, VolumeX } from "lucide-react";
import {
  ALL_ANIMATION_ITEMS,
  ANIMATION_CATEGORIES,
  ANIMATION_ITEM_MAP,
  DEFAULT_ANIMATION_BY_CATEGORY,
} from "@/config/animations";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import type { AnimationCategoryId } from "@/types/dashboard";
import { PremiumDropdown } from "@/components/ui/PremiumDropdown";
import { PreviewSaveBar, PreviewSplitLayout } from "../SettingsControls";
import { AnimationPreviewStage } from "./AnimationPreviewStage";

interface AnimDraft {
  speedMultiplier: 0.5 | 0.75 | 1 | 1.25 | 1.5;
  selectedByCategory: Record<AnimationCategoryId, string | null>;
}

function buildSavedDraft(settings: ReturnType<typeof useStudio>["settings"]): AnimDraft {
  return {
    speedMultiplier: settings.animations?.speedMultiplier ?? 1,
    selectedByCategory: {
      ...DEFAULT_ANIMATION_BY_CATEGORY,
      ...(settings.animations?.selectedByCategory ?? {}),
    },
  };
}

export function AnimationsPanel() {
  const { settings, saveAnimations } = useStudio();

  const savedDraft = useMemo(() => buildSavedDraft(settings), [settings]);
  const [draft, setDraft] = useState<AnimDraft>(() => buildSavedDraft(settings));
  const [prevSavedKey, setPrevSavedKey] = useState(() =>
    JSON.stringify(buildSavedDraft(settings))
  );

  const [expandedCategoryId, setExpandedCategoryId] =
    useState<AnimationCategoryId | null>("page-navigation");
  const [previewItemId, setPreviewItemId] = useState<string>(
    () =>
      savedDraft.selectedByCategory["page-navigation"] ??
      ALL_ANIMATION_ITEMS[0].id
  );
  const [playTrigger, setPlayTrigger] = useState(0);
  const [filterQuery, setFilterQuery] = useState("");

  const currentSavedKey = JSON.stringify(savedDraft);
  if (currentSavedKey !== prevSavedKey) {
    setPrevSavedKey(currentSavedKey);
    setDraft(savedDraft);
  }

  const hasChanges = JSON.stringify(draft) !== currentSavedKey;
  const previewItem =
    ANIMATION_ITEM_MAP[previewItemId] ?? ALL_ANIMATION_ITEMS[0];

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
    const activeInCat = draft.selectedByCategory[catId];
    const targetId = activeInCat || cat.items[0]?.id;
    if (targetId) {
      setPreviewItemId(targetId);
      setPlayTrigger((n) => n + 1);
    }
  };

  const handleSelectRingtone = (catId: AnimationCategoryId, itemId: string | null) => {
    setDraft((prev) => ({
      ...prev,
      selectedByCategory: {
        ...prev.selectedByCategory,
        [catId]: itemId,
      },
    }));
    if (itemId) {
      setPreviewItemId(itemId);
      setPlayTrigger((n) => n + 1);
    }
  };

  const handleResetDraft = () => {
    setDraft({
      speedMultiplier: 1,
      selectedByCategory: { ...DEFAULT_ANIMATION_BY_CATEGORY },
    });
    const first = DEFAULT_ANIMATION_BY_CATEGORY["page-navigation"];
    if (first) {
      setPreviewItemId(first);
      setPlayTrigger((n) => n + 1);
    }
  };

  const activeCategoryCount = Object.values(draft.selectedByCategory).filter(
    Boolean
  ).length;

  const confirmDetails = [
    `${activeCategoryCount}/${ANIMATION_CATEGORIES.length} categories active`,
    `Speed: ${draft.speedMultiplier}x`,
    `Active preview: ${previewItem.title}`,
  ];

  return (
    <PreviewSplitLayout
      preview={
        <>
          <PreviewSaveBar
            title="Animation Preview"
            hasChanges={hasChanges}
            onSave={() => saveAnimations(draft)}
            onDiscard={() => setDraft(savedDraft)}
            onReset={handleResetDraft}
            confirmTitle="Save animation selections?"
            confirmDescription="Your chosen ringtone-style animations per category and playback speed will be saved and applied across the workspace."
            confirmLabel="Save Changes"
            confirmDetails={confirmDetails}
          />
          <AnimationPreviewStage
            item={previewItem}
            isSelected={
              draft.selectedByCategory[previewItem.categoryId] === previewItem.id
            }
            playTrigger={playTrigger}
            speedMultiplier={draft.speedMultiplier}
          />
        </>
      }
    >
      {/* Ringtone-style Selector Header & Speed Control */}
      <section className="glass-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-[var(--ink)]">
              Animation Categories ({ANIMATION_CATEGORIES.length})
            </h2>
            <p className="mt-0.5 text-[12px] text-[var(--muted)]">
              Tap any animation once to select it (like choosing a ringtone) and watch it play once above ·{" "}
              <span className="font-semibold text-[var(--ink)]">
                {activeCategoryCount} of {ANIMATION_CATEGORIES.length} categories set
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
                className="w-36 bg-transparent text-[12.5px] text-[var(--ink)] outline-none placeholder:text-[var(--faint)]"
              />
            </div>

            <PremiumDropdown<"0.5" | "0.75" | "1" | "1.25" | "1.5">
              size="sm"
              ariaLabel="Animation playback speed"
              value={String(draft.speedMultiplier) as "0.5" | "0.75" | "1" | "1.25" | "1.5"}
              onChange={(v) =>
                setDraft((prev) => ({
                  ...prev,
                  speedMultiplier: Number(v) as AnimDraft["speedMultiplier"],
                }))
              }
              options={[
                { value: "0.5", label: "0.5× Fast" },
                { value: "0.75", label: "0.75× Quick" },
                { value: "1", label: "1× Normal" },
                { value: "1.25", label: "1.25× Relaxed" },
                { value: "1.5", label: "1.5× Slow" },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Expandable Ringtone-Picker List of All 12 Categories */}
      <div className="space-y-3">
        {filteredCategories.map((cat) => {
          const isOpen =
            filterQuery.trim().length > 0 || expandedCategoryId === cat.id;
          const selectedIdInCat = draft.selectedByCategory[cat.id] ?? null;
          const selectedMetaInCat = selectedIdInCat
            ? ANIMATION_ITEM_MAP[selectedIdInCat]
            : null;
          const isPreviewingCat = previewItem.categoryId === cat.id;

          return (
            <section
              key={cat.id}
              className={cn(
                "glass-card overflow-hidden transition-all",
                isPreviewingCat && "ring-1 ring-[var(--accent)]/40"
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
                      backgroundColor: isPreviewingCat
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
                      Selected:{" "}
                      <span className="font-semibold text-[var(--ink)]">
                        {selectedMetaInCat ? selectedMetaInCat.title : "None (Off)"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-[var(--muted)]">
                    {cat.timingLabel}
                  </span>
                  <span className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--ink)]">
                    {cat.items.length} styles
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-[var(--muted)] transition-transform duration-200",
                      isOpen && "rotate-180 text-[var(--accent)]"
                    )}
                  />
                </div>
              </button>

              {/* Ringtone-Style Tap-to-Select Items */}
              <div
                className={cn(
                  "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "pointer-events-none grid-rows-[0fr] opacity-0"
                )}
              >
                <div className="overflow-hidden">
                  <div className="space-y-1.5 border-t border-[var(--line)] px-5 py-3.5">
                    {/* None Option */}
                    <button
                      type="button"
                      data-no-btn-override="true"
                      onClick={() => handleSelectRingtone(cat.id, null)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] px-3.5 py-2.5 text-left transition-colors",
                        selectedIdInCat === null
                          ? "bg-[var(--accent)]/12 ring-1 ring-[var(--accent)]"
                          : "glass-inset hover:bg-white/55"
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                            selectedIdInCat === null
                              ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                              : "border-[var(--line-2)] text-[var(--muted)]"
                          )}
                        >
                          {selectedIdInCat === null ? (
                            <Check className="h-3 w-3" data-no-icon-override="true" />
                          ) : (
                            <VolumeX className="h-2.5 w-2.5" data-no-icon-override="true" />
                          )}
                        </span>
                        <div>
                          <div className="text-[13px] font-semibold text-[var(--ink)]">
                            None (Turn off this category)
                          </div>
                        </div>
                      </div>
                    </button>

                    {cat.items.map((item) => {
                      const isPicked = selectedIdInCat === item.id;
                      const isNowPreviewing = previewItemId === item.id;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-no-btn-override="true"
                          tabIndex={isOpen ? 0 : -1}
                          onClick={() => handleSelectRingtone(cat.id, item.id)}
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] px-3.5 py-2.5 text-left transition-all",
                            isPicked
                              ? "bg-[var(--accent)]/12 ring-2 ring-[var(--accent)]"
                              : "glass-inset hover:bg-white/60"
                          )}
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            {/* Phone-Ringtone Checkmark Radio */}
                            <span
                              className={cn(
                                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all",
                                isPicked
                                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                                  : "border-[var(--line-2)] bg-white/40 text-transparent"
                              )}
                            >
                              <Check className="h-3 w-3" data-no-icon-override="true" />
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-[13px] font-semibold text-[var(--ink)]">
                                  {item.title}
                                </span>
                                {isNowPreviewing && (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                                    <Play className="h-2.5 w-2.5" data-no-icon-override="true" />
                                    Previewed
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 truncate text-[11.5px] text-[var(--muted)]">
                                {item.description}
                              </div>
                            </div>
                          </div>

                          <span className="glass-pill shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium tabular-nums text-[var(--muted)]">
                            {item.durationLabel}
                          </span>
                        </button>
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
