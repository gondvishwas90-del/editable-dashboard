"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useStudio } from "@/contexts/StudioContext";

export function ToastContainer() {
  const { toasts } = useStudio();

  if (toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-6 bottom-6 z-50 flex flex-col gap-2"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-2.5 rounded-[18px] border border-white/20 bg-[#1d1715]/92 px-4 py-3 text-white shadow-xl backdrop-blur-lg"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#27b880]" />
          <div className="text-[12.5px]">
            <span className="font-semibold">{toast.title}</span>
            {toast.detail && (
              <span className="ml-1.5 text-white/75">{toast.detail}</span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
