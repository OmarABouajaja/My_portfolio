import { useState, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { BookOpen, Calendar, ArrowUpRight } from "lucide-react";
import { safeFetchAll } from "@/integrations/supabase/safeFetch";
import { useLocalized } from "@/hooks/useLocalized";
import { SectionHeader } from "@/components/BentoSection";
import { SortControl } from "@/components/SortControl";
import { sortItems, useSectionSort } from "@/lib/sortItems";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type BlogPost = {
  id: string;
  slug: string;
  title_en: string; title_es: string | null; title_fr: string | null; title_ar: string | null;
  summary_en: string; summary_es: string | null; summary_fr: string | null; summary_ar: string | null;
  content_en: string; content_es?: string | null; content_fr?: string | null; content_ar?: string | null;
  image_url: string | null;
  published: boolean;
  published_at: string;
  created_at?: string;
  display_order?: number;
};

export const BlogSection = ({ onStatusChange }: { onStatusChange?: (hasContent: boolean) => void }) => {
  const { t, i18n } = useTranslation();
  const { pick } = useLocalized();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [sortState, setSortMode] = useSectionSort("blog", "date");

  useEffect(() => {
    let active = true;
    safeFetchAll<BlogPost>("blog_posts", { order: "published_at", ascending: false }).then((data) => {
      if (!active) return;
      const published = data.filter((p) => p.published);
      setPosts(published);
      setLoaded(true);
      onStatusChange?.(published.length > 0);
    });
    return () => { active = false; };
  }, [onStatusChange]);

  const sortedPosts = useMemo(
    () =>
      sortItems(posts, sortState, {
        getOrder: (p) => p.display_order ?? posts.indexOf(p),
        getDate: (p) => p.published_at ?? p.created_at,
        getName: (p) => pick(p, "title"),
        locale: i18n.language,
      }),
    [posts, sortState, pick, i18n.language]
  );

  if (!loaded || posts.length === 0) return null;

  return (
    <section id="blog" className="relative mx-auto max-w-6xl px-4 sm:px-6 py-16 sm:py-24">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <SectionHeader eyebrow="// 06_data_streams" title={t("blog.title")} subtitle={t("blog.subtitle")} />
        <SortControl id="blog" value={sortState} onChange={setSortMode} className="self-start sm:self-end shrink-0" />
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {sortedPosts.map((post, idx) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ delay: idx * 0.1 }}
            onClick={() => setSelectedPost(post)}
            className="group flex flex-col glass-panel spotlight-container relative overflow-hidden rounded-xl transition hover:border-primary/50 hover:shadow-glow-primary cursor-pointer"
          >
            <div className="pointer-events-none absolute inset-0 bg-gradient-cyber opacity-0 transition group-hover:opacity-[0.03]" />
            
            {post.image_url && (
              <div className="h-40 overflow-hidden border-b border-border/50 bg-background-elevated/30">
                <img 
                  src={post.image_url} 
                  alt={pick(post, "title")} 
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105" 
                />
              </div>
            )}
            
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center gap-2 terminal-text text-[10px] uppercase text-muted-foreground mb-3">
                <Calendar className="h-3 w-3" />
                {new Date(post.published_at || post.created_at || Date.now()).toLocaleDateString()}
              </div>
              
              <h3 className="font-display text-xl font-semibold leading-tight group-hover:text-primary transition">
                {pick(post, "title")}
              </h3>
              
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                {pick(post, "summary")}
              </p>
              
              <div className="mt-auto pt-6">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedPost(post);
                  }}
                  className="inline-flex items-center gap-1.5 terminal-text text-[10px] uppercase tracking-widest text-primary hover:text-primary/80 transition"
                >
                  <BookOpen className="h-3 w-3" />
                  {t("blog.readMore")}
                  <ArrowUpRight className="h-3 w-3 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Article Reader Modal (prevents broken /blog/:slug 404 navigation) */}
      <Dialog open={!!selectedPost} onOpenChange={(open) => !open && setSelectedPost(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto border-primary/40 bg-background/95 backdrop-blur-xl shadow-glow-primary p-0 sm:rounded-2xl">
          {selectedPost && (
            <div>
              {selectedPost.image_url && (
                <div className="relative h-56 sm:h-72 w-full bg-background-elevated overflow-hidden border-b border-border/40">
                  <img
                    src={selectedPost.image_url}
                    alt={pick(selectedPost, "title")}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 sm:p-8 space-y-5">
                <DialogHeader>
                  <div className="flex items-center gap-2 terminal-text text-[10px] uppercase tracking-widest text-primary mb-2">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(selectedPost.published_at || selectedPost.created_at || Date.now()).toLocaleDateString()}
                  </div>
                  <DialogTitle className="text-2xl sm:text-3xl font-display font-bold leading-tight">
                    {pick(selectedPost, "title")}
                  </DialogTitle>
                </DialogHeader>
                <p className="text-sm font-medium text-muted-foreground border-l-2 border-primary/40 pl-4">
                  {pick(selectedPost, "summary")}
                </p>
                <div className="pt-4 border-t border-border/40 text-sm sm:text-base leading-relaxed text-foreground/90 whitespace-pre-wrap">
                  {pick(selectedPost, "content")}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
