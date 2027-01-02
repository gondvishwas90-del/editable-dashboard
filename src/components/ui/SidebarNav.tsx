"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  GripHorizontal,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  AdaptiveNavRail,
  type RailBehaviour,
  type RailFloatingPosition,
  type RailMode,
  type RailNavigationStyle,
  type RailPosition,
} from "./AdaptiveNavRail";
import { BrandMark } from "./BrandMark";
import { SearchInput } from "./SearchInput";

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export interface SidebarNavSection {
  id: string;
  title?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  emptyText?: string;
  items: SidebarNavItem[];
}

export type SidebarNavLeadingAction =
  | {
      kind: "brand";
      title: string;
      subtitle?: string;
      icon?: React.ReactNode;
    }
  | {
      kind: "back";
      label: string;
      compactLabel?: string;
      onClick: () => void;
    };

export type SidebarNavSearch =
  | {
      kind: "command";
      placeholder: string;
      shortcut?: string;
      ariaLabel?: string;
      onTrigger: () => void;
    }
  | {
      kind: "filter";
      value: string;
      onChange: (value: string) => void;
      placeholder: string;
      ariaLabel?: string;
      emptyText?: string;
      onExpandRequest?: () => void;
    };

export interface SidebarNavProps {
  sections: SidebarNavSection[];
  activeId: string;
  onSelect: (id: string) => void;
  surfaceVariant?: "sidebar" | "glass";
  position: RailPosition;
  navigationStyle: RailNavigationStyle;
  sidebarBehaviour: RailBehaviour;
  sidebarMode: RailMode;
  onToggleSidebarMode: () => void;
  floatingPosition: RailFloatingPosition;
  onFloatingPositionChange: (pos: RailFloatingPosition) => void;
  blurStyle?: React.CSSProperties;
  expandedWidthClass?: string;
  dockWidthClass?: string;
  asideClassName?: string;
  headerClassName?: string;
  floatingPanelWidth?: number;
  floatingBadge?: number;
  floatingTriggerIcon?: React.ReactNode;
  navAriaLabel?: string;
  leadingAction?: SidebarNavLeadingAction;
  search?: SidebarNavSearch;
  headerEndSlot?: (ctx: { isDock: boolean }) => React.ReactNode;
  mobileBarSlot?: (ctx: { openDrawer: () => void; isRight: boolean }) => React.ReactNode;
  footerSlot?: (ctx: {
    showFull: boolean;
    isFloating: boolean;
    isFloatingRightHalf: boolean;
    closeMenu: () => void;
  }) => React.ReactNode;
}

/**
 * Reusable, data-driven responsive navigation sidebar supporting vertical Left/Right,
 * Top Header, Mobile Drawer, Collapsible Dock, and Draggable Floating Circle modes.
 */
