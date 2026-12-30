// Top row: wrapped letter, courier box, medicine basket, scroll.
// Bottom row: wicker book trunk, saddlebag, wine jar, fishing creel.
const url = new URL('./parcels.webp', import.meta.url).href;
const cols = 4, rows = 2;
const cells = Array.from({length: cols * rows}, (_, i) =>
  Object.freeze({url, col: i % cols, row: Math.floor(i / cols), cols, rows}));

export function letterArt(i) {
  return Number.isInteger(i) ? cells[i] ?? null : null;
}
