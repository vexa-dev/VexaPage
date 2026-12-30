import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { FEATURED_PROJECTS } from "@/data/portfolio";
import { CinematicSlider } from "@/components/animations/CinematicSlider";
import { AccordionGallery, type AccordionGalleryItem } from "@/components/animations/AccordionGallery";
import { AnimatedButton } from "@/components/animations/AnimatedButton";

const GALLERY_ITEMS: AccordionGalleryItem[] = FEATURED_PROJECTS.map((project) => ({
  image: project.image,
  imageSmall: project.image.replace(/\.webp$/, "-960.webp"),
  label: project.title,
  description: project.description,
  link: project.link || `/proyectos#${project.id}`,
  tags: project.tags,
  icon: project.icon,
  alt: project.title,
  category: project.category,
  problem: project.problem,
  benefit: project.benefit,
  targetSector: project.targetSector,
}));

export function Portfolio() {
  return (
    <section
      className="relative isolate w-full overflow-hidden bg-[#0A0C0E] px-3 sm:px-6 lg:px-10 py-16 lg:py-24"
      id="portafolio"
    >
      <div className="text-center max-w-7xl mx-auto px-3 sm:px-6 mb-10 lg:mb-12">
        <h2 className="font-display text-4xl md:text-5xl font-bold mb-4 text-white tracking-tight">
          Trabajo Destacado
        </h2>
        <p className="text-slate-400 max-w-xl mx-auto text-base md:text-lg leading-relaxed">
          Soluciones digitales de alto impacto que transforman negocios complejos en experiencias
          simples y poderosas.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-[1760px] mx-auto"
      >
        {/* Escritorio: slider panorámico */}
        <div className="hidden lg:block w-full">
          <CinematicSlider items={FEATURED_PROJECTS} autoPlay={true} interval={6500} className="w-full" />
        </div>

        {/* Móvil y tablet: acordeón */}
        <div className="block lg:hidden w-full max-w-xl mx-auto px-1 sm:px-2">
          <AccordionGallery
            items={GALLERY_ITEMS}
            defaultIndex={2}
            accentColor="#548D7B"
            overlayColor="#0A0C0E"
            textColor="#ffffff"
            height={550}
            gap={8}
            radius={16}
            expandRatio={0.46}
            orientation="vertical"
            duration={0.55}
            ease="power3.out"
            trigger="click"
            showLabels={true}
            grayscale={false}
            className="w-full"
          />
        </div>
      </motion.div>

      <div className="text-center w-full mt-8 md:mt-12">
        <AnimatedButton
          as={Link}
          to="/proyectos"
          className="bg-[#111518] border-white/10 hover:border-white/20 text-[#76A897] hover:text-white"
        >
          <span>Ver catálogo completo de proyectos</span>
          <span className="material-symbols-outlined text-base text-[#76A897] transition-transform duration-300 group-hover:translate-x-1">
            arrow_forward
          </span>
        </AnimatedButton>
      </div>
    </section>
  );
}
