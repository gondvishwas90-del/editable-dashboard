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
import {
  DEFAULT_ANIMATION_BY_CATEGORY,
  DEFAULT_ANIMATION_ENABLED,
  buildEnabledMapFromSelections,
} from "@/config/animations";
import { ACCENT_THEMES, UI_THEME_MAP } from "@/config/themes";
import {
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_TIME_LOGS,
  LIVE_ACTIVITY_ITEMS,
} from "@/constants/dashboard-data";
import { useLiveTimer } from "@/hooks/useLiveTimer";
import {
  DEFAULT_TYPOGRAPHY_ROLES,
  computeComponentCssVars,
  computeTypographyCssVars,
  loadGoogleFont,
} from "@/lib/style-vars";
import { DEFAULT_BOARD_LAYOUT, mergeBoardLayout } from "@/lib/board-layout";
import { applyCustomThemePatch } from "@/lib/custom-theme";
import type {
  AccentId,
  ActivityItem,
  AnimationCategoryId,
  CustomThemeConfig,
  CustomThemePreset,
  DashboardBoardCardItem,
  DashboardCustomizationSettings,
  DashboardWidgetId,
  FloatingPosition,
  InvoiceItem,
  NavItemId,
  NotificationFilter,
  NotificationItem,
  NotificationPreferences,
  RevenueTimeframe,
  SettingsCategoryId,
  SidebarPosition,
  StudioSettings,
  TableDisplaySettings,
  TimeLogEntry,
  ToastMessage,
  UiThemeId,
  WidgetDockSettings,
} from "@/types/dashboard";
import { formatCompactDuration, formatCurrency } from "@/utils/formatters";

export const DEFAULT_WIDGET_ORDER: DashboardWidgetId[] = [
  "hero-schedule",
  "kpis",
  "quick-actions",
  "revenue-charts",
  "projects-timer",
  "team-focus-health",
  "tasks-upnext-target",
  "billing-notifications",
  "media-activity",
  "pipeline-performers",
];

export const DEFAULT_VISIBLE_WIDGETS: Record<DashboardWidgetId, boolean> = {
  "hero-schedule": true,
  kpis: true,
  "quick-actions": true,
  "revenue-charts": true,
  "projects-timer": true,
  "team-focus-health": true,
  "tasks-upnext-target": true,
  "billing-notifications": true,
  "media-activity": true,
  "pipeline-performers": true,
};

interface StudioContextValue {
  activeNav: NavItemId;
  setActiveNav: (id: NavItemId) => void;
  activeSettingsCategory: SettingsCategoryId;
  setActiveSettingsCategory: (cat: SettingsCategoryId) => void;
  settings: StudioSettings;
  updateSettings: (patch: Partial<StudioSettings>) => void;
  updateNotifications: (patch: Partial<NotificationPreferences>) => void;
  updateDashboardCustomization: (
    patch: Partial<DashboardCustomizationSettings>
  ) => void;
  toggleDashboardWidget: (id: DashboardWidgetId) => void;
  moveDashboardWidget: (id: DashboardWidgetId, direction: "up" | "down") => void;
  resetDashboardLayout: () => void;
  boardEditMode: boolean;
  setBoardEditMode: React.Dispatch<React.SetStateAction<boolean>>;
  saveBoardLayout: (layout: DashboardBoardCardItem[]) => void;
  toggleAnimation: (id: string) => void;
  setAnimationSpeed: (speed: 0.5 | 0.75 | 1 | 1.25 | 1.5) => void;
  saveAnimations: (next: {
    speedMultiplier: 0.5 | 0.75 | 1 | 1.25 | 1.5;
    selectedByCategory: Record<AnimationCategoryId, string | null>;
  }) => void;
  resetAnimations: () => void;
  updateTableDisplay: (patch: Partial<TableDisplaySettings>) => void;
  resetTableDisplay: () => void;
  resetSettings: () => void;
  resetAppearance: () => void;
  resetTheme: () => void;
  saveCustomThemePreset: (input: {
    id?: string;
    name: string;
    status: "saved" | "draft";
    config: CustomThemeConfig;
    applyNow?: boolean;
  }) => CustomThemePreset;
  applyCustomThemePreset: (id: string) => void;
  deleteCustomThemePreset: (id: string) => void;
  duplicateCustomThemePreset: (id: string) => void;
  setAccentId: (id: AccentId) => void;
  setCustomAccentColor: (hex: string) => void;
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
  commandOpen: boolean;
  setCommandOpen: React.Dispatch<React.SetStateAction<boolean>>;
  activityLogOpen: boolean;
  setActivityLogOpen: React.Dispatch<React.SetStateAction<boolean>>;
  activityItems: ActivityItem[];
  addActivityNote: (action: string) => void;
  notificationsPopoverOpen: boolean;
  setNotificationsPopoverOpen: React.Dispatch<React.SetStateAction<boolean>>;
  accountMenuOpen: boolean;
  setAccountMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  revenueTimeframe: RevenueTimeframe;
  setRevenueTimeframe: (tf: RevenueTimeframe) => void;
  projectSort: "due" | "progress";
  setProjectSort: (sort: "due" | "progress") => void;
  tasksView: "weekly" | "monthly";
  setTasksView: (view: "weekly" | "monthly") => void;
  notificationFilter: NotificationFilter;
  setNotificationFilter: (f: NotificationFilter) => void;
  notifications: NotificationItem[];
  visibleNotifications: NotificationItem[];
  unreadCount: number;
  dismissNotification: (id: string) => void;
  markAllNotificationsRead: () => void;
  invoices: InvoiceItem[];
  markInvoicePaid: (id: string) => void;
  upNextDismissed: boolean;
  dismissUpNext: () => void;
  timerRunning: boolean;
  timerSeconds: number;
  selectedTimerProject: string;
  setSelectedTimerProject: (project: string) => void;
  toggleTimer: () => void;
  timeLogs: TimeLogEntry[];
  toasts: ToastMessage[];
  pushToast: (title: string, detail?: string) => void;
}

