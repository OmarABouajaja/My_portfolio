import { useCallback, useMemo, useState } from "react";

import { BootLoader } from "@/components/BootLoader";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollProgress } from "@/components/ScrollProgress";
import { SEOJsonLd } from "@/components/SEOJsonLd";
import { MobileNotice } from "@/components/MobileNotice";

// Content Modules
import { Hero } from "@/components/Hero";
import { BentoSection } from "@/components/BentoSection";
import { Timeline } from "@/components/Timeline";
import { TechMarquee } from "@/components/TechMarquee";
import { Testimonials } from "@/components/Testimonials";
import { BlogSection } from "@/components/BlogSection";
import { ContactSection } from "@/components/ContactSection";
import { ServicesSection } from "@/components/ServicesSection";
import { EquipmentSection } from "@/components/EquipmentSection";
import { CertificationsSection } from "@/components/CertificationsSection";

import { useSiteMetadata } from "@/hooks/useSiteMetadata";

const Index = () => {
  const metadataState = useSiteMetadata();
  const alreadyBooted = typeof window !== "undefined" && sessionStorage.getItem("boot_done") === "true";
  const [isBootSequenceComplete, setIsBootSequenceComplete] = useState(alreadyBooted);
  const [sectionHasContent, setSectionHasContent] = useState<Record<string, boolean>>({});

  const siteConfig = metadataState.status === "online" ? metadataState.data : undefined;

  const handleDone = useCallback(() => {
    sessionStorage.setItem("boot_done", "true");
    setIsBootSequenceComplete(true);
  }, []);

  const reportStatus = useCallback((id: string, hasContent: boolean) => {
    setSectionHasContent((prev) => (prev[id] === hasContent ? prev : { ...prev, [id]: hasContent }));
  }, []);

  const onProjectsStatus = useCallback((v: boolean) => reportStatus("projects", v), [reportStatus]);
  const onTechStackStatus = useCallback((v: boolean) => reportStatus("tech_stack", v), [reportStatus]);
  const onServicesStatus = useCallback((v: boolean) => reportStatus("services", v), [reportStatus]);
  const onTimelineStatus = useCallback((v: boolean) => reportStatus("timeline", v), [reportStatus]);
  const onEquipmentStatus = useCallback((v: boolean) => reportStatus("equipment", v), [reportStatus]);
  const onCertificationsStatus = useCallback((v: boolean) => reportStatus("certifications", v), [reportStatus]);
  const onTestimonialsStatus = useCallback((v: boolean) => reportStatus("testimonials", v), [reportStatus]);
  const onBlogStatus = useCallback((v: boolean) => reportStatus("blog", v), [reportStatus]);

  const availableSections = useMemo(() => {
    const visible: string[] = [];
    if (siteConfig?.enable_projects !== false && sectionHasContent.projects) visible.push("projects");
    if (siteConfig?.enable_services !== false && sectionHasContent.services) visible.push("services");
    if (siteConfig?.enable_timeline !== false && sectionHasContent.timeline) visible.push("timeline");
    if (siteConfig?.enable_equipment !== false && sectionHasContent.equipment) visible.push("equipment");
    if (siteConfig?.enable_certifications !== false && sectionHasContent.certifications) visible.push("certifications");
    if (siteConfig?.enable_blog !== false && sectionHasContent.blog) visible.push("blog");
    if (siteConfig?.enable_contact !== false) visible.push("contact");
    return visible;
  }, [siteConfig, sectionHasContent]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOJsonLd />

      {!isBootSequenceComplete && (
        <BootLoader
          state={metadataState}
          onEngage={handleDone}
          onDone={handleDone}
        />
      )}

      <ScrollProgress isOffline={metadataState.status !== "online"} />
      <MobileNotice />
      <SiteNav availableSections={availableSections} />
      <main className="pt-28 pb-24">
        <Hero meta={siteConfig} />
        {siteConfig?.enable_projects !== false && (
          <BentoSection meta={siteConfig} onStatusChange={onProjectsStatus} />
        )}
        {siteConfig?.enable_tech_stack !== false && (
          <TechMarquee onStatusChange={onTechStackStatus} />
        )}
        {siteConfig?.enable_services !== false && (
          <ServicesSection onStatusChange={onServicesStatus} />
        )}
        {siteConfig?.enable_timeline !== false && (
          <Timeline onStatusChange={onTimelineStatus} />
        )}
        {siteConfig?.enable_equipment !== false && (
          <EquipmentSection onStatusChange={onEquipmentStatus} />
        )}
        {siteConfig?.enable_certifications !== false && (
          <CertificationsSection onStatusChange={onCertificationsStatus} />
        )}
        {siteConfig?.enable_testimonials !== false && (
          <Testimonials onStatusChange={onTestimonialsStatus} />
        )}
        {siteConfig?.enable_blog !== false && (
          <BlogSection onStatusChange={onBlogStatus} />
        )}
        {siteConfig?.enable_contact !== false && <ContactSection />}
      </main>
      <SiteFooter availableSections={availableSections} />
    </div>
  );
};

export default Index;
