import type { InkSource } from './targets';

/**
 * Re-draws the title glyph by glyph at the exact boxes the browser laid out, so the particles sit
 * on the DOM text to the pixel (kerning and letter-spacing included, no ctx.letterSpacing needed).
 * Coordinates are relative to `frame`, which fills the viewport while the hero is on screen.
 */
export function sampleTitle(title: HTMLElement, frame: DOMRect): InkSource | null {
  const scale = 1.5;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(frame.width * scale);
  canvas.height = Math.round(frame.height * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || !canvas.width || !canvas.height) return null;

  const style = getComputedStyle(title);
  ctx.scale(scale, scale);
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  ctx.textBaseline = 'alphabetic';
  const ascent = ctx.measureText('M').fontBoundingBoxAscent;

  const range = document.createRange();
  const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? '';
    for (let i = 0; i < text.length; i++) {
      const char = text.charAt(i).toUpperCase();
      if (!char.trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const box = range.getBoundingClientRect();
      ctx.fillText(char, box.left - frame.left, box.top - frame.top + ascent);
    }
  }
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return { data, width, height, scale };
}
