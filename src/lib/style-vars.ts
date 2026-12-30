import type {
  StudioSettings,
  TypographyRoleKey,
  TypographyRolesMap,
  TypographyRoleStyle,
  TypographyRoleTarget,
} from "@/types/dashboard";

export const DEFAULT_TYPOGRAPHY_ROLES: TypographyRolesMap = {
  h1: {
    fontFamily: "inherit",
    fontSize: 44,
    fontWeight: 600,
    lineHeight: 1.06,
    letterSpacing: -1.4,
    color: "",
    opacity: 100,
  },
  heading: {
    fontFamily: "inherit",
    fontSize: 20,
    fontWeight: 600,
    lineHeight: 1.25,
    letterSpacing: -0.3,
    color: "",
    opacity: 100,
  },
  description: {
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 400,
    lineHeight: 1.5,
    letterSpacing: 0,
    color: "",
    opacity: 100,
  },
  kpi: {
    fontFamily: "inherit",
    fontSize: 35,
    fontWeight: 600,
    lineHeight: 1.02,
    letterSpacing: -0.8,
    color: "",
    opacity: 100,
  },
  caption: {
    fontFamily: "inherit",
    fontSize: 11,
    fontWeight: 500,
    lineHeight: 1.35,
    letterSpacing: 0.2,
    color: "",
    opacity: 100,
  },
};

export interface TypographyRoleMeta {
  id: TypographyRoleTarget;
  label: string;
  shortLabel: string;
  description: string;
  minPx: number;
  maxPx: number;
}

export const TYPOGRAPHY_ROLE_METAS: TypographyRoleMeta[] = [
  {
    id: "all",
    label: "All Typography",
    shortLabel: "All",
    description: "Global font family, base size, scaling & ink across all elements",
    minPx: 12,
    maxPx: 18,
  },
  {
    id: "h1",
    label: "H1 Page & Hero Titles",
    shortLabel: "H1 Titles",
    description: "Main greeting heading and hero sprint headline",
    minPx: 26,
    maxPx: 60,
  },
  {
    id: "heading",
    label: "Card Headings (H2 / H3)",
    shortLabel: "Headings",
    description: "Card headers like Revenue, In-flight Projects, Notifications",
    minPx: 15,
    maxPx: 30,
  },
  {
    id: "description",
    label: "Description & Body",
    shortLabel: "Description",
    description: "Subtitles below titles, card descriptions & body copy",
    minPx: 11,
    maxPx: 19,
  },
  {
    id: "kpi",
    label: "KPI Numbers & Metrics",
    shortLabel: "KPI Metrics",
    description: "Headline currency totals, KPI stat numbers & percentages",
    minPx: 22,
    maxPx: 50,
  },
  {
    id: "caption",
    label: "Captions & Labels",
    shortLabel: "Captions",
    description: "Timestamps, metadata, pills & helper text",
    minPx: 9,
    maxPx: 15,
  },
];

export interface FontOption {
  value: string;
  label: string;
  category: "Built-in" | "Sans" | "Serif" | "Display" | "Mono";
  cssStack: string;
  googleFamily?: string;
}

