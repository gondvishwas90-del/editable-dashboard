import type { NavSection } from "@/types/dashboard";

export const SIDEBAR_SECTIONS: NavSection[] = [
  {
    title: "MAIN",
    items: [
      { id: "dashboard", label: "Dashboard" },
      { id: "analytics", label: "Analytics" },
      { id: "projects", label: "Projects" },
    ],
  },
  {
    title: "BUSINESS",
    items: [
      { id: "clients", label: "Clients" },
      { id: "invoices", label: "Invoices" },
    ],
  },
  {
    title: "TEAM",
    items: [
      { id: "team", label: "Team" },
      { id: "schedule", label: "Schedule" },
      { id: "inbox", label: "Inbox", badge: 3, badgeTone: "amber" },
    ],
  },
  {
    title: "WORKSPACE",
    items: [
      { id: "media", label: "Media" },
      { id: "activity", label: "Activity" },
      { id: "themes", label: "Themes" },
      { id: "settings", label: "Settings" },
    ],
  },
];

export const SEARCH_PLACEHOLDERS = [
  "Search or ask",
  "Find an invoice...",
  "Start the timer...",
  "Open the Lumen...",
  "What is overdue?",
];
