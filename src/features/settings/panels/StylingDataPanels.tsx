"use client";

import React, { useMemo, useRef } from "react";
import { Check, ImagePlus, RotateCcw } from "lucide-react";
import { PROJECTS_IN_FLIGHT } from "@/constants/dashboard-data";
import { BACKGROUND_PRESETS } from "@/config/themes";
import { useStudio } from "@/contexts/StudioContext";
import { cn } from "@/lib/cn";
import { BackdropSurface } from "@/components/ui/BackdropSurface";
import { BackgroundPresetGrid } from "@/components/ui/BackgroundPresetGrid";
import { ColorSwatchPicker } from "@/components/ui/ColorSwatchPicker";
import { PremiumDropdown } from "@/components/ui/PremiumDropdown";
import { RangeSlider } from "@/components/ui/RangeSlider";
import { SettingRow } from "@/components/ui/SettingRow";
import { PreviewSplitLayout, ToggleSwitch } from "../SettingsControls";

function BackgroundLivePreview() {
  const { settings } = useStudio();

  return (
    <div className="relative flex min-h-[250px] items-stretch gap-2.5 overflow-hidden p-4 lg:min-h-[300px]">
      <BackdropSurface
        mode={settings.backgroundMode}
        color={settings.backgroundColor}
        pattern={settings.backgroundPattern}
        imageUrl={settings.backgroundImage}
        brightness={settings.backdropBrightness}
        tone={settings.backdropTone}
      />

      <div className="studio-sidebar relative z-10 flex w-22 shrink-0 flex-col justify-between rounded-[14px] p-2.5">
        <div className="space-y-1.5">
          <span className="block rounded-full bg-[var(--sidebar-active-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--sidebar-active-ink)]">
            Sidebar
          </span>
          <span className="block px-1.5 text-[9.5px] text-[var(--sidebar-muted)]">
            {settings.transparentSidebar ? "Frosted" : "Solid"}
          </span>
        </div>
        <span className="px-1 text-[9.5px] text-[var(--sidebar-muted)] tabular-nums">
          {settings.backdropBrightness}% light
        </span>
      </div>

      <div className="studio-stage relative z-10 flex min-w-0 flex-1 flex-col justify-between rounded-[16px] p-3">
        <div className="glass-card p-3">
          <div className="text-[12px] font-semibold text-[var(--ink)]">
            Workspace Stage
          </div>
          <div className="mt-1 text-[11px] text-[var(--muted)]">
            {settings.backgroundMode === "pattern"
              ? `Pattern: ${settings.backgroundPattern}`
              : settings.backgroundMode === "default"
                ? `Room tone: ${settings.backdropTone}`
                : `Fill: ${settings.backgroundColor}`}
          </div>
        </div>
      </div>
    </div>
  );
}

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
    <PreviewSplitLayout preview={<BackgroundLivePreview />}>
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

          <PremiumDropdown<"default" | "solid" | "custom" | "pattern">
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

            <ColorSwatchPicker
              swatches={["#d9c6b4", "#ede8e2", "#cbd5e1", "#1e293b", "#2a231d", "#f5d8ce"]}
              value={settings.backgroundColor}
              onChange={(hex) =>
                updateSettings({
                  backgroundColor: hex,
                  backgroundMode:
                    settings.backgroundMode === "pattern" ? "pattern" : "custom",
                })
              }
              defaultHex={settings.backgroundColor}
              labelPrefix="Background color"
              pickerLabel="Pick HEX"
              size="md"
              className="gap-2"
            />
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
            <PremiumDropdown<"dots" | "grid" | "diagonal" | "mesh">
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

          <BackgroundPresetGrid
            presets={BACKGROUND_PRESETS}
            selectedUrl={settings.backgroundImage}
            isDefaultMode={settings.backgroundMode === "default"}
            onSelect={(preset) => {
              updateSettings({ backgroundMode: "default" });
              setBackgroundImage(preset.url);
              pushToast("Background changed", preset.label);
            }}
            gridClassName="grid-cols-2 gap-3 border-b border-[var(--line)] pb-6 sm:grid-cols-3 lg:grid-cols-2 2xl:grid-cols-3"
          />

          <div className="grid grid-cols-1 gap-5 border-b border-[var(--line)] py-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <RangeSlider
              label="Backdrop brightness"
              subtitle={`Ambient room exposure — ${settings.backdropBrightness}%`}
              value={settings.backdropBrightness}
              min={70}
              max={120}
              onChange={(backdropBrightness) => updateSettings({ backdropBrightness })}
              compactHeader={false}
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[14px] font-semibold text-[var(--ink)]">
                  Room warmth tone
                </div>
                <div className="mt-0.5 text-[12px] text-[var(--muted)]">
                  Color temperature of the backdrop
                </div>
              </div>
              <PremiumDropdown<"warm" | "natural" | "golden">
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

          <SettingRow
            title="Transparent Sidebar"
            description="Enable frosted-glass translucency on the navigation sidebar"
            className="pt-5"
            wrapControls={false}
          >
            <ToggleSwitch
              checked={settings.transparentSidebar}
              onChange={(transparentSidebar) =>
                updateSettings({ transparentSidebar })
              }
              label="Transparent sidebar"
            />
          </SettingRow>
        </div>
      </section>
    </PreviewSplitLayout>
  );
}

