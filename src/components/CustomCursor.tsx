import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

export default function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [cursorText, setCursorText] = useState("");

  useEffect(() => {
    const cursor = cursorRef.current;
    const dot = dotRef.current;
    const textEl = textRef.current;
    if (!cursor || !dot || !textEl) return;

    gsap.set(cursor, { xPercent: -50, yPercent: -50 });
    gsap.set(dot, { xPercent: -50, yPercent: -50 });

    // Premium spring physics - dot is fast, ring has elegant drag
    let xTo = gsap.quickTo(cursor, "x", { duration: 0.8, ease: "power4.out" });
    let yTo = gsap.quickTo(cursor, "y", { duration: 0.8, ease: "power4.out" });
    let xToDot = gsap.quickTo(dot, "x", { duration: 0.1, ease: "none" });
    let yToDot = gsap.quickTo(dot, "y", { duration: 0.1, ease: "none" });

    const onMouseMove = (e: MouseEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      xToDot(e.clientX);
      yToDot(e.clientY);
    };

    const onMouseEnterLink = (e: Event) => {
      const target = e.currentTarget as HTMLElement;
      const text = target.getAttribute('data-cursor-text');
      
      if (text) {
        setCursorText(text);
        gsap.to(cursor, { 
          width: 'auto',
          height: 'auto',
          padding: '12px 24px',
          borderRadius: '9999px',
          backgroundColor: '#FFFFFF', 
          borderColor: 'transparent',
          mixBlendMode: 'normal',
          duration: 0.4,
          ease: "expo.out"
        });
        gsap.to(textEl, { opacity: 1, duration: 0.3, delay: 0.1 });
        gsap.to(dot, { scale: 0, duration: 0.2 });
      } else {
        gsap.to(cursor, { 
          scale: 1.5, 
          backgroundColor: 'rgba(255, 255, 255, 0.1)', 
          borderColor: 'rgba(255, 255, 255, 0)',
          duration: 0.4,
          ease: "expo.out"
        });
        gsap.to(dot, { scale: 0, duration: 0.2 });
      }
    };

    const onMouseLeaveLink = () => {
      setCursorText("");
      gsap.to(cursor, { 
        width: '2.5rem',
        height: '2.5rem',
        padding: '0px',
        scale: 1, 
        backgroundColor: 'transparent', 
        borderColor: 'rgba(255, 255, 255, 0.2)',
        mixBlendMode: 'difference',
        duration: 0.4,
        ease: "expo.out"
      });
      gsap.to(textEl, { opacity: 0, duration: 0.1 });
      gsap.to(dot, { scale: 1, duration: 0.2 });
    };

    window.addEventListener('mousemove', onMouseMove);
    
    const bindListeners = () => {
      const interactiveElements = document.querySelectorAll('a, button, input, textarea, [role="button"], [data-cursor-text]');
      interactiveElements.forEach((el) => {
        el.removeEventListener('mouseenter', onMouseEnterLink);
        el.removeEventListener('mouseleave', onMouseLeaveLink);
        el.addEventListener('mouseenter', onMouseEnterLink);
        el.addEventListener('mouseleave', onMouseLeaveLink);
      });
    };
    
    bindListeners();

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length) {
          bindListeners();
        }
      });
    });
    
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      const interactiveElements = document.querySelectorAll('a, button, input, textarea, [role="button"], [data-cursor-text]');
      interactiveElements.forEach((el) => {
        el.removeEventListener('mouseenter', onMouseEnterLink);
        el.removeEventListener('mouseleave', onMouseLeaveLink);
      });
      observer.disconnect();
    };
  }, []);

  return (
    <>
      {/* Outer Dragging Ring */}
      <div 
        ref={cursorRef}
        className="fixed top-0 left-0 w-10 h-10 rounded-full border border-white/20 pointer-events-none z-[9999] mix-blend-difference flex items-center justify-center overflow-hidden"
        style={{ willChange: 'transform, width, height' }}
      >
        <span ref={textRef} className="opacity-0 text-black font-semibold text-xs uppercase tracking-[0.2em] whitespace-nowrap">
          {cursorText}
        </span>
      </div>
      
      {/* Precise Inner Dot */}
      <div 
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 bg-white rounded-full pointer-events-none z-[9999] mix-blend-difference"
        style={{ willChange: 'transform' }}
      />
    </>
  );
}
