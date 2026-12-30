"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./theme";

/**
 * Site-wide light/dark switch. Sizing and placement come from `className`;
 * the icons swap through the `dark` variant so they never flash on hydration.
 */
export function ThemeToggle({
  className = "",
  iconClassName = "size-[18px]",
}: {
  className?: string;
  iconClassName?: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const label =
    theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-paper-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink ${className}`}
    >
      <Moon
        aria-hidden="true"
        strokeWidth={1.75}
        className={`${iconClassName} dark:hidden`}
      />
      <Sun
        aria-hidden="true"
        strokeWidth={1.75}
        className={`hidden ${iconClassName} dark:block`}
      />
    </button>
  );
}
