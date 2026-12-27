import { use } from "react";
import { themeContext } from "./themeContext";
export function useTheme() {
  const context = use(themeContext);
  if (!context) throw new Error("ThemeProvider is required.");
  return context;
}
