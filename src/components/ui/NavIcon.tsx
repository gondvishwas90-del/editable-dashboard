import React from "react";
import {
  Activity,
  BarChart3,
  Briefcase,
  Calendar,
  FolderKanban,
  Home,
  Inbox,
  Palette,
  ReceiptText,
  Settings,
  Users,
  Video,
} from "lucide-react";
import type { NavItemId } from "@/types/dashboard";

export const NAV_ICONS: Record<
  NavItemId,
  React.ComponentType<{ className?: string }>
> = {
  dashboard: Home,
  analytics: BarChart3,
  projects: FolderKanban,
  clients: Briefcase,
  invoices: ReceiptText,
  team: Users,
  schedule: Calendar,
  inbox: Inbox,
  media: Video,
  activity: Activity,
  themes: Palette,
  settings: Settings,
};

export function NavIcon({
  id,
  className = "h-4 w-4 shrink-0",
}: {
  id: NavItemId;
  className?: string;
}) {
  const Icon = NAV_ICONS[id];
  return <Icon className={className} />;
}
