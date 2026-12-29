"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { ACCENT_THEMES } from "@/config/themes";
import {
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_TIME_LOGS,
} from "@/constants/dashboard-data";
import { useLiveTimer } from "@/hooks/useLiveTimer";
import type {
  AccentId,
  InvoiceItem,
  NavItemId,
  NotificationFilter,
  NotificationItem,
  RevenueTimeframe,
  SidebarPosition,
  StudioSettings,
  TimeLogEntry,
  ToastMessage,
} from "@/types/dashboard";
import { formatCompactDuration } from "@/utils/formatters";

interface StudioContextValue {
  activeNav: NavItemId;
  setActiveNav: (id: NavItemId) => void;
  settings: StudioSettings;
  setAccentId: (id: AccentId) => void;
  setGlassFrost: (frost: number) => void;
  setSidebarFrost: (frost: number) => void;
  setCardFrost: (frost: number) => void;
  setBackgroundImage: (url: string) => void;
  setReduceMotion: (reduce: boolean) => void;
  setSidebarMode: (mode: "open" | "dock") => void;
  setSidebarPosition: (position: SidebarPosition) => void;
  toggleSidebarMode: () => void;
  updateProfile: (patch: Partial<StudioSettings["profile"]>) => void;
  introKey: number;
  replayIntro: () => void;
  // Interactive popovers & modals
  commandOpen: boolean;
  setCommandOpen: React.Dispatch<React.SetStateAction<boolean>>;
  notificationsPopoverOpen: boolean;
  setNotificationsPopoverOpen: React.Dispatch<React.SetStateAction<boolean>>;
  accountMenuOpen: boolean;
  setAccountMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  // Dashboard widget states
  revenueTimeframe: RevenueTimeframe;
  setRevenueTimeframe: (tf: RevenueTimeframe) => void;
  projectSort: "due" | "progress";
  setProjectSort: (sort: "due" | "progress") => void;
  tasksView: "weekly" | "monthly";
  setTasksView: (view: "weekly" | "monthly") => void;
  notificationFilter: NotificationFilter;
  setNotificationFilter: (f: NotificationFilter) => void;
  notifications: NotificationItem[];
  unreadCount: number;
  dismissNotification: (id: string) => void;
  markAllNotificationsRead: () => void;
  invoices: InvoiceItem[];
  markInvoicePaid: (id: string) => void;
  upNextDismissed: boolean;
  dismissUpNext: () => void;
  // Timer
  timerRunning: boolean;
  timerSeconds: number;
  selectedTimerProject: string;
  setSelectedTimerProject: (project: string) => void;
  toggleTimer: () => void;
  timeLogs: TimeLogEntry[];
  // Toasts
  toasts: ToastMessage[];
  pushToast: (title: string, detail?: string) => void;
}

