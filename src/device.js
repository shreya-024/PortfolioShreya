// Decide whether this device should get the 3D scene or the light 2D page.

export function webglOk() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export function isMobile() {
  return window.matchMedia('(pointer: coarse)').matches && Math.min(window.innerWidth, window.innerHeight) < 820;
}

export function detectLite() {
  try {
    const saved = localStorage.getItem('lite');
    if (saved === '1') return true;
    if (saved === '0') return webglOk() ? false : true;
  } catch {
    /* storage can be blocked, ignore */
  }
  const cores = navigator.hardwareConcurrency || 8;
  const mem = navigator.deviceMemory || 8;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lowEndPhone = isMobile() && (cores <= 4 || mem <= 3);
  return !webglOk() || reduce || lowEndPhone;
}

export function saveLite(v) {
  try {
    localStorage.setItem('lite', v ? '1' : '0');
  } catch {
    /* ignore */
  }
}

export function initialDark() {
  try {
    const saved = localStorage.getItem('dark');
    if (saved) return saved === '1';
  } catch {
    /* ignore */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function saveDark(v) {
  try {
    localStorage.setItem('dark', v ? '1' : '0');
  } catch {
    /* ignore */
  }
}
