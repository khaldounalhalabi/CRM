import {
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { themeContext } from "./themeContext";
const STORAGE_KEY = "crm-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";
type Theme = "light" | "dark" | "system";
function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* Storage may be unavailable. */
  }
  return "system";
}
function subscribe(callback: () => void) {
  const media = window.matchMedia(DARK_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function isSystemDark() {
  return window.matchMedia(DARK_QUERY).matches;
}
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setPreference] = useState<Theme>(readTheme);
  const systemDark = useSyncExternalStore(subscribe, isSystemDark, () => false);
  const resolvedTheme =
    theme === "system" ? (systemDark ? "dark" : "light") : theme;
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(resolvedTheme);
    root.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);
  function setTheme(value: Theme) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* Storage may be unavailable. */
    }
    setPreference(value);
  }
  return (
    <themeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </themeContext.Provider>
  );
}