const DEFAULT_SETTINGS: StudioSettings = {
  accentId: "coral",
  glassFrost: 85,
  sidebarFrost: 85,
  cardFrost: 85,
  backgroundImage: "/images/room-backdrop.jpg",
  reduceMotion: false,
  sidebarMode: "open",
  sidebarPosition: "left",
  profile: {
    displayName: "Code XR",
    email: "hello@codexr.studio",
    role: "Owner",
    avatarInitials: "CX",
    avatarColor: "#d8c7ba",
  },
};

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [activeNav, setActiveNavState] = useState<NavItemId>("dashboard");
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const [introKey, setIntroKey] = useState(0);

  const [commandOpen, setCommandOpen] = useState(false);
  const [notificationsPopoverOpen, setNotificationsPopoverOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const [revenueTimeframe, setRevenueTimeframe] = useState<RevenueTimeframe>("6m");
  const [projectSort, setProjectSort] = useState<"due" | "progress">("due");
  const [tasksView, setTasksView] = useState<"weekly" | "monthly">("weekly");
  const [notificationFilter, setNotificationFilter] = useState<NotificationFilter>("all");
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [invoices, setInvoices] = useState<InvoiceItem[]>(INITIAL_INVOICES);
  const [upNextDismissed, setUpNextDismissed] = useState(false);

  const [selectedTimerProject, setSelectedTimerProject] = useState("Lumen dashboard redesign");
  const [timeLogs, setTimeLogs] = useState<TimeLogEntry[]>(INITIAL_TIME_LOGS);
  const timer = useLiveTimer();

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((title: string, detail?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, detail }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const setActiveNav = useCallback((id: NavItemId) => {
    setActiveNavState(id);
    setNotificationsPopoverOpen(false);
    setAccountMenuOpen(false);
    setCommandOpen(false);
  }, []);

  const setAccentId = useCallback((accentId: AccentId) => {
    setSettings((prev) => ({ ...prev, accentId }));
  }, []);

  const setGlassFrost = useCallback((glassFrost: number) => {
    setSettings((prev) => ({
      ...prev,
      glassFrost: Math.max(0, Math.min(100, glassFrost)),
    }));
  }, []);

  const setSidebarFrost = useCallback((sidebarFrost: number) => {
    setSettings((prev) => ({
      ...prev,
      sidebarFrost: Math.max(0, Math.min(100, sidebarFrost)),
    }));
  }, []);

  const setCardFrost = useCallback((cardFrost: number) => {
    setSettings((prev) => ({
      ...prev,
      cardFrost: Math.max(0, Math.min(100, cardFrost)),
    }));
  }, []);

  const setBackgroundImage = useCallback((backgroundImage: string) => {
    setSettings((prev) => ({ ...prev, backgroundImage }));
  }, []);

  const setReduceMotion = useCallback((reduceMotion: boolean) => {
    setSettings((prev) => ({ ...prev, reduceMotion }));
  }, []);

  const setSidebarMode = useCallback((sidebarMode: "open" | "dock") => {
    setSettings((prev) => ({ ...prev, sidebarMode }));
  }, []);

  const setSidebarPosition = useCallback((sidebarPosition: SidebarPosition) => {
    setSettings((prev) => ({ ...prev, sidebarPosition }));
  }, []);

  const toggleSidebarMode = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      sidebarMode: prev.sidebarMode === "open" ? "dock" : "open",
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<StudioSettings["profile"]>) => {
    setSettings((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const replayIntro = useCallback(() => {
    setIntroKey((k) => k + 1);
    setActiveNavState("dashboard");
    pushToast("Intro animation replayed", "Dashboard cards re-assembled.");
  }, [pushToast]);

  const dismissNotification = useCallback(
    (id: string) => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      pushToast("Notification marked as read");
    },
    [pushToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    setNotificationsPopoverOpen(false);
    pushToast("All notifications marked as read");
  }, [pushToast]);

  const markInvoicePaid = useCallback(
    (id: string) => {
      const target = invoices.find((inv) => inv.id === id);
      setInvoices((prev) => prev.map((inv) => (inv.id === id ? { ...inv, paid: true } : inv)));
      if (target) {
        pushToast(
          "Payment received",
          `${target.client} paid ${target.invoiceNumber} · $${target.amount.toLocaleString()}`
        );
      }
    },
    [invoices, pushToast]
  );

  const dismissUpNext = useCallback(() => {
    setUpNextDismissed(true);
    pushToast("Meeting skipped", "Removed from Up next for today.");
  }, [pushToast]);

  const toggleTimer = useCallback(() => {
    if (timer.running) {
      const elapsed = timer.stop();
      const firstName = settings.profile.displayName.split(" ")[0] || "Code";
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")}`;
      const newLog: TimeLogEntry = {
        id: `log-${Date.now()}`,
        project: selectedTimerProject,
        person: firstName,
        time: timeStr,
        duration: formatCompactDuration(elapsed),
        avatarId: "owner",
      };
      setTimeLogs((prev) => [newLog, ...prev.slice(0, 3)]);
      pushToast("Time logged", `${newLog.duration} added to ${selectedTimerProject}`);
    } else {
      timer.start();
      pushToast("Timer started", selectedTimerProject);
    }
  }, [timer, selectedTimerProject, settings.profile.displayName, pushToast]);

  const unreadCount = useMemo(() => {
    const baseExtra = 8; // matches "12 unread" when 4 visible cards are unread
    const activeUnread = notifications.filter((n) => n.unread).length;
    return activeUnread === 0 ? 0 : activeUnread + baseExtra;
  }, [notifications]);

  // Apply live CSS variables for accent color, frost blur, and reduce motion
  useEffect(() => {
    const theme = ACCENT_THEMES[settings.accentId];
    const root = document.documentElement;
    const frostRatio = settings.glassFrost / 100;
    const sidebarRatio = settings.sidebarFrost / 100;
    const cardRatio = settings.cardFrost / 100;
    const blurPx = Math.round(frostRatio * 44);
    const sidebarBlurPx = Math.round(sidebarRatio * 40);
    const cardBlurPx = Math.round(cardRatio * 28);
    const stageAlpha = (0.1 + frostRatio * 0.24).toFixed(3);
    const cardAlphaTop = (0.14 + cardRatio * 0.64).toFixed(3);
    const cardAlphaBot = (0.06 + cardRatio * 0.4).toFixed(3);
    const insetAlpha = (0.12 + cardRatio * 0.38).toFixed(3);
    const sidebarTintTop = `${Math.round(12 + sidebarRatio * 50)}%`;
    const sidebarTintBot = `${Math.round(10 + sidebarRatio * 44)}%`;

    root.style.setProperty("--accent", theme.accent);
    root.style.setProperty("--accent-2", theme.accent2);
    root.style.setProperty("--accent-deep", theme.accentDeep);
    root.style.setProperty("--chrome-tint", theme.chromeTint);
    root.style.setProperty("--card-tint", theme.cardTint);
    root.style.setProperty("--hero-start", theme.heroStart);
    root.style.setProperty("--hero-end", theme.heroEnd);
    root.style.setProperty("--pro-start", theme.proStart);
    root.style.setProperty("--pro-end", theme.proEnd);
    root.style.setProperty("--glass-blur", `${blurPx}px`);
    root.style.setProperty("--sidebar-blur", `${sidebarBlurPx}px`);
    root.style.setProperty("--card-blur", `${cardBlurPx}px`);
    root.style.setProperty("--stage-alpha", stageAlpha);
    root.style.setProperty("--card-alpha-top", cardAlphaTop);
    root.style.setProperty("--card-alpha-bot", cardAlphaBot);
    root.style.setProperty("--inset-alpha", insetAlpha);
    root.style.setProperty("--sidebar-tint-top", sidebarTintTop);
    root.style.setProperty("--sidebar-tint-bot", sidebarTintBot);
    root.dataset.reduceMotion = settings.reduceMotion ? "true" : "false";
  }, [
    settings.accentId,
    settings.glassFrost,
    settings.sidebarFrost,
    settings.cardFrost,
    settings.reduceMotion,
  ]);

  const value = useMemo<StudioContextValue>(
    () => ({
      activeNav,
      setActiveNav,
      settings,
      setAccentId,
      setGlassFrost,
      setSidebarFrost,
      setCardFrost,
      setBackgroundImage,
      setReduceMotion,
      setSidebarMode,
      setSidebarPosition,
      toggleSidebarMode,
      updateProfile,
      introKey,
      replayIntro,
      commandOpen,
      setCommandOpen,
      notificationsPopoverOpen,
      setNotificationsPopoverOpen,
      accountMenuOpen,
      setAccountMenuOpen,
      revenueTimeframe,
      setRevenueTimeframe,
      projectSort,
      setProjectSort,
      tasksView,
      setTasksView,
      notificationFilter,
      setNotificationFilter,
      notifications,
      unreadCount,
      dismissNotification,
      markAllNotificationsRead,
      invoices,
      markInvoicePaid,
      upNextDismissed,
      dismissUpNext,
      timerRunning: timer.running,
      timerSeconds: timer.seconds,
      selectedTimerProject,
      setSelectedTimerProject,
      toggleTimer,
      timeLogs,
      toasts,
      pushToast,
    }),
    [
      activeNav,
      setActiveNav,
      settings,
      setAccentId,
      setGlassFrost,
      setSidebarFrost,
      setCardFrost,
      setBackgroundImage,
      setReduceMotion,
      setSidebarMode,
      setSidebarPosition,
      toggleSidebarMode,
      updateProfile,
      introKey,
      replayIntro,
      commandOpen,
      notificationsPopoverOpen,
      accountMenuOpen,
      revenueTimeframe,
      projectSort,
      tasksView,
      notificationFilter,
      notifications,
      unreadCount,
      dismissNotification,
      markAllNotificationsRead,
      invoices,
      markInvoicePaid,
      upNextDismissed,
      dismissUpNext,
      timer.running,
      timer.seconds,
      selectedTimerProject,
      toggleTimer,
      timeLogs,
      toasts,
      pushToast,
    ]
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error("useStudio must be used inside StudioProvider");
  return ctx;
}
