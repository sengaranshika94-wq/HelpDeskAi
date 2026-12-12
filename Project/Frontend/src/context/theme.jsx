import { useEffect, useMemo, useState } from "react";

import { ThemeContext } from "./useTheme";
const STORAGE_KEY = "helpdesk_theme";

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || "midnight";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      isMidnight: theme === "midnight",
      toggleTheme: () =>
        setTheme((prev) => (prev === "midnight" ? "light" : "midnight")),
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
