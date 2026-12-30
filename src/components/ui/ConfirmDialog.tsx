"use client";

import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type ConfirmDialogVariant = "accent" | "danger" | "warning" | "success";

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmDialogVariant;
  details?: string[];
  icon?: React.ReactNode;
}

const VARIANT_META: Record<
  ConfirmDialogVariant,
  {
    orbBg: string;
    orbColor: string;
    btnBg: string;
    DefaultIcon: React.ComponentType<{ className?: string }>;
  }
> = {
  accent: {
    orbBg: "color-mix(in srgb, var(--accent) 16%, rgba(255,255,255,0.75))",
    orbColor: "var(--accent)",
    btnBg: "var(--accent)",
    DefaultIcon: Sparkles,
  },
  success: {
    orbBg: "rgba(26, 158, 92, 0.16)",
    orbColor: "#1a9e5c",
    btnBg: "#1a9e5c",
    DefaultIcon: CheckCircle2,
  },
  warning: {
    orbBg: "rgba(227, 155, 18, 0.18)",
    orbColor: "#c98308",
    btnBg: "#d98f0c",
    DefaultIcon: AlertTriangle,
  },
  danger: {
    orbBg: "rgba(224, 72, 77, 0.16)",
    orbColor: "#e0484d",
    btnBg: "#e0484d",
    DefaultIcon: Trash2,
  },
};

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "accent",
  details,
  icon,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const meta = VARIANT_META[variant];
  const DefaultIcon = meta.DefaultIcon;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/42 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={(e) => e.stopPropagation()}
        className="glass-card intro-animate relative w-full max-w-[440px] overflow-hidden border border-white/65 p-6 shadow-2xl"
        style={{
          backdropFilter: "blur(36px) saturate(1.3)",
          WebkitBackdropFilter: "blur(36px) saturate(1.3)",
        }}
      >
        {/* Top specular highlight */}
        <div
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent"
          aria-hidden="true"
        />

        <button
          type="button"
          data-no-btn-override="true"
          onClick={onClose}
          aria-label="Close confirmation dialog"
          className="glass-pill absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--muted)] transition-colors hover:bg-white hover:text-[var(--ink)]"
        >
          <X className="h-4 w-4" data-no-icon-override="true" />
        </button>

        <div className="flex items-start gap-4 pr-6">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[16px] border border-white/60 shadow-sm"
            style={{ background: meta.orbBg, color: meta.orbColor }}
          >
            {icon ?? <DefaultIcon className="h-5 w-5" data-no-icon-override="true" />}
          </div>

          <div className="min-w-0 flex-1">
            <h2
              id="confirm-dialog-title"
              className="text-[19px] font-semibold leading-snug tracking-tight text-[var(--ink)]"
            >
              {title}
            </h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--muted)]">
              {description}
            </p>
          </div>
        </div>

        {details && details.length > 0 && (
          <div className="glass-inset mt-4 rounded-[16px] p-3">
            <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-wider text-[var(--faint)]">
              Changes summary
            </div>
            <div className="flex flex-wrap gap-1.5">
              {details.map((item) => (
                <span
                  key={item}
                  className="glass-pill rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink)]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-[var(--line)] pt-4">
          <button
            type="button"
            data-no-btn-override="true"
            onClick={onClose}
            className="glass-pill cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium text-[var(--ink)] transition-colors hover:bg-white"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            data-no-btn-override="true"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={cn(
              "cursor-pointer rounded-full px-5 py-2 text-[13px] font-semibold text-white shadow-md transition-transform hover:scale-[1.02] active:scale-[0.98]"
            )}
            style={{ backgroundColor: meta.btnBg }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
