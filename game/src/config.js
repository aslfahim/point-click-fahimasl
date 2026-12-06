// Canvas size and palette for The Clockmaker's Last Key.
// The game draws at a fixed logical size and scales to the window, so a
// screenshot at 1280x800 always shows the same composition.
export const VIEW = { width: 1280, height: 800 };

export const PALETTE = {
  wallDark: '#241812',
  wall: '#3a2418',
  wallLight: '#54341f',
  floor: '#1c110a',
  floorBoard: '#2e1d10',
  wood: '#6b4423',
  woodDark: '#4a2c15',
  brass: '#d9a441',
  brassLight: '#f2c96b',
  brassDark: '#8a6420',
  clockFace: '#f4e8c8',
  clockInk: '#2a1c10',
  candle: '#ffb347',
  candleGlow: 'rgba(255, 179, 71, 0.16)',
  ghost: 'rgba(190, 220, 235, 0.85)',
  ghostGlow: 'rgba(150, 200, 230, 0.20)',
  moon: '#dfe9f2',
  dialogueBg: 'rgba(12, 8, 6, 0.92)',
  dialogueBorder: '#8a6420',
  text: '#f0e2c0',
  textDim: '#c9b48a',
  hotspot: '#ffd97a',
  inventoryBg: '#171009',
  accent: '#e8b64c',
};

// Hotspot rectangles in logical coordinates. Each one is a thing the player
// can click: the great clock, the workbench and the gear cabinet.
export const HOTSPOTS = {
  clock: { x: 470, y: 90, w: 340, h: 430, label: 'The Great Clock' },
  bench: { x: 60, y: 430, w: 330, h: 190, label: 'Workbench' },
  cabinet: { x: 900, y: 150, w: 300, h: 380, label: 'Gear Cabinet' },
  window: { x: 60, y: 90, w: 220, h: 200, label: 'Moonlit Window' },
  ghost: { x: 830, y: 300, w: 120, h: 260, label: 'The Old Clockmaker' },
};

// The winding order the ghost's rhyme teaches: moon, sun, star.
export const WIND_ORDER = ['moon', 'sun', 'star'];
export const WIND_DIALS = {
  moon: { x: 560, y: 560, r: 26, label: 'Moon dial' },
  sun: { x: 640, y: 560, r: 26, label: 'Sun dial' },
  star: { x: 720, y: 560, r: 26, label: 'Star dial' },
};

export const INVENTORY_BAR = { x: 0, y: 700, w: 1280, h: 100 };
export const DIALOGUE_BOX = { x: 330, y: 596, w: 620, h: 96 };

// Item ids carried in the inventory strip.
export const ITEMS = {
  brassKey: { id: 'brassKey', name: 'Brass Key', blurb: 'Warm, though the room is cold.' },
  oilCan: { id: 'oilCan', name: 'Oil Can', blurb: 'One drop is enough, the ghost says.' },
  gear: { id: 'gear', name: 'Spare Gear', blurb: 'Teeth like a small, patient smile.' },
  lastKey: { id: 'lastKey', name: 'The Last Key', blurb: 'It ticks in your palm.' },
};