function TableDataPreview() {
  const { settings } = useStudio();
  const td = settings.tableDisplay;

  const previewRows = useMemo(() => {
    const dir = td.defaultSortOrder === "desc" ? -1 : 1;
    return [...PROJECTS_IN_FLIGHT]
      .sort((a, b) => {
        if (td.defaultSortColumn === "name") return a.name.localeCompare(b.name) * dir;
        if (td.defaultSortColumn === "client") return a.client.localeCompare(b.client) * dir;
        if (td.defaultSortColumn === "progress") {
          return (a.tasksDone / a.tasksTotal - b.tasksDone / b.tasksTotal) * dir;
        }
        return (a.dueDays - b.dueDays) * dir;
      })
      .slice(0, Math.min(4, td.rowsPerPage));
  }, [td.defaultSortColumn, td.defaultSortOrder, td.rowsPerPage]);

  const rowPadClass =
    td.rowHeight === "small"
      ? "py-1.5"
      : td.rowHeight === "large"
        ? "py-3.5"
        : "py-2.5";

  return (
    <div className="relative flex min-h-[250px] flex-col justify-center overflow-hidden p-4 lg:min-h-[300px]">
      <BackdropSurface
        mode={settings.backgroundMode}
        color={settings.backgroundColor}
        pattern={settings.backgroundPattern}
        imageUrl={settings.backgroundImage}
        brightness={settings.backdropBrightness}
        tone={settings.backdropTone}
      />

      <div className="glass-card relative z-10 overflow-hidden p-3">
        <div
          className={cn(
            "mb-2 flex items-center justify-between gap-2 rounded-[12px] bg-white/60 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--muted)]",
            td.stickyHeader && "shadow-xs"
          )}
        >
          <span>Project</span>
          <div className="flex items-center gap-3">
            {td.visibleColumns.progress && <span>Progress</span>}
            {td.visibleColumns.due && <span>Due</span>}
          </div>
        </div>

        <div
          className={cn(
            settings.tableStyle === "bordered"
              ? "divide-y divide-[var(--line-2)] rounded-[14px] border border-[var(--line-2)] overflow-hidden"
              : "space-y-1.5"
          )}
        >
          {previewRows.map((proj, index) => {
            const pct = Math.round((proj.tasksDone / proj.tasksTotal) * 100);
            return (
              <div
                key={proj.id}
                className={cn(
                  "flex items-center justify-between gap-2 px-3 text-[12px]",
                  rowPadClass,
                  settings.tableStyle === "minimal"
                    ? "border-b border-[var(--line)]"
                    : settings.tableStyle === "bordered"
                      ? "bg-white/40"
                      : "rounded-[12px] bg-white/65"
                )}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {td.showRowNumbers && (
                    <span className="w-4 shrink-0 text-[11px] font-semibold tabular-nums text-[var(--faint)]">
                      {index + 1}
                    </span>
                  )}
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[8px] text-[10px] font-bold text-white"
                    style={{ backgroundColor: proj.monogramColor }}
                  >
                    {proj.monogram}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[var(--ink)]">
                      {proj.name}
                    </div>
                    {(td.visibleColumns.client || td.visibleColumns.status) && (
                      <div className="truncate text-[10.5px] text-[var(--muted)]">
                        {td.visibleColumns.client ? proj.client : ""}
                        {td.visibleColumns.client && td.visibleColumns.status ? " · " : ""}
                        {td.visibleColumns.status ? proj.status : ""}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  {td.visibleColumns.progress && (
                    <span className="text-[11px] font-semibold tabular-nums text-[var(--accent)]">
                      {pct}%
                    </span>
                  )}
                  {td.visibleColumns.team && (
                    <span className="rounded-full bg-black/8 px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
                      {proj.assignees.length}p
                    </span>
                  )}
                  {td.visibleColumns.due && (
                    <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-medium text-[var(--muted)]">
                      {proj.dueLabel}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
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
    <PreviewSplitLayout preview={<TableDataPreview />}>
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
          <PremiumDropdown<"10" | "25" | "50" | "100">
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
          <PremiumDropdown<"small" | "medium" | "large">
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
            <PremiumDropdown<"due" | "name" | "client" | "progress">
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
            <PremiumDropdown<"asc" | "desc">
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
    </PreviewSplitLayout>
  );
}
