"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

export interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  alignTop?: boolean;
  zIndexClass?: string;
  backdropClassName?: string;
  panelClassName?: string;
  panelStyle?: React.CSSProperties;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  showSpecular?: boolean;
  closeOnEscape?: boolean;
}

/**
 * Reusable portal modal shell with backdrop blur, click-outside close, and Escape dismissal.
 */
export function ModalShell({
  open,
  onClose,
  children,
  maxWidthClass = "max-w-[540px]",
  alignTop = false,
  zIndexClass = "z-50",
  backdropClassName = "bg-black/35 backdrop-blur-xs",
  panelClassName = "glass-card border border-white/60 p-6 shadow-2xl",
  panelStyle,
  ariaLabel,
  ariaLabelledBy,
  showSpecular = false,
  closeOnEscape = true,
}: ModalShellProps) {
  useEffect(() => {
    if (!open || !closeOnEscape) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, closeOnEscape, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 flex justify-center p-3 sm:p-4",
        alignTop ? "items-start px-3 pt-6 sm:px-4 sm:pt-20" : "items-center",
        zIndexClass,
        backdropClassName
      )}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        onClick={(e) => e.stopPropagation()}
        style={panelStyle}
        className={cn(
          "relative max-h-[calc(100dvh-24px)] w-full overflow-hidden",
          maxWidthClass,
          panelClassName
        )}
      >
        {showSpecular && (
          <div
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
            aria-hidden="true"
          />
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}
