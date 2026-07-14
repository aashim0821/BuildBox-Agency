import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function Preloader() {
  const containerRef = useRef<HTMLDivElement>(null);
  const timerRef    = useRef<HTMLDivElement>(null);
  const labelRef    = useRef<HTMLDivElement>(null);
  const barRef      = useRef<HTMLDivElement>(null);

  const startTime   = useRef(performance.now());
  const rafId       = useRef<number>(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const timerEl   = timerRef.current;
    const barEl     = barRef.current;
    if (!container || !timerEl || !barEl) return;

    // Live tick every frame — show elapsed seconds
    const tick = () => {
      const elapsed = (performance.now() - startTime.current) / 1000;
      timerEl.innerText = elapsed.toFixed(2) + 's';
      // Bar grows toward 95% while waiting; snaps to 100% on load
      barEl.style.width = Math.min((elapsed / 5) * 100, 95) + '%';
      rafId.current = requestAnimationFrame(tick);
    };
    rafId.current = requestAnimationFrame(tick);

    const onReady = () => {
      cancelAnimationFrame(rafId.current);
      const finalText = ((performance.now() - startTime.current) / 1000).toFixed(2) + 's';
      if (timerEl) timerEl.innerText = finalText;
      if (barEl)   barEl.style.width = '100%';

      // Short pause so user reads the time, then wipe the preloader up
      gsap.delayedCall(0.55, () => {
        gsap.to([timerEl, labelRef.current], {
          opacity: 0, y: -20, duration: 0.45,
          stagger: 0.07, ease: 'power3.out',
        });
        gsap.to(container, {
          yPercent: -100, duration: 0.95, delay: 0.35,
          ease: 'power4.inOut',
          onComplete: () => setDone(true),
        });
      });
    };

    if (document.readyState === 'complete') {
      setTimeout(onReady, Math.max(0, 800 - (performance.now() - startTime.current)));
    } else {
      window.addEventListener('load', onReady, { once: true });
    }

    return () => {
      cancelAnimationFrame(rafId.current);
      window.removeEventListener('load', onReady);
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-background"
    >
      <div
        ref={timerRef}
        className="text-7xl md:text-[9rem] font-display font-bold text-white tracking-tighter tabular-nums leading-none"
      >
        0.00s
      </div>

      <div
        ref={labelRef}
        className="mt-5 font-mono text-xs tracking-[0.25em] uppercase text-white/30"
      >
        Loading site
      </div>

      {/* Progress bar along the bottom edge */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10">
        <div
          ref={barRef}
          className="h-full bg-accent"
          style={{ width: '0%', transition: 'width 0.1s linear' }}
        />
      </div>
    </div>
  );
}

