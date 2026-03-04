"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/theme-provider";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white/85 p-1 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/85">
      <ToggleButton
        active={theme === "light"}
        label="Light"
        onClick={() => setTheme("light")}
        icon={<Sun className="h-4 w-4" />}
      />
      <ToggleButton
        active={theme === "dark"}
        label="Dark"
        onClick={() => setTheme("dark")}
        icon={<Moon className="h-4 w-4" />}
      />
      <ToggleButton
        active={theme === "system"}
        label="System"
        onClick={() => setTheme("system")}
        icon={<Monitor className="h-4 w-4" />}
      />
    </div>
  );
}

function ToggleButton({
  active,
  label,
  onClick,
  icon
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition ${
        active
          ? "bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950"
          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      }`}
      aria-pressed={active}
      type="button"
    >
      {icon}
      {label}
    </button>
  );
}
