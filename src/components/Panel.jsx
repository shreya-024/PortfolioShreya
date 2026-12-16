import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { scroll, smooth01 } from '../scroll';

// A card that fades in and out over a scroll range. Driven by the gsap ticker,
// so it never triggers React renders while scrolling.
export default function Panel({ range, side = 'right', children, className = '', mobileDock = false }) {
  const wrap = useRef();
  const card = useRef();

  useEffect(() => {
    const [a, b] = range;
    const fade = 0.02;
    const tick = () => {
      const p = scroll.smooth;
      const vin = smooth01((p - a) / fade);
      const vout = smooth01((b - p) / fade);
      const v = Math.min(vin, vout);
      const dir = p < (a + b) / 2 ? 1 : -1;
      wrap.current.style.visibility = v < 0.01 ? 'hidden' : 'visible';
      card.current.style.opacity = v;
      card.current.style.transform = `translate3d(${(1 - v) * 36 * dir}px, ${(1 - v) * 10}px, 0) scale(${0.95 + 0.05 * v})`;
      card.current.style.pointerEvents = v > 0.6 ? 'auto' : 'none';
    };
    gsap.ticker.add(tick);
    tick();
    return () => gsap.ticker.remove(tick);
  }, [range]);

  const pos =
    side === 'right'
      ? 'items-end justify-center px-4 pb-5 md:items-center md:justify-end md:px-0 md:pb-0 md:pr-[3.5vw]'
      : 'items-end justify-center px-5 pb-8 md:items-center md:justify-start md:px-0 md:pb-0 md:pl-[7vw]';
  const mobilePosition = mobileDock ? 'items-end justify-center px-3 pb-3' : '';

  return (
    <div ref={wrap} className={`pointer-events-none fixed inset-0 z-10 flex ${mobilePosition || pos}`} style={{ visibility: 'hidden' }}>
      <div
        ref={card}
        className={`glass w-full max-w-[560px] overflow-y-auto no-scrollbar ${mobileDock ? 'max-h-[70vh]' : 'max-h-[44vh]'} p-5 sm:p-6 md:max-h-[78vh] md:w-[min(440px,38vw)] ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
