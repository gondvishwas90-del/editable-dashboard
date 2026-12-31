import React from "react";
import { cn } from "@/lib/cn";

export interface AvatarBadgeProps {
  /** Display name used for alt/title attributes. */
  name: string;
  /** Image URL; when omitted or null, initials are rendered instead. */
  src?: string | null;
  /** Fallback 1-2 letter initials when no image URL is provided. */
  initials?: string;
  /** Background color behind initials. */
  bg?: string;
  /** Foreground text color for initials. */
  fg?: string;
  size?: number;
  online?: boolean;
  className?: string;
  ringColor?: string;
}

/**
 * Pure, reusable circular user avatar with optional image fallback and online dot.
 */
export function AvatarBadge({
  name,
  src,
  initials,
  bg = "#eb5f42",
  fg = "#ffffff",
  size = 32,
  online,
  className,
  ringColor,
}: AvatarBadgeProps) {
  const computedInitials =
    initials ||
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() ||
    "?";

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full",
        className
      )}
      style={{
        width: size,
        height: size,
        boxShadow: ringColor
          ? `0 0 0 2px ${ringColor}, 0 4px 12px rgba(24,14,10,0.2)`
          : "0 2px 8px rgba(24,14,10,0.16)",
      }}
      title={name}
    >
      <span
        className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[1.5px] border-white/90 text-[11px] font-bold"
        style={{ background: bg, color: fg }}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>{computedInitials}</span>
        )}
      </span>
      {online && (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#1a9e5c] shadow-xs"
          aria-label="Online"
        />
      )}
    </span>
  );
}
