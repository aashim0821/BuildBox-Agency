import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function ContextScene() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0, 0, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [50, 0]);

  return (
    <section ref={ref} className="h-screen w-full flex items-center justify-center relative pointer-events-none px-6">
      <motion.div style={{ opacity, y }} className="max-w-4xl mx-auto text-center z-10 mix-blend-difference">
        <h2 className="text-3xl md:text-5xl lg:text-7xl font-display font-bold text-white tracking-tight leading-tight">
          A website shouldn't just be a brochure.
        </h2>
        <p className="mt-8 text-xl md:text-3xl text-white/60 font-light max-w-2xl mx-auto leading-relaxed">
          It should be a journey. We build digital spaces that demand to be felt, not just read.
        </p>
      </motion.div>
    </section>
  );
}
