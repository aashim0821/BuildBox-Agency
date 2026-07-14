import { useRef, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function JourneyScene() {
  const targetRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end end"]
  });

  useEffect(() => {
    if (!targetRef.current) return;
    
    // Create a GSAP ScrollTrigger purely for snapping the 3 phases perfectly
    const trigger = ScrollTrigger.create({
      trigger: targetRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      snap: {
        snapTo: 1 / 2, // Snaps to 0, 0.5, and 1.0 (perfectly centering the 3 phases)
        duration: { min: 0.2, max: 0.8 },
        delay: 0.1,
        ease: "power2.inOut"
      }
    });

    return () => {
      trigger.kill();
    };
  }, []);

  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-66.66%"]);
  const opacity1 = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const opacity2 = useTransform(scrollYProgress, [0.25, 0.5, 0.75], [0, 1, 0]);
  const opacity3 = useTransform(scrollYProgress, [0.75, 1], [0, 1]);

  return (
    <section ref={targetRef} className="h-[300vh] w-full relative">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center pointer-events-none">
        <motion.div style={{ x }} className="flex w-[300%] h-full items-center">
          
          <motion.div style={{ opacity: opacity1 }} className="w-1/3 shrink-0 h-full flex flex-col justify-center px-10 md:px-32">
            <h3 className="text-accent font-mono text-xl mb-4">PHASE 01</h3>
            <h2 className="text-6xl md:text-8xl font-display font-extrabold text-white tracking-tight">DESIGN</h2>
            <p className="mt-6 text-2xl text-white/60 max-w-lg">
              Crafting visual narratives that demand attention.
            </p>
          </motion.div>

          <motion.div style={{ opacity: opacity2 }} className="w-1/3 shrink-0 h-full flex flex-col justify-center px-10 md:px-32">
            <h3 className="text-accent font-mono text-xl mb-4">PHASE 02</h3>
            <h2 className="text-6xl md:text-8xl font-display font-extrabold text-white tracking-tight">ENGINEER</h2>
            <p className="mt-6 text-2xl text-white/60 max-w-lg">
              Pushing WebGPU and modern frameworks to their absolute limit.
            </p>
          </motion.div>

          <motion.div style={{ opacity: opacity3 }} className="w-1/3 shrink-0 h-full flex flex-col justify-center px-10 md:px-32">
            <h3 className="text-accent font-mono text-xl mb-4">PHASE 03</h3>
            <h2 className="text-6xl md:text-8xl font-display font-extrabold text-white tracking-tight">LAUNCH</h2>
            <p className="mt-6 text-2xl text-white/60 max-w-lg">
              Deploying scalable, high-performance brand experiences.
            </p>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
}
