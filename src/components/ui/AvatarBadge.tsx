import React from "react";
import { TEAM_AVATARS } from "@/constants/dashboard-data";
import { cn } from "@/lib/cn";

interface AvatarBadgeProps {
  avatarId: string;
  size?: number;
  online?: boolean;
  className?: string;
  ringColor?: string;
}

const VALID_AVATARS = new Set([
  "owner",
  "sophia",
  "ava",
  "noah",
  "mia",
  "daniel",
  "alex",
  "emma",
]);

export function AvatarBadge({
  avatarId,
  size = 32,
  online,
  className,
  ringColor,
}: AvatarBadgeProps) {
  const avatar = TEAM_AVATARS[avatarId] ?? TEAM_AVATARS.owner;
  const resolvedId = VALID_AVATARS.has(avatarId) ? avatarId : "owner";

  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center rounded-full", className)}
      style={{
        width: size,
        height: size,
        boxShadow: ringColor
          ? `0 0 0 2px ${ringColor}, 0 4px 12px rgba(24,14,10,0.2)`
          : "0 2px 8px rgba(24,14,10,0.16)",
      }}
      title={avatar.name}
    >
      <span
        className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[1.5px] border-white/90"
        style={{ background: avatar.bg }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/images/avatars/${resolvedId}.jpg`}
          alt={avatar.name}
          className="h-full w-full object-cover"
        />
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
