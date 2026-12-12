import { Link } from "react-router-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/useTheme";

export function Brand({ preview = false }) {
  const logo = (
    <>
      <img src="/favicon.svg" alt="" width="32" height="32" />
      HelpDeskAI
    </>
  );
  return preview ? (
    <span className="brand">{logo}</span>
  ) : (
    <Link to="/" className="brand">
      {logo}
    </Link>
  );
}

export function ThemeSwitch() {
  const { isMidnight, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      className="theme-switch"
      onClick={toggleTheme}
      aria-label={isMidnight ? "Use light theme" : "Use midnight theme"}
    >
      {isMidnight ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}

export function AuthLayout({ title, description, children }) {
  return (
    <main className="sky auth-page">
      <header>
        <Brand />
        <ThemeSwitch />
      </header>
      <section className="app-card">
        <h1>{title}</h1>
        {description && (
          <p className="mb-6 text-center text-sm text-(--text-muted)">
            {description}
          </p>
        )}
        {children}
      </section>
    </main>
  );
}
