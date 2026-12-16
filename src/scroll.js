import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Shared, mutable scroll state. Read it from useFrame or gsap.ticker, never from React state.
export const scroll = { target: 0, smooth: 0, velocity: 0 };

// Shared theme state (0 = day, 1 = night), damped inside the 3D scene.
export const world = { night: 0, target: 0 };

export const clamp01 = (t) => Math.min(1, Math.max(0, t));
export const smooth01 = (t) => {
  t = clamp01(t);
  return t * t * (3 - 2 * t);
};
export const lerp = (a, b, t) => a + (b - a) * t;

// keys: [[progress, [v0, v1, ...]], ...]  ->  eased interpolation between keys
export function sampleKeys(keys, p) {
  if (p <= keys[0][0]) return keys[0][1].slice();
  for (let i = 1; i < keys.length; i++) {
    const [p1, v1] = keys[i];
    if (p <= p1) {
      const [p0, v0] = keys[i - 1];
      const t = smooth01((p - p0) / (p1 - p0));
      return v0.map((a, j) => a + (v1[j] - a) * t);
    }
  }
  return keys[keys.length - 1][1].slice();
}

export function initScroll() {
  const st = ScrollTrigger.create({
    trigger: '#scroll-root',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      scroll.target = self.progress;
    },
  });
  scroll.target = st.progress || 0;
  scroll.smooth = scroll.target;

  const tick = (_time, deltaMs) => {
    const dt = Math.min(deltaMs, 60) / 1000;
    const k = 1 - Math.exp(-dt * 6.5);
    const prev = scroll.smooth;
    scroll.smooth = prev + (scroll.target - prev) * k;
    scroll.velocity = (scroll.smooth - prev) / Math.max(dt, 1e-3);
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    st.kill();
  };
}

export function scrollToProgress(p) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  window.scrollTo({ top: p * max, behavior: 'smooth' });
}
