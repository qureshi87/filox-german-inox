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

export const siteThemeChangeEvent = "filox-site-theme-change";

export function isSiteColorScheme(value: unknown): value is SiteColorScheme {
  return siteColorSchemes.some((scheme) => scheme.id === value);
}

export function publishSiteColorScheme(scheme: SiteColorScheme): void {
  document.documentElement.dataset.siteTheme = scheme;
  window.dispatchEvent(
    new CustomEvent(siteThemeChangeEvent, { detail: scheme }),
  );
}
