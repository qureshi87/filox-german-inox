export const siteColorSchemes = [
  {
    id: "default",
    name: "FILOX Charcoal & Gold",
    description: "Current dark charcoal and warm gold palette.",
    colors: ["#0c0d0e", "#26292b", "#d4ae7f", "#f1f0ed"],
  },
  {
    id: "blue-white",
    name: "Blue & White",
    description: "Clean white surfaces with professional blue accents.",
    colors: ["#f3f7fc", "#18324d", "#2764b3", "#25a4a0"],
  },
  {
    id: "forest",
    name: "Forest & Silver",
    description: "Soft ivory surfaces with refined forest-green accents.",
    colors: ["#f3f7f4", "#1e382c", "#34775a", "#83a997"],
  },
  {
    id: "burgundy",
    name: "Burgundy & Ivory",
    description: "Warm ivory surfaces with deep burgundy accents.",
    colors: ["#fbf6f3", "#38262a", "#8b3e4a", "#c0926b"],
  },
] as const;

export type SiteColorScheme = (typeof siteColorSchemes)[number]["id"];

export interface CustomSiteTheme {
  id: string;
  name: string;
  page_color: string;
  surface_color: string;
  accent_color: string;
  highlight_color: string;
}

export type CustomSiteThemeDraft = Omit<CustomSiteTheme, "id">;

export const siteThemeChangeEvent = "filox-site-theme-change";

const customThemeProperties = [
  "--theme-page",
  "--theme-page-rgb",
  "--theme-panel",
  "--theme-panel-raised",
  "--theme-text",
  "--theme-copy",
  "--theme-muted",
  "--theme-border",
  "--theme-accent",
  "--theme-accent-rgb",
  "--theme-accent-strong",
  "--theme-highlight",
  "--theme-accent-contrast",
] as const;

export function isSiteColorScheme(value: unknown): value is SiteColorScheme {
  return siteColorSchemes.some((scheme) => scheme.id === value);
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
}

export function isCustomSiteTheme(value: unknown): value is CustomSiteTheme {
  if (!value || typeof value !== "object") return false;
  const theme = value as Record<string, unknown>;
  return (
    typeof theme.id === "string" &&
    typeof theme.name === "string" &&
    isHexColor(theme.page_color) &&
    isHexColor(theme.surface_color) &&
    isHexColor(theme.accent_color) &&
    isHexColor(theme.highlight_color)
  );
}

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function contrastText(hex: string): string {
  const match = hex.slice(1).match(/.{2}/g);
  if (!match || match.length !== 3) return "#ffffff";
  const [r, g, b] = match.map((ch) => srgbToLinear(parseInt(ch, 16)));
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.35 ? "#18202a" : "#f7f8fa";
}

function rgbChannels(hex: string): string {
  const match = hex.slice(1).match(/.{2}/g);
  if (!match || match.length !== 3) return "255, 255, 255";
  return match.map((ch) => String(parseInt(ch, 16))).join(", ");
}

export function applyCustomSiteTheme(theme: CustomSiteTheme): void {
  const root = document.documentElement;
  const text = contrastText(theme.page_color);
  const accentText = contrastText(theme.accent_color);

  root.dataset.siteTheme = "custom";
  root.dataset.customTheme = "true";

  root.style.setProperty("--theme-page", theme.page_color);
  root.style.setProperty("--theme-page-rgb", rgbChannels(theme.page_color));
  root.style.setProperty("--theme-panel", theme.surface_color);
  root.style.setProperty(
    "--theme-panel-raised",
    `color-mix(in srgb, ${theme.surface_color} 84%, ${text})`,
  );
  root.style.setProperty("--theme-text", text);
  root.style.setProperty(
    "--theme-copy",
    `color-mix(in srgb, ${text} 76%, ${theme.page_color})`,
  );
  root.style.setProperty(
    "--theme-muted",
    `color-mix(in srgb, ${text} 58%, ${theme.page_color})`,
  );
  root.style.setProperty(
    "--theme-border",
    `color-mix(in srgb, ${text} 18%, transparent)`,
  );
  root.style.setProperty("--theme-accent", theme.accent_color);
  root.style.setProperty("--theme-accent-rgb", rgbChannels(theme.accent_color));
  root.style.setProperty(
    "--theme-accent-strong",
    `color-mix(in srgb, ${theme.accent_color} 82%, #000000)`,
  );
  root.style.setProperty("--theme-highlight", theme.highlight_color);
  root.style.setProperty("--theme-accent-contrast", accentText);
}

export function publishCustomSiteTheme(theme: CustomSiteTheme): void {
  applyCustomSiteTheme(theme);
  window.dispatchEvent(
    new CustomEvent(siteThemeChangeEvent, { detail: theme }),
  );
}

export function publishSiteColorScheme(scheme: SiteColorScheme): void {
  applySiteColorScheme(scheme);
  window.dispatchEvent(
    new CustomEvent(siteThemeChangeEvent, { detail: scheme }),
  );
}

export function applySiteColorScheme(scheme: SiteColorScheme): void {
  const root = document.documentElement;
  delete root.dataset.customTheme;
  for (const property of customThemeProperties) {
    root.style.removeProperty(property);
  }
  root.dataset.siteTheme = scheme;
}