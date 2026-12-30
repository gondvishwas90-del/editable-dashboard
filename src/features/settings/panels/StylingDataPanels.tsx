"use client";

import React, { useRef } from "react";
import { Check, ImagePlus, Pipette, RotateCcw } from "lucide-react";
import { BACKGROUND_PRESETS } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ToggleSwitch, sliderTrackBg } from "../SettingsControls";

export function BackgroundPanel() {
  const { settings, updateSettings, setBackgroundImage, pushToast } = useStudio();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUploadBackground = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateSettings({ backgroundMode: "default" });
        setBackgroundImage(reader.result);
        pushToast("Background updated", file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-5">
      <section className="glass-card space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div>
            <div className="text-[15px] font-semibold text-[var(--ink)]">
              Background Mode
            </div>
            <div className="mt-0.5 text-[12px] text-[var(--muted)]">
              Use default room photos, solid colour, custom HEX, or subtle patterns
            </div>
          </div>

          <SegmentedControl<"default" | "solid" | "custom" | "pattern">
            size="sm"
            value={settings.backgroundMode}
            onChange={(backgroundMode) => updateSettings({ backgroundMode })}
            options={[
              { value: "default", label: "Studio Image" },
              { value: "solid", label: "Solid Color" },
              { value: "custom", label: "Custom HEX" },
              { value: "pattern", label: "Pattern" },
            ]}
          />
        </div>

        {(settings.backgroundMode === "solid" ||
          settings.backgroundMode === "custom" ||
          settings.backgroundMode === "pattern") && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Background Color
              </div>
              <div className="text-[12px] text-[var(--muted)]">
                Base colour behind glass panels ({settings.backgroundColor})
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {["#d9c6b4", "#ede8e2", "#cbd5e1", "#1e293b", "#2a231d", "#f5d8ce"].map(
                (hex) => (
                  <button
                    key={hex}
                    type="button"
                    data-no-btn-override="true"
                    onClick={() => updateSettings({ backgroundColor: hex })}
                    className={cn(
                      "h-7 w-7 cursor-pointer rounded-full border border-black/15 transition-transform hover:scale-110",
                      settings.backgroundColor.toLowerCase() === hex.toLowerCase() &&
                        "ring-2 ring-[var(--accent)] ring-offset-2"
                    )}
                    style={{ backgroundColor: hex }}
                  />
                )
              )}

              <label className="relative flex h-7 cursor-pointer items-center gap-1.5 overflow-hidden rounded-full border border-[var(--line-2)] bg-white/85 px-3 text-[11.5px] font-medium text-[#161412]">
                <Pipette className="pointer-events-none h-3 w-3" />
                <span className="pointer-events-none">Pick HEX</span>
                <input
                  type="color"
                  value={settings.backgroundColor}
                  onChange={(e) =>
                    updateSettings({
                      backgroundColor: e.target.value,
                      backgroundMode:
                        settings.backgroundMode === "pattern"
                          ? "pattern"
                          : "custom",
                    })
                  }
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </label>
            </div>
          </div>
        )}

        {settings.backgroundMode === "pattern" && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-5">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Background Pattern
              </div>
              <div className="text-[12px] text-[var(--muted)]">
                Choose a subtle architectural texture
              </div>
            </div>
            <SegmentedControl<"dots" | "grid" | "diagonal" | "mesh">
              size="sm"
              value={settings.backgroundPattern}
              onChange={(backgroundPattern) => updateSettings({ backgroundPattern })}
              options={[
                { value: "dots", label: "Dots" },
                { value: "grid", label: "Grid" },
                { value: "diagonal", label: "Diagonal" },
                { value: "mesh", label: "Mesh" },
              ]}
            />
          </div>
        )}

        {/* Studio Room Image Presets + Upload */}
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Background image
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Choose a studio room or upload your own photo
              </div>
            </div>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-[var(--ink)] hover:bg-white"
            >
              <ImagePlus className="h-3.5 w-3.5" />
              <span>Upload photo</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadBackground}
              className="hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 border-b border-[var(--line)] pb-6 sm:grid-cols-3">
            {BACKGROUND_PRESETS.map((preset) => {
              const active =
                settings.backgroundMode === "default" &&
                settings.backgroundImage === preset.url;
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-no-btn-override="true"
                  onClick={() => {
                    updateSettings({ backgroundMode: "default" });
                    setBackgroundImage(preset.url);
                    pushToast("Background changed", preset.label);
                  }}
                  className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-[18px] border text-left transition-transform hover:-translate-y-0.5",
                    active
                      ? "border-[var(--accent)] ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-transparent"
                      : "border-white/60"
                  )}
                >
                  <div className="relative h-24 w-full overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
                    {active && (
                      <span
                        className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full text-white shadow"
                        style={{ backgroundColor: "var(--accent)" }}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <span className="absolute inset-x-3 bottom-2 truncate text-[12px] font-semibold text-white">
                      {preset.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 border-b border-[var(--line)] py-5 md:grid-cols-2">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Backdrop brightness
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Ambient room exposure — {settings.backdropBrightness}%
              </div>
              <input
                type="range"
                min={70}
                max={120}
                value={settings.backdropBrightness}
                onChange={(e) =>
                  updateSettings({ backdropBrightness: Number(e.target.value) })
                }
                className="frost-slider mt-3.5"
                style={{
                  background: sliderTrackBg(settings.backdropBrightness, 70, 120),
                }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Room warmth tone
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Color temperature of the backdrop
                </div>
              </div>
              <SegmentedControl<"warm" | "natural" | "golden">
                size="sm"
                value={settings.backdropTone}
                onChange={(backdropTone) => updateSettings({ backdropTone })}
                options={[
                  { value: "warm", label: "Warm" },
                  { value: "natural", label: "Natural" },
                  { value: "golden", label: "Golden" },
                ]}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-5">
            <div>
              <div className="text-[14px] font-semibold text-[var(--ink)]">
                Transparent Sidebar
              </div>
              <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                Enable frosted-glass translucency on the navigation sidebar
              </div>
            </div>
            <ToggleSwitch
              checked={settings.transparentSidebar}
              onChange={(transparentSidebar) =>
                updateSettings({ transparentSidebar })
              }
              label="Transparent sidebar"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

export function TableDataPanel() {
  const { settings, updateTableDisplay, resetTableDisplay } = useStudio();
  const td = settings.tableDisplay;

  const toggleCol = (col: keyof typeof td.visibleColumns) => {
    updateTableDisplay({
      visibleColumns: {
        ...td.visibleColumns,
        [col]: !td.visibleColumns[col],
      },
    });
  };

  return (
    <section className="glass-card divide-y divide-[var(--line)] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
        <div>
          <h2 className="text-[18px] font-semibold text-[var(--ink)]">
            Table &amp; Data Display
          </h2>
          <p className="text-[12px] text-[var(--muted)]">
            Applies live to Projects in flight and workspace data tables
          </p>
        </div>
        <button
          type="button"
          onClick={resetTableDisplay}
          className="glass-pill flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium text-[var(--ink)] hover:bg-white"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset table</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Default Rows Per Page
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Maximum rows shown per table view
          </div>
        </div>
        <SegmentedControl<"10" | "25" | "50" | "100">
          size="sm"
          value={String(td.rowsPerPage) as "10" | "25" | "50" | "100"}
          onChange={(v) =>
            updateTableDisplay({ rowsPerPage: Number(v) as 10 | 25 | 50 | 100 })
          }
          options={[
            { value: "10", label: "10" },
            { value: "25", label: "25" },
            { value: "50", label: "50" },
            { value: "100", label: "100" },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Table Row Height
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Vertical spacing of rows
          </div>
        </div>
        <SegmentedControl<"small" | "medium" | "large">
          size="sm"
          value={td.rowHeight}
          onChange={(rowHeight) => updateTableDisplay({ rowHeight })}
          options={[
            { value: "small", label: "Small" },
            { value: "medium", label: "Medium" },
            { value: "large", label: "Large" },
          ]}
        />
      </div>

      <div className="py-5">
        <div className="mb-3">
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Show / Hide Table Columns
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Toggle columns inside Projects in flight
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "client", label: "Client" },
              { key: "status", label: "Status" },
              { key: "progress", label: "Progress" },
              { key: "team", label: "Team Avatars" },
              { key: "due", label: "Due Date" },
            ] as const
          ).map((col) => {
            const active = td.visibleColumns[col.key];
            return (
              <button
                key={col.key}
                type="button"
                data-no-btn-override="true"
                onClick={() => toggleCol(col.key)}
                className={cn(
                  "studio-check flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
                  active
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : "glass-inset text-[var(--muted)]"
                )}
              >
                {active && <Check className="h-3.5 w-3.5" />}
                <span>{col.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Default Sorting &amp; Order
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Choose primary sort column and direction
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl<"due" | "name" | "client" | "progress">
            size="sm"
            value={td.defaultSortColumn}
            onChange={(defaultSortColumn) => updateTableDisplay({ defaultSortColumn })}
            options={[
              { value: "due", label: "Due" },
              { value: "name", label: "Name" },
              { value: "client", label: "Client" },
              { value: "progress", label: "Progress" },
            ]}
          />
          <SegmentedControl<"asc" | "desc">
            size="sm"
            value={td.defaultSortOrder}
            onChange={(defaultSortOrder) => updateTableDisplay({ defaultSortOrder })}
            options={[
              { value: "asc", label: "Asc" },
              { value: "desc", label: "Desc" },
            ]}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 py-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Sticky Table Header
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Keep table header visible while scrolling
          </div>
        </div>
        <ToggleSwitch
          checked={td.stickyHeader}
          onChange={(stickyHeader) => updateTableDisplay({ stickyHeader })}
          label="Sticky table header"
        />
      </div>

      <div className="flex items-center justify-between gap-4 pt-5">
        <div>
          <div className="text-[14px] font-semibold text-[var(--ink)]">
            Show Row Numbers
          </div>
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            Display numbered index before each table row
          </div>
        </div>
        <ToggleSwitch
          checked={td.showRowNumbers}
          onChange={(showRowNumbers) => updateTableDisplay({ showRowNumbers })}
          label="Show row numbers"
        />
      </div>
    </section>
  );
}
