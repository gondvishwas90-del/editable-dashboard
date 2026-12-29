"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ACCENT_THEMES, UI_THEME_MAP } from "@/config/themes";
import {
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_TIME_LOGS,
} from "@/constants/dashboard-data";
import { useLiveTimer } from "@/hooks/useLiveTimer";
import type {
  AccentId,
  FloatingPosition,
  InvoiceItem,
  NavItemId,
  NotificationFilter,
  NotificationItem,
  RevenueTimeframe,
  SettingsCategoryId,
  SidebarPosition,
  StudioSettings,
  TimeLogEntry,
  ToastMessage,
  UiThemeId,
  WidgetDockSettings,
} from "@/types/dashboard";
import { formatCompactDuration } from "@/utils/formatters";

interface StudioContextValue {
  activeNav: NavItemId;
  setActiveNav: (id: NavItemId) => void;
  activeSettingsCategory: SettingsCategoryId;
  setActiveSettingsCategory: (cat: SettingsCategoryId) => void;
  settings: StudioSettings;
  updateSettings: (patch: Partial<StudioSettings>) => void;
  resetSettings: () => void;
  resetAppearance: () => void;
  resetTheme: () => void;
  setAccentId: (id: AccentId) => void;
  setUiTheme: (theme: UiThemeId) => void;
  setGlassFrost: (frost: number) => void;
  setSidebarFrost: (frost: number) => void;
  setCardFrost: (frost: number) => void;
  setBackgroundCardColor: (color: string) => void;
  setBackgroundCardDensity: (density: number) => void;
  setCardColor: (color: string) => void;
  setCardDensity: (density: number) => void;
  setButtonColor: (color: string) => void;
  setButtonDensity: (density: number) => void;
  setIconColor: (color: string) => void;
  setIconDensity: (density: number) => void;
  setTextColor: (color: string) => void;
  setTextDensity: (density: number) => void;
  setBackgroundImage: (url: string) => void;
  setReduceMotion: (reduce: boolean) => void;
  setSidebarMode: (mode: "open" | "dock") => void;
  setSidebarPosition: (position: SidebarPosition) => void;
  setFloatingPosition: (pos: FloatingPosition) => void;
  updateWidgetDock: (patch: Partial<WidgetDockSettings>) => void;
  addWidgetApp: (id: NavItemId) => void;
  removeWidgetApp: (id: NavItemId) => void;
  resetWidgetDock: () => void;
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

const STORAGE_KEY = "codexr-studio-settings-v1";

function getContrastInk(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.64 ? "#161412" : "#ffffff";
}

export const DEFAULT_SETTINGS: StudioSettings = {
  accentId: "coral",
  uiTheme: "glassmorphism",
  glassFrost: 85,
  sidebarFrost: 85,
  cardFrost: 85,
  backgroundCardColor: "",
  backgroundCardDensity: 85,
  cardColor: "",
  cardDensity: 85,
  buttonColor: "",
  buttonDensity: 100,
  iconColor: "",
  iconDensity: 100,
  textColor: "",
  textDensity: 100,
  surfaceContrast: "balanced",
  backgroundImage: "/images/room-backdrop.jpg",
  backdropBrightness: 95,
  backdropTone: "warm",
  reduceMotion: false,
  highContrast: false,
  enhancedFocus: false,
  sidebarMode: "open",
  sidebarPosition: "left",
  floatingPosition: { x: 24, y: -1 },
  widgetDock: {
    visible: true,
    collapsed: false,
    displayMode: "icons",
    showLiveWidget: true,
    color: "",
    density: 82,
    apps: ["dashboard", "inbox", "schedule", "projects", "analytics", "invoices", "team"],
    position: { x: -1, y: -1 },
  },
  gridGap: "standard",
  containerWidth: "standard",
  bodyFont: "inter",
  serifAccent: "instrument",
  baseFontSize: 14,
  tabularNumbers: true,
  cardRadius: 30,
  borderVisibility: "standard",
  cardElevation: "soft",
  chartStyle: "striped",
  currency: "USD",
  dateFormat: "mdy",
  timeFormat: "24h",
  weekStart: "monday",
  profile: {
    displayName: "Code XR",
    workspaceName: "Studio workspace",
    email: "hello@codexr.studio",
    role: "Owner",
    greetingPrefix: "Good afternoon",
    avatarInitials: "CX",
    avatarColor: "#d8c7ba",
  },
};

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [activeNav, setActiveNavState] = useState<NavItemId>("dashboard");
  const [activeSettingsCategory, setActiveSettingsCategory] =
    useState<SettingsCategoryId>("profile");
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const hydratedRef = useRef(false);
  const [introKey, setIntroKey] = useState(0);

