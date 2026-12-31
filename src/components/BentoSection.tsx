import { useEffect, useMemo, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Github, Server, Wifi, Database, Cog, Cloud } from "lucide-react";
import { safeFetchAll } from "@/integrations/supabase/safeFetch";
import { useLocalized } from "@/hooks/useLocalized";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SortControl } from "@/components/SortControl";
import { sortItems, useSectionSort } from "@/lib/sortItems";
import type { SiteMetadata } from "@/hooks/useSiteMetadata";

type Project = {
  id: string;
  slug: string;
  title_en: string; title_es: string | null; title_fr: string | null; title_ar: string | null;
  description_en: string; description_es: string | null; description_fr: string | null; description_ar: string | null;
  category: string;
  tech_stack: string[];
  image_url: string | null;
  live_url: string | null;
  github_url: string | null;
  drive_url: string | null;
  featured: boolean;
  display_order?: number;
  created_at?: string;
  updated_at?: string;
};

interface Props {
  meta?: SiteMetadata;
  onStatusChange?: (hasContent: boolean) => void;
}

export const BentoSection = ({ meta, onStatusChange }: Props) => {
  const { t, i18n } = useTranslation();
  const { pick } = useLocalized();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [sortState, setSortMode] = useSectionSort("projects", "perso");

  useEffect(() => {
    let active = true;
    safeFetchAll<Project>("projects", { order: "display_order", ascending: true }).then((data) => {
      if (!active) return;
      setProjects(data);
      setLoaded(true);
      onStatusChange?.(data.length > 0);
    });
    return () => { active = false; };
  }, [onStatusChange]);

  const sortedProjects = useMemo(
    () =>
      sortItems(projects, sortState, {
        getOrder: (p) => p.display_order ?? 0,
        getDate: (p) => p.created_at ?? p.updated_at,
        getName: (p) => pick(p, "title"),
        locale: i18n.language,
      }),
    [projects, sortState, pick, i18n.language]
  );

  if (!loaded || projects.length === 0) return null;

  const isPerso = sortState.mode === "perso";
  const featured = isPerso
    ? sortedProjects.filter((p) => p.featured).slice(0, 2)
    : sortedProjects.slice(0, 2);
  const featuredIds = new Set(featured.map((p) => p.id));
  const others = sortedProjects.filter((p) => !featuredIds.has(p.id));
  const lastBuild = meta ? new Date(meta.last_build).toLocaleDateString() : "—";

  return (
    <section id="projects" className="relative mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeader
          eyebrow="// 02_modules"
          title={t("bento.featured")}
          subtitle={t("bento.subtitle")}
        />
        <SortControl id="projects" value={sortState} onChange={setSortMode} className="self-start sm:self-end shrink-0" />
      </div>

      <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-6 md:auto-rows-[180px]">
        {/* Featured project 1 — large */}
        {featured[0] && (
          <BentoCard 
            className="md:col-span-4 md:row-span-2 group"
            onClick={featured[0].image_url ? () => setSelectedProject(featured[0]) : undefined}
          >
            <ProjectCardContent project={featured[0]} pick={pick} large />
          </BentoCard>
        )}

        {/* Live stats */}
        <BentoCard className="md:col-span-2">
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="terminal-text text-[10px] uppercase tracking-widest text-muted-foreground">
                {t("bento.liveStats")}
              </span>
              <span className="flex items-center gap-1 text-[10px] terminal-text uppercase text-success">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
                live
              </span>
            </div>
            <div className="space-y-2">
              <StatRow icon={<Database className="h-3.5 w-3.5" />} label={t("bento.activeProjects")} value={String(meta?.active_projects_count ?? projects.length)} />
              <StatRow icon={<Server className="h-3.5 w-3.5" />} label={t("bento.uptime")} value="99.9%" />
              <StatRow icon={<Wifi className="h-3.5 w-3.5" />} label={t("bento.lastBuild")} value={lastBuild} />
            </div>
          </div>
        </BentoCard>

        {/* Service categories */}
        <BentoCard className="md:col-span-2">
          <span className="terminal-text text-[10px] uppercase tracking-widest text-muted-foreground">
            {t("bento.services")}
          </span>
          <div className="mt-3 flex flex-wrap gap-2">
            {[t("services.robotics"), t("services.iot"), t("services.fullstack"), t("services.consulting")].map((s) => (
              <span key={s} className="rounded-full border border-primary/30 bg-primary/5 px-2.5 py-1 text-[11px] text-foreground">
                {s}
              </span>
            ))}
          </div>
        </BentoCard>

        {/* Featured project 2 */}
        {featured[1] && (
          <BentoCard 
            className="md:col-span-3 md:row-span-2 group"
            onClick={featured[1].image_url ? () => setSelectedProject(featured[1]) : undefined}
          >
            <ProjectCardContent project={featured[1]} pick={pick} />
          </BentoCard>
        )}

        {/* Other projects */}
        {others.map((p) => (
          <BentoCard 
            key={p.id} 
            className="md:col-span-3 group"
            onClick={p.image_url ? () => setSelectedProject(p) : undefined}
          >
            <ProjectCardContent project={p} pick={pick} compact />
          </BentoCard>
        ))}
      </div>

      {/* Cyber Effect Modal for Projects with Images */}
      <Dialog open={!!selectedProject} onOpenChange={(open) => !open && setSelectedProject(null)}>
        <DialogContent className="max-w-4xl border-primary/40 bg-background/95 backdrop-blur-xl shadow-glow-primary p-0 overflow-hidden sm:rounded-2xl">
          {selectedProject && (
            <div className="relative">
              {/* Cyber Image Header */}
              <div className="relative h-64 md:h-[400px] w-full bg-background-elevated overflow-hidden group/modal">
                <div className="absolute inset-0 bg-primary/20 mix-blend-overlay z-10 pointer-events-none group-hover/modal:opacity-40 transition-opacity"></div>
                {/* Animated Scanline Overlay */}
                <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
                  <div className="w-full h-3 bg-primary/30 blur-[2px] animate-[scan_3s_ease-in-out_infinite]" />
                </div>
                
                <img 
                  src={selectedProject.image_url!} 
                  alt={pick(selectedProject, "title")} 
                  className="w-full h-full object-cover object-center group-hover/modal:scale-105 transition-transform duration-700 ease-out"
                />
              </div>

              {/* Content Body */}
              <div className="p-6 md:p-8 space-y-6">
                <DialogHeader>
                  <div className="flex items-center gap-2 terminal-text text-[10px] uppercase tracking-widest text-primary mb-2">
                    <Cog className="h-4 w-4" />
                    {selectedProject.category}
                  </div>
                  <DialogTitle className="text-3xl md:text-4xl font-display font-bold">
                    {pick(selectedProject, "title")}
                  </DialogTitle>
                </DialogHeader>
                
                <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
                  {pick(selectedProject, "description")}
                </p>

                <div className="flex flex-wrap gap-2 pt-4 border-t border-border/40">
                  {selectedProject.tech_stack.map((tech) => (
                    <span key={tech} className="terminal-text text-[10px] uppercase font-bold rounded border border-primary/40 bg-primary/10 px-3 py-1.5 text-primary shadow-[0_0_8px_hsl(var(--primary)/0.2)]">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

const BentoCard = ({ children, className = "", onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 });
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"]);

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    setIsMobile(window.matchMedia("(max-width: 768px)").matches);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
    e.currentTarget.style.setProperty("--spot-x", `${mouseX}px`);
    e.currentTarget.style.setProperty("--spot-y", `${mouseY}px`);
  };

  const handleMouseLeave = () => {
    if (isMobile) return;
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        rotateX: isMobile ? 0 : rotateX,
        rotateY: isMobile ? 0 : rotateY,
        transformStyle: isMobile ? "flat" : "preserve-3d",
      }}
      className={`spotlight-container glass-panel relative rounded-xl p-5 transition-all duration-300 ${isMobile ? "" : "hover:-translate-y-1"} hover:border-primary/60 hover:shadow-glow-primary ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-cyber opacity-0 transition group-hover:opacity-[0.08]"
        style={{ transform: isMobile ? "none" : "translateZ(-10px)" }}
      />
      <div className="relative z-[1] h-full" style={{ transform: isMobile ? "none" : "translateZ(30px)" }}>
        {children}
      </div>
    </motion.div>
  );
};

const StatRow = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <div className="flex items-center justify-between border-b border-border/40 pb-1.5 last:border-none last:pb-0">
    <span className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="text-primary">{icon}</span>
      {label}
    </span>
    <span className="terminal-text text-sm text-foreground">{value}</span>
  </div>
);

interface PCProps { project: Project; pick: ReturnType<typeof useLocalized>["pick"]; large?: boolean; compact?: boolean }
const ProjectCardContent = ({ project, pick, large, compact }: PCProps) => (
  <div className="flex h-full flex-col">
    <div className="flex items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-2 terminal-text text-[10px] uppercase tracking-widest text-primary">
          <Cog className="h-3 w-3" />
          {project.category}
        </div>
        <h3 className={`mt-2 font-display font-semibold leading-tight ${large ? "text-3xl" : compact ? "text-lg" : "text-2xl"}`}>
          {pick(project, "title")}
        </h3>
      </div>
      <div className="flex gap-1">
        {project.github_url && (
          <a onClick={(e) => e.stopPropagation()} aria-label="GitHub" href={project.github_url} target="_blank" rel="noopener noreferrer" className="rounded-md border border-border p-1.5 text-muted-foreground hover:border-primary hover:text-primary">
            <Github className="h-3.5 w-3.5" />
          </a>
        )}
        {project.live_url && (
          <a onClick={(e) => e.stopPropagation()} aria-label="Live" href={project.live_url} target="_blank" rel="noopener noreferrer" className="rounded-md border border-border p-1.5 text-muted-foreground hover:border-primary hover:text-primary transition-colors">
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
        {project.drive_url && (
          <a onClick={(e) => e.stopPropagation()} aria-label="Google Drive" href={project.drive_url} target="_blank" rel="noopener noreferrer" className="rounded-md border border-border p-1.5 text-muted-foreground hover:border-[#008744] hover:text-[#008744] transition-colors">
            <Cloud className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>

    {!compact && (
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
        {pick(project, "description")}
      </p>
    )}

    <div className="mt-auto pt-4 flex flex-wrap gap-1.5">
      {project.tech_stack.slice(0, large ? 8 : 4).map((tech) => (
        <span key={tech} className="terminal-text text-[10px] uppercase font-bold rounded border border-primary/40 bg-primary/10 px-2 py-1 text-primary shadow-[0_0_8px_hsl(var(--primary)/0.2)]">
          {tech}
        </span>
      ))}
    </div>
  </div>
);

const SectionHeader = ({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.5 }}
  >
    <div className="terminal-text text-xs uppercase tracking-[0.4em] text-primary">{eyebrow}</div>
    <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight">{title}</h2>
    {subtitle && <p className="mt-3 max-w-xl text-muted-foreground">{subtitle}</p>}
  </motion.div>
);

export { SectionHeader };
