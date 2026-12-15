import { useState, useEffect } from 'react';
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from 'framer-motion';

const NAV_LINKS = ['Work', 'Studio', 'Process', 'Contact'];

export default function Header({ onContactClick }: { onContactClick: () => void }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden,   setHidden]   = useState(false);
  const [isOpen,   setIsOpen]   = useState(false);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (isOpen) return;
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 40);
    setHidden(latest > prev && latest > 160);
  });

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }, [isOpen]);

  const overlayV = {
    closed: { clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] as const } },
    open:   { clipPath: 'inset(0 0 0% 0)',   transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] as const } },
  };

  const linkV = {
    closed: { y: 80, opacity: 0 },
    open: (i: number) => ({
      y: 0, opacity: 1,
      transition: { delay: 0.35 + i * 0.08, duration: 0.65, ease: [0.33, 1, 0.68, 1] as const },
    }),
  };

  const footerV = {
    closed: { opacity: 0, y: 12 },
    open:   { opacity: 1, y: 0, transition: { delay: 0.75, duration: 0.5 } },
  };

  return (
    <>
      {/* ── NAV BAR ── */}
      <motion.header
        variants={{ visible: { y: 0 }, hidden: { y: '-100%' } }}
        animate={hidden ? 'hidden' : 'visible'}
        transition={{ duration: 0.4, ease: [0.33, 1, 0.68, 1] }}
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-[#0A0A0A]/80 backdrop-blur-2xl border-b border-white/[0.06]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-6 md:px-12 h-16 md:h-20 flex items-center justify-between gap-8">

          {/* LEFT — Logo */}
          <motion.a
            href="#"
            onClick={() => setIsOpen(false)}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, ease: [0.33, 1, 0.68, 1] }}
            className="relative z-50 flex items-center gap-2.5 pointer-events-auto group"
          >
            <div className="relative w-6 h-6 shrink-0">
              <div className="absolute inset-0 border border-accent/70 rotate-45 group-hover:rotate-[225deg] transition-transform duration-700" />
              <div className="absolute inset-[4px] bg-accent group-hover:scale-110 transition-transform duration-500" />
            </div>
            <span className="font-display font-bold text-[1.15rem] tracking-[-0.04em] uppercase text-white leading-none">
              Buildbox
            </span>
          </motion.a>

          {/* CENTRE — Desktop nav */}
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.33, 1, 0.68, 1] }}
            className="hidden md:flex items-center gap-8"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                className="relative font-mono text-[0.68rem] tracking-[0.16em] uppercase text-white/45 hover:text-white transition-colors duration-300 group"
              >
                {link}
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-accent group-hover:w-full transition-all duration-300 ease-out" />
              </a>
            ))}
          </motion.nav>

          {/* RIGHT — CTA + Hamburger */}
          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: [0.33, 1, 0.68, 1] }}
            className="flex items-center gap-4"
          >
            <button
              onClick={onContactClick}
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/12 text-white/60 font-mono text-[0.68rem] tracking-[0.12em] uppercase hover:border-accent/60 hover:text-accent hover:bg-accent/5 transition-all duration-300"
            >
              Let's Build
              <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
                <path d="M1 9L9 1M9 1H3M9 1V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            {/* 3-line animated hamburger */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle menu"
              className="relative z-50 pointer-events-auto flex flex-col items-end justify-center w-10 h-10 gap-[5px] group"
            >
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0, y: isOpen ? 8 : 0, width: '26px' }}
                className="block h-px bg-white rounded-full origin-center group-hover:bg-accent transition-colors duration-300"
                style={{ width: '26px' }}
              />
              <motion.span
                animate={{ opacity: isOpen ? 0 : 1, x: isOpen ? 8 : 0 }}
                className="block h-px bg-white rounded-full group-hover:bg-accent transition-colors duration-300"
                style={{ width: '16px' }}
              />
              <motion.span
                animate={{ rotate: isOpen ? -45 : 0, y: isOpen ? -8 : 0, width: '26px' }}
                className="block h-px bg-white rounded-full origin-center group-hover:bg-accent transition-colors duration-300"
                style={{ width: '26px' }}
              />
            </button>
          </motion.div>

        </div>
      </motion.header>

      {/* ── FULLSCREEN OVERLAY ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={overlayV}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-0 z-40 bg-[#060606] flex flex-col justify-between px-6 md:px-16 pt-24 pb-10 pointer-events-auto overflow-hidden"
          >
            {/* Subtle glow */}
            <div className="absolute top-[-15%] right-[-8%] w-[500px] h-[500px] rounded-full bg-accent/[0.04] blur-[100px] pointer-events-none" />

            {/* Giant nav links */}
            <nav className="flex flex-col mt-4">
              {NAV_LINKS.map((link, i) => (
                <div key={link} className="overflow-hidden border-b border-white/[0.05] first:border-t">
                  <motion.div
                    custom={i}
                    variants={linkV}
                    initial="closed"
                    animate="open"
                    exit="closed"
                  >
                    <a
                      href={`#${link.toLowerCase()}`}
                      onClick={() => setIsOpen(false)}
                      className="group flex items-center justify-between py-5 md:py-7"
                    >
                      <span className="font-display font-extrabold tracking-[-0.03em] uppercase text-white/15 group-hover:text-white transition-colors duration-300 text-[clamp(2.5rem,8vw,7.5rem)] leading-none">
                        {link}
                      </span>
                      <svg
                        width="28" height="28" viewBox="0 0 28 28" fill="none"
                        className="text-white/15 group-hover:text-accent group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300 shrink-0 ml-4"
                      >
                        <path d="M5 23L23 5M23 5H9M23 5V19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </a>
                  </motion.div>
                </div>
              ))}
            </nav>

            {/* Bottom row */}
            <motion.div
              variants={footerV}
              initial="closed"
              animate="open"
              exit="closed"
              className="flex flex-col md:flex-row md:items-center justify-between gap-5 pt-4"
            >
              <div className="flex gap-5 font-mono text-[0.65rem] text-white/25 uppercase tracking-[0.18em]">
                <a href="#" className="hover:text-accent transition-colors duration-300">Instagram</a>
                <a href="#" className="hover:text-accent transition-colors duration-300">Twitter / X</a>
                <a href="#" className="hover:text-accent transition-colors duration-300">LinkedIn</a>
              </div>
              <a
                href="#contact"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-accent text-black font-mono text-[0.68rem] font-bold tracking-[0.12em] uppercase hover:bg-white transition-colors duration-300 self-start md:self-auto"
              >
                Start a Project
                <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
                  <path d="M1 9L9 1M9 1H3M9 1V7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
