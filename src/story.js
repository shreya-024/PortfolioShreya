import { sampleKeys, smooth01 } from './scroll';

// The whole scroll story in one place. Progress runs 0 to 1 over the page.

// Where Shreya is along the x axis. Flat stretches are "stops" where a card shows.
export const X_KEYS = [
  [0, [0]],
  [0.47, [0]],
  [0.55, [7]],
  [0.62, [7]],
  [0.68, [14]],
  [0.78, [14]],
  [0.84, [19.5]],
  [0.9, [19.5]],
  [0.94, [28]],
  [1, [28]],
];

export const STOP_X = { experience: 7, projects: 14, achievements: 21, contact: 28 };
export const PROP_OFFSET = 1.45; // props sit ahead of her so they are not hidden behind her

export const charX = (p) => sampleKeys(X_KEYS, p)[0];
export const sitAmount = (p) => 1 - smooth01((p - 0.4) / 0.06);

// Camera while she is at the desk: [px, py, pz, lx, ly, lz]
export const DESK_CAM = [
  [0, [0.35, 1.6, 2.9, 0, 1.36, 0.1]], // face close-up
  [0.06, [0.35, 1.6, 2.9, 0, 1.36, 0.1]],
  [0.22, [3.0, 1.75, 3.9, 0, 0.95, 0.35]], // pulled back
  [0.4, [2.4, 1.55, 3.5, 0, 0.95, 0.3]],
  [1, [2.4, 1.55, 3.5, 0, 0.95, 0.3]],
];

// Overlay sections. range = progress window where the card is visible.
export const SECTIONS = [
  { id: 'hero', label: 'Hello', at: 0 },
  { id: 'about', label: 'About', range: [0.17, 0.29], at: 0.23 },
  { id: 'skills', label: 'Skills', range: [0.3, 0.42], at: 0.36 },
  { id: 'experience', label: 'Experience', range: [0.54, 0.65], at: 0.59 },
  { id: 'projects', label: 'Projects', range: [0.665, 0.805], at: 0.735 },
  { id: 'achievements', label: 'Wins', range: [0.82, 0.92], at: 0.875 },
  { id: 'contact', label: 'Contact', range: [0.935, 1.02], at: 0.98 },
];

export const SCROLL_HEIGHT_VH = 1000;
