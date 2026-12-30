"use client";

import React from "react";
import { TEAM_AVATARS } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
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
  const { settings } = useStudio();
  const avatar = TEAM_AVATARS[avatarId] ?? TEAM_AVATARS.owner;
  const resolvedId = VALID_AVATARS.has(avatarId) ? avatarId : "owner";

  const isOwner = avatarId === "owner";
  const ownerRemoved = isOwner && settings.profile.avatarUrl === "removed";
  const customSrc =
    isOwner && settings.profile.avatarUrl && !ownerRemoved
      ? settings.profile.avatarUrl
      : `/images/avatars/${resolvedId}.jpg`;

  const displayTitle = isOwner
    ? settings.profile.displayName || avatar.name
    : avatar.name;
  const initials = isOwner
    ? (settings.profile.displayName || "CX")
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : avatar.initials;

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
      title={displayTitle}
    >
      <span
        className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[1.5px] border-white/90 text-[11px] font-bold"
        style={{ background: avatar.bg, color: avatar.fg }}
      >
        {ownerRemoved ? (
          <span>{initials}</span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={customSrc}
            alt={displayTitle}
            className="h-full w-full object-cover"
          />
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
