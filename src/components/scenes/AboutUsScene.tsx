import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const PILLARS = [
  {
    num: "01",
    title: "VISION",
    desc: "Seeing beyond the horizon. We don't just build for today; we engineer digital experiences that define tomorrow's standards."
  },
  {
    num: "02",
    title: "PRECISION",
    desc: "Flawless execution in every pixel. Our typography, spacing, and animations are mathematically calculated for absolute perfection."
  },
  {
    num: "03",
    title: "INNOVATION",
    desc: "Pushing modern WebGL and React Fiber to their absolute limits to create immersive, 3D-first web environments."
  },
  {
    num: "04",
    title: "SYNERGY",
    desc: "The seamless collaboration between world-class design and elite engineering. We bridge the gap between art and logic."
  },
  {
    num: "05",
    title: "RESILIENCE",
    desc: "Building robust architectures that scale. High performance, zero layout shift, and butter-smooth framerates across all devices."
  }
];

export default function AboutUsScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  return (
    <section ref={containerRef} className="relative w-full text-foreground z-10 pointer-events-none">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 flex flex-col md:flex-row relative">
        
        {/* Sticky Left Column */}
        <div className="w-full md:w-5/12 relative">
          <div className="md:sticky md:top-0 h-[100vh] flex flex-col justify-center">
            <h3 className="text-accent font-mono text-xl mb-4 mix-blend-difference">ABOUT US</h3>
            <h2 className="text-5xl md:text-7xl lg:text-8xl font-display font-extrabold tracking-[-0.03em] uppercase mix-blend-difference">
              THE 5<br/>PILLARS
            </h2>
          </div>
        </div>

        {/* Scrolling Right Column */}
        <div className="w-full md:w-7/12 flex flex-col">
          {PILLARS.map((pillar, idx) => (
            <PillarCard key={idx} pillar={pillar} />
          ))}
        </div>

      </div>
    </section>
  );
}

function PillarCard({ pillar }: { pillar: typeof PILLARS[0] }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"]
  });

  // Fade in sharply as it approaches center, hold, then fade out sharply
  const opacity = useTransform(scrollYProgress, [0, 0.35, 0.45, 0.55, 0.65, 1], [0.05, 0.05, 1, 1, 0.05, 0.05]);
  const y = useTransform(scrollYProgress, [0, 1], [150, -150]);

  return (
    <motion.div 
      ref={cardRef} 
      style={{ opacity, y }}
      className="flex flex-col justify-center h-[100vh] mix-blend-difference"
    >
      <span className="text-accent font-mono text-2xl mb-4">{pillar.num}</span>
      <h3 className="text-4xl md:text-6xl font-display font-bold uppercase tracking-tight mb-6">
        {pillar.title}
      </h3>
      <p className="text-xl md:text-2xl text-white/70 leading-relaxed font-light max-w-xl">
        {pillar.desc}
      </p>
    </motion.div>
  );
}
