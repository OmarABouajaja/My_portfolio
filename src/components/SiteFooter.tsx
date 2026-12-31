import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { SITE } from "@/config/siteConfig";
import { Terminal, Github, Linkedin, Mail, ArrowUp } from "lucide-react";

const NAV_LINKS = [
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "services", label: "Services", href: "#services" },
  { id: "timeline", label: "Timeline", href: "#timeline" },
  { id: "equipment", label: "Setup", href: "#equipment" },
  { id: "certifications", label: "Certifications", href: "#certifications" },
  { id: "blog", label: "Blog", href: "#blog" },
  { id: "contact", label: "Contact", href: "#contact" },
];

export const SiteFooter = ({ availableSections }: { availableSections?: string[] }) => {
  const { t } = useTranslation();
  const visibleLinks = availableSections
    ? NAV_LINKS.filter((l) => availableSections.includes(l.id))
    : NAV_LINKS;

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="relative border-t border-border/40 mt-12 overflow-hidden">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-80 w-[600px] rounded-full bg-primary/5 blur-3xl" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr] mb-12">
          {/* Brand column */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Terminal className="h-5 w-5 text-primary" />
              <span className="terminal-text text-sm font-bold text-foreground uppercase tracking-widest">
                {SITE.ownerName}
              </span>
            </div>
            <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
              {t("footer.tagline", "Building the future, one circuit at a time. Full-stack engineer & robotics specialist.")}
            </p>
            <div className="mt-5 flex gap-3">
              <SocialIcon href={`mailto:${SITE.email}`} label="Email">
                <Mail className="h-4 w-4" />
              </SocialIcon>
              <SocialIcon href={SITE.github} label="GitHub">
                <Github className="h-4 w-4" />
              </SocialIcon>
              <SocialIcon href={SITE.linkedin} label="LinkedIn">
                <Linkedin className="h-4 w-4" />
              </SocialIcon>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <span className="terminal-text text-[10px] uppercase tracking-widest text-muted-foreground block mb-4">
              // navigate
            </span>
            <ul className="space-y-2">
              {visibleLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-xs text-muted-foreground hover:text-primary transition-colors duration-200 flex items-center gap-1.5 group"
                  >
                    <span className="h-px w-3 bg-primary/0 group-hover:bg-primary/60 transition-all duration-300 group-hover:w-5" />
                    {t(`nav.${link.id}`, link.label)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Status */}
          <div>
            <span className="terminal-text text-[10px] uppercase tracking-widest text-muted-foreground block mb-4">
              // system_status
            </span>
            <div className="space-y-2.5">
              <StatusRow label="Uptime" value="99.9%" color="success" />
              <StatusRow label="Build" value="Passing" color="success" />
              <StatusRow label="Status" value="Available" color="primary" />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border/40 pt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="terminal-text text-[10px] uppercase tracking-widest text-muted-foreground">
            © {new Date().getFullYear()} {SITE.ownerName} — {t("footer.rights", "All systems operational")}
          </div>
          <motion.button
            onClick={scrollTop}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-1.5 text-[10px] terminal-text uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowUp className="h-3.5 w-3.5" />
            Back to top
          </motion.button>
        </div>
      </div>
    </footer>
  );
};

const SocialIcon = ({ href, label, children }: { href: string; label: string; children: React.ReactNode }) => (
  <motion.a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    whileHover={{ scale: 1.1, y: -2 }}
    whileTap={{ scale: 0.95 }}
    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/60 bg-background-elevated/40 text-muted-foreground hover:border-primary/60 hover:text-primary hover:shadow-glow-primary transition-colors duration-200"
  >
    {children}
  </motion.a>
);

const StatusRow = ({ label, value, color }: { label: string; value: string; color: "success" | "primary" }) => (
  <div className="flex items-center justify-between text-[11px]">
    <span className="text-muted-foreground">{label}</span>
    <div className="flex items-center gap-1.5">
      <span className={`h-1.5 w-1.5 rounded-full animate-pulse ${color === "success" ? "bg-success" : "bg-primary"}`} />
      <span className={`terminal-text ${color === "success" ? "text-success" : "text-primary"}`}>{value}</span>
    </div>
  </div>
);
