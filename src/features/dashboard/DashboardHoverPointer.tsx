"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useStudio } from "@/contexts/StudioContext";

function resolveHoveredLabel(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null;

  // 1. Explicit semantic label anywhere on element or ancestor
  const namedEl = target.closest<HTMLElement>("[data-hover-name]");
  if (namedEl?.dataset.hoverName) {
    return namedEl.dataset.hoverName;
  }

  // 2. Interactive controls (buttons, tabs, selects, inputs) inside Dashboard
  const interactive = target.closest<HTMLElement>(
    'button, [role="button"], [role="tab"], select, input, a'
  );
  if (interactive) {
    const ariaOrTitle =
      interactive.getAttribute("aria-label") ||
      interactive.getAttribute("title") ||
      interactive.dataset.hoverTitle;
    if (ariaOrTitle) return ariaOrTitle;

    const cleanText = interactive.textContent?.replace(/\s+/g, " ").trim();
    if (cleanText && cleanText.length <= 42) {
      return cleanText;
    }
  }

  // 3. Nearest Dashboard card / section / header
  const section = target.closest<HTMLElement>("section, article, header");
  if (section) {
    if (section.dataset.hoverName) return section.dataset.hoverName;
    const heading = section.querySelector<HTMLElement>("h1, h2, h3");
    const headingText = heading?.textContent?.replace(/\s+/g, " ").trim();
    if (headingText && headingText.length <= 48) {
      return headingText;
    }
  }

  return null;
}

export function DashboardHoverPointer() {
  const { activeNav, settings } = useStudio();
  const enabled =
    activeNav === "dashboard" &&
    (settings.dashboardCustomization.showHoverLabels ?? true);

  const [label, setLabel] = useState<string | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const currentLabelRef = useRef<string | null>(null);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const positionPill = useCallback((clientX: number, clientY: number) => {
    const el = pillRef.current;
    if (!el) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = el.getBoundingClientRect();
    const pillW = rect.width || 160;
    const pillH = rect.height || 30;
    const offsetX = 14;
    const offsetY = 18;
    const x = Math.min(vw - pillW - 10, Math.max(8, clientX + offsetX));
    const y =
      clientY + offsetY + pillH > vh - 8
        ? Math.max(8, clientY - pillH - 12)
        : clientY + offsetY;
    el.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }, []);

  useLayoutEffect(() => {
    if (label) {
      positionPill(lastPointerRef.current.x, lastPointerRef.current.y);
    }
  }, [label, positionPill]);

  useEffect(() => {
    if (!enabled) {
      currentLabelRef.current = null;
      return;
    }

    const handleMove = (e: PointerEvent | MouseEvent) => {
      if ("pointerType" in e && e.pointerType === "touch") return;
      const targetEl = e.target instanceof Element ? e.target : null;
      if (!targetEl || !targetEl.closest("main.studio-stage")) {
        if (currentLabelRef.current !== null) {
          currentLabelRef.current = null;
          setLabel(null);
        }
        return;
      }

      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      const resolved = resolveHoveredLabel(e.target);
      if (resolved !== currentLabelRef.current) {
        currentLabelRef.current = resolved;
        setLabel(resolved);
      }
      positionPill(e.clientX, e.clientY);
    };

    const handleClear = () => {
      currentLabelRef.current = null;
      setLabel(null);
    };

    document.addEventListener("pointermove", handleMove, true);
    document.addEventListener("mousemove", handleMove, true);
    document.addEventListener("mouseleave", handleClear);
    window.addEventListener("scroll", handleClear, true);

    return () => {
      document.removeEventListener("pointermove", handleMove, true);
      document.removeEventListener("mousemove", handleMove, true);
      document.removeEventListener("mouseleave", handleClear);
      window.removeEventListener("scroll", handleClear, true);
    };
  }, [enabled, positionPill]);

  if (!enabled || !label || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      ref={pillRef}
      aria-hidden="true"
      className="studio-tooltip pointer-events-none fixed top-0 left-0 z-[95] flex items-center gap-2 rounded-full px-3 py-1.5 text-[11.5px] font-semibold shadow-xl backdrop-blur-md transition-opacity duration-100"
      style={{ willChange: "transform" }}
    >
      <span
        className="h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: "var(--accent)" }}
      />
      <span className="max-w-[260px] truncate">{label}</span>
    </div>,
    document.body
  );
}
