import { useEffect, useMemo, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useLocalized } from "@/hooks/useLocalized";
import { safeFetchAll } from "@/integrations/supabase/safeFetch";
import { Monitor, Cpu, Code2, Headphones, Terminal, ArrowUpRight, Zap, ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SectionHeader } from "@/components/BentoSection";
import { SortControl } from "@/components/SortControl";
import { sortItems, useSectionSort } from "@/lib/sortItems";

type Equipment = {
  id: string;
  name: string;
  category: "hardware" | "software" | "iot" | "audio";
  description_en: string; description_es: string | null; description_fr: string | null; description_ar: string | null;
  image_url: string | null;
  link_url: string | null;
  display_order: number;
  created_at?: string;
  updated_at?: string;
};

const CategoryIcon = ({ category, className = "w-4 h-4" }: { category: string; className?: string }) => {
  switch (category) {
    case "hardware": return <Monitor className={className} />;
    case "software": return <Code2 className={className} />;
    case "iot": return <Cpu className={className} />;
    case "audio": return <Headphones className={className} />;
    default: return <Terminal className={className} />;
  }
};

const CATEGORY_THEME: Record<string, { border: string; bg: string; text: string; glow: string }> = {
  hardware: { border: "border-primary/30", bg: "bg-primary/10", text: "text-primary", glow: "shadow-glow-primary" },
  software: { border: "border-secondary/30", bg: "bg-secondary/10", text: "text-secondary", glow: "shadow-glow-secondary" },
  iot: { border: "border-accent/30", bg: "bg-accent/10", text: "text-accent", glow: "shadow-[0_0_15px_hsl(var(--accent)/0.2)]" },
  audio: { border: "border-warning/30", bg: "bg-warning/10", text: "text-warning", glow: "shadow-[0_0_15px_hsl(var(--warning)/0.2)]" },
};

/* ─── 3D Tilt Card Component ─── */
interface CardProps {
  item: Equipment;
  category: string;
  pick: ReturnType<typeof useLocalized>["pick"];
  onClick: () => void;
  index: number;
}

