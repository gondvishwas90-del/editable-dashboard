"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface PremiumDropdownProps<T extends string> {
  options: DropdownOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: "sm" | "md";
  className?: string;
  ariaLabel?: string;
}

export function PremiumDropdown<T extends string>({
  options,
  value,
  onChange,
  size = "md",
  className,
  ariaLabel,
}: PremiumDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [menuRect, setMenuRect] = useState<{
    left: number;
    top: number;
    width: number;
    maxHeight: number;
    openUp: boolean;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const listboxId = useId();

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  const closeMenu = useCallback(() => {
    if (!open || closing) return;
    setClosing(true);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 170);
  }, [open, closing]);

  const toggleMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (open && !closing) {
      closeMenu();
    } else {
      setClosing(false);
      setOpen(true);
    }
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const syncPosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;
    const estimatedMenuHeight = Math.min(280, options.length * 38 + 14);
    const spaceBelow = vh - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow;
    const menuWidth = Math.min(vw - 24, Math.max(rect.width, 168));
    const clampedLeft = Math.max(12, Math.min(vw - menuWidth - 12, rect.right - menuWidth));
    const maxHeight = Math.max(140, Math.min(280, openUp ? spaceAbove - gap : spaceBelow - gap));
    const top = openUp
      ? Math.max(12, rect.top - Math.min(estimatedMenuHeight, maxHeight) - gap)
      : rect.bottom + gap;

    setMenuRect({
      left: clampedLeft,
      top,
      width: menuWidth,
      maxHeight,
      openUp,
    });
  }, [options.length]);

  useLayoutEffect(() => {
    if (!open) return;
    syncPosition();
  }, [open, syncPosition]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeMenu();
        triggerRef.current?.focus();
      }
    };

    const handleViewportChange = () => syncPosition();

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [open, syncPosition, closeMenu]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open && !closing}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        data-studio-dropdown="true"
        data-no-btn-override="true"
        onClick={toggleMenu}
        className={cn(
          "premium-dropdown-trigger inline-flex cursor-pointer items-center justify-between gap-3 rounded-[13px] border text-left font-medium text-[var(--ink)] transition-all duration-200 active:scale-[0.98]",
          size === "sm"
            ? "min-w-[128px] px-3 py-2 text-[12.5px] sm:min-w-[164px] sm:px-3.5"
            : "min-w-[140px] px-3.5 py-2 text-[13px] sm:min-w-[184px] sm:px-4",
          open && !closing && "ring-2 ring-[var(--accent)]/25 border-[var(--accent)]",
          className
        )}
      >
        <span className="truncate">{selectedOption?.label ?? value}</span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-[var(--muted)] transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]",
            open && !closing && "rotate-180 text-[var(--accent)]"
          )}
        />
      </button>

      {open &&
        menuRect &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            className={cn(
              "premium-dropdown-menu studio-modal fixed z-[90] overflow-y-auto rounded-[16px] p-1.5 transition-[opacity,transform] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)]",
              closing
                ? menuRect.openUp
                  ? "pointer-events-none translate-y-1.5 scale-95 opacity-0"
                  : "pointer-events-none -translate-y-1.5 scale-95 opacity-0"
                : menuRect.openUp
                  ? "premium-dropdown-animate-up"
                  : "premium-dropdown-animate"
            )}
            style={{
              left: menuRect.left,
              top: menuRect.top,
              width: menuRect.width,
              maxHeight: menuRect.maxHeight,
            }}
          >
            {options.map((opt, idx) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  data-no-btn-override="true"
                  data-no-text-override="true"
                  onClick={() => {
                    onChange(opt.value);
                    closeMenu();
                  }}
                  className={cn(
                    "premium-dropdown-option flex w-full cursor-pointer items-center justify-between gap-2 rounded-[11px] px-3 py-2 text-left text-[12.5px] transition-all duration-150 hover:translate-x-0.5",
                    active
                      ? "font-semibold text-[var(--ink)]"
                      : "font-medium text-[var(--ink-2)] hover:bg-black/5"
                  )}
                  style={{
                    animationDelay: `${Math.min(idx * 24, 140)}ms`,
                    ...(active
                      ? {
                          backgroundColor:
                            "color-mix(in srgb, var(--accent) 14%, transparent)",
                        }
                      : {}),
                  }}
                >
                  <span className="truncate">{opt.label}</span>
                  {active && (
                    <span
                      className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-200"
                      style={{ backgroundColor: "var(--accent)" }}
                    >
                      <Check className="h-2.5 w-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}
