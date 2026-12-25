"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  isSiteColorScheme,
  siteThemeChangeEvent,
  type SiteColorScheme,
} from "@/lib/site-theme";

export default function SiteThemeSync() {
  useEffect(() => {
    let hasLocalChange = false;
    const applyTheme = (scheme: SiteColorScheme) => {
      document.documentElement.dataset.siteTheme = scheme;
    };
    const handleThemeChange = (event: Event) => {
      if (event instanceof CustomEvent && isSiteColorScheme(event.detail)) {
        hasLocalChange = true;
        applyTheme(event.detail);
      }
    };

    window.addEventListener(siteThemeChangeEvent, handleThemeChange);

    const previewScheme = new URLSearchParams(window.location.search).get(
      "themePreview",
    );
    if (isSiteColorScheme(previewScheme)) {
      applyTheme(previewScheme);
      return () =>
        window.removeEventListener(siteThemeChangeEvent, handleThemeChange);
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !supabaseKey) {
      console.error("Cannot load the published website theme: Supabase is not configured.");
      return () =>
        window.removeEventListener(siteThemeChangeEvent, handleThemeChange);
    }

    void createClient()
      .from("site_settings")
      .select("color_scheme")
      .eq("id", "default")
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          const isMissingSettingsTable =
            error.code === "PGRST205" || error.code === "42P01";
          if (!isMissingSettingsTable) {
            console.error("Could not load the published website theme.", error);
          }
          return;
        }
        if (!hasLocalChange && isSiteColorScheme(data?.color_scheme)) {
          applyTheme(data.color_scheme);
        }
      });

    return () =>
      window.removeEventListener(siteThemeChangeEvent, handleThemeChange);
  }, []);

  return null;
}
