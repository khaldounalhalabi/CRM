import { createContext } from "react";
type ThemeState = {
  theme: "light" | "dark" | "system";
  resolvedTheme: "light" | "dark";
  setTheme: (theme: "light" | "dark" | "system") => void;
};
export const themeContext = createContext<ThemeState | null>(null);
