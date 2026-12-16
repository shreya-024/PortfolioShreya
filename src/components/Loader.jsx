import { useEffect, useState } from 'react';

// Fake-but-honest progress: eases to 90 while the scene boots, then finishes when ready.
export default function Loader({ ready, onDone }) {
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const start = performance.now();
    let raf;
    const step = () => {
      const t = (performance.now() - start) / 1000;
      setPct((v) => (ready ? Math.min(100, v + 6) : Math.min(90, 90 * (1 - Math.exp(-t * 1.1)))));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  useEffect(() => {
    if (pct >= 100) {
      const id = setTimeout(() => {
        setGone(true);
        onDone?.();
      }, 450);
      return () => clearTimeout(id);
    }
  }, [pct, onDone]);

  if (gone) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 transition-opacity duration-500"
      style={{ background: 'var(--bg)', opacity: pct >= 100 ? 0 : 1, pointerEvents: pct >= 100 ? 'none' : 'auto' }}
    >
      <img src="/shreya.png" alt="" className="h-36 w-36 animate-bob object-contain sm:h-44 sm:w-44" />
      <div className="h-display text-lg font-semibold">Booting Shreya's world...</div>
      <div className="h-2.5 w-56 overflow-hidden rounded-full" style={{ background: 'var(--chip)' }}>
        <div className="h-full rounded-full transition-[width] duration-150" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, var(--accent), var(--accent2))' }} />
      </div>
      <div className="text-xs font-extrabold tracking-[0.2em]" style={{ color: 'var(--soft)' }}>
        {Math.round(pct)}%
      </div>
    </div>
  );
}
