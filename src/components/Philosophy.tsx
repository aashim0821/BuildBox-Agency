import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';

export default function Philosophy() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const opacity = useTransform(scrollYProgress, [0.8, 1], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "-50%"]);

  return (
    <section ref={containerRef} className="relative h-[250vh]">
      <div className="sticky top-0 h-screen flex flex-col md:flex-row">
        
        {/* Left pinned side */}
        <motion.div style={{ opacity }} className="w-full md:w-1/2 h-full flex items-center justify-center p-10 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-surface/30 to-transparent pointer-events-none" />
          <h2 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold tracking-tighter z-10 leading-none">
            INTENTION<br />
            <span className="text-foreground-muted">OVER<br />DECORATION</span>
          </h2>
        </motion.div>

        {/* Right scrolling side */}
        <div className="w-full md:w-1/2 h-full flex flex-col justify-center px-10 md:px-20 relative overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-b from-black via-transparent to-black z-10 pointer-events-none h-full" />
          
          <motion.div 
            className="flex flex-col gap-32 py-[40vh]"
            style={{ y }}
          >
            <div className="max-w-md">
              <h3 className="text-3xl font-display font-bold mb-4 tracking-tight">Every pixel must solve a problem.</h3>
              <p className="text-foreground-muted text-lg">We don't do random gradients or unnecessary shadows. Our designs are rooted in usability, visual hierarchy, and cognitive psychology.</p>
            </div>
            
            <div className="max-w-md">
              <h3 className="text-3xl font-display font-bold mb-4 tracking-tight">Performance is design.</h3>
              <p className="text-foreground-muted text-lg">A slow website is a broken website. We architect frontend solutions that deliver 99+ Lighthouse scores and buttery 60fps animations.</p>
            </div>
            
            <div className="max-w-md">
              <h3 className="text-3xl font-display font-bold mb-4 tracking-tight">Built for scale.</h3>
              <p className="text-foreground-muted text-lg">From design tokens to atomic components, our systems are built to grow with your business, not hold it back.</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