export function SidebarNav({
  sections,
  activeId,
  onSelect,
  surfaceVariant = "sidebar",
  position,
  navigationStyle,
  sidebarBehaviour,
  sidebarMode,
  onToggleSidebarMode,
  floatingPosition,
  onFloatingPositionChange,
  blurStyle,
  expandedWidthClass,
  dockWidthClass = "w-[68px]",
  asideClassName,
  headerClassName,
  floatingPanelWidth = 238,
  floatingBadge = 0,
  floatingTriggerIcon,
  navAriaLabel = "Navigation",
  leadingAction,
  search,
  headerEndSlot,
  mobileBarSlot,
  footerSlot,
}: SidebarNavProps) {
  const isSidebarSurface = surfaceVariant === "sidebar";
  const surfaceClassName = isSidebarSurface ? "studio-sidebar" : "glass-card";

  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >(() => {
    const initial: Record<string, boolean> = {};
    for (const sec of sections) {
      if (sec.collapsible && sec.defaultOpen === false) {
        initial[sec.id] = false;
      }
    }
    return initial;
  });

  const flatItems = useMemo(
    () => sections.flatMap((section) => section.items),
    [sections]
  );
  const totalVisibleItems = flatItems.length;

  const isSectionOpen = (sec: SidebarNavSection) => {
    if (!sec.collapsible) return true;
    return collapsedSections[sec.id] ?? sec.defaultOpen ?? true;
  };

  const toggleSection = (secId: string, currentlyOpen: boolean) => {
    setCollapsedSections((prev) => ({ ...prev, [secId]: !currentlyOpen }));
  };

  const renderItemButton = ({
    item,
    compact,
    dense,
    onPicked,
  }: {
    item: SidebarNavItem;
    compact: boolean;
    dense: boolean;
    onPicked?: () => void;
  }) => {
    const Icon = item.icon;
    const isActive = activeId === item.id;

    const activeStyle = isActive
      ? isSidebarSurface
        ? {
            background: "var(--sidebar-active-bg)",
            color: "var(--sidebar-active-ink)",
          }
        : {
            backgroundColor: "var(--accent)",
          }
      : undefined;

    return (
      <button
        key={item.id}
        type="button"
        data-btn={isActive && !isSidebarSurface ? "accent" : undefined}
        onClick={() => {
          onSelect(item.id);
          onPicked?.();
        }}
        title={compact || dense ? item.label : undefined}
        style={activeStyle}
        className={cn(
          "group relative flex cursor-pointer items-center rounded-full transition-all",
          dense
            ? cn("shrink-0 gap-1.5 text-[12px]", compact ? "p-2.5" : "px-3 py-1.5")
            : cn(
                "w-full text-left",
                isSidebarSurface ? "text-[13px]" : "text-[12.5px]",
                compact
                  ? "justify-center p-2.5"
                  : isSidebarSurface
                    ? "justify-between px-3 py-2"
                    : "gap-2.5 px-3.5 py-1.5"
              ),
          isActive
            ? cn(
                "font-semibold shadow-sm",
                !isSidebarSurface && "text-white"
              )
            : isSidebarSurface
              ? "studio-sidebar-btn-hover font-medium text-[var(--sidebar-ink)] opacity-90 hover:opacity-100"
              : "font-medium text-[var(--ink-2)] hover:bg-white/45 hover:text-[var(--ink)]"
        )}
      >
        <span
          className={cn(
            "flex min-w-0 items-center",
            dense ? "gap-1.5" : isSidebarSurface ? "gap-2.5" : "gap-2.5"
          )}
        >
          <Icon
            className={cn(
              "shrink-0",
              dense || !isSidebarSurface ? "h-3.5 w-3.5" : "h-4 w-4",
              !isSidebarSurface && (isActive ? "text-white" : "text-[var(--muted)]")
            )}
          />
          {!compact && <span className="truncate">{item.label}</span>}
        </span>

        {item.badge !== undefined && (
          <span
            className={cn(
              "inline-flex items-center justify-center rounded-full bg-[#f59e56] font-semibold text-[#1f130c]",
              compact
                ? "absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 text-[10px]"
                : dense
                  ? "h-4 min-w-[16px] px-1 text-[10px]"
                  : "h-5 min-w-[20px] px-1.5 text-[10.5px]"
            )}
          >
            {item.badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <AdaptiveNavRail
      position={position}
      navigationStyle={navigationStyle}
      sidebarBehaviour={sidebarBehaviour}
      sidebarMode={sidebarMode}
      floatingPosition={floatingPosition}
      onFloatingPositionChange={onFloatingPositionChange}
      blurStyle={blurStyle}
      surfaceClassName={surfaceClassName}
      expandedWidthClass={expandedWidthClass}
      dockWidthClass={dockWidthClass}
      asideClassName={asideClassName}
      headerClassName={headerClassName}
      floatingPanelWidth={floatingPanelWidth}
      floatingBadge={floatingBadge}
      floatingTriggerIcon={floatingTriggerIcon}
      floatingCloseClassName={
        isSidebarSurface ? "text-[var(--sidebar-ink)]" : "text-[var(--ink)]"
      }
      renderMobileBar={mobileBarSlot}
      renderHeader={({ isDock }) => (
        <>
          {leadingAction?.kind === "brand" && (
            <div className="flex shrink-0 items-center gap-2.5">
              {leadingAction.icon ?? <BrandMark />}
              {!isDock && (
                <div className="hidden sm:block">
                  <div
                    className={cn(
                      "text-[14px] font-semibold leading-tight tracking-tight",
                      isSidebarSurface
                        ? "text-[var(--sidebar-ink)]"
                        : "text-[var(--ink)]"
                    )}
                  >
                    {leadingAction.title}
                  </div>
                  {leadingAction.subtitle && (
                    <div
                      className={cn(
                        "text-[10.5px]",
                        isSidebarSurface
                          ? "text-[var(--sidebar-muted)]"
                          : "text-[var(--muted)]"
                      )}
                    >
                      {leadingAction.subtitle}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {leadingAction?.kind === "back" && (
            <button
              type="button"
              onClick={leadingAction.onClick}
              title={leadingAction.label}
              className={cn(
                "glass-pill flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full text-[12px] font-semibold text-[var(--ink)] transition-colors hover:bg-white/80",
                isDock ? "h-9 w-9 justify-center p-0" : "px-3 py-1.5"
              )}
            >
              <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
              {!isDock && (
                <span>{leadingAction.compactLabel ?? leadingAction.label}</span>
              )}
            </button>
          )}

          <nav
            className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1 py-0.5"
            aria-label={navAriaLabel}
          >
            {flatItems.map((item) =>
              renderItemButton({ item, compact: isDock, dense: true })
            )}
          </nav>

          <div className="relative flex shrink-0 items-center gap-2">
            {search?.kind === "command" && (
              <button
                type="button"
                onClick={search.onTrigger}
                title={search.ariaLabel ?? "Search or ask (⌘K)"}
                style={{
                  background: "var(--sidebar-search-bg)",
                  borderColor: "var(--sidebar-border)",
                }}
                className="flex cursor-pointer items-center gap-2 rounded-full border px-2.5 py-1.5 text-[12px] text-[var(--sidebar-ink)] transition-opacity hover:opacity-90"
              >
                <span
                  className="h-4 w-4 shrink-0 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 30%, #ffe6f3 0%, #c68fff 38%, #5273ff 72%, #242147 100%)",
                  }}
                />
                {search.shortcut && (
                  <span className="hidden rounded-[6px] border border-[var(--sidebar-border)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--sidebar-muted)] xl:inline">
                    {search.shortcut}
                  </span>
                )}
              </button>
            )}

            {search?.kind === "filter" && !isDock && (
              <SearchInput
                value={search.value}
                onChange={search.onChange}
                placeholder={search.placeholder}
                ariaLabel={search.ariaLabel}
                className="hidden w-44 shrink-0 xl:flex"
                clearable={false}
              />
            )}

            {headerEndSlot?.({ isDock })}
          </div>
        </>
      )}
      renderVertical={({
        isDock,
        isRight,
        isFloating,
        isDrawer,
        isFloatingRightHalf,
        closeFloating,
      }) => {
        const showFull = !isDock || isFloating || isDrawer;
        const compact = !showFull;
        const canClose = isFloating || isDrawer;
        const closeMenu = () => {
          if (canClose) closeFloating();
        };

        return (
          <>
            {/* Top Leading Header (Brand or Back Action) + Collapse/Close Chrome */}
            {leadingAction && (
              <div
                className={cn(
                  "flex items-center gap-2",
                  leadingAction.kind === "brand" ? "px-1 pt-1 pb-3" : "mb-2",
                  compact ? "flex-col justify-center px-0" : "justify-between"
                )}
              >
                {leadingAction.kind === "brand" ? (
                  <div className="flex min-w-0 items-center gap-2.5">
                    {leadingAction.icon ?? <BrandMark />}
                    {showFull && (
                      <div className="min-w-0">
                        <div
                          className={cn(
                            "truncate text-[14.5px] font-semibold leading-tight tracking-tight",
                            isSidebarSurface
                              ? "text-[var(--sidebar-ink)]"
                              : "text-[var(--ink)]"
                          )}
                        >
                          {leadingAction.title}
                        </div>
                        {leadingAction.subtitle && (
                          <div
                            className={cn(
                              "truncate text-[11px]",
                              isSidebarSurface
                                ? "text-[var(--sidebar-muted)]"
                                : "text-[var(--muted)]"
                            )}
                          >
                            {leadingAction.subtitle}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      leadingAction.onClick();
                    }}
                    title={leadingAction.label}
                    className={cn(
                      "glass-pill flex cursor-pointer items-center rounded-full text-[12.5px] font-semibold text-[var(--ink)] transition-colors hover:bg-white/80",
                      compact
                        ? "h-9 w-9 justify-center p-0"
                        : "flex-1 justify-between px-3.5 py-1.5"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                      {showFull && <span>{leadingAction.label}</span>}
                    </span>
                  </button>
                )}

                {!canClose && (
                  <button
                    type="button"
                    data-no-btn-override="true"
                    onClick={onToggleSidebarMode}
                    title={isDock ? "Expand sidebar ([)" : "Collapse sidebar ([)"}
                    aria-label={isDock ? "Expand sidebar" : "Collapse sidebar"}
                    className="hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#161412] shadow-sm transition-transform hover:scale-105 lg:flex"
                  >
                    {isRight ? (
                      isDock ? (
                        <ChevronLeft
                          className="h-3.5 w-3.5"
                          data-no-icon-override="true"
                        />
                      ) : (
                        <ChevronRight
                          className="h-3.5 w-3.5"
                          data-no-icon-override="true"
                        />
                      )
                    ) : isDock ? (
                      <ChevronRight
                        className="h-3.5 w-3.5"
                        data-no-icon-override="true"
                      />
                    ) : (
                      <ChevronLeft
                        className="h-3.5 w-3.5"
                        data-no-icon-override="true"
                      />
                    )}
                  </button>
                )}

                {canClose && (
                  <div className="flex items-center gap-1">
                    {isFloating && !isDrawer && (
                      <span
                        className={cn(
                          "flex h-6 w-6 items-center justify-center rounded-full",
                          isSidebarSurface
                            ? "text-[var(--sidebar-muted)]"
                            : "text-[var(--muted)]"
                        )}
                        title="Drag circle to move anywhere"
                      >
                        <GripHorizontal className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={closeFloating}
                      aria-label="Close navigation"
                      className={cn(
                        "flex h-7 w-7 cursor-pointer items-center justify-center rounded-full",
                        isSidebarSurface
                          ? "studio-sidebar-btn-hover text-[var(--sidebar-ink)]"
                          : "glass-pill text-[var(--ink)]"
                      )}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Search Input or Command Trigger */}
            {search?.kind === "command" && (
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  search.onTrigger();
                }}
                title={search.ariaLabel ?? "Search or ask (⌘K)"}
                style={{
                  background: "var(--sidebar-search-bg)",
                  borderColor: "var(--sidebar-border)",
                }}
                className={cn(
                  "mb-3 flex cursor-pointer items-center rounded-[14px] border transition-opacity hover:opacity-90",
                  compact
                    ? "mx-auto h-10 w-10 justify-center p-0"
                    : "w-full justify-between gap-2 px-2 py-1.5"
                )}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="h-5 w-5 shrink-0 rounded-full shadow-inner"
                    style={{
                      background:
                        "radial-gradient(circle at 30% 30%, #ffe6f3 0%, #c68fff 38%, #5273ff 72%, #242147 100%)",
                    }}
                  />
                  {showFull && (
                    <span className="truncate text-[12px] text-[var(--sidebar-muted)]">
                      {search.placeholder}
                    </span>
                  )}
                </div>
                {showFull && search.shortcut && (
                  <span className="shrink-0 rounded-[7px] border border-[var(--sidebar-border)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--sidebar-muted)]">
                    {search.shortcut}
                  </span>
                )}
              </button>
            )}

            {search?.kind === "filter" &&
              (compact ? (
                <button
                  type="button"
                  onClick={search.onExpandRequest ?? onToggleSidebarMode}
                  title={search.ariaLabel ?? "Expand & search"}
                  aria-label={search.ariaLabel ?? "Expand and search"}
                  className="glass-inset mx-auto mb-2.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] hover:text-[var(--ink)]"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              ) : (
                <SearchInput
                  value={search.value}
                  onChange={search.onChange}
                  placeholder={search.placeholder}
                  ariaLabel={search.ariaLabel}
                  className="mb-2.5"
                  clearable={false}
                />
              ))}

            {/* Navigation Sections */}
            <nav
              className="flex-1 space-y-3 overflow-y-auto pr-0.5"
              aria-label={navAriaLabel}
            >
              {sections.map((section, idx) => {
                const open = isSectionOpen(section);
                return (
                  <div
                    key={section.id}
                    className={cn(
                      section.collapsible &&
                        idx > 0 &&
                        "border-t border-[var(--line)] pt-2"
                    )}
                  >
                    {section.title && showFull && (
                      section.collapsible ? (
                        <button
                          type="button"
                          onClick={() => toggleSection(section.id, open)}
                          className={cn(
                            "mb-1 flex w-full cursor-pointer items-center justify-between px-3 py-1 text-[10.5px] font-semibold tracking-[0.08em] uppercase",
                            isSidebarSurface
                              ? "text-[var(--sidebar-muted)] hover:text-[var(--sidebar-ink)]"
                              : "text-[var(--muted)] hover:text-[var(--ink)]"
                          )}
                        >
                          <span>{section.title}</span>
                          {open ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      ) : (
                        <div
                          className={cn(
                            "mb-1 px-2.5 text-[10px] font-semibold tracking-[0.08em]",
                            isSidebarSurface
                              ? "text-[var(--sidebar-muted)]"
                              : "text-[var(--muted)]"
                          )}
                        >
                          {section.title}
                        </div>
                      )
                    )}

                    {(open || compact) && section.items.length > 0 && (
                      <ul className="space-y-0.5">
                        {section.items.map((item) => (
                          <li key={item.id}>
                            {renderItemButton({
                              item,
                              compact,
                              dense: false,
                              onPicked: closeMenu,
                            })}
                          </li>
                        ))}
                      </ul>
                    )}

                    {(open || compact) &&
                      section.items.length === 0 &&
                      section.emptyText &&
                      showFull && (
                        <div className="px-3 py-4 text-center text-[12px] text-[var(--muted)]">
                          {section.emptyText}
                        </div>
                      )}
                  </div>
                );
              })}

              {totalVisibleItems === 0 &&
                search?.kind === "filter" &&
                search.emptyText &&
                showFull && (
                  <div className="px-3 py-4 text-center text-[12px] text-[var(--muted)]">
                    {search.emptyText}
                  </div>
                )}
            </nav>

            {footerSlot?.({
              showFull,
              isFloating,
              isFloatingRightHalf,
              closeMenu,
            })}
          </>
        );
      }}
    />
  );
}
