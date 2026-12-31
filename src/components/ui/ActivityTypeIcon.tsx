import React from "react";
import {
  Bell,
  Check,
  Clock,
  MessageSquare,
  Star,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type ActivityBadgeType =
  | "comment"
  | "upload"
  | "star"
  | "check"
  | "clock"
  | "alert";

export function ActivityTypeIcon({
  type,
  bgColor,
  className,
}: {
  type: ActivityBadgeType;
  bgColor: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px]",
        className
      )}
      style={{ background: bgColor }}
    >
      {type === "comment" && (
        <MessageSquare className="h-3.5 w-3.5 text-[#5b6f8f]" />
      )}
      {type === "upload" && (
        <Upload className="h-3.5 w-3.5 text-[#7b55e8]" />
      )}
      {type === "star" && <Star className="h-3.5 w-3.5 text-[#e39b12]" />}
      {type === "check" && <Check className="h-3.5 w-3.5 text-[#1a9e5c]" />}
      {type === "clock" && (
        <Clock className="h-3.5 w-3.5 text-[var(--accent)]" />
      )}
      {type === "alert" && <Bell className="h-3.5 w-3.5 text-[#3d84f5]" />}
    </span>
  );
}
