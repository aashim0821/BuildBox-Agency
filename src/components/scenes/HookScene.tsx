import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function HookScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 3]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.5], [1, 0.8, 0]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, -200]);

  return (
    <section ref={containerRef} className="h-[200vh] w-full flex items-start pt-[35vh] justify-center relative pointer-events-none overflow-hidden">
      <motion.div 
        style={{ scale, opacity, y }}
        className="text-center z-10 mix-blend-difference"
      >
        <h1 className="text-6xl md:text-9xl lg:text-[14rem] font-display font-extrabold tracking-[-0.05em] uppercase text-white leading-[0.8]">
          BUILDBOX
        </h1>
        <p className="text-xl md:text-3xl text-white/50 mt-4 font-light tracking-widest uppercase">
          Digital Experiences
        </p>
      </motion.div>
    </section>
  );
}
