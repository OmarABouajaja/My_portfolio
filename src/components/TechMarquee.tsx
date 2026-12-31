import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Cpu, Wifi, Code2, Database, GitBranch, Box, Cog, Layers,
  Radio, Server, Terminal, Bot, Workflow, CircuitBoard, Zap, Globe,
} from "lucide-react";
import { SectionHeader } from "@/components/BentoSection";
import { safeFetchAll } from "@/integrations/supabase/safeFetch";
import { SortControl } from "@/components/SortControl";
import { sortItems, useSectionSort } from "@/lib/sortItems";

const ICON_MAP: Record<string, React.ReactNode> = {
  code: <Code2 className="h-3.5 w-3.5" />,
  globe: <Globe className="h-3.5 w-3.5" />,
  server: <Server className="h-3.5 w-3.5" />,
  database: <Database className="h-3.5 w-3.5" />,
  layers: <Layers className="h-3.5 w-3.5" />,
  zap: <Zap className="h-3.5 w-3.5" />,
  box: <Box className="h-3.5 w-3.5" />,
  circuit: <CircuitBoard className="h-3.5 w-3.5" />,
  cpu: <Cpu className="h-3.5 w-3.5" />,
  radio: <Radio className="h-3.5 w-3.5" />,
  terminal: <Terminal className="h-3.5 w-3.5" />,
  bot: <Bot className="h-3.5 w-3.5" />,
  workflow: <Workflow className="h-3.5 w-3.5" />,
  git: <GitBranch className="h-3.5 w-3.5" />,
  wifi: <Wifi className="h-3.5 w-3.5" />,
  cog: <Cog className="h-3.5 w-3.5" />,
};

type Skill = {
  id: string;
  name: string;
  icon: string;
  display_order: number;
  created_at?: string;
};

const renderIcon = (iconStr: string) => {
  if (!iconStr) return <Code2 className="h-4 w-4" />;
  if (iconStr.startsWith("/") || iconStr.startsWith("http")) {
    return <img src={iconStr} alt="icon" className="h-5 w-5 object-contain" />;
  }
  return ICON_MAP[iconStr] ?? <Code2 className="h-4 w-4" />;
};



const COPY = {
  en: { eyebrow: "// 04_runtime", title: "Tech Stack", subtitle: "Modules currently loaded into the runtime." },
  es: { eyebrow: "// 04_runtime", title: "Stack Técnico", subtitle: "Módulos cargados actualmente en el runtime." },
  fr: { eyebrow: "// 04_runtime", title: "Stack technique", subtitle: "Modules actuellement chargés dans le runtime." },
  ar: { eyebrow: "// 04_runtime", title: "المكونات التقنية", subtitle: "الوحدات المحمّلة حاليًا في النظام." },
};

export const TechMarquee = ({ onStatusChange }: { onStatusChange?: (hasContent: boolean) => void }) => {
  const { i18n } = useTranslation();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [sortState, setSortMode] = useSectionSort("skills", "perso");
  const lang = (i18n.language as keyof typeof COPY) || "en";
  const c = COPY[lang] ?? COPY.en;

  useEffect(() => {
    let active = true;
    safeFetchAll<Skill>("skills", { order: "display_order", ascending: true }).then((data) => {
      if (!active) return;
      setSkills(data);
      setLoaded(true);
      onStatusChange?.(data.length > 0);
    });
    return () => { active = false; };
  }, [onStatusChange]);

  const sortedSkills = useMemo(
    () =>
      sortItems(skills, sortState, {
        getOrder: (s) => s.display_order ?? 0,
        getDate: (s) => s.created_at,
        getName: (s) => s.name,
        locale: i18n.language,
      }),
    [skills, sortState, i18n.language]
  );

  if (!loaded || skills.length === 0) return null;

  // Duplicate twice for seamless loop (without mutating during render)
  const row = [...sortedSkills, ...sortedSkills];
  const reversedRow = [...row].reverse();

  return (
    <section className="relative mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-20">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeader eyebrow={c.eyebrow} title={c.title} subtitle={c.subtitle} />
        <SortControl id="skills" value={sortState} onChange={setSortMode} className="self-start sm:self-end shrink-0" />
      </div>

      <div className="mt-10 relative overflow-hidden group/track">
        {/* edge fade masks */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 sm:w-24 bg-gradient-to-r from-background to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 sm:w-24 bg-gradient-to-l from-background to-transparent" />

        <div className="flex gap-3 marquee-track hover:[animation-play-state:paused]">
          {row.map((s, i) => (
            <div
              key={`${s.id}-${i}`}
              className="glass-panel flex shrink-0 items-center gap-3 rounded-full px-5 py-2.5 transition-all duration-300 group-hover/track:opacity-40 hover:!opacity-100 hover:scale-110 hover:border-primary/60 hover:shadow-glow-primary shadow-[inset_0_0_12px_hsl(var(--primary)/0.04)] cursor-default"
            >
              <div className="text-primary flex items-center justify-center">{renderIcon(s.icon)}</div>
              <span className="terminal-text text-sm uppercase tracking-wider text-foreground font-semibold">
                {s.name}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-3 flex gap-3 marquee-track-reverse hover:[animation-play-state:paused]">
          {reversedRow.map((s, i) => (
            <div
              key={`r-${s.id}-${i}`}
              className="glass-panel flex shrink-0 items-center gap-3 rounded-full px-5 py-2.5 transition-all duration-300 group-hover/track:opacity-40 hover:!opacity-100 hover:scale-110 hover:border-secondary/60 hover:shadow-glow-secondary shadow-[inset_0_0_12px_hsl(var(--secondary)/0.04)] cursor-default"
            >
              <div className="text-secondary flex items-center justify-center">{renderIcon(s.icon)}</div>
              <span className="terminal-text text-sm uppercase tracking-wider text-foreground font-semibold">
                {s.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
