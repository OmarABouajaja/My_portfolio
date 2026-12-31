import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cpu, Menu, X, Briefcase, Clock, Layers, Award, Mail, Monitor, BookOpen } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { Link, useNavigate } from "react-router-dom";
import { SITE } from "@/config/siteConfig";

interface SiteNavProps {
  availableSections?: string[];
}

export const SiteNav = ({ availableSections }: SiteNavProps) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Track scroll position for elevated glass styling
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMobileMenuOpen]);

  const items = useMemo(
    () =>
      [
        { id: "projects", label: t("nav.projects"), icon: Briefcase },
        { id: "services", label: t("nav.services"), icon: Layers },
        { id: "timeline", label: t("nav.timeline"), icon: Clock },
        { id: "equipment", label: t("nav.equipment", "Setup"), icon: Monitor },
        { id: "certifications", label: t("nav.certifications"), icon: Award },
        { id: "blog", label: t("nav.blog", "Blog"), icon: BookOpen },
        { id: "contact", label: t("nav.contact"), icon: Mail },
      ].filter((it) => !availableSections || availableSections.includes(it.id)),
    [t, availableSections]
  );

  // Re-observe whenever available sections change (sections mount after async fetch)
  useEffect(() => {
    const sectionIds = items.map((it) => it.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          setActiveSection(visible.target.id);
        }
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.body.style.overflow = "";
    setIsMobileMenuOpen(false);
    requestAnimationFrame(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        window.history.pushState(null, "", `#${id}`);
      }
    });
  };

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="fixed inset-x-0 top-0 z-40 px-3 sm:px-6 pointer-events-none"
    >
      <div
        className={`pointer-events-auto relative mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border backdrop-blur-2xl transition-all duration-300 ${
          scrolled
            ? "mt-2.5 px-3.5 py-1.5 sm:px-5 sm:py-2 border-primary/25 bg-background-elevated/85 shadow-[0_12px_40px_rgba(0,0,0,0.45),0_0_24px_hsl(var(--primary)/0.08)]"
            : "mt-3.5 px-3.5 py-2 sm:px-6 sm:py-2.5 border-border/50 bg-background-elevated/60 shadow-[0_8px_30px_rgba(0,0,0,0.28)]"
        }`}
      >
        {/* Subtle top specular hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent"
        />

        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="relative flex h-8 w-8 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary transition-all duration-300 group-hover:border-primary/60 group-hover:shadow-glow-primary">
            <Cpu className="h-4 w-4" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-success ring-2 ring-background-elevated animate-pulse" />
          </div>
          <span
            onDoubleClick={(e) => {
              e.preventDefault();
              navigate("/admin");
            }}
            className="terminal-text text-[11px] sm:text-xs font-semibold uppercase tracking-[0.22em] text-foreground transition-colors group-hover:text-primary cursor-default"
          >
            {SITE.brandHandle}
          </span>
        </Link>

        {/* Desktop navigation */}
        {items.length > 0 && (
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-0.5 rounded-full border border-border/40 bg-background/40 p-1"
          >
            {items.map((it) => {
              const Icon = it.icon;
              const isActive = activeSection === it.id;
              return (
                <a
                  key={it.id}
                  href={`#${it.id}`}
                  onClick={(e) => handleNavClick(e, it.id)}
                  className={`relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.18em] whitespace-nowrap transition-colors duration-200 ${
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-full border border-primary/35 bg-primary/10 shadow-[0_0_14px_hsl(var(--primary)/0.2)]"
                    />
                  )}
                  <Icon className="relative z-[1] h-3.5 w-3.5 shrink-0" />
                  <span className="relative z-[1]">{it.label}</span>
                </a>
              );
            })}
          </nav>
        )}

        {/* Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-2">
            <span aria-hidden="true" className="hidden lg:block h-5 w-px bg-border/50 mr-1" />
            <LanguageSwitcher />
            <ThemeSwitcher />
          </div>
          <button
            type="button"
            className="lg:hidden flex items-center justify-center h-9 w-9 rounded-full border border-border/40 bg-background/40 text-foreground hover:border-primary/40 hover:bg-primary/10 hover:text-primary transition-colors touch-target"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Full-Screen Mobile / Tablet Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="pointer-events-auto fixed inset-0 bg-background/85 backdrop-blur-xl z-40 lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            <motion.nav
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="pointer-events-auto fixed inset-x-0 top-20 bottom-0 z-50 flex flex-col items-center justify-center gap-2.5 px-6 lg:hidden overflow-y-auto py-8"
            >
              {items.map((it, idx) => {
                const Icon = it.icon;
                const isActive = activeSection === it.id;
                return (
                  <motion.a
                    key={it.id}
                    href={`#${it.id}`}
                    onClick={(e) => handleNavClick(e, it.id)}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ delay: idx * 0.04, duration: 0.25 }}
                    className={`w-full max-w-xs flex items-center justify-center gap-3 rounded-2xl border px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.18em] transition-all touch-target ${
                      isActive
                        ? "border-primary/40 bg-primary/10 text-primary shadow-glow-primary"
                        : "border-transparent text-foreground/80 hover:border-primary/25 hover:bg-primary/5 hover:text-primary"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {it.label}
                  </motion.a>
                );
              })}

              {/* Utilities Row */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: items.length * 0.04 + 0.08, duration: 0.25 }}
                className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-border/40 bg-background-elevated/60 px-5 py-3 backdrop-blur-xl"
              >
                <LanguageSwitcher />
                <div className="h-6 w-px bg-border/50" />
                <ThemeSwitcher />
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: items.length * 0.04 + 0.16, duration: 0.35 }}
                className="mt-6 flex flex-col items-center gap-1.5"
              >
                <span className="terminal-text text-[9px] uppercase tracking-[0.3em] text-muted-foreground/50">
                  {SITE.brandHandle}
                </span>
                <span className="h-px w-12 bg-primary/25" />
              </motion.div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </motion.header>
  );
};
