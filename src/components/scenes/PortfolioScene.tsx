import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const PROJECTS = [
  {
    id: '01',
    name: 'Smoky Bites',
    category: 'Restaurant Platform',
    tags: ['Web App', 'UI/UX', 'Mobile-First'],
    desc: 'A high-performance restaurant web app designed to help Smoky Bites bypass food delivery aggregators and own their customer relationships directly. Features app-style bottom navigation, menu filtering, and an immersive brand experience.',
    color: '#FF4D00',
    status: 'Delivered',
  },
  {
    id: '02',
    name: 'Thrivo',
    category: 'SaaS Startup',
    tags: ['Full-Stack', 'Landing Page', 'Dashboard'],
    desc: 'End-to-end web presence for Thrivo — from a high-converting waitlist landing page to a full frontend/backend architecture in Quarter 2 of development. Built for scale with a founder-centric design system.',
    color: '#00E5FF',
    status: 'In Progress',
  },
  {
    id: '03',
    name: 'Harini Hospital',
    category: 'Healthcare Website',
    tags: ['Branding', 'Web Design', 'Data Layer'],
    desc: 'A premium digital presence for a healthcare institution — encompassing full navigation architecture, a shared layout system, and a structured data layer to showcase departments, doctors, and services with authority and trust.',
    color: '#4DFFB4',
    status: 'In Progress',
  },
  {
    id: '04',
    name: 'Chicken Hub',
    category: 'F&B Direct Ordering',
    tags: ['Web App', 'No Aggregators', 'Local Business'],
    desc: 'A visually striking direct-ordering web application for Chicken Hub (Cumbum) designed to cut out third-party delivery platforms. Full price-quote and project analysis delivered for a high-performance food ordering experience.',
    color: '#FFB800',
    status: 'Pitched',
  },
  {
    id: '05',
    name: 'Agrawal Chaha Bhandar',
    category: 'Heritage Brand',
    tags: ['E-Commerce', 'Brand Identity', 'Legacy Business'],
    desc: `A premium brand showcase and e-commerce mockup for a 54-year-old tea, spice & dry fruits institution in Kopargaon — the gateway to Shirdi. Positioned the brand's pilgrimage connection and Maharashtrian heritage as its core digital identity.`,
    color: '#D4941A',
    status: 'Mockup Ready',
  },
  {
    id: '06',
    name: 'Takima, Cumbum',
    category: 'Local Business Website',
    tags: ['Research', 'Web Design', 'Pitch'],
    desc: 'Deep research and web design strategy for a Cumbum-based local business. Applied the Vibe Coder\'s Web Design Guide principles to craft a premium pitch concept tailored to their market and audience.',
    color: '#A855F7',
    status: 'Research Done',
  },
  {
    id: '07',
    name: 'Kids Showroom',
    category: 'Retail E-Commerce',
    tags: ['E-Commerce', 'Kids Brand', 'Mockup'],
    desc: 'A vibrant, playful e-commerce mockup for Cokomelon Kids Showroom — a children\'s clothing and toy retail store. Designed with bright brand energy and a conversion-optimised layout built specifically for the pitch.',
    color: '#FF6B9D',
    status: 'Mockup Ready',
  },
  {
    id: '08',
    name: 'Aashim Portfolio',
    category: 'Personal Branding',
    tags: ['Portfolio', 'Front-End', 'Identity'],
    desc: 'Personal portfolio website for Aashim Ahamed — front-end designer and co-founder of Buildbox Agency. A showcase of design craftsmanship, hand-coded for performance and built as proof of skill for every client conversation.',
    color: '#00FF88',
    status: 'Live',
  },
];

export default function PortfolioScene() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <section
      ref={containerRef}
      id="portfolio"
      className="relative w-full text-foreground z-10"
    >
      {/* Section Header — sticky left, cards scroll right */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 flex flex-col md:flex-row relative">

        {/* Sticky Left Column */}
        <div className="w-full md:w-5/12 relative pointer-events-none">
          <div className="md:sticky md:top-0 h-[100vh] flex flex-col justify-center">
            <h3 className="text-accent font-mono text-xl mb-4 mix-blend-difference">OUR WORK</h3>
            <h2 className="text-5xl md:text-7xl lg:text-8xl font-display font-extrabold tracking-[-0.03em] uppercase mix-blend-difference leading-none">
              BUILT<br />BY US.
            </h2>
            <p className="mt-6 text-white/40 text-lg font-light max-w-xs mix-blend-difference">
              Every project is a pitch won, a trust earned, and a brand elevated.
            </p>
          </div>
        </div>

        {/* Scrolling Right Column */}
        <div className="w-full md:w-7/12 flex flex-col py-24 md:py-0">
          {PROJECTS.map((project, idx) => (
            <ProjectCard key={project.id} project={project} idx={idx} />
          ))}
        </div>

      </div>
    </section>
  );
}

function ProjectCard({
  project,
  idx: _idx,
}: {
  project: (typeof PROJECTS)[0];
  idx: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });

  const opacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.35, 0.65, 0.8, 1],
    [0, 0, 1, 1, 0, 0]
  );
  const y = useTransform(scrollYProgress, [0, 1], [120, -120]);
  const accentWidth = useTransform(scrollYProgress, [0.2, 0.45], ['0%', '100%']);

  return (
    <motion.div
      ref={cardRef}
      style={{ opacity, y }}
      className="flex flex-col justify-center h-[100vh] mix-blend-difference group"
    >
      {/* Project Number */}
      <div className="flex items-center gap-4 mb-6">
        <span
          className="font-mono text-lg font-bold"
          style={{ color: project.color }}
        >
          {project.id}
        </span>
        {/* Animated accent line */}
        <div className="h-px bg-white/10 flex-1 overflow-hidden">
          <motion.div
            style={{ width: accentWidth, backgroundColor: project.color }}
            className="h-full"
          />
        </div>
        {/* Status Badge */}
        <span
          className="text-xs font-mono font-bold px-3 py-1 rounded-full border"
          style={{
            color: project.color,
            borderColor: `${project.color}44`,
            backgroundColor: `${project.color}0F`,
          }}
        >
          {project.status}
        </span>
      </div>

      {/* Category */}
      <p className="font-mono text-sm text-white/40 uppercase tracking-widest mb-3">
        {project.category}
      </p>

      {/* Project Name */}
      <h3
        className="text-4xl md:text-6xl lg:text-7xl font-display font-extrabold tracking-[-0.03em] leading-none mb-6 transition-colors duration-500"
        style={{ color: 'white' }}
      >
        {project.name}
      </h3>

      {/* Description */}
      <p className="text-base md:text-lg text-white/60 leading-relaxed font-light max-w-lg mb-6">
        {project.desc}
      </p>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="text-xs font-mono px-3 py-1 rounded-full bg-white/5 text-white/50 border border-white/10"
          >
            {tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
}
