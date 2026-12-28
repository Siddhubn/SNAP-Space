import * as React from "react";
import { extractPhotoAccent, type PhotoAccent } from "@/lib/color-extract";
import type { ViewName } from "@/types/bootstrap";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const THEME_KEY = "snapspace-theme";
const ADAPTIVE_KEY = "snapspace-adaptive-accent";

interface ThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setTheme: (mode: ThemeMode) => void;
  adaptiveAccent: boolean;
  setAdaptiveAccent: (enabled: boolean) => void;
  ambientAccent: PhotoAccent | null;
  setAmbientPhotoUrl: (url: string | null) => void;
}

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: "system",
  resolvedTheme: "light",
  setTheme: () => {},
  adaptiveAccent: true,
  setAdaptiveAccent: () => {},
  ambientAccent: null,
  setAmbientPhotoUrl: () => {},
});

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredTheme(): ThemeMode {
  try {
    const val = localStorage.getItem(THEME_KEY);
    if (val === "light" || val === "dark" || val === "system") return val;
  } catch {
    // ignore storage errors
  }
  return "system";
}

function readStoredAdaptive(): boolean {
  try {
    const val = localStorage.getItem(ADAPTIVE_KEY);
    if (val === "false") return false;
  } catch {
    // ignore
  }
  return true;
}

export function ThemeProvider({
  view,
  children,
}: {
  view: ViewName;
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = React.useState<ThemeMode>(readStoredTheme);
  const [systemTheme, setSystemTheme] =
    React.useState<ResolvedTheme>(getSystemTheme);
  const [adaptiveAccent, setAdaptiveAccentState] =
    React.useState<boolean>(readStoredAdaptive);
  const [ambientPhotoUrl, setAmbientPhotoUrl] = React.useState<string | null>(
    null
  );
  const [ambientAccent, setAmbientAccent] = React.useState<PhotoAccent | null>(
    null
  );

  const resolvedTheme: ResolvedTheme =
    theme === "system" ? systemTheme : theme;

  // Listen for OS color-scheme changes
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) =>
      setSystemTheme(e.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Apply theme class, color-scheme meta, and view attribute on <html>
  React.useEffect(() => {
    const root = document.documentElement;
    root.dataset.view = view;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.style.colorScheme = resolvedTheme;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute(
        "content",
        theme === "system" ? "light dark" : resolvedTheme
      );
    }
  }, [theme, resolvedTheme, view]);

  // Extract photo accent when enabled
  React.useEffect(() => {
    let cancelled = false;
    if (!adaptiveAccent || !ambientPhotoUrl) {
      setAmbientAccent(null);
      return;
    }
    extractPhotoAccent(ambientPhotoUrl).then((accent) => {
      if (!cancelled) setAmbientAccent(accent);
    });
    return () => {
      cancelled = true;
    };
  }, [adaptiveAccent, ambientPhotoUrl]);

  // Push photo ambient CSS variables to :root
  React.useEffect(() => {
    const root = document.documentElement;
    if (adaptiveAccent && ambientAccent) {
      const isDark = resolvedTheme === "dark";
      root.style.setProperty(
        "--ambient-glow",
        isDark ? ambientAccent.glowDark : ambientAccent.glowLight
      );
      root.style.setProperty(
        "--ambient-border",
        isDark ? ambientAccent.borderDark : ambientAccent.borderLight
      );
      root.style.setProperty(
        "--ambient-surface",
        isDark ? ambientAccent.surfaceDark : ambientAccent.surfaceLight
      );
      root.style.setProperty(
        "--ambient-swatch",
        isDark ? ambientAccent.swatchDark : ambientAccent.swatchLight
      );
    } else {
      root.style.removeProperty("--ambient-glow");
      root.style.removeProperty("--ambient-border");
      root.style.removeProperty("--ambient-surface");
      root.style.removeProperty("--ambient-swatch");
    }
  }, [adaptiveAccent, ambientAccent, resolvedTheme]);

  const setTheme = React.useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {
      // ignore
    }
  }, []);

  const setAdaptiveAccent = React.useCallback((enabled: boolean) => {
    setAdaptiveAccentState(enabled);
    try {
      localStorage.setItem(ADAPTIVE_KEY, String(enabled));
    } catch {
      // ignore
    }
  }, []);

  const value = React.useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      adaptiveAccent,
      setAdaptiveAccent,
      ambientAccent,
      setAmbientPhotoUrl,
    }),
    [
      theme,
      resolvedTheme,
      setTheme,
      adaptiveAccent,
      setAdaptiveAccent,
      ambientAccent,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  return React.useContext(ThemeContext);
}
