export type NavItemId =
  | "dashboard"
  | "analytics"
  | "projects"
  | "clients"
  | "invoices"
  | "team"
  | "schedule"
  | "inbox"
  | "media"
  | "activity"
  | "themes"
  | "settings";

export interface NavItem {
  id: NavItemId;
  label: string;
  badge?: number;
  badgeTone?: "amber" | "red";
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export type AccentId =
  | "forest"
  | "ocean"
  | "teal"
  | "ember"
  | "violet"
  | "rose"
  | "slate"
  | "indigo"
  | "burgundy"
  | "coral"
  | "emerald"
  | "blue"
  | "amber";

export interface AccentTheme {
  id: AccentId;
  label: string;
  swatch: string;
  accent: string;
  accent2: string;
  accentDeep: string;
  chromeTint: string;
  cardTint: string;
  heroStart: string;
  heroEnd: string;
  proStart: string;
  proEnd: string;
}

export interface StudioProfile {
  displayName: string;
  username: string;
  workspaceName: string;
  email: string;
  phone: string;
  role: string;
  greetingPrefix: string;
  avatarUrl: string; // "" = default photo, "removed" = initials, or data URL
  avatarInitials: string;
  avatarColor: string;
  accountId: string;
  plan: string;
  memberSince: string;
}

export interface NotificationPreferences {
  emailAlerts: boolean;
  inAppAlerts: boolean;
  pushAlerts: boolean;
  soundEnabled: boolean;
  taskAlerts: boolean;
  reminderAlerts: boolean;
  systemAlerts: boolean;
  frequency: "instant" | "daily" | "weekly";
}

export type SidebarPosition = "left" | "right" | "header" | "floating";

export type UiThemeId =
  | "minimalism"
  | "skeuomorphism"
  | "neumorphism"
  | "glassmorphism"
  | "claymorphism"
  | "soft-ui"
  | "liquid-glass"
  | "aurora"
  | "gradient"
  | "bento-grid"
  | "liquid-ui"
  | "neomorphic-ui";

export interface UiThemeOption {
  id: UiThemeId;
  label: string;
  tagline: string;
  usesBlur: boolean;
  previewBg: string;
  previewSidebar: string;
  previewCard: string;
  previewBorder: string;
  previewShadow: string;
  isDark?: boolean;
}

export interface FloatingPosition {
  x: number;
  y: number;
}

export type SettingsCategoryId =
  | "profile"
  | "notifications"
  | "appearance"
  | "theme"
  | "custom-theme"
  | "animations"
  | "widgets"
  | "dashboard"
  | "layout"
  | "typography"
  | "styling"
  | "background"
  | "table"
  | "accessibility"
  | "regional"
  | "more";

export type AnimationCategoryId =
  | "page-navigation"
  | "dashboard-data"
  | "charts-graphs"
  | "cards"
  | "tables-lists"
  | "buttons-micro"
  | "loading-feedback"
  | "scroll-based"
  | "advanced-premium"
  | "forms-inputs"
  | "notifications-activity"
  | "profile-user";

export interface AnimationSettings {
  speedMultiplier: 0.5 | 0.75 | 1 | 1.25 | 1.5;
  selectedByCategory: Record<AnimationCategoryId, string | null>;
  enabled: Record<string, boolean>;
}

export type DashboardWidgetId =
  | "hero-schedule"
  | "kpis"
  | "quick-actions"
  | "revenue-charts"
  | "projects-timer"
  | "team-focus-health"
  | "tasks-upnext-target"
  | "billing-notifications"
  | "media-activity"
  | "pipeline-performers";

export type DashboardCardId =
  | "hero-sprint"
  | "schedule"
  | "kpi-projects"
  | "kpi-tasks"
  | "kpi-revenue"
  | "kpi-hours"
  | "quick-actions"
  | "revenue-chart"
  | "revenue-client"
  | "projects-flight"
  | "time-tracker"
  | "team-pulse"
  | "focus-time"
  | "studio-health"
  | "tasks-heatmap"
  | "upnext-pro"
  | "monthly-target"
  | "waiting-payment"
  | "notifications"
  | "latest-media"
  | "live-activity"
  | "project-pipeline"
  | "top-performers";

export type DashboardCardSpan = 3 | 4 | 5 | 6 | 7 | 8 | 9 | 12;

export interface DashboardBoardCardItem {
  id: DashboardCardId;
  visible: boolean;
  colSpan: DashboardCardSpan;
  compact?: boolean;
}

export interface DashboardCustomizationSettings {
  defaultView: "overview" | "compact" | "custom";
  showCharts: boolean;
  showStatistics: boolean;
  showHoverLabels: boolean;
  visibleWidgets: Record<DashboardWidgetId, boolean>;
  widgetOrder: DashboardWidgetId[];
  boardLayout?: DashboardBoardCardItem[];
}

export interface TableDisplaySettings {
  rowsPerPage: 10 | 25 | 50 | 100;
  rowHeight: "small" | "medium" | "large";
  visibleColumns: {
    client: boolean;
    status: boolean;
    progress: boolean;
    team: boolean;
    due: boolean;
  };
  stickyHeader: boolean;
  defaultSortColumn: "name" | "client" | "progress" | "due";
  defaultSortOrder: "asc" | "desc";
  showRowNumbers: boolean;
}

export interface WidgetDockApp {
  id: NavItemId;
  label: string;
  gradient: string;
  badge?: number;
  lightSurface?: boolean;
}

export interface WidgetDockSettings {
  visible: boolean;
  collapsed: boolean;
  displayMode: "icons" | "icons-names";
  showLiveWidget: boolean;
  color: string; // "" = auto
  density: number; // 0 - 100
  apps: NavItemId[];
  position: FloatingPosition;
}

export interface BackgroundPreset {
  id: string;
  label: string;
  url: string;
}

export type TypographyRoleTarget =
  | "all"
  | "h1"
  | "heading"
  | "description"
  | "kpi"
  | "caption";

export type TypographyRoleKey = Exclude<TypographyRoleTarget, "all">;

export interface TypographyRoleStyle {
  fontFamily: string;
  fontSize: number; // px
  fontWeight: number;
  lineHeight: number; // e.g. 0.9 - 2.2
  letterSpacing: number; // px (-4 to 8)
  color: string; // "" = inherit/default
  opacity: number; // 10 - 100
}

export type TypographyRolesMap = Record<TypographyRoleKey, TypographyRoleStyle>;

export interface CustomThemeConfig {
  accentId: AccentId;
  customAccentColor: string;
  uiTheme: UiThemeId;
  themeMode: "light" | "dark" | "system" | "schedule";
  interfaceDensity: "comfortable" | "standard" | "compact";
  surfaceContrast: "soft" | "balanced" | "crisp";
  glassFrost: number;
  sidebarFrost: number;
  cardFrost: number;
  backgroundCardColor: string;
  backgroundCardDensity: number;
  cardColor: string;
  cardDensity: number;
  buttonColor: string;
  buttonDensity: number;
  iconColor: string;
  iconDensity: number;
  textColor: string;
  textDensity: number;
  backgroundMode: "default" | "solid" | "custom" | "pattern";
  backgroundColor: string;
  backgroundPattern: "dots" | "grid" | "diagonal" | "mesh";
  backgroundImage: string;
  backdropBrightness: number;
  backdropTone: "warm" | "natural" | "golden";
  transparentSidebar: boolean;
  sidebarMode: "open" | "dock";
  sidebarPosition: SidebarPosition;
  gridGap: "compact" | "standard" | "relaxed";
  containerWidth: "compact" | "standard" | "wide" | "full";
  dashboardLayout: "grid" | "list";
  bodyFont: string;
  serifAccent: "instrument" | "georgia" | "sans";
  baseFontSize: number;
  fontWeight: "light" | "regular" | "medium" | "semibold" | "bold" | "extrabold";
  textScale: number;
  tabularNumbers: boolean;
  cardRadius: number;
  cardBorderColor: string;
  cardBorderWidth: number;
  cardBorderOpacity: number;
  cardDepth: number;
  cardAppearance: "flat" | "bordered" | "elevated";
  buttonAppearance: "solid" | "outline" | "soft";
  buttonRadius: number;
  buttonIntensity: number;
  shadowLevel: "none" | "subtle" | "medium";
  shadowStrength: number;
  chartStyle: "striped" | "solid";
  inputStyle: "default" | "outlined" | "filled";
  dropdownStyle: "default" | "outlined" | "filled";
  tableStyle: "default" | "bordered" | "minimal";
  checkboxStyle: "square" | "rounded";
  toggleStyle: "default" | "compact";
  modalStyle: "standard" | "rounded";
  tooltipStyle: "light" | "dark";
  dividerStyle: "none" | "subtle" | "visible";
}

export interface CustomThemePreset {
  id: string;
  name: string;
  status: "saved" | "draft";
  updatedAt: string;
  config: CustomThemeConfig;
}

export interface StudioSettings {
  accentId: AccentId;
  customAccentColor: string; // "" = use accentId preset
  uiTheme: UiThemeId;
  themeMode: "light" | "dark" | "system" | "schedule";
  themeScheduleStart: string;
  themeScheduleEnd: string;
  interfaceDensity: "comfortable" | "standard" | "compact";
  glassFrost: number; // 0 - 100
  sidebarFrost: number; // 0 - 100
  cardFrost: number; // 0 - 100
  backgroundCardColor: string; // "" = auto
  backgroundCardDensity: number; // 0 - 100
  cardColor: string; // "" = auto
  cardDensity: number; // 0 - 100
  buttonColor: string; // "" = auto
  buttonDensity: number; // 0 - 100
  iconColor: string; // "" = auto
  iconDensity: number; // 0 - 100
  textColor: string; // "" = auto
  textDensity: number; // 0 - 100
  surfaceContrast: "soft" | "balanced" | "crisp";
  backgroundMode: "default" | "solid" | "custom" | "pattern";
  backgroundColor: string;
  backgroundPattern: "dots" | "grid" | "diagonal" | "mesh";
  backgroundImage: string;
  backdropBrightness: number; // 70 - 120
  backdropTone: "warm" | "natural" | "golden";
  transparentSidebar: boolean;
  reduceMotion: boolean;
  highContrast: boolean;
  enhancedFocus: boolean;
  sidebarMode: "open" | "dock";
  sidebarBehaviour: "expanded" | "collapsed" | "auto";
  navigationStyle: "default" | "icon-only" | "icon-text";
  sidebarPosition: SidebarPosition;
  floatingPosition: FloatingPosition;
  widgetDock: WidgetDockSettings;
  gridGap: "compact" | "standard" | "relaxed";
  containerWidth: "compact" | "standard" | "wide" | "full";
  dashboardLayout: "grid" | "list";
  defaultLandingPage: "dashboard" | "last-opened" | "custom";
  customLandingPage: NavItemId;
  bodyFont: string;
  serifAccent: "instrument" | "georgia" | "sans";
  baseFontSize: number;
  fontWeight: "light" | "regular" | "medium" | "semibold" | "bold" | "extrabold";
  textScale: number;
  tabularNumbers: boolean;
  typographyRoles: TypographyRolesMap;
  cardRadius: number;
  cardBorderColor: string; // "" = auto
  cardBorderWidth: number; // 0 - 3 px
  cardBorderOpacity: number; // 0 - 100 %
  cardDepth: number; // 0 - 100 %
  cardAppearance: "flat" | "bordered" | "elevated";
  buttonAppearance: "solid" | "outline" | "soft";
  buttonRadius: number; // 4 - 32 px (32 = pill)
  buttonIntensity: number; // 0 - 100 %
  shadowLevel: "none" | "subtle" | "medium";
  shadowStrength: number; // 0 - 100 %
  borderVisibility: "subtle" | "standard" | "crisp";
  cardElevation: "flat" | "soft" | "deep";
  chartStyle: "striped" | "solid";
  inputStyle: "default" | "outlined" | "filled";
  dropdownStyle: "default" | "outlined" | "filled";
  tableStyle: "default" | "bordered" | "minimal";
  checkboxStyle: "square" | "rounded";
  toggleStyle: "default" | "compact";
  modalStyle: "standard" | "rounded";
  tooltipStyle: "light" | "dark";
  dividerStyle: "none" | "subtle" | "visible";
  currency: "USD" | "EUR" | "GBP" | "INR";
  dateFormat: "mdy" | "dmy" | "iso";
  timeFormat: "12h" | "24h";
  weekStart: "monday" | "sunday";
  notifications: NotificationPreferences;
  animations: AnimationSettings;
  dashboardCustomization: DashboardCustomizationSettings;
  tableDisplay: TableDisplaySettings;
  profile: StudioProfile;
  customThemes?: CustomThemePreset[];
  activeCustomThemeId?: string | null;
}

export interface ScheduleEvent {
  id: string;
  time: string;
  title: string;
  location: string;
  accentColor: string;
  isNext?: boolean;
  attendee?: string;
  minutesUntil?: number;
}

export interface DayStripItem {
  dayLetter: string;
  dateNumber: number;
  hasEvent: boolean;
  isToday?: boolean;
}

export interface KpiCardData {
  id: string;
  label: string;
  value: string;
  subtitle: string;
  trend: string;
  trendDirection: "up" | "down";
  highlighted?: boolean;
  sparkline: number[];
  icon: "briefcase" | "check" | "dollar" | "clock";
}

export interface QuickActionItem {
  id: string;
  title: string;
  subtitle: string;
  icon: "layers" | "send" | "mail" | "clock" | "briefcase" | "download";
}

export type RevenueTimeframe = "3m" | "6m" | "12m";

export interface RevenueMonthPoint {
  month: string;
  cost: number; // in thousands ($K)
  profit: number; // in thousands ($K)
  isCurrent?: boolean;
}

export interface ClientRevenueSlice {
  id: string;
  client: string;
  amountK: number;
  color: string;
}

export interface TeamAvatar {
  id: string;
  name: string;
  initials: string;
  bg: string;
  fg: string;
  photoTint: string;
}

export interface FlightProject {
  id: string;
  monogram: string;
  monogramColor: string;
  name: string;
  client: string;
  status: "In review" | "In progress";
  tasksDone: number;
  tasksTotal: number;
  dueLabel: string;
  dueDays: number;
  assignees: string[];
}

export interface TimeLogEntry {
  id: string;
  project: string;
  person: string;
  time: string;
  duration: string;
  avatarId: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  online: boolean;
  avatarId: string;
}

export interface FocusBreakdownItem {
  id: string;
  label: string;
  duration: string;
  percent: number;
  color: string;
}

export interface HealthMetric {
  id: string;
  label: string;
  percent: number;
  delta: string;
  deltaDirection: "up" | "down";
  color: string;
}

export interface HeatmapCell {
  intensity: 0 | 1 | 2 | 3 | 4;
  day: string;
  count: number;
}

export interface InvoiceItem {
  id: string;
  monogram: string;
  monogramColor: string;
  client: string;
  invoiceNumber: string;
  dueLabel: string;
  amount: number;
  paid?: boolean;
}

export type NotificationFilter = "all" | "mentions" | "files";

export interface NotificationItem {
  id: string;
  actor: string;
  avatarId: string;
  text: string;
  category: "Mention" | "File" | "Comment" | "Payment";
  filterGroup: "mentions" | "files";
  timeLabel: string;
  badgeColor: string;
  unread: boolean;
}

export interface MediaVideoItem {
  id: string;
  title: string;
  duration: string;
  dateLabel?: string;
  views: number;
  comments: number;
  featured?: boolean;
  thumbnailBg: string;
  imageUrl?: string;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  timeLabel: string;
  iconBg: string;
  iconType: "comment" | "upload" | "star" | "check";
}

export interface PipelineStage {
  id: string;
  label: string;
  count: number;
  budgetK: number;
  color: string;
  percent: number;
}

export interface PerformerItem {
  id: string;
  rank: number;
  name: string;
  roleSummary: string;
  tasks: number;
  avatarId: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
}
