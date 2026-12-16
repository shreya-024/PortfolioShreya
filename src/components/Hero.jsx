import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { scroll, smooth01 } from '../scroll';
import { profile } from '../data/profile';

// Name and tagline over the face close-up. Fades out as the camera pulls back.
export default function Hero({ started }) {
  const wrap = useRef();
  const intro = useRef();

  useEffect(() => {
    const tick = () => {
      const v = 1 - smooth01((scroll.smooth - 0.015) / 0.07);
      wrap.current.style.opacity = v;
      wrap.current.style.visibility = v < 0.01 ? 'hidden' : 'visible';
      wrap.current.style.transform = `translate3d(${(1 - v) * -50}px,0,0)`;
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  useEffect(() => {
    if (!started) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-in', { y: 28, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.14, delay: 0.2 });
    }, intro);
    return () => ctx.revert();
  }, [started]);

  return (
    <div ref={wrap} className="pointer-events-none fixed inset-0 z-10">
      <div ref={intro} className="absolute inset-x-0 bottom-[9vh] px-6 text-center md:bottom-auto md:left-[7vw] md:right-auto md:top-1/2 md:max-w-[44vw] md:-translate-y-1/2 md:px-0 md:text-left">
        <div className="hero-in mb-3 inline-block rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-[0.16em]" style={{ background: 'var(--glass)', color: 'var(--accent)', border: '1.5px solid var(--glass-border)' }}>
          Portfolio 2026
        </div>
        <h1 className="hero-in h-display text-[2.6rem] font-bold leading-[1.02] sm:text-6xl lg:text-7xl">
          Hi, I'm <span style={{ color: 'var(--accent)' }}>{profile.first}</span>.
        </h1>
        <p className="hero-in mt-3 text-lg font-bold sm:text-2xl" style={{ color: 'var(--soft)' }}>
          {profile.tagline}
        </p>
        <p className="hero-in mt-1 text-sm font-semibold" style={{ color: 'var(--soft)' }}>
          {profile.role}
        </p>
        <div className="hero-in mt-6 flex flex-col items-center gap-1 text-xs font-extrabold uppercase tracking-[0.2em] md:items-start" style={{ color: 'var(--soft)' }}>
          <span>Scroll to zoom out</span>
          <span className="animate-bob text-xl">↓</span>
        </div>
      </div>
    </div>
  );
}
