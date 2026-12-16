import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { scroll, scrollToProgress } from '../scroll';
import { SECTIONS } from '../story';
import { Moon, Sun } from './Icons';

export default function Nav({ dark, onToggleDark, onToggleLite }) {
  const bar = useRef();
  const dots = useRef([]);

  useEffect(() => {
    const tick = () => {
      const p = scroll.smooth;
      bar.current.style.transform = `scaleX(${p})`;
      let active = 0;
      SECTIONS.forEach((s, i) => {
        if (p >= s.at - 0.05) active = i;
      });
      dots.current.forEach((d, i) => {
        if (!d) return;
        const on = i === active;
        d.style.transform = on ? 'scale(1.5)' : 'scale(1)';
        d.style.background = on ? 'var(--accent)' : 'var(--accent2)';
      });
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-30 h-1 origin-left" style={{ background: 'transparent' }}>
        <div ref={bar} className="h-full origin-left" style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent2))', transform: 'scaleX(0)' }} />
      </div>

      <header className="fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-3 sm:px-6">
        <button onClick={() => scrollToProgress(0)} className="glass flex h-11 w-11 items-center justify-center !rounded-full" aria-label="Back to top">
          <span className="h-display text-sm font-bold" style={{ color: 'var(--accent)' }}>
            SK
          </span>
        </button>
        <div className="flex items-center gap-2">
          <button onClick={onToggleLite} className="glass h-11 rounded-full px-4 text-xs font-extrabold uppercase tracking-wider" title="Switch to the light 2D version">
            2D
          </button>
          <button onClick={onToggleDark} className="glass flex h-11 w-11 items-center justify-center !rounded-full" aria-label="Toggle dark mode">
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </header>

      <nav className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-3 lg:flex" aria-label="Sections">
        {SECTIONS.map((s, i) => (
          <button
            key={s.id}
            onClick={() => scrollToProgress(s.at)}
            title={s.label}
            aria-label={s.label}
            ref={(el) => (dots.current[i] = el)}
            className="h-2.5 w-2.5 rounded-full border border-white/80 shadow-[0_0_5px_rgba(20,12,40,0.55)] transition-all duration-300"
            style={{ background: 'var(--accent2)' }}
          />
        ))}
      </nav>
    </>
  );
}
