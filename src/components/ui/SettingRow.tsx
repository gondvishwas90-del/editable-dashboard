import React from "react";
import { cn } from "@/lib/cn";

export interface SettingRowProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  wrapControls?: boolean;
}

/**
 * Reusable label + description + control row for Settings cards.
 */
export function SettingRow({
  title,
  description,
  children,
  className,
  wrapControls = true,
}: SettingRowProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-4",
        wrapControls && "flex-wrap",
        className
      )}
    >
      <div className="min-w-0">
        <div className="text-[14px] font-semibold text-[var(--ink)]">
          {title}
        </div>
        {description && (
          <div className="mt-0.5 text-[12px] text-[var(--muted)]">
            {description}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
