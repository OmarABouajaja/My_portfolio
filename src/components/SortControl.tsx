import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ArrowDown, ArrowUp, Calendar, SlidersHorizontal, Type } from "lucide-react";
import type { SortMode, SortState } from "@/lib/sortItems";

interface SortControlProps {
  id: string;
  value: SortState;
  onChange: (mode: SortMode) => void;
  className?: string;
}

const OPTIONS: { mode: SortMode; labelKey: string; fallback: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { mode: "perso", labelKey: "sort.perso", fallback: "Perso", icon: SlidersHorizontal },
  { mode: "date", labelKey: "sort.date", fallback: "Date", icon: Calendar },
  { mode: "name", labelKey: "sort.name", fallback: "Name", icon: Type },
];

export const SortControl = ({ id, value, onChange, className = "" }: SortControlProps) => {
  const { t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t("sort.label", "Sort order")}
      className={`inline-flex items-center gap-0.5 rounded-full border border-border/50 bg-background-elevated/60 p-1 backdrop-blur-xl ${className}`}
    >
      {OPTIONS.map(({ mode, labelKey, fallback, icon: Icon }) => {
        const isActive = value.mode === mode;
        const DirIcon = value.direction === "asc" ? ArrowUp : ArrowDown;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => onChange(mode)}
            aria-pressed={isActive}
            title={
              isActive
                ? `${t(labelKey, fallback)} (${value.direction === "asc" ? t("sort.asc", "Ascending") : t("sort.desc", "Descending")})`
                : t(labelKey, fallback)
            }
            className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 terminal-text text-[10px] font-medium uppercase tracking-[0.14em] transition-colors ${
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={`sort-pill-${id}`}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-full border border-primary/35 bg-primary/10 shadow-[0_0_12px_hsl(var(--primary)/0.18)]"
              />
            )}
            <Icon className="relative z-[1] h-3 w-3" />
            <span className="relative z-[1]">{t(labelKey, fallback)}</span>
            {isActive && <DirIcon className="relative z-[1] h-2.5 w-2.5 opacity-80" />}
          </button>
        );
      })}
    </div>
  );
};
