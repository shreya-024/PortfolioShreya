import * as THREE from 'three';

function tex(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function makeLabel(text, { bg = '#ffffff', fg = '#3a2a4f', w = 512, h = 160, size = 72 } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  roundRect(ctx, 6, 6, w - 12, h - 12, 44);
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.font = `700 ${size}px Fredoka, ui-rounded, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 4);
  return tex(c);
}

export function makeGlyph(text, color = '#ffffff') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  roundRect(ctx, 8, 24, 112, 80, 26);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = '700 44px "JetBrains Mono", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 66);
  return tex(c);
}

export function makeScreen(accent = '#f7a8b8', seed = 3) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#2a2140';
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = '#3a2f58';
  ctx.fillRect(0, 0, 512, 34);
  ['#ff8fa3', '#ffd37a', '#8fe3b0'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(22 + i * 24, 17, 7, 0, 7);
    ctx.fill();
  });
  let s = seed * 9301;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const cols = [accent, '#cfbaf6', '#9ae6c3', '#ffe3b0', '#ffffff'];
  for (let i = 0; i < 12; i++) {
    const indent = Math.floor(rnd() * 3) * 34;
    ctx.fillStyle = cols[Math.floor(rnd() * cols.length)];
    ctx.globalAlpha = 0.9;
    roundRect(ctx, 28 + indent, 56 + i * 21, 60 + rnd() * 220, 11, 5);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  return tex(c);
}

export function makeProjectScreen(title, accent) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 320);
  g.addColorStop(0, '#2a2140');
  g.addColorStop(1, '#43305f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = accent;
  roundRect(ctx, 28, 28, 456, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 64px Fredoka, ui-rounded, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 160);
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = accent;
  roundRect(ctx, 110, 220, 292, 12, 6);
  ctx.fill();
  roundRect(ctx, 150, 248, 212, 12, 6);
  ctx.fill();
  return tex(c);
}