const STORAGE_KEY = "codexr-studio-settings-v1";
const LAST_NAV_KEY = "codexr-studio-last-nav-v1";
const FULL_WIDTH_MIGRATION_KEY = "codexr-studio-full-width-v1";

function playSubtleChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
    window.setTimeout(() => {
      void ctx.close();
    }, 350);
  } catch {
    // ignore audio blocks before user gesture
  }
}

function getContrastInk(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#ffffff";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.64 ? "#161412" : "#ffffff";
}

function isTimeWithinSchedule(start: string, end: string): boolean {
  const now = new Date();
  const curMins = now.getHours() * 60 + now.getMinutes();
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const startMins = (sh || 0) * 60 + (sm || 0);
  const endMins = (eh || 0) * 60 + (em || 0);
  if (startMins <= endMins) {
    return curMins >= startMins && curMins < endMins;
  }
  return curMins >= startMins || curMins < endMins;
}

export const DEFAULT_SETTINGS: StudioSettings = {
  accentId: "ember",
  customAccentColor: "",
  uiTheme: "glassmorphism",
  themeMode: "light",
  themeScheduleStart: "19:00",
  themeScheduleEnd: "07:00",
  interfaceDensity: "standard",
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
  backgroundMode: "default",
  backgroundColor: "#d9c6b4",
  backgroundPattern: "dots",
  backgroundImage: "/images/room-backdrop.jpg",
  backdropBrightness: 95,
  backdropTone: "warm",
  transparentSidebar: true,
  reduceMotion: false,
  highContrast: false,
  enhancedFocus: false,
  sidebarMode: "open",
  sidebarBehaviour: "expanded",
  navigationStyle: "default",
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
  containerWidth: "full",
  dashboardLayout: "grid",
  defaultLandingPage: "dashboard",
  customLandingPage: "dashboard",
  bodyFont: "inter",
  serifAccent: "instrument",
  baseFontSize: 14,
  fontWeight: "regular",
  textScale: 100,
  tabularNumbers: true,
  typographyRoles: DEFAULT_TYPOGRAPHY_ROLES,
  cardRadius: 30,
  cardBorderColor: "",
  cardBorderWidth: 1,
  cardBorderOpacity: 62,
  cardDepth: 52,
  cardAppearance: "elevated",
  buttonAppearance: "solid",
  buttonRadius: 32,
  buttonIntensity: 85,
  shadowLevel: "subtle",
  shadowStrength: 42,
  borderVisibility: "standard",
  cardElevation: "soft",
  chartStyle: "striped",
  inputStyle: "default",
  dropdownStyle: "default",
  tableStyle: "default",
  checkboxStyle: "rounded",
  toggleStyle: "default",
  modalStyle: "rounded",
  tooltipStyle: "dark",
  dividerStyle: "subtle",
  currency: "USD",
  dateFormat: "mdy",
  timeFormat: "24h",
  weekStart: "monday",
  notifications: {
    emailAlerts: true,
    inAppAlerts: true,
    pushAlerts: false,
    soundEnabled: true,
    taskAlerts: true,
    reminderAlerts: true,
    systemAlerts: true,
    frequency: "instant",
  },
  animations: {
    speedMultiplier: 1,
    selectedByCategory: { ...DEFAULT_ANIMATION_BY_CATEGORY },
    enabled: { ...DEFAULT_ANIMATION_ENABLED },
  },
  dashboardCustomization: {
    defaultView: "overview",
    showCharts: true,
    showStatistics: true,
    showHoverLabels: true,
    visibleWidgets: { ...DEFAULT_VISIBLE_WIDGETS },
    widgetOrder: [...DEFAULT_WIDGET_ORDER],
    boardLayout: DEFAULT_BOARD_LAYOUT.map((item) => ({ ...item })),
  },
  tableDisplay: {
    rowsPerPage: 10,
    rowHeight: "medium",
    visibleColumns: {
      client: true,
      status: true,
      progress: true,
      team: true,
      due: true,
    },
    stickyHeader: true,
    defaultSortColumn: "due",
    defaultSortOrder: "asc",
    showRowNumbers: false,
  },
  profile: {
    displayName: "Code XR",
    username: "codexr_studio",
    workspaceName: "Studio workspace",
    email: "hello@codexr.studio",
    phone: "+1 (555) 234-8910",
    role: "Owner",
    greetingPrefix: "Good afternoon",
    avatarUrl: "",
    avatarInitials: "CX",
    avatarColor: "#d8c7ba",
    accountId: "CXR-84920",
    plan: "Studio Pro",
    memberSince: "Jan 2025",
  },
  customThemes: [],
  activeCustomThemeId: null,
};

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [activeNav, setActiveNavState] = useState<NavItemId>("dashboard");
  const [activeSettingsCategory, setActiveSettingsCategory] =
    useState<SettingsCategoryId>("profile");
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const hydratedRef = useRef(false);
  const [introKey, setIntroKey] = useState(0);

  // Track device system dark preference for "System Default" Theme Mode
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setSystemPrefersDark(mq.matches);
    queueMicrotask(sync);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Hydrate persisted settings & landing page cleanly after initial mount
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<StudioSettings>;
          const merged: StudioSettings = {
            ...DEFAULT_SETTINGS,
            ...parsed,
            profile: {
              ...DEFAULT_SETTINGS.profile,
              ...(parsed.profile ?? {}),
            },
            notifications: {
              ...DEFAULT_SETTINGS.notifications,
              ...(parsed.notifications ?? {}),
            },
            animations: (() => {
              const sel = {
                ...DEFAULT_ANIMATION_BY_CATEGORY,
                ...(parsed.animations?.selectedByCategory ?? {}),
              };
              return {
                speedMultiplier:
                  parsed.animations?.speedMultiplier ??
                  DEFAULT_SETTINGS.animations.speedMultiplier,
                selectedByCategory: sel,
                enabled: buildEnabledMapFromSelections(sel),
              };
            })(),
            typographyRoles: {
              h1: {
                ...DEFAULT_TYPOGRAPHY_ROLES.h1,
                ...(parsed.typographyRoles?.h1 ?? {}),
              },
              heading: {
                ...DEFAULT_TYPOGRAPHY_ROLES.heading,
                ...(parsed.typographyRoles?.heading ?? {}),
              },
              description: {
                ...DEFAULT_TYPOGRAPHY_ROLES.description,
                ...(parsed.typographyRoles?.description ?? {}),
              },
              kpi: {
                ...DEFAULT_TYPOGRAPHY_ROLES.kpi,
                ...(parsed.typographyRoles?.kpi ?? {}),
              },
              caption: {
                ...DEFAULT_TYPOGRAPHY_ROLES.caption,
                ...(parsed.typographyRoles?.caption ?? {}),
              },
            },
            widgetDock: {
              ...DEFAULT_SETTINGS.widgetDock,
              ...(parsed.widgetDock ?? {}),
              collapsed: false,
            },
            dashboardCustomization: {
              ...DEFAULT_SETTINGS.dashboardCustomization,
              ...(parsed.dashboardCustomization ?? {}),
              visibleWidgets: {
                ...DEFAULT_VISIBLE_WIDGETS,
                ...(parsed.dashboardCustomization?.visibleWidgets ?? {}),
              },
              widgetOrder:
                parsed.dashboardCustomization?.widgetOrder?.length ===
                DEFAULT_WIDGET_ORDER.length
                  ? parsed.dashboardCustomization.widgetOrder
                  : [...DEFAULT_WIDGET_ORDER],
              boardLayout: mergeBoardLayout(
                parsed.dashboardCustomization?.boardLayout
              ),
            },
            tableDisplay: {
              ...DEFAULT_SETTINGS.tableDisplay,
              ...(parsed.tableDisplay ?? {}),
              visibleColumns: {
                ...DEFAULT_SETTINGS.tableDisplay.visibleColumns,
                ...(parsed.tableDisplay?.visibleColumns ?? {}),
              },
            },
          };
          if (!window.localStorage.getItem(FULL_WIDTH_MIGRATION_KEY)) {
            merged.containerWidth = "full";
            window.localStorage.setItem(FULL_WIDTH_MIGRATION_KEY, "1");
          }
          setSettings(merged);

          if (merged.defaultLandingPage === "custom") {
            setActiveNavState(merged.customLandingPage || "dashboard");
          } else if (merged.defaultLandingPage === "last-opened") {
            const lastNav = window.localStorage.getItem(LAST_NAV_KEY) as NavItemId | null;
            if (lastNav) setActiveNavState(lastNav);
          }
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
  const [boardEditMode, setBoardEditMode] = useState(false);
  const [activityLogOpen, setActivityLogOpen] = useState(false);
  const [activityItems, setActivityItems] =
    useState<ActivityItem[]>(LIVE_ACTIVITY_ITEMS);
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
    setActivityLogOpen(false);
    if (id !== "dashboard") setBoardEditMode(false);
    try {
      window.localStorage.setItem(LAST_NAV_KEY, id);
    } catch {
      // ignore
    }
  }, []);

  const addActivityNote = useCallback(
    (action: string) => {
      const trimmed = action.trim();
      if (!trimmed) return;
      const newEntry: ActivityItem = {
        id: `act-${Date.now()}`,
        actor: settings.profile.displayName || "Code XR",
        action: trimmed,
        timeLabel: "Just now",
        iconBg: "rgba(26,158,92,0.16)",
        iconType: "check",
      };
      setActivityItems((prev) => [newEntry, ...prev]);
      pushToast("Activity logged", trimmed);
    },
    [settings.profile.displayName, pushToast]
  );

  const updateSettings = useCallback((patch: Partial<StudioSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateNotifications = useCallback(
    (patch: Partial<NotificationPreferences>) => {
      setSettings((prev) => ({
        ...prev,
        notifications: { ...prev.notifications, ...patch },
      }));
    },
    []
  );

  const updateDashboardCustomization = useCallback(
    (patch: Partial<DashboardCustomizationSettings>) => {
      setSettings((prev) => ({
        ...prev,
        dashboardCustomization: { ...prev.dashboardCustomization, ...patch },
      }));
    },
    []
  );

  const toggleDashboardWidget = useCallback((id: DashboardWidgetId) => {
    setSettings((prev) => {
      const nextVisible = !prev.dashboardCustomization.visibleWidgets[id];
      const currentBoard = mergeBoardLayout(
        prev.dashboardCustomization.boardLayout
      );
      return {
        ...prev,
        dashboardCustomization: {
          ...prev.dashboardCustomization,
          defaultView: "custom",
          visibleWidgets: {
            ...prev.dashboardCustomization.visibleWidgets,
            [id]: nextVisible,
          },
          boardLayout: currentBoard.map((card) =>
            card.id.startsWith(id.split("-")[0]) ||
            (id === "hero-schedule" &&
              (card.id === "hero-sprint" || card.id === "schedule")) ||
            (id === "kpis" && card.id.startsWith("kpi-")) ||
            (id === "revenue-charts" && card.id.startsWith("revenue-")) ||
            (id === "projects-timer" &&
              (card.id === "projects-flight" || card.id === "time-tracker")) ||
            (id === "team-focus-health" &&
              (card.id === "team-pulse" ||
                card.id === "focus-time" ||
                card.id === "studio-health")) ||
            (id === "tasks-upnext-target" &&
              (card.id === "tasks-heatmap" ||
                card.id === "upnext-pro" ||
                card.id === "monthly-target")) ||
            (id === "billing-notifications" &&
              (card.id === "waiting-payment" || card.id === "notifications")) ||
            (id === "media-activity" &&
              (card.id === "latest-media" || card.id === "live-activity")) ||
            (id === "pipeline-performers" &&
              (card.id === "project-pipeline" || card.id === "top-performers"))
              ? { ...card, visible: nextVisible }
              : card
          ),
        },
      };
    });
  }, []);

  const moveDashboardWidget = useCallback(
    (id: DashboardWidgetId, direction: "up" | "down") => {
      setSettings((prev) => {
        const order = [...prev.dashboardCustomization.widgetOrder];
        const idx = order.indexOf(id);
        if (idx === -1) return prev;
        const swapWith = direction === "up" ? idx - 1 : idx + 1;
        if (swapWith < 0 || swapWith >= order.length) return prev;
        [order[idx], order[swapWith]] = [order[swapWith], order[idx]];

        const currentBoard = mergeBoardLayout(
          prev.dashboardCustomization.boardLayout
        );
        const groupMap: Record<DashboardWidgetId, string[]> = {
          "hero-schedule": ["hero-sprint", "schedule"],
          kpis: ["kpi-projects", "kpi-tasks", "kpi-revenue", "kpi-hours"],
          "quick-actions": ["quick-actions"],
          "revenue-charts": ["revenue-chart", "revenue-client"],
          "projects-timer": ["projects-flight", "time-tracker"],
          "team-focus-health": ["team-pulse", "focus-time", "studio-health"],
          "tasks-upnext-target": ["tasks-heatmap", "upnext-pro", "monthly-target"],
          "billing-notifications": ["waiting-payment", "notifications"],
          "media-activity": ["latest-media", "live-activity"],
          "pipeline-performers": ["project-pipeline", "top-performers"],
        };
        const orderedIds = order.flatMap((wid) => groupMap[wid] ?? []);
        const byId = new Map(currentBoard.map((c) => [c.id, c]));
        const nextBoard: DashboardBoardCardItem[] = [];
        for (const cid of orderedIds) {
          const found = byId.get(cid as DashboardBoardCardItem["id"]);
          if (found) nextBoard.push(found);
        }
        for (const c of currentBoard) {
          if (!nextBoard.some((x) => x.id === c.id)) nextBoard.push(c);
        }

        return {
          ...prev,
          dashboardCustomization: {
            ...prev.dashboardCustomization,
            defaultView: "custom",
            widgetOrder: order,
            boardLayout: nextBoard,
          },
        };
      });
    },
    []
  );

  const resetDashboardLayout = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      dashboardCustomization: {
        defaultView: "overview",
        showCharts: true,
        showStatistics: true,
        showHoverLabels: true,
        visibleWidgets: { ...DEFAULT_VISIBLE_WIDGETS },
        widgetOrder: [...DEFAULT_WIDGET_ORDER],
        boardLayout: DEFAULT_BOARD_LAYOUT.map((item) => ({ ...item })),
      },
    }));
    pushToast("Dashboard layout reset", "All widgets and order restored.");
  }, [pushToast]);

  const saveBoardLayout = useCallback(
    (layout: DashboardBoardCardItem[]) => {
      setSettings((prev) => ({
        ...prev,
        dashboardCustomization: {
          ...prev.dashboardCustomization,
          defaultView: "custom",
          boardLayout: layout.map((item) => ({ ...item })),
        },
      }));
      setBoardEditMode(false);
      const visibleCount = layout.filter((i) => i.visible).length;
      pushToast(
        "Dashboard layout saved",
        `${visibleCount} of ${layout.length} cards arranged on board.`
      );
    },
    [pushToast]
  );

  const updateTableDisplay = useCallback((patch: Partial<TableDisplaySettings>) => {
    setSettings((prev) => ({
      ...prev,
      tableDisplay: { ...prev.tableDisplay, ...patch },
    }));
  }, []);

  const resetTableDisplay = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      tableDisplay: DEFAULT_SETTINGS.tableDisplay,
    }));
    pushToast("Table settings reset", "Restored default columns and sort order.");
  }, [pushToast]);

  const toggleAnimation = useCallback((id: string) => {
    setSettings((prev) => ({
      ...prev,
      animations: {
        ...prev.animations,
        enabled: {
          ...prev.animations.enabled,
          [id]: !prev.animations.enabled[id],
        },
      },
    }));
  }, []);

  const setAnimationSpeed = useCallback(
    (speedMultiplier: 0.5 | 0.75 | 1 | 1.25 | 1.5) => {
      setSettings((prev) => ({
        ...prev,
        animations: {
          ...prev.animations,
          speedMultiplier,
        },
      }));
    },
    []
  );

  const saveAnimations = useCallback(
    (next: {
      speedMultiplier: 0.5 | 0.75 | 1 | 1.25 | 1.5;
      selectedByCategory: Record<AnimationCategoryId, string | null>;
    }) => {
      const enabled = buildEnabledMapFromSelections(next.selectedByCategory);
      setSettings((prev) => ({
        ...prev,
        animations: {
          speedMultiplier: next.speedMultiplier,
          selectedByCategory: { ...next.selectedByCategory },
          enabled,
        },
      }));
      const count = Object.values(next.selectedByCategory).filter(Boolean).length;
      pushToast(
        "Animations saved",
        `${count} category style${count === 1 ? "" : "s"} active at ${next.speedMultiplier}x speed.`
      );
    },
    [pushToast]
  );

  const resetAnimations = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      animations: {
        speedMultiplier: 1,
        selectedByCategory: { ...DEFAULT_ANIMATION_BY_CATEGORY },
        enabled: { ...DEFAULT_ANIMATION_ENABLED },
      },
    }));
    pushToast("Animations reset", "Restored default animation settings and timing.");
  }, [pushToast]);

  const saveCustomThemePreset = useCallback(
    (input: {
      id?: string;
      name: string;
      status: "saved" | "draft";
      config: CustomThemeConfig;
      applyNow?: boolean;
    }): CustomThemePreset => {
      const cleanName = input.name.trim() || "Untitled Custom Theme";
      const preset: CustomThemePreset = {
        id: input.id || `ct-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        status: input.status,
        updatedAt: new Date().toISOString(),
        config: { ...input.config },
      };

      setSettings((prev) => {
        const list = prev.customThemes ?? [];
        const exists = list.some((p) => p.id === preset.id);
        const nextList = exists
          ? list.map((p) => (p.id === preset.id ? preset : p))
          : [preset, ...list];

        return {
          ...prev,
          ...(input.applyNow ? applyCustomThemePatch(preset.config) : {}),
          customThemes: nextList,
          activeCustomThemeId: input.applyNow
            ? preset.id
            : prev.activeCustomThemeId ?? null,
        };
      });

      pushToast(
        input.status === "draft"
          ? "Saved theme draft"
          : input.applyNow
            ? "Custom theme saved & applied"
            : "Custom theme saved",
        cleanName
      );
      return preset;
    },
    [pushToast]
  );

  const applyCustomThemePreset = useCallback(
    (id: string) => {
      setSettings((prev) => {
        const found = (prev.customThemes ?? []).find((p) => p.id === id);
        if (!found) return prev;
        return {
          ...prev,
          ...applyCustomThemePatch(found.config),
          activeCustomThemeId: found.id,
        };
      });
      const foundName =
        (settings.customThemes ?? []).find((p) => p.id === id)?.name || "Custom Theme";
      pushToast("Custom theme applied", foundName);
    },
    [pushToast, settings.customThemes]
  );

  const deleteCustomThemePreset = useCallback(
    (id: string) => {
      setSettings((prev) => ({
        ...prev,
        customThemes: (prev.customThemes ?? []).filter((p) => p.id !== id),
        activeCustomThemeId:
          prev.activeCustomThemeId === id ? null : prev.activeCustomThemeId,
      }));
      pushToast("Custom theme deleted", "Removed preset from library.");
    },
    [pushToast]
  );

  const duplicateCustomThemePreset = useCallback(
    (id: string) => {
      setSettings((prev) => {
        const source = (prev.customThemes ?? []).find((p) => p.id === id);
        if (!source) return prev;
        const copy: CustomThemePreset = {
          id: `ct-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: `${source.name} (Copy)`,
          status: source.status,
          updatedAt: new Date().toISOString(),
          config: { ...source.config },
        };
        return {
          ...prev,
          customThemes: [copy, ...(prev.customThemes ?? [])],
        };
      });
      pushToast("Theme duplicated", "Created an editable copy in your library.");
    },
    [pushToast]
  );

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
      customAccentColor: DEFAULT_SETTINGS.customAccentColor,
      uiTheme: DEFAULT_SETTINGS.uiTheme,
      themeMode: DEFAULT_SETTINGS.themeMode,
      interfaceDensity: DEFAULT_SETTINGS.interfaceDensity,
      glassFrost: DEFAULT_SETTINGS.glassFrost,
      sidebarFrost: DEFAULT_SETTINGS.sidebarFrost,
      cardFrost: DEFAULT_SETTINGS.cardFrost,
      backgroundCardColor: DEFAULT_SETTINGS.backgroundCardColor,
      backgroundCardDensity: DEFAULT_SETTINGS.backgroundCardDensity,
      cardColor: DEFAULT_SETTINGS.cardColor,
      cardDensity: DEFAULT_SETTINGS.cardDensity,
      cardBorderColor: DEFAULT_SETTINGS.cardBorderColor,
      buttonColor: DEFAULT_SETTINGS.buttonColor,
      buttonDensity: DEFAULT_SETTINGS.buttonDensity,
      iconColor: DEFAULT_SETTINGS.iconColor,
      iconDensity: DEFAULT_SETTINGS.iconDensity,
      textColor: DEFAULT_SETTINGS.textColor,
      textDensity: DEFAULT_SETTINGS.textDensity,
      backgroundMode: DEFAULT_SETTINGS.backgroundMode,
      backgroundImage: DEFAULT_SETTINGS.backgroundImage,
    }));
    pushToast("Appearance reset", "Colours, frost, theme and background restored.");
  }, [pushToast]);

  const resetTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      uiTheme: DEFAULT_SETTINGS.uiTheme,
      accentId: DEFAULT_SETTINGS.accentId,
      customAccentColor: "",
      activeCustomThemeId: null,
    }));
    pushToast("Theme reset", "Restored Glassmorphism theme and Ember accent.");
  }, [pushToast]);

  const setAccentId = useCallback((accentId: AccentId) => {
    setSettings((prev) => ({ ...prev, accentId, customAccentColor: "" }));
  }, []);

  const setCustomAccentColor = useCallback((customAccentColor: string) => {
    setSettings((prev) => ({ ...prev, customAccentColor }));
  }, []);

  const setUiTheme = useCallback((uiTheme: UiThemeId) => {
    setSettings((prev) => ({
      ...prev,
      uiTheme,
      activeCustomThemeId: null,
      backgroundCardColor: "",
      backgroundCardDensity: 85,
      cardColor: "",
      cardDensity: 85,
      cardBorderColor: "",
      cardBorderWidth: 1,
      cardBorderOpacity: 62,
      shadowLevel: "subtle",
      shadowStrength: 42,
      cardAppearance: "elevated",
    }));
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
    setSettings((prev) => ({
      ...prev,
      sidebarMode,
      sidebarBehaviour: sidebarMode === "dock" ? "collapsed" : "expanded",
    }));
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
    setSettings((prev) => {
      const next = prev.sidebarMode === "open" ? "dock" : "open";
      return {
        ...prev,
        sidebarMode: next,
        sidebarBehaviour: next === "dock" ? "collapsed" : "expanded",
      };
    });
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
        if (settings.notifications.soundEnabled) playSubtleChime();
        pushToast(
          "Payment received",
          `${target.client} paid ${target.invoiceNumber} · ${formatCurrency(
            target.amount,
            settings.currency
          )}`
        );
      }
    },
    [invoices, pushToast, settings.currency, settings.notifications.soundEnabled]
  );

  const dismissUpNext = useCallback(() => {
    setUpNextDismissed(true);
    pushToast("Meeting skipped", "Removed from Up next for today.");
  }, [pushToast]);

  const toggleTimer = useCallback(() => {
    if (settings.notifications.soundEnabled) playSubtleChime();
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
  }, [
    timer,
    selectedTimerProject,
    settings.profile.displayName,
    settings.notifications.soundEnabled,
    pushToast,
  ]);

  const visibleNotifications = useMemo(() => {
    const prefs = settings.notifications;
    if (!prefs.inAppAlerts) return [];
    return notifications.filter((item) => {
      if (item.category === "File" || item.timeLabel.includes("Comment")) {
        return prefs.taskAlerts;
      }
      if (item.timeLabel.includes("Review")) {
        return prefs.reminderAlerts;
      }
      return prefs.systemAlerts;
    });
  }, [notifications, settings.notifications]);

  const unreadCount = useMemo(() => {
    if (!settings.notifications.inAppAlerts) return 0;
    const baseExtra = 8;
    const activeUnread = visibleNotifications.filter((n) => n.unread).length;
    return activeUnread === 0 ? 0 : activeUnread + baseExtra;
  }, [visibleNotifications, settings.notifications.inAppAlerts]);

  // Apply live CSS variables & dataset tokens across the entire app
  useEffect(() => {
    const theme = ACCENT_THEMES[settings.accentId] ?? ACCENT_THEMES.ember;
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

    const resolvedThemeMode =
      settings.themeMode === "system"
        ? systemPrefersDark
          ? "dark"
          : "light"
        : settings.themeMode === "schedule"
          ? isTimeWithinSchedule(
              settings.themeScheduleStart,
              settings.themeScheduleEnd
            )
            ? "dark"
            : "light"
          : settings.themeMode;

    const blurPx = Math.round(frostRatio * 44);
    const sidebarBlurPx = Math.round(sidebarRatio * 40);
    const cardBlurPx = Math.round(cardRatio * 28);
    const stageAlpha = Math.max(0.06, Math.min(0.45, 0.1 + frostRatio * 0.24 + contrastBoost)).toFixed(3);
    const cardAlphaTop = Math.max(0.06, Math.min(0.9, 0.08 + cardRatio * 0.72 * cardDensityRatio + contrastBoost)).toFixed(3);
    const cardAlphaBot = Math.max(0.03, Math.min(0.7, 0.04 + cardRatio * 0.44 * cardDensityRatio + contrastBoost * 0.7)).toFixed(3);
    const insetAlpha = Math.max(0.06, Math.min(0.75, 0.08 + cardRatio * 0.42 * cardDensityRatio + contrastBoost * 0.5)).toFixed(3);
    const sidebarTintTop = `${Math.round(12 + sidebarRatio * 50)}%`;
    const sidebarTintBot = `${Math.round(10 + sidebarRatio * 44)}%`;

    const customAccent = settings.customAccentColor.trim();
    const resolvedAccent = customAccent || theme.accent;
    const resolvedAccent2 = customAccent
      ? `color-mix(in srgb, ${customAccent} 68%, #ffffff)`
      : theme.accent2;
    const resolvedAccentDeep = customAccent
      ? `color-mix(in srgb, ${customAccent} 78%, #000000)`
      : theme.accentDeep;
    const resolvedHeroStart = customAccent
      ? `color-mix(in srgb, ${customAccent} 92%, #ffffff)`
      : theme.heroStart;
    const resolvedHeroEnd = customAccent
      ? `color-mix(in srgb, ${customAccent} 84%, #1a0c08)`
      : theme.heroEnd;

    root.style.setProperty("--accent", resolvedAccent);
    root.style.setProperty("--accent-2", resolvedAccent2);
    root.style.setProperty("--accent-deep", resolvedAccentDeep);
    root.style.setProperty("--chrome-tint", customAccent || theme.chromeTint);
    root.style.setProperty("--card-tint", customAccent || theme.cardTint);
    root.style.setProperty("--hero-start", resolvedHeroStart);
    root.style.setProperty("--hero-end", resolvedHeroEnd);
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
    const isDarkSurface = Boolean(uiThemeMeta?.isDark) || resolvedThemeMode === "dark";
    const defaultTextBase = isDarkSurface ? "#f4f7ff" : "#161412";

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

    root.dataset.hasBorderColor = settings.cardBorderColor ? "true" : "false";
    root.style.setProperty(
      "--card-border-color",
      settings.cardBorderColor || "#ffffff"
    );

    const btnColor = settings.buttonColor || "";
    root.dataset.hasButtonColor = btnColor ? "true" : "false";
    root.dataset.hasButtonDensity = settings.buttonDensity < 100 ? "true" : "false";
    root.style.setProperty("--custom-btn-color", btnColor || resolvedAccent);
    root.style.setProperty("--custom-btn-ink", btnColor ? getContrastInk(btnColor) : "#ffffff");
    root.style.setProperty("--custom-btn-density", `${settings.buttonDensity}%`);

    root.dataset.hasIconColor = settings.iconColor ? "true" : "false";
    root.dataset.hasIconDensity = settings.iconDensity < 100 ? "true" : "false";
    root.style.setProperty("--custom-icon-color", settings.iconColor || defaultTextBase);
    root.style.setProperty("--custom-icon-density", `${settings.iconDensity}%`);
    root.style.setProperty("--icon-opacity", (settings.iconDensity / 100).toFixed(3));

    const hasTextOverride = Boolean(settings.textColor) || settings.textDensity < 100;
    root.dataset.hasTextOverride = hasTextOverride ? "true" : "false";
    root.style.setProperty("--custom-text-color", settings.textColor || defaultTextBase);
    root.style.setProperty("--custom-text-density", `${settings.textDensity}%`);

    const typoVars = computeTypographyCssVars(settings, isDarkSurface);
    for (const [k, v] of Object.entries(typoVars)) {
      root.style.setProperty(k, v);
    }

    loadGoogleFont(settings.bodyFont);
    if (settings.typographyRoles) {
      for (const roleStyle of Object.values(settings.typographyRoles)) {
        if (roleStyle?.fontFamily) loadGoogleFont(roleStyle.fontFamily);
      }
    }

    const compVars = computeComponentCssVars(settings);
    for (const [k, v] of Object.entries(compVars)) {
      root.style.setProperty(k, v);
    }

    root.dataset.themeMode = resolvedThemeMode;
    root.dataset.density = settings.interfaceDensity;
    root.dataset.cardAppearance = settings.cardAppearance;
    root.dataset.buttonAppearance = settings.buttonAppearance;
    root.dataset.shadowLevel = settings.shadowLevel;
    root.dataset.inputStyle = settings.inputStyle;
    root.dataset.dropdownStyle = settings.dropdownStyle;
    root.dataset.tableStyle = settings.tableStyle;
    root.dataset.checkboxStyle = settings.checkboxStyle;
    root.dataset.toggleStyle = settings.toggleStyle;
    root.dataset.modalStyle = settings.modalStyle;
    root.dataset.tooltipStyle = settings.tooltipStyle;
    root.dataset.dividerStyle = settings.dividerStyle;
    root.dataset.transparentSidebar = settings.transparentSidebar ? "true" : "false";
    root.dataset.reduceMotion = settings.reduceMotion ? "true" : "false";
    root.dataset.highContrast = settings.highContrast ? "true" : "false";
    root.dataset.enhancedFocus = settings.enhancedFocus ? "true" : "false";
    root.dataset.tabularNums = settings.tabularNumbers ? "true" : "false";
    root.dataset.bodyFont = settings.bodyFont;
    root.dataset.serifAccent = settings.serifAccent;
    root.dataset.uiTheme = settings.uiTheme;
    root.dataset.hasWeightOverride =
      settings.fontWeight !== "regular" ? "true" : "false";
    root.dataset.hasShadowOverride =
      settings.shadowLevel !== "subtle" || settings.shadowStrength !== 42
        ? "true"
        : "false";
    root.dataset.hasBorderOverride =
      settings.cardBorderWidth !== 1 || settings.cardBorderOpacity !== 62
        ? "true"
        : "false";
    root.style.setProperty(
      "--anim-speed",
      String(settings.animations?.speedMultiplier ?? 1)
    );
    const animEnabled = settings.animations?.enabled ?? DEFAULT_ANIMATION_ENABLED;
    root.dataset.animCardLift = animEnabled["card-hover-lift"] ? "true" : "false";
    root.dataset.animBtnPress = animEnabled["button-press"] ? "true" : "false";
    root.dataset.animGradient = animEnabled["gradient-movement"] ? "true" : "false";
    root.dataset.animBellRing = animEnabled["notification-bell-ring"] ? "true" : "false";
    root.dataset.animLivePulse = animEnabled["live-update-pulse"] ? "true" : "false";
    root.dataset.animThemeSwitch = animEnabled["theme-switching"] ? "true" : "false";
  }, [settings, systemPrefersDark]);

  const value = useMemo<StudioContextValue>(
    () => ({
      activeNav,
      setActiveNav,
      activeSettingsCategory,
      setActiveSettingsCategory,
      settings,
      updateSettings,
      updateNotifications,
      updateDashboardCustomization,
      toggleDashboardWidget,
      moveDashboardWidget,
      resetDashboardLayout,
      boardEditMode,
      setBoardEditMode,
      saveBoardLayout,
      toggleAnimation,
      setAnimationSpeed,
      saveAnimations,
      resetAnimations,
      updateTableDisplay,
      resetTableDisplay,
      resetSettings,
      resetAppearance,
      resetTheme,
      saveCustomThemePreset,
      applyCustomThemePreset,
      deleteCustomThemePreset,
      duplicateCustomThemePreset,
      setAccentId,
      setCustomAccentColor,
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
      activityLogOpen,
      setActivityLogOpen,
      activityItems,
      addActivityNote,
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
      visibleNotifications,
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
      updateNotifications,
      updateDashboardCustomization,
      toggleDashboardWidget,
      moveDashboardWidget,
      resetDashboardLayout,
      boardEditMode,
      saveBoardLayout,
      toggleAnimation,
      setAnimationSpeed,
      saveAnimations,
      resetAnimations,
      updateTableDisplay,
      resetTableDisplay,
      resetSettings,
      resetAppearance,
      resetTheme,
      saveCustomThemePreset,
      applyCustomThemePreset,
      deleteCustomThemePreset,
      duplicateCustomThemePreset,
      setAccentId,
      setCustomAccentColor,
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
      activityLogOpen,
      activityItems,
      addActivityNote,
      notificationsPopoverOpen,
      accountMenuOpen,
      revenueTimeframe,
      projectSort,
      tasksView,
      notificationFilter,
      notifications,
      visibleNotifications,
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