const EquipmentCard = ({ item, category, pick, onClick, index }: CardProps) => {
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
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    x.set(mouseX / rect.width - 0.5);
    y.set(mouseY / rect.height - 0.5);
    e.currentTarget.style.setProperty("--spot-x", `${mouseX}px`);
    e.currentTarget.style.setProperty("--spot-y", `${mouseY}px`);
  };

  const handleMouseLeave = () => {
    if (isMobile) return;
    x.set(0);
    y.set(0);
  };

  const catTheme = CATEGORY_THEME[category] || CATEGORY_THEME.hardware;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        perspective: 1000,
      }}
      className={`spotlight-container glass-panel relative rounded-xl p-4 sm:p-5 transition-all duration-300 group cursor-pointer hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-primary border ${catTheme.border}`}
    >
      <div
        className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-cyber opacity-0 transition group-hover:opacity-[0.08]"
        style={{ transform: "translateZ(-10px)" }}
      />
      <div className="relative z-[1] flex flex-col h-full" style={{ transform: "translateZ(30px)" }}>
        {/* Top bar: Category + external link icon */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className={`flex items-center gap-1.5 terminal-text text-[10px] uppercase tracking-widest ${catTheme.text}`}>
            <CategoryIcon category={category} className="w-3.5 h-3.5" />
            {category}
          </div>
          {item.link_url && (
            <a
              href={item.link_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="rounded-md border border-border p-1.5 text-muted-foreground hover:border-primary hover:text-primary transition-colors touch-target flex items-center justify-center"
              aria-label="Direct link"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {/* Thumbnail Preview */}
        {item.image_url ? (
          <div className="w-full h-32 sm:h-36 rounded-lg overflow-hidden bg-background-elevated/60 border border-border/40 mb-3 relative group/thumb">
            <div className="absolute inset-0 bg-primary/10 mix-blend-overlay z-10 pointer-events-none group-hover/thumb:opacity-30 transition-opacity" />
            <img
              src={item.image_url}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          </div>
        ) : (
          <div className="w-full h-24 rounded-lg bg-background-elevated/40 border border-border/30 flex items-center justify-center text-muted-foreground/40 mb-3">
            <CategoryIcon category={category} className="w-8 h-8 opacity-40" />
          </div>
        )}

        {/* Title & Description */}
        <h4 className="font-display text-base sm:text-lg font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
          {item.name}
        </h4>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed">
          {pick(item, "description")}
        </p>

        {/* Bottom meta tag */}
        <div className="mt-auto pt-3 flex items-center justify-between border-t border-border/30 text-[10px] terminal-text text-muted-foreground">
          <span className="flex items-center gap-1 text-primary">
            <Zap className="w-3 h-3" /> specs
          </span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70 group-hover:text-foreground transition-colors">
            view details ↗
          </span>
        </div>
      </div>
    </motion.div>
  );
};

/* ─── Main EquipmentSection Component ─── */
export const EquipmentSection = ({ onStatusChange }: { onStatusChange?: (hasContent: boolean) => void }) => {
  const { t, i18n } = useTranslation();
  const { pick } = useLocalized();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Equipment | null>(null);
  const [sortState, setSortMode] = useSectionSort("equipment", "perso");

  useEffect(() => {
    let active = true;
    safeFetchAll<Equipment>("equipment", { order: "display_order", ascending: true }).then((data) => {
      if (!active) return;
      setEquipment(data);
      setLoaded(true);
      onStatusChange?.(data.length > 0);
    });
    return () => { active = false; };
  }, [onStatusChange]);

  const sortedEquipment = useMemo(
    () =>
      sortItems(equipment, sortState, {
        getOrder: (e) => e.display_order ?? 0,
        getDate: (e) => e.created_at ?? e.updated_at,
        getName: (e) => e.name,
        locale: i18n.language,
      }),
    [equipment, sortState, i18n.language]
  );

  if (!loaded || equipment.length === 0) return null;

  const categories = Array.from(new Set(equipment.map((e) => e.category)));

  return (
    <section id="equipment" className="relative mx-auto max-w-6xl px-4 sm:px-6 py-14 sm:py-24 border-t border-border/40">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeader
          eyebrow="// 04_arsenal"
          title={t("equipmentSection.title")}
          subtitle={t("equipmentSection.subtitle")}
        />
        <SortControl id="equipment" value={sortState} onChange={setSortMode} className="self-start sm:self-end shrink-0" />
      </div>

      <div className="mt-10 sm:mt-14 space-y-12 sm:space-y-16">
        {categories.map((category) => {
          const catTheme = CATEGORY_THEME[category] || CATEGORY_THEME.hardware;
          const items = sortedEquipment.filter((e) => e.category === category);

          return (
            <div key={category}>
              {/* Category Subheader */}
              <div className="flex items-center gap-3 mb-6">
                <div className={`p-2 rounded-lg ${catTheme.bg} ${catTheme.text} border ${catTheme.border}`}>
                  <CategoryIcon category={category} className="w-4 h-4" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-semibold capitalize text-foreground">
                  {category}
                </h3>
                <span className="terminal-text text-xs text-muted-foreground/60 ml-1">
                  ({items.length})
                </span>
                <div className="flex-1 h-px bg-gradient-to-r from-border/60 to-transparent ml-2" />
              </div>

              {/* Responsive Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {items.map((item, i) => (
                  <EquipmentCard
                    key={item.id}
                    item={item}
                    category={category}
                    pick={pick}
                    index={i}
                    onClick={() => setSelectedItem(item)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cyber Effect Modal for Equipment (Matches Bento Project Modal) */}
      <Dialog open={!!selectedItem} onOpenChange={(open) => !open && setSelectedItem(null)}>
        <DialogContent className="max-w-3xl border-primary/40 bg-background/95 backdrop-blur-xl shadow-glow-primary p-0 overflow-hidden sm:rounded-2xl max-h-[90vh] overflow-y-auto">
          {selectedItem && (
            <div className="relative">
              {/* Cyber Image Header */}
              {selectedItem.image_url ? (
                <div className="relative h-56 sm:h-72 md:h-80 w-full bg-background-elevated overflow-hidden group/modal border-b border-primary/20">
                  {/* Blurred Backdrop Glow */}
                  <div
                    className="absolute inset-0 bg-cover bg-center blur-2xl opacity-30 scale-110"
                    style={{ backgroundImage: `url(${selectedItem.image_url})` }}
                  />
                  <div className="absolute inset-0 bg-primary/10 mix-blend-overlay z-10 pointer-events-none" />

                  {/* Animated Scanline Overlay */}
                  <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
                    <div className="w-full h-3 bg-primary/40 blur-[2px] animate-[scan_3s_ease-in-out_infinite]" />
                  </div>

                  <img
                    src={selectedItem.image_url}
                    alt={selectedItem.name}
                    className="relative z-[5] w-full h-full object-contain p-4 group-hover/modal:scale-105 transition-transform duration-700 ease-out drop-shadow-2xl"
                  />
                </div>
              ) : (
                <div className="relative h-32 w-full bg-background-elevated flex items-center justify-center border-b border-border/40">
                  <CategoryIcon category={selectedItem.category} className="w-12 h-12 text-primary opacity-30" />
                </div>
              )}

              {/* Content Body */}
              <div className="p-6 sm:p-8 space-y-6">
                <DialogHeader>
                  <div className="flex items-center gap-2 terminal-text text-[10px] sm:text-xs uppercase tracking-widest text-primary mb-2">
                    <CategoryIcon category={selectedItem.category} className="h-4 w-4" />
                    <span>// arsenal_spec :: {selectedItem.category}</span>
                  </div>
                  <DialogTitle className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-foreground">
                    {selectedItem.name}
                  </DialogTitle>
                </DialogHeader>

                <p className="text-muted-foreground text-sm sm:text-base leading-relaxed">
                  {pick(selectedItem, "description")}
                </p>

                {/* Specs Pill List */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-border/40">
                  <span className="terminal-text text-[10px] uppercase font-bold rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5 text-primary shadow-[0_0_8px_hsl(var(--primary)/0.2)]">
                    status: operational
                  </span>
                  <span className="terminal-text text-[10px] uppercase font-bold rounded-md border border-border bg-background-elevated px-3 py-1.5 text-foreground">
                    category: {selectedItem.category}
                  </span>
                </div>

                {/* Actions */}
                {selectedItem.link_url && (
                  <div className="pt-2">
                    <a
                      href={selectedItem.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-cyber px-5 py-3 text-xs sm:text-sm font-semibold uppercase tracking-widest text-primary-foreground shadow-glow-primary transition-all hover:shadow-elevated hover:scale-[1.02] active:scale-[0.98] touch-target"
                    >
                      {t("equipmentSection.link")}
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
