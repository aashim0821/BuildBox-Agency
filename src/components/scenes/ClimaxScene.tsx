import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function ClimaxScene() {
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"]
  });

  // Parallax staggers for each word
  const yThe = useTransform(scrollYProgress, [0, 0.4], [150, 0]);
  const yNext = useTransform(scrollYProgress, [0.1, 0.5], [250, 0]);
  const yLevel = useTransform(scrollYProgress, [0.2, 0.6], [350, 0]);

  const opacityThe = useTransform(scrollYProgress, [0, 0.3], [0, 1]);
  const opacityNext = useTransform(scrollYProgress, [0.1, 0.4], [0, 1]);
  const opacityLevel = useTransform(scrollYProgress, [0.2, 0.5], [0, 1]);

  const scale = useTransform(scrollYProgress, [0.4, 0.8], [1, 1.3]);
  const finalFade = useTransform(scrollYProgress, [0.7, 0.9], [1, 0]);

  return (
    <section ref={targetRef} className="h-[200vh] w-full relative pointer-events-none">
      <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center overflow-hidden mix-blend-difference z-10 px-6">
        <motion.div style={{ scale, opacity: finalFade }} className="flex flex-col items-center text-center">
          
          <motion.h2 
            style={{ y: yThe, opacity: opacityThe }}
            className="text-4xl md:text-6xl font-display font-light tracking-widest text-white/50 mb-2 md:mb-4 uppercase"
          >
            The
          </motion.h2>
          
          <motion.h2 
            style={{ y: yNext, opacity: opacityNext }}
            className="text-7xl md:text-[10rem] font-display font-extrabold tracking-[-0.04em] text-white leading-none"
          >
            NEXT
          </motion.h2>
          
          <motion.h2 
            style={{ y: yLevel, opacity: opacityLevel }}
            className="text-7xl md:text-[10rem] font-display font-extrabold tracking-[-0.04em] text-accent leading-none drop-shadow-[0_0_30px_rgba(0,229,255,0.4)]"
          >
            LEVEL
          </motion.h2>

        </motion.div>
      </div>
    </section>
  );
}