export const CURATED_FONT_OPTIONS: FontOption[] = [
  {
    value: "inter",
    label: "Inter",
    category: "Built-in",
    cssStack: 'var(--font-inter), "Inter", sans-serif',
  },
  {
    value: "roboto",
    label: "Roboto",
    category: "Built-in",
    cssStack: 'var(--font-roboto), "Roboto", sans-serif',
  },
  {
    value: "system",
    label: "System UI",
    category: "Built-in",
    cssStack: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  {
    value: "instrument",
    label: "Instrument Serif",
    category: "Built-in",
    cssStack: 'var(--font-instrument-serif), "Instrument Serif", Georgia, serif',
  },
  {
    value: "georgia",
    label: "Georgia",
    category: "Built-in",
    cssStack: 'Georgia, "Times New Roman", serif',
  },
  {
    value: "Poppins",
    label: "Poppins",
    category: "Sans",
    cssStack: '"Poppins", sans-serif',
    googleFamily: "Poppins",
  },
  {
    value: "Plus Jakarta Sans",
    label: "Plus Jakarta Sans",
    category: "Sans",
    cssStack: '"Plus Jakarta Sans", sans-serif',
    googleFamily: "Plus Jakarta Sans",
  },
  {
    value: "DM Sans",
    label: "DM Sans",
    category: "Sans",
    cssStack: '"DM Sans", sans-serif',
    googleFamily: "DM Sans",
  },
  {
    value: "Montserrat",
    label: "Montserrat",
    category: "Sans",
    cssStack: '"Montserrat", sans-serif',
    googleFamily: "Montserrat",
  },
  {
    value: "Outfit",
    label: "Outfit",
    category: "Sans",
    cssStack: '"Outfit", sans-serif',
    googleFamily: "Outfit",
  },
  {
    value: "Space Grotesk",
    label: "Space Grotesk",
    category: "Display",
    cssStack: '"Space Grotesk", sans-serif',
    googleFamily: "Space Grotesk",
  },
  {
    value: "Manrope",
    label: "Manrope",
    category: "Sans",
    cssStack: '"Manrope", sans-serif',
    googleFamily: "Manrope",
  },
  {
    value: "Open Sans",
    label: "Open Sans",
    category: "Sans",
    cssStack: '"Open Sans", sans-serif',
    googleFamily: "Open Sans",
  },
  {
    value: "Lato",
    label: "Lato",
    category: "Sans",
    cssStack: '"Lato", sans-serif',
    googleFamily: "Lato",
  },
  {
    value: "Playfair Display",
    label: "Playfair Display",
    category: "Serif",
    cssStack: '"Playfair Display", Georgia, serif',
    googleFamily: "Playfair Display",
  },
  {
    value: "Lora",
    label: "Lora",
    category: "Serif",
    cssStack: '"Lora", Georgia, serif',
    googleFamily: "Lora",
  },
  {
    value: "Merriweather",
    label: "Merriweather",
    category: "Serif",
    cssStack: '"Merriweather", Georgia, serif',
    googleFamily: "Merriweather",
  },
  {
    value: "JetBrains Mono",
    label: "JetBrains Mono",
    category: "Mono",
    cssStack: '"JetBrains Mono", monospace',
    googleFamily: "JetBrains Mono",
  },
  {
    value: "Fira Code",
    label: "Fira Code",
    category: "Mono",
    cssStack: '"Fira Code", monospace',
    googleFamily: "Fira Code",
  },
];

const BUILTIN_FONTS = new Set([
  "",
  "inherit",
  "inter",
  "roboto",
  "system",
  "instrument",
  "georgia",
]);

const loadedFontsCache = new Set<string>();

export function loadGoogleFont(fontName: string): void {
  if (typeof document === "undefined") return;
  const trimmed = fontName.trim();
  const lower = trimmed.toLowerCase();
  if (!trimmed || BUILTIN_FONTS.has(lower)) return;
  const matched = CURATED_FONT_OPTIONS.find(
    (o) => o.value.toLowerCase() === lower || o.label.toLowerCase() === lower
  );
  const familyName = matched?.googleFamily ?? trimmed;
  if (BUILTIN_FONTS.has(familyName.toLowerCase()) || loadedFontsCache.has(familyName)) {
    return;
  }
  loadedFontsCache.add(familyName);
  const id = `studio-gfont-${familyName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(familyName).replace(/%20/g, "+")}:wght@300;400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
}

export function getFontDisplayLabel(value: string): string {
  if (!value || value === "inherit") return "Inherit Global";
  const lower = value.toLowerCase();
  const found = CURATED_FONT_OPTIONS.find(
    (o) => o.value.toLowerCase() === lower || o.label.toLowerCase() === lower
  );
  return found ? found.label : value;
}

export function resolveFontFamilyCss(
  family: TypographyRoleStyle["fontFamily"],
  bodyFont: StudioSettings["bodyFont"]
): string {
  const effective = !family || family === "inherit" ? bodyFont : family;
  const normalized = effective.trim().toLowerCase();
  if (normalized === "roboto") {
    return 'var(--font-roboto), "Roboto", sans-serif';
  }
  if (normalized === "system") {
    return '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  }
  if (normalized === "instrument") {
    return 'var(--font-instrument-serif), "Iowan Old Style", Georgia, serif';
  }
  if (normalized === "georgia") {
    return 'Georgia, "Times New Roman", serif';
  }
  if (normalized === "inter") {
    return 'var(--font-inter), -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif';
  }
  const matched = CURATED_FONT_OPTIONS.find(
    (o) => o.value.toLowerCase() === normalized || o.label.toLowerCase() === normalized
  );
  if (matched) return matched.cssStack;
  const safeName = effective.replace(/["'\\;{}]/g, "");
  return `"${safeName}", var(--font-inter), -apple-system, BlinkMacSystemFont, sans-serif`;
}

export function computeCardShadowCss(
  cardAppearance: StudioSettings["cardAppearance"],
  shadowStrength: number
): string {
  const s = Math.max(0, Math.min(100, shadowStrength)) / 100;
  if (cardAppearance === "flat" || s <= 0.01) {
    return "none";
  }
  const blur = Math.round(10 + s * 46);
  const yOffset = Math.round(4 + s * 22);
  const spread = -Math.round(4 + s * 20);
  const shadowAlpha = (0.08 + s * 0.48).toFixed(3);
  const topHighlightAlpha = cardAppearance === "bordered" ? 0.35 : 0.4 + s * 0.45;
  return `inset 0 1px 0 rgba(255, 255, 255, ${topHighlightAlpha.toFixed(2)}), 0 ${yOffset}px ${blur}px ${spread}px rgba(28, 16, 10, ${shadowAlpha})`;
}

export function computeTypographyCssVars(
  settings: Pick<
    StudioSettings,
    | "bodyFont"
    | "baseFontSize"
    | "fontWeight"
    | "textScale"
    | "textColor"
    | "textDensity"
    | "highContrast"
    | "typographyRoles"
  >,
  isDarkSurface: boolean
): Record<string, string> {
  const defaultTextBase = isDarkSurface ? "#f4f7ff" : "#161412";
  const hasTextOverride = Boolean(settings.textColor) || settings.textDensity < 100;

  let ink: string;
  let ink2: string;
  let muted: string;
  let faint: string;

  if (settings.highContrast && !settings.textColor) {
    ink = isDarkSurface ? "#ffffff" : "#0a0908";
    ink2 = isDarkSurface ? "#e2e8f0" : "#1c1917";
    muted = isDarkSurface ? "#cbd5e1" : "#2f2a25";
    faint = isDarkSurface ? "#94a3b8" : "#4f4942";
  } else if (hasTextOverride) {
    const resolvedText = settings.textColor || defaultTextBase;
    const density = settings.textDensity;
    ink = `color-mix(in srgb, ${resolvedText} ${density}%, transparent)`;
    ink2 = `color-mix(in srgb, ${resolvedText} ${Math.round(density * 0.86)}%, transparent)`;
    muted = `color-mix(in srgb, ${resolvedText} ${Math.round(density * 0.72)}%, transparent)`;
    faint = `color-mix(in srgb, ${resolvedText} ${Math.round(density * 0.56)}%, transparent)`;
  } else {
    ink = isDarkSurface ? "#f4f7ff" : "#161412";
    ink2 = isDarkSurface ? "#d6def5" : "#2f2b27";
    muted = isDarkSurface ? "rgba(244,247,255,0.72)" : "#554f48";
    faint = isDarkSurface ? "rgba(244,247,255,0.52)" : "#857e75";
  }

  const scale = (settings.baseFontSize / 14) * (settings.textScale / 100);
  const scaledFontPx = (settings.baseFontSize * (settings.textScale / 100)).toFixed(2);
  const baseWeight =
    settings.fontWeight === "light"
      ? "300"
      : settings.fontWeight === "medium"
        ? "500"
        : settings.fontWeight === "semibold"
          ? "600"
          : settings.fontWeight === "bold"
            ? "700"
            : settings.fontWeight === "extrabold"
              ? "800"
              : "400";

  const vars: Record<string, string> = {
    "--ink": ink,
    "--ink-2": ink2,
    "--muted": muted,
    "--faint": faint,
    "--base-font-size": `${scaledFontPx}px`,
    "--font-weight-base": baseWeight,
    "--ui-font-scale": scale.toFixed(3),
    "--typo-body-font": resolveFontFamilyCss("inherit", settings.bodyFont),
  };

  const roles = settings.typographyRoles ?? DEFAULT_TYPOGRAPHY_ROLES;
  const roleKeys: TypographyRoleKey[] = [
    "h1",
    "heading",
    "description",
    "kpi",
    "caption",
  ];

  for (const key of roleKeys) {
    const role = roles[key] ?? DEFAULT_TYPOGRAPHY_ROLES[key];
    const defaultRoleColor =
      key === "description" ? muted : key === "caption" ? faint : ink;
    const roleColor = role.color
      ? role.opacity < 100
        ? `color-mix(in srgb, ${role.color} ${role.opacity}%, transparent)`
        : role.color
      : role.opacity < 100
        ? `color-mix(in srgb, ${defaultRoleColor} ${role.opacity}%, transparent)`
        : defaultRoleColor;

    vars[`--typo-${key}-font`] = resolveFontFamilyCss(
      role.fontFamily,
      settings.bodyFont
    );
    vars[`--typo-${key}-size`] = `${(role.fontSize * scale).toFixed(2)}px`;
    vars[`--typo-${key}-weight`] = String(role.fontWeight);
    vars[`--typo-${key}-lh`] = String(role.lineHeight);
    vars[`--typo-${key}-ls`] = `${role.letterSpacing}px`;
    vars[`--typo-${key}-color`] = roleColor;
  }

  return vars;
}

export function computeComponentCssVars(
  settings: Pick<
    StudioSettings,
    | "cardRadius"
    | "cardBorderWidth"
    | "cardBorderOpacity"
    | "cardDepth"
    | "cardAppearance"
    | "buttonAppearance"
    | "buttonRadius"
    | "buttonIntensity"
    | "shadowLevel"
    | "shadowStrength"
    | "dividerStyle"
  >
): Record<string, string> {
  const borderAlpha =
    settings.cardAppearance === "bordered"
      ? Math.max(0.45, settings.cardBorderOpacity / 100)
      : Math.max(0, Math.min(100, settings.cardBorderOpacity)) / 100;
  const resolvedBorderWidth =
    settings.cardAppearance === "flat"
      ? 0
      : settings.cardAppearance === "bordered"
        ? Math.max(1.5, settings.cardBorderWidth)
        : settings.cardBorderWidth;
  const resolvedShadowStrength =
    settings.shadowLevel === "none" ? 0 : settings.shadowStrength;
  const depthFactor = Math.max(0, Math.min(100, settings.cardDepth)) / 100;
  const btnRadiusCss =
    settings.buttonRadius >= 28 ? "9999px" : `${settings.buttonRadius}px`;

  return {
    "--r-card": `${settings.cardRadius}px`,
    "--card-border-width": `${resolvedBorderWidth}px`,
    "--card-border-alpha": borderAlpha.toFixed(2),
    "--card-depth": depthFactor.toFixed(2),
    "--card-depth-lift": `${Math.round(depthFactor * 6)}px`,
    "--card-shadow": computeCardShadowCss(
      settings.cardAppearance,
      resolvedShadowStrength
    ),
    "--r-btn": btnRadiusCss,
    "--btn-intensity": `${settings.buttonIntensity}%`,
  };
}
