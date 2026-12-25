"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  applyCustomSiteTheme,
  applySiteColorScheme,
  isCustomSiteTheme,
  isSiteColorScheme,
  siteThemeChangeEvent,
  type SiteColorScheme,
} from "@/lib/site-theme";

const DEFAULT_SCHEME: SiteColorScheme = "default";

function isMissingTableOrRowError(code?: string): boolean {
  return code === "PGRST116" || code === "PGRST205" || code === "42P01";
}

export default function SiteThemeSync() {
  useEffect(() => {
    let cancelled = false;
    let hasLocalChange = false;

    const handleThemeChange = (event: Event) => {
      if (!(event instanceof CustomEvent)) return;
      if (isSiteColorScheme(event.detail)) {
        hasLocalChange = true;
        applySiteColorScheme(event.detail);
      } else if (isCustomSiteTheme(event.detail)) {
        hasLocalChange = true;
        applyCustomSiteTheme(event.detail);
      }
    };

    window.addEventListener(siteThemeChangeEvent, handleThemeChange);

    const searchParams = new URLSearchParams(window.location.search);
    const previewScheme = searchParams.get("themePreview");
    if (isSiteColorScheme(previewScheme)) {
      applySiteColorScheme(previewScheme);
      return () => {
        cancelled = true;
        window.removeEventListener(siteThemeChangeEvent, handleThemeChange);
      };
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      if (!hasLocalChange) applySiteColorScheme(DEFAULT_SCHEME);
      console.error(
        "Cannot load the published website theme: Supabase is not configured.",
      );
      return () => {
        cancelled = true;
        window.removeEventListener(siteThemeChangeEvent, handleThemeChange);
      };
    }

    const supabase = createClient();

    const loadCustomTheme = (id: string, fallbackToDefault = false) => {
      void supabase
        .from("site_themes")
        .select(
          "id, name, page_color, surface_color, accent_color, highlight_color",
        )
        .eq("id", id)
        .maybeSingle()
        .then(({ data, error }) => {
          if (cancelled || hasLocalChange) return;

          if (error) {
            if (!isMissingTableOrRowError(error.code)) {
              console.error(
                "Could not load the published custom theme.",
                error,
              );
            }
            if (fallbackToDefault) applySiteColorScheme(DEFAULT_SCHEME);
            return;
          }

          if (!isCustomSiteTheme(data)) {
            console.error(
              "The published custom website theme is missing or invalid.",
            );
            if (fallbackToDefault) applySiteColorScheme(DEFAULT_SCHEME);
            return;
          }

          applyCustomSiteTheme(data);
        });
    };

    const previewCustomThemeId = searchParams.get("themePreviewCustom");
    if (previewCustomThemeId) {
      loadCustomTheme(previewCustomThemeId, true);
      return () => {
        cancelled = true;
        window.removeEventListener(siteThemeChangeEvent, handleThemeChange);
      };
    }

    void supabase
      .from("site_settings")
      .select("color_scheme, active_custom_theme_id")
      .eq("id", "default")
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled || hasLocalChange) return;

        if (error) {
          if (!isMissingTableOrRowError(error.code)) {
            console.error("Could not load the published website theme.", error);
          }
          applySiteColorScheme(DEFAULT_SCHEME);
          return;
        }

        if (data?.active_custom_theme_id) {
          loadCustomTheme(data.active_custom_theme_id, true);
          return;
        }

        if (isSiteColorScheme(data?.color_scheme)) {
          applySiteColorScheme(data.color_scheme);
        } else {
          applySiteColorScheme(DEFAULT_SCHEME);
        }
      });

    return () => {
      cancelled = true;
      window.removeEventListener(siteThemeChangeEvent, handleThemeChange);
    };
  }, []);

  return null;
}