  // Hydrate persisted settings cleanly after initial mount
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StudioSettings>;
          setSettings((prev) => ({
            ...prev,
            ...parsed,
            widgetDock: {
              ...prev.widgetDock,
              ...(parsed.widgetDock ?? {}),
              collapsed: false,
            },
            profile: {
              ...prev.profile,
              ...(parsed.profile ?? {}),
            },
          }));
        }
      } catch {
        // ignore invalid storage
      }
      hydratedRef.current = true;
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore storage quota exceeded
    }
  }, [settings]);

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

  const updateSettings = useCallback((patch: Partial<StudioSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    pushToast("Settings reset", "All studio preferences restored to defaults.");
  }, [pushToast]);

  const resetAppearance = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      accentId: DEFAULT_SETTINGS.accentId,
      uiTheme: DEFAULT_SETTINGS.uiTheme,
      glassFrost: DEFAULT_SETTINGS.glassFrost,
      sidebarFrost: DEFAULT_SETTINGS.sidebarFrost,
      cardFrost: DEFAULT_SETTINGS.cardFrost,
      backgroundCardColor: DEFAULT_SETTINGS.backgroundCardColor,
      backgroundCardDensity: DEFAULT_SETTINGS.backgroundCardDensity,
      cardColor: DEFAULT_SETTINGS.cardColor,
      cardDensity: DEFAULT_SETTINGS.cardDensity,
      buttonColor: DEFAULT_SETTINGS.buttonColor,
      buttonDensity: DEFAULT_SETTINGS.buttonDensity,
      iconColor: DEFAULT_SETTINGS.iconColor,
      iconDensity: DEFAULT_SETTINGS.iconDensity,
      textColor: DEFAULT_SETTINGS.textColor,
      textDensity: DEFAULT_SETTINGS.textDensity,
      backgroundImage: DEFAULT_SETTINGS.backgroundImage,
    }));
    pushToast("Appearance reset", "Colours, frost, theme and background restored.");
  }, [pushToast]);

  const resetTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      uiTheme: DEFAULT_SETTINGS.uiTheme,
      accentId: DEFAULT_SETTINGS.accentId,
    }));
    pushToast("Theme reset", "Restored Glassmorphism theme and Coral accent.");
  }, [pushToast]);

  const setAccentId = useCallback((accentId: AccentId) => {
    setSettings((prev) => ({ ...prev, accentId }));
  }, []);

  const setUiTheme = useCallback((uiTheme: UiThemeId) => {
    setSettings((prev) => ({ ...prev, uiTheme }));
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

  const setBackgroundCardColor = useCallback((backgroundCardColor: string) => {
    setSettings((prev) => ({ ...prev, backgroundCardColor }));
  }, []);

  const setBackgroundCardDensity = useCallback((backgroundCardDensity: number) => {
    setSettings((prev) => ({
      ...prev,
      backgroundCardDensity: Math.max(0, Math.min(100, backgroundCardDensity)),
    }));
  }, []);

  const setCardColor = useCallback((cardColor: string) => {
    setSettings((prev) => ({ ...prev, cardColor }));
  }, []);

  const setCardDensity = useCallback((cardDensity: number) => {
    setSettings((prev) => ({
      ...prev,
      cardDensity: Math.max(0, Math.min(100, cardDensity)),
    }));
  }, []);

  const setButtonColor = useCallback((buttonColor: string) => {
    setSettings((prev) => ({ ...prev, buttonColor }));
  }, []);

  const setButtonDensity = useCallback((buttonDensity: number) => {
    setSettings((prev) => ({
      ...prev,
      buttonDensity: Math.max(0, Math.min(100, buttonDensity)),
    }));
  }, []);

  const setIconColor = useCallback((iconColor: string) => {
    setSettings((prev) => ({ ...prev, iconColor }));
  }, []);

  const setIconDensity = useCallback((iconDensity: number) => {
    setSettings((prev) => ({
      ...prev,
      iconDensity: Math.max(0, Math.min(100, iconDensity)),
    }));
  }, []);

  const setTextColor = useCallback((textColor: string) => {
    setSettings((prev) => ({ ...prev, textColor }));
  }, []);

  const setTextDensity = useCallback((textDensity: number) => {
    setSettings((prev) => ({
      ...prev,
      textDensity: Math.max(0, Math.min(100, textDensity)),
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

  const setFloatingPosition = useCallback((floatingPosition: FloatingPosition) => {
    setSettings((prev) => ({ ...prev, floatingPosition }));
  }, []);

  const updateWidgetDock = useCallback((patch: Partial<WidgetDockSettings>) => {
    setSettings((prev) => ({
      ...prev,
      widgetDock: { ...prev.widgetDock, ...patch },
    }));
  }, []);

  const addWidgetApp = useCallback((id: NavItemId) => {
    setSettings((prev) => {
      if (prev.widgetDock.apps.includes(id)) return prev;
      return {
        ...prev,
        widgetDock: {
          ...prev.widgetDock,
          apps: [...prev.widgetDock.apps, id],
        },
      };
    });
  }, []);

  const removeWidgetApp = useCallback((id: NavItemId) => {
    setSettings((prev) => ({
      ...prev,
      widgetDock: {
        ...prev.widgetDock,
        apps: prev.widgetDock.apps.filter((appId) => appId !== id),
      },
    }));
  }, []);

  const resetWidgetDock = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      widgetDock: DEFAULT_SETTINGS.widgetDock,
    }));
    pushToast("Widgets reset", "Widget dock apps, colour and shape restored.");
  }, [pushToast]);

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
    const baseExtra = 8;
    const activeUnread = notifications.filter((n) => n.unread).length;
    return activeUnread === 0 ? 0 : activeUnread + baseExtra;
  }, [notifications]);

  // Apply live CSS variables across the entire app
  useEffect(() => {
    const theme = ACCENT_THEMES[settings.accentId];
    const root = document.documentElement;
    const frostRatio = settings.glassFrost / 100;
    const sidebarRatio = settings.sidebarFrost / 100;
    const cardRatio = settings.cardFrost / 100;
    const cardDensityRatio = settings.cardDensity / 100;
    const contrastBoost =
      settings.surfaceContrast === "crisp"
        ? 0.08
        : settings.surfaceContrast === "soft"
          ? -0.06
          : 0;

    const blurPx = Math.round(frostRatio * 44);
    const sidebarBlurPx = Math.round(sidebarRatio * 40);
    const cardBlurPx = Math.round(cardRatio * 28);
    const stageAlpha = Math.max(0.06, Math.min(0.45, 0.1 + frostRatio * 0.24 + contrastBoost)).toFixed(3);
    const cardAlphaTop = Math.max(0.06, Math.min(0.9, 0.08 + cardRatio * 0.72 * cardDensityRatio + contrastBoost)).toFixed(3);
    const cardAlphaBot = Math.max(0.03, Math.min(0.7, 0.04 + cardRatio * 0.44 * cardDensityRatio + contrastBoost * 0.7)).toFixed(3);
    const insetAlpha = Math.max(0.06, Math.min(0.75, 0.08 + cardRatio * 0.42 * cardDensityRatio + contrastBoost * 0.5)).toFixed(3);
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

    const uiThemeMeta = UI_THEME_MAP[settings.uiTheme];
    const defaultTextBase = uiThemeMeta?.isDark ? "#f4f7ff" : "#161412";
    const themeCardBases: Record<string, string> = {
      minimalism: "#ffffff",
      skeuomorphism: "#f5efe4",
      neumorphism: "#e6ebf2",
      glassmorphism: "#fff8f5",
      claymorphism: "#ffffff",
      "soft-ui": "#fffdfb",
      "liquid-glass": "#ffffff",
      aurora: "#1b213e",
      gradient: "#fff4f7",
      "bento-grid": "#ffffff",
      "liquid-ui": "#f8faff",
      "neomorphic-ui": "#ede5dc",
    };
    const themeStageBases: Record<string, string> = {
      minimalism: "#fafaf8",
      skeuomorphism: "#ebe2d4",
      neumorphism: "#e6ebf2",
      glassmorphism: "#fff6f2",
      claymorphism: "#f1ebf9",
      "soft-ui": "#f9f6f2",
      "liquid-glass": "#ffffff",
      aurora: "#12162c",
      gradient: "#fce4ea",
      "bento-grid": "#efefec",
      "liquid-ui": "#f4f8ff",
      "neomorphic-ui": "#ebe3d9",
    };

    root.dataset.hasBgCardColor = settings.backgroundCardColor ? "true" : "false";
    root.dataset.hasBgCardDensity = settings.backgroundCardDensity !== 85 ? "true" : "false";
    root.style.setProperty(
      "--custom-bg-card-color",
      settings.backgroundCardColor || themeStageBases[settings.uiTheme] || "#fff6f2"
    );
    root.style.setProperty("--custom-bg-card-density", `${settings.backgroundCardDensity}%`);

    root.dataset.hasCardColor = settings.cardColor ? "true" : "false";
    root.dataset.hasCardDensity = settings.cardDensity !== 85 ? "true" : "false";
    root.style.setProperty(
      "--custom-card-color",
      settings.cardColor || themeCardBases[settings.uiTheme] || "#ffffff"
    );
    root.style.setProperty("--custom-card-density", `${settings.cardDensity}%`);

    const btnColor = settings.buttonColor || "";
    root.dataset.hasButtonColor = btnColor ? "true" : "false";
    root.dataset.hasButtonDensity = settings.buttonDensity < 100 ? "true" : "false";
    root.style.setProperty("--custom-btn-color", btnColor || theme.accent);
    root.style.setProperty("--custom-btn-ink", btnColor ? getContrastInk(btnColor) : "#ffffff");
    root.style.setProperty("--custom-btn-density", `${settings.buttonDensity}%`);

    root.dataset.hasIconColor = settings.iconColor ? "true" : "false";
    root.style.setProperty("--custom-icon-color", settings.iconColor || defaultTextBase);
    root.style.setProperty("--custom-icon-density", `${settings.iconDensity}%`);
    root.style.setProperty("--icon-opacity", (settings.iconDensity / 100).toFixed(3));

    const hasTextOverride = Boolean(settings.textColor) || settings.textDensity < 100;
    root.dataset.hasTextOverride = hasTextOverride ? "true" : "false";
    root.style.setProperty("--custom-text-color", settings.textColor || defaultTextBase);
    root.style.setProperty("--custom-text-density", `${settings.textDensity}%`);

    root.style.setProperty("--r-card", `${settings.cardRadius}px`);
    root.style.setProperty(
      "--card-border-alpha",
      settings.borderVisibility === "subtle"
        ? "0.35"
        : settings.borderVisibility === "crisp"
          ? "0.85"
          : "0.62"
    );
    root.style.setProperty(
      "--card-shadow",
      settings.cardElevation === "flat"
        ? "inset 0 1px 0 rgba(255, 255, 255, 0.65)"
        : settings.cardElevation === "deep"
          ? "inset 0 1px 0 rgba(255, 255, 255, 0.85), 0 28px 56px -24px rgba(32, 18, 10, 0.58)"
          : "inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 20px 40px -30px rgba(45, 28, 18, 0.42)"
    );
    root.style.setProperty("--base-font-size", `${settings.baseFontSize}px`);

    if (settings.highContrast && !settings.textColor) {
      root.style.setProperty("--ink", "#0a0908");
      root.style.setProperty("--ink-2", "#1c1917");
      root.style.setProperty("--muted", "#2f2a25");
      root.style.setProperty("--faint", "#4f4942");
    } else if (hasTextOverride) {
      const resolvedText = settings.textColor || defaultTextBase;
      const density = settings.textDensity;
      root.style.setProperty(
        "--ink",
        `color-mix(in srgb, ${resolvedText} ${density}%, transparent)`
      );
      root.style.setProperty(
        "--ink-2",
        `color-mix(in srgb, ${resolvedText} ${Math.round(density * 0.86)}%, transparent)`
      );
      root.style.setProperty(
        "--muted",
        `color-mix(in srgb, ${resolvedText} ${Math.round(density * 0.72)}%, transparent)`
      );
      root.style.setProperty(
        "--faint",
        `color-mix(in srgb, ${resolvedText} ${Math.round(density * 0.56)}%, transparent)`
      );
    } else {
      root.style.setProperty("--ink", uiThemeMeta?.isDark ? "#f4f7ff" : "#161412");
      root.style.setProperty(
        "--ink-2",
        uiThemeMeta?.isDark ? "#d6def5" : "#2f2b27"
      );
      root.style.setProperty(
        "--muted",
        uiThemeMeta?.isDark ? "rgba(244,247,255,0.72)" : "#554f48"
      );
      root.style.setProperty(
        "--faint",
        uiThemeMeta?.isDark ? "rgba(244,247,255,0.52)" : "#857e75"
      );
    }

    root.dataset.reduceMotion = settings.reduceMotion ? "true" : "false";
    root.dataset.enhancedFocus = settings.enhancedFocus ? "true" : "false";
    root.dataset.tabularNums = settings.tabularNumbers ? "true" : "false";
    root.dataset.bodyFont = settings.bodyFont;
    root.dataset.serifAccent = settings.serifAccent;
    root.dataset.uiTheme = settings.uiTheme;
  }, [settings]);

  const value = useMemo<StudioContextValue>(
    () => ({
      activeNav,
      setActiveNav,
      activeSettingsCategory,
      setActiveSettingsCategory,
      settings,
      updateSettings,
      resetSettings,
      resetAppearance,
      resetTheme,
      setAccentId,
      setUiTheme,
      setGlassFrost,
      setSidebarFrost,
      setCardFrost,
      setBackgroundCardColor,
      setBackgroundCardDensity,
      setCardColor,
      setCardDensity,
      setButtonColor,
      setButtonDensity,
      setIconColor,
      setIconDensity,
      setTextColor,
      setTextDensity,
      setBackgroundImage,
      setReduceMotion,
      setSidebarMode,
      setSidebarPosition,
      setFloatingPosition,
      updateWidgetDock,
      addWidgetApp,
      removeWidgetApp,
      resetWidgetDock,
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
      activeSettingsCategory,
      settings,
      updateSettings,
      resetSettings,
      resetAppearance,
      resetTheme,
      setAccentId,
      setUiTheme,
      setGlassFrost,
      setSidebarFrost,
      setCardFrost,
      setBackgroundCardColor,
      setBackgroundCardDensity,
      setCardColor,
      setCardDensity,
      setButtonColor,
      setButtonDensity,
      setIconColor,
      setIconDensity,
      setTextColor,
      setTextDensity,
      setBackgroundImage,
      setReduceMotion,
      setSidebarMode,
      setSidebarPosition,
      setFloatingPosition,
      updateWidgetDock,
      addWidgetApp,
      removeWidgetApp,
      resetWidgetDock,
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
