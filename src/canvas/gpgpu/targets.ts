/** Particle targets, as RGBA float texture data. Units are CSS px, origin at the viewport centre. */

type Random = () => number;

export interface InkSource {
  data: Uint8ClampedArray;
  width: number;
  height: number;
  /** canvas px per CSS px */
  scale: number;
}

function shuffle(list: Uint32Array, random: Random) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = list[i] as number;
    list[i] = list[j] as number;
    list[j] = tmp;
  }
}

/**
 * Spreads `count` points evenly over the inked pixels. Returns x, y, z, order, where order is the
 * 0 → 1 left-to-right position that drives the "compile" sweep.
 * Slots are shuffled, so drawing only the first N still gives an even, thinner name.
 */
export function inkTargets(ink: InkSource, count: number, random: Random = Math.random) {
  const { data, width, height, scale } = ink;
  const pixels: number[] = [];
  let minX = width;
  let maxX = 0;
  for (let i = 0; i < width * height; i++) {
    if ((data[i * 4 + 3] as number) < 128) continue;
    pixels.push(i);
    const x = i % width;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
  }
  const out = new Float32Array(count * 4);
  if (!pixels.length) return out;

  const slots = Uint32Array.from({ length: count }, (_, i) => i);
  shuffle(slots, random);
  const span = Math.max(1, maxX - minX);
  for (let i = 0; i < count; i++) {
    const pixel = pixels[Math.floor(((i + random()) / count) * pixels.length)] as number;
    const x = pixel % width;
    const y = Math.floor(pixel / width);
    const o = (slots[i] as number) * 4;
    out[o] = (x + random() - width / 2) / scale;
    out[o + 1] = (height / 2 - y - random()) / scale;
    out[o + 2] = (random() - 0.5) * 6;
    out[o + 3] = (x - minX) / span;
  }
  return out;
}

/** Blueprint: points on the hairlines of a centred grid. Wider than the viewport, so the sheet still
 * runs off both sides while it lies in perspective. */
export function gridTargets(
  viewWidth: number,
  viewHeight: number,
  cell: number,
  count: number,
  random: Random = Math.random,
) {
  const cols = Math.ceil((viewWidth * 1.5) / cell / 2);
  const rows = Math.ceil((viewHeight * 1.1) / cell / 2);
  const halfW = cols * cell;
  const halfH = rows * cell;
  const verticals = (cols * 2 + 1) * halfH;
  const horizontals = (rows * 2 + 1) * halfW;
  const out = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const o = i * 4;
    const vertical = random() < verticals / (verticals + horizontals);
    const along = random() * 2 - 1;
    if (vertical) {
      out[o] = (Math.floor(random() * (cols * 2 + 1)) - cols) * cell;
      out[o + 1] = along * halfH;
    } else {
      out[o] = along * halfW;
      out[o + 1] = (Math.floor(random() * (rows * 2 + 1)) - rows) * cell;
    }
    out[o + 2] = random();
    out[o + 3] = random();
  }
  return out;
}
