"use client";

import React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  inputClassName?: string;
  clearable?: boolean;
}

/**
 * Reusable pill search field with search icon and optional clear button.
 */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  ariaLabel,
  className,
  inputClassName,
  clearable = true,
}: SearchInputProps) {
  return (
    <div
      className={cn(
        "glass-inset flex items-center gap-2 rounded-full px-3.5 py-1.5",
        className
      )}
    >
      <Search className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel ?? placeholder}
        className={cn(
          "min-w-0 flex-1 bg-transparent text-[12.5px] text-[var(--ink)] outline-none placeholder:text-[var(--faint)]",
          inputClassName
        )}
      />
      {clearable && value && (
        <button
          type="button"
          data-no-btn-override="true"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/10 text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <X className="h-2.5 w-2.5" data-no-icon-override="true" />
        </button>
      )}
    </div>
  );
}
