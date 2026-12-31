"use client";

import React from "react";
import { TEAM_AVATARS } from "@/constants/dashboard-data";
import { useStudio } from "@/contexts/StudioContext";
import { AvatarBadge } from "@/components/ui/AvatarBadge";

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

export interface StudioAvatarProps {
  avatarId: string;
  size?: number;
  online?: boolean;
  className?: string;
  ringColor?: string;
}

/**
 * Workspace-connected adapter around `<AvatarBadge>` resolving `TEAM_AVATARS` and owner profile.
 */
export function StudioAvatar({
  avatarId,
  size = 32,
  online,
  className,
  ringColor,
}: StudioAvatarProps) {
  const { settings } = useStudio();
  const avatar = TEAM_AVATARS[avatarId] ?? TEAM_AVATARS.owner;
  const resolvedId = VALID_AVATARS.has(avatarId) ? avatarId : "owner";

  const isOwner = avatarId === "owner";
  const ownerRemoved = isOwner && settings.profile.avatarUrl === "removed";
  const customSrc = ownerRemoved
    ? null
    : isOwner && settings.profile.avatarUrl
      ? settings.profile.avatarUrl
      : `/images/avatars/${resolvedId}.jpg`;

  const displayName = isOwner
    ? settings.profile.displayName || avatar.name
    : avatar.name;
  const initials = isOwner
    ? (settings.profile.displayName || "CX")
        .split(" ")
        .filter(Boolean)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : avatar.initials;

  return (
    <AvatarBadge
      name={displayName}
      src={customSrc}
      initials={initials}
      bg={avatar.bg}
      fg={avatar.fg}
      size={size}
      online={online}
      className={className}
      ringColor={ringColor}
    />
  );
}
