// The pictures of the project films (films.ts): one per scene, drawn by renderWork.mjs.
// They carry no words, so both languages share them. Phones crop to the middle, so whatever
// matters stays between y 160 and 840.
const PINK = '#FF4F9E';
const PALE = '#ffe9f2';
const PLUM = '#7a2a63';
const INK = '#0a0a0c';
const GREEN = '#1FE08A';
const GOLD = '#FFC045';
const BLUE = '#35A7FF';

/** The props every picture is built from. */
export function props({ range }) {
  const bars = (x, y, widths, fill, h = 16, gap = 32) =>
    `<g fill="${fill}">${widths.map((w, i) => `<rect x="${x}" y="${y + i * gap}" width="${w}" height="${h}" rx="${h / 2}"/>`).join('')}</g>`;
  /** A speech bubble; `tail` is where it points, relative to its corner. */
  const bubble = (x, y, w, h, fill, [tx, ty], body = '') =>
    `<g transform="translate(${x} ${y})" filter="url(#shadow)"><path d="M${w / 2 - 34} ${ty < 0 ? 20 : h - 20}L${tx} ${ty}L${w / 2 + 34} ${ty < 0 ? 20 : h - 20}z" fill="${fill}"/><rect width="${w}" height="${h}" rx="28" fill="${fill}"/>${body}</g>`;
  const tick = (x, y, r, fill = GREEN) =>
    `<g transform="translate(${x} ${y}) scale(${r / 92})" filter="url(#shadow)"><circle r="92" fill="${fill}"/><path d="M-40 2l28 30 54-60" fill="none" stroke="${INK}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const glyph = (text, x, y, size, fill, turn = 0) =>
    `<text transform="translate(${x} ${y}) rotate(${turn})" text-anchor="middle" font-family="Clash" font-weight="600" font-size="${size}" fill="${fill}">${text}</text>`;
  const house = (stroke, fill, extra = '') =>
    `<g fill="${fill}" stroke="${stroke}" stroke-linejoin="round" ${extra}><path d="M-200 0v-210h400V0z"/><path d="M-240-200L0-370l240 170z"/><path d="M-40 0v-120h80V0z"/><path d="M-150-160h70v70h-70zM80-160h70v70H80z"/></g>`;
  /** The finished-looking page every scene comes back to. */
  const page3 = (w, h) =>
    `<rect x="36" y="84" width="${w * 0.45}" height="32" rx="10" fill="${PINK}"/>${bars(36, 138, [w * 0.66, w * 0.54], '#d9b3c6', 14, 28)}<g fill="#f3c2d7">${range(3, (i) => `<rect x="${36 + i * ((w - 72 + 16) / 3)}" y="208" width="${(w - 72 - 32) / 3}" height="${h - 244}" rx="12"/>`)}</g>`;

  const phone = (x, y, k, body, fill = PALE) =>
    `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#shadow)"><rect width="240" height="480" rx="36" fill="${INK}"/><rect x="14" y="14" width="212" height="452" rx="24" fill="${fill}"/>${body}</g>`;
  const leaf = (x, y, k, fill = GREEN, turn = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})"><path d="M0 110C-120 60-110-90 60-130 110 10 80 90 0 110z" fill="${fill}"/><path d="M4 106C10 30 26-30 54-104" stroke="${INK}" stroke-opacity=".6" stroke-width="8" fill="none"/></g>`;
  const bottle = (x, y, k, fill, label = '') =>
    `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#shadow)"><path d="M-22-260h44v44c0 30 38 40 38 84V-20a20 20 0 0 1-20 20h-80a20 20 0 0 1-20-20v-112c0-44 38-54 38-84z" fill="${fill}"/><rect x="-28" y="-284" width="56" height="30" rx="8" fill="#fff"/><rect x="-60" y="-120" width="120" height="76" fill="#fff" opacity=".85"/>${label}</g>`;
  const bin = (x, y, k, fill) =>
    `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#shadow)"><path d="M-48-126h96l-10 126h-76z" fill="${fill}"/><rect x="-56" y="-146" width="112" height="22" rx="8" fill="${fill}"/><path d="M-18-98l4 72M18-98l-4 72" stroke="${INK}" stroke-opacity=".4" stroke-width="7" stroke-linecap="round"/></g>`;
  const bag = (x, y, k, fill = GREEN) =>
    `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#shadow)"><path d="M-34-150c-6-36 74-36 68 0" fill="none" stroke="${fill}" stroke-width="12"/><path d="M-66-150H66L78-10a10 10 0 0 1-10 10H-68a10 10 0 0 1-10-10z" fill="${fill}"/><path d="M0-112l26 44h-52zM-30-52h60" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/></g>`;
  const pin = (x, y, k, fill, body = '<circle cy="-92" r="26" fill="#fff"/>') =>
    `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#shadow)"><path d="M0 0C-44-52-50-74-50-92a50 50 0 0 1 100 0c0 18-6 40-50 92z" fill="${fill}"/>${body}</g>`;
  const clock = (x, y, r, fill = GOLD) =>
    `<g transform="translate(${x} ${y}) scale(${r / 100})" filter="url(#shadow)"><circle r="100" fill="${fill}"/><circle r="78" fill="#fff8e6"/><path d="M0-50V0l34 24" stroke="${INK}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;
  const arrow = (x1, y1, x2, y2, fill = GOLD, w = 10, dash = '') => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const at = (turn) =>
      `${x2 + Math.cos(a + turn) * w * 3.2} ${y2 + Math.sin(a + turn) * w * 3.2}`;
    return `<g fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="M${x1} ${y1}L${x2} ${y2}" stroke-dasharray="${dash}"/><path d="M${at(2.5)}L${x2} ${y2}L${at(-2.5)}"/></g>`;
  };
  const dashed = (d, stroke = GOLD, w = 7) =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-dasharray="4 18" stroke-linecap="round" stroke-linejoin="round"/>`;
  const crate = (x, y, k, full = true) =>
    `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#shadow)">${full ? `<g>${['#FF4B1F', GOLD, GREEN, '#FF4B1F', GOLD].map((c, i) => `<circle cx="${-72 + i * 36}" cy="${-92 - (i % 2) * 16}" r="28" fill="${c}"/>`).join('')}</g>` : ''}<rect x="-110" y="-84" width="220" height="84" rx="8" fill="#a35c1e"/><path d="M-110-56h220M-110-28h220" stroke="#5f320d" stroke-width="7"/></g>`;
  const stall = (x, y, k) =>
    `<g transform="translate(${x} ${y}) scale(${k})" filter="url(#shadow)"><path d="M-170-330V0M170-330V0" stroke="#7d4313" stroke-width="16"/><path d="M-200-400h400l30 90h-460z" fill="#fff4dc"/><g fill="#FF4B1F"><path d="M-200-400h80l-18 90h-92zM-40-400h80l6 90h-92zM120-400h80l30 90h-92z"/></g><rect x="-190" y="-120" width="380" height="120" rx="8" fill="#a35c1e"/></g>${crate(x - 80 * k, y - 118 * k, k * 0.7)}${crate(x + 85 * k, y - 118 * k, k * 0.7)}`;
  const pot = (x, y, k) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="10" stroke-linecap="round"><path d="M-40-150c-20-30 20-40 0-70M0-160c-20-30 20-40 0-70M40-150c-20-30 20-40 0-70"/></g><g filter="url(#shadow)"><rect x="-124" y="-96" width="248" height="22" rx="11" fill="#c7ccd6"/><path d="M-96-104H96V-20A20 20 0 0 1 76 0H-76a20 20 0 0 1-20-20z" fill="#9aa2b1"/><rect x="-104" y="-122" width="208" height="22" rx="11" fill="#dfe3ea"/></g></g>`;
  const kitchen = (x, y, k) =>
    `<g transform="translate(${x} ${y}) scale(${k})">${house('#5f320d', '#ffe9c4', 'stroke-width="8" filter="url(#shadow)"')}<path d="M-240-200L0-370l240 170z" fill="${GREEN}"/></g>`;
  const bolt = (x, y, k, fill = GOLD, turn = 0) =>
    `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${k})" d="M20-100L-50 14h40L-24 100 52-20H8z" fill="${fill}"/>`;
  const skyline = (fill, y = 790) =>
    `<path d="M0 ${y}V${y - 210}h110v-90h120v150h90v-230h130v120h100v-60h90v200h120v-290h110v170h120v-90h100v150h110v-240h130v130h90v-80h180V${y}z" fill="${fill}"/>`;
  const strokes = (x, y, k) =>
    `<g transform="translate(${x} ${y}) scale(${k})" stroke-linecap="round" fill="none"><path d="M0 0C80-90 130 70 230-30" stroke="${PINK}" stroke-width="44"/><path d="M10 90C100 20 160 150 240 60" stroke="${GOLD}" stroke-width="36"/><path d="M30 160C90 120 160 190 220 150" stroke="${BLUE}" stroke-width="30"/></g>`;
  const curve = (x, y, k) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 160C20-40 140-60 240 20" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M0 160L22 0M150-50L240 20" stroke="${BLUE}" stroke-width="5" stroke-dasharray="7 9"/><g fill="#fff" stroke="${BLUE}" stroke-width="6"><rect x="-13" y="147" width="26" height="26"/><rect x="227" y="7" width="26" height="26"/><circle cx="22" r="12"/><circle cx="150" cy="-50" r="12"/></g></g>`;
  const canvas = (x, y, w, h, body = '') =>
    `<g transform="translate(${x} ${y})" filter="url(#shadow)"><rect width="${w}" height="${h}" rx="14" fill="#f4efe6"/></g>${body}`;
  const wheel = (x, y, r, stroke = INK) =>
    `<g transform="translate(${x} ${y}) scale(${r / 60})" fill="none" stroke="${stroke}" stroke-width="13"><circle r="54"/><circle r="14" fill="${stroke}"/><path d="M-50 0h36M14 0h36M0 14v38"/></g>`;
  const scissors = (x, y, k, stroke = INK) =>
    `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${stroke}" stroke-width="12" stroke-linecap="round"><circle cx="-26" cy="42" r="18"/><circle cx="26" cy="42" r="18"/><path d="M-16 26L26-58M16 26L-26-58"/></g>`;
  const cutlery = (x, y, k, stroke = INK) =>
    `<g transform="translate(${x} ${y}) scale(${k})" fill="none" stroke="${stroke}" stroke-width="12" stroke-linecap="round"><path d="M-26 60V-10M-44-56v30a18 18 0 0 0 36 0v-30M-26-56v30M30 60V-56c-26 10-26 60 0 66"/></g>`;
  const disc = (x, y, r, fill, body = '') =>
    `<g filter="url(#shadow)"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/></g>${body}`;
  /** Platforms going up; `tops` gives the height of each. */
  const stairs = (x, w, colors, rise = 80, base = 60) =>
    `<g filter="url(#shadow)">${colors.map((c, i) => `<rect x="${x + i * w}" y="${850 - base - i * rise}" width="${w}" height="${base + i * rise}" fill="${c}"/>`).join('')}</g>`;
  const list = (x, y, w, rows, color = PINK, done = 0) =>
    `<g transform="translate(${x} ${y})" filter="url(#shadow)"><rect width="${w}" height="${rows * 58 + 60}" rx="16" fill="#fff8ec"/><rect x="${w / 2 - 48}" y="-20" width="96" height="40" rx="12" fill="${color}"/>${range(rows, (i) => `<rect x="30" y="${46 + i * 58}" width="32" height="32" rx="8" fill="${i < done ? GREEN : 'none'}" stroke="${i < done ? GREEN : color}" stroke-width="6"/><rect x="82" y="${54 + i * 58}" width="${(w - 120) * [1, 0.7, 0.9, 0.6, 0.8][i % 5]}" height="16" rx="8" fill="#d8cdb8"/>`)}</g>`;
  const code = (w, h) =>
    `<g>${range(Math.floor((h - 90) / 40), (i) => `<rect x="${36 + [0, 40, 80, 40, 0][i % 5]}" y="${84 + i * 40}" width="${w * [0.4, 0.5, 0.3, 0.45, 0.2][i % 5]}" height="16" rx="8" fill="${[GOLD, GREEN, BLUE, PINK][i % 4]}"/>`)}</g>`;
  const WAVE = 'M24-142l58-62M-24-142l-58-62';
  const POINT = 'M24-142l62-30M-24-142l-34 52';
  const POINT_LEFT = 'M24-142l34 52M-24-142l-62-30';

  return {
    bars,
    bubble,
    tick,
    glyph,
    house,
    page3,
    phone,
    leaf,
    bottle,
    bin,
    bag,
    pin,
    clock,
    arrow,
    dashed,
    crate,
    stall,
    pot,
    kitchen,
    bolt,
    skyline,
    strokes,
    curve,
    canvas,
    wheel,
    scissors,
    cutlery,
    disc,
    stairs,
    list,
    code,
    WAVE,
    POINT,
    POINT_LEFT,
  };
}

export function drawScenes(kit) {
  const { stage, screen, figure, range } = kit;
  const {
    bars,
    bubble,
    tick,
    glyph,
    house,
    page3,
    phone,
    leaf,
    bottle,
    bin,
    bag,
    pin,
    clock,
    arrow,
    dashed,
    crate,
    stall,
    pot,
    kitchen,
    bolt,
    skyline,
    strokes,
    curve,
    canvas,
    wheel,
    scissors,
    cutlery,
    disc,
    stairs,
    list,
    code,
    WAVE,
    POINT,
    POINT_LEFT,
  } = props(kit);

  return {
    juno: {
      // Someone asks; a screen pops out against the clock.
      context: stage(
        PINK,
        '#8A5CFF',
        `${figure(300, 850, 1.75, PALE, 'M24-142l58-34M-24-142l-34 52')}
      ${bubble(200, 215, 330, 180, PALE, [130, 262], bars(40, 46, [250, 210, 140], '#c93c83', 20, 36))}
      <g stroke="${GOLD}" stroke-width="10" stroke-linecap="round">${[
        [640, 330, 600, 300],
        [628, 440, 576, 440],
        [640, 550, 600, 580],
      ]
        .map(([a, b, c, d]) => `<path d="M${a} ${b}L${c} ${d}"/>`)
        .join('')}</g>
      ${screen(700, 230, 640, 480, PALE, page3(640, 480))}
      <g transform="translate(1330 690)" filter="url(#shadow)"><rect x="-16" y="-138" width="32" height="34" rx="6" fill="${GOLD}"/><circle r="108" fill="${GOLD}"/><circle r="84" fill="#fff8e6"/><path d="M0 0V-84A84 84 0 0 1 59-59z" fill="${PINK}"/><path d="M0 6V-58M0 0l36-36" stroke="${INK}" stroke-width="11" stroke-linecap="round"/></g>`,
      ),
      // The same screen, put together wrong, with the comments flying away from it.
      problem: stage(
        '#FF4B1F',
        '#35A7FF',
        `<g transform="rotate(-9 420 470)" opacity=".5">${screen(230, 270, 430, 330, PLUM, `<path d="M40 100L390 290M390 100L40 290" stroke="${INK}" stroke-width="12" stroke-linecap="round" opacity=".5"/>`)}</g>
      <g transform="rotate(4 800 500)">${screen(480, 270, 640, 470, PALE, `<rect x="36" y="84" width="280" height="32" rx="10" fill="${PINK}"/><rect x="350" y="70" width="230" height="86" rx="4" fill="${BLUE}" transform="rotate(7 460 110)"/>${bars(36, 138, [260, 190], '#d9b3c6', 14, 28)}<g><rect x="36" y="216" width="180" height="210" rx="12" fill="#f3c2d7"/><rect x="236" y="250" width="180" height="120" rx="60" fill="${GOLD}" transform="rotate(-8 320 310)"/><rect x="440" y="206" width="160" height="230" fill="none" stroke="#c93c83" stroke-width="6" stroke-dasharray="14 14"/></g><path d="M330 470l-26-70 40-44-34-62 30-50" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`)}</g>
      ${bubble(1120, 190, 230, 130, '#ffb39c', [40, 190], bars(34, 38, [160, 110], '#8c2a10', 16, 34))}
      <g opacity=".75">${bubble(1290, 380, 190, 110, '#ffb39c', [10, 150], bars(30, 32, [130, 80], '#8c2a10', 14, 30))}</g>
      <g opacity=".4">${bubble(1420, 545, 140, 84, '#ffb39c', [0, 116], bars(24, 26, [90, 56], '#8c2a10', 11, 22))}</g>
      ${glyph('?', 240, 330, 230, GOLD, -14)}${glyph('?', 1190, 730, 300, GOLD, 12)}${glyph('?', 700, 245, 130, '#fff', 8)}
      ${figure(330, 850, 1.45, '#ffd9cc', 'M24-142l44-12-26-26M-24-142l-34 52')}`,
      ),
      // The list on one side, the finished product on the other, nothing in between.
      reason: stage(
        '#8A5CFF',
        PINK,
        `<path d="M560 790h480v210H560z" fill="#070609"/><path d="M560 790l50 210M1040 790l-50 210" stroke="#8A5CFF" stroke-opacity=".5" stroke-width="5"/>
      <g transform="translate(200 270)" filter="url(#shadow)"><rect width="300" height="400" rx="16" fill="${PALE}"/><rect x="96" y="-22" width="108" height="44" rx="12" fill="${PINK}"/>${range(5, (i) => `<rect x="34" y="${58 + i * 64}" width="34" height="34" rx="8" fill="none" stroke="#c93c83" stroke-width="6"/><rect x="88" y="${67 + i * 64}" width="${[170, 130, 160, 110, 150][i]}" height="16" rx="8" fill="#d9b3c6"/>`)}</g>
      ${screen(1080, 300, 400, 340, PALE, page3(400, 340))}
      <g fill="none" stroke="${GOLD}" stroke-width="7" stroke-dasharray="6 20" stroke-linecap="round"><rect x="620" y="330" width="360" height="290" rx="20"/><path d="M516 470h84M1000 470h64"/></g>
      ${glyph('?', 800, 545, 190, GOLD)}
      ${figure(500, 838, 1.15, '#d9c8ff', 'M24-142l64-6M-24-142l-34 52')}${figure(1110, 838, 1.15, '#ffc2dd', 'M24-142l34 52M-24-142l-64-6')}`,
      ),
      // A small house on a table, one wall being moved, and the real one still an outline behind.
      turn: stage(
        GOLD,
        PINK,
        `<g transform="translate(800 790) scale(1.62)">${house(GOLD, 'none', 'stroke-width="4" stroke-dasharray="3 13" stroke-linecap="round" opacity=".75"')}</g>
      <g filter="url(#shadow)"><path d="M440 660h720l40 44H400z" fill="#a35c1e"/><path d="M400 704h800v26H400z" fill="#7d4313"/><path d="M470 730h34v110h-34zM1096 730h34v110h-34z" fill="#5f320d"/></g>
      <g transform="translate(760 672) scale(.86)" filter="url(#shadow)">${house('#c93c83', PALE, 'stroke-width="9"')}<path d="M-240-200L0-370l240 170z" fill="${PINK}"/><path d="M-40 0v-120h80V0z" fill="#c93c83"/><g fill="${GOLD}"><path d="M-146-156h62v62h-62zM84-156h62v62H84z"/></g></g>
      <g transform="translate(1040 672)"><rect x="-30" y="-180" width="60" height="180" rx="6" fill="${GREEN}" filter="url(#shadow)"/><g stroke="${GREEN}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M-48-226h96M-26-248l-22 22 22 22M26-248l22 22-22 22"/></g></g>
      ${figure(1240, 850, 1.75, '#fff4dc', 'M24-142l34 52M-24-142l-74 22')}${figure(330, 850, 1.55, '#ffc2dd', 'M24-142l60-26M-24-142l-34 52')}`,
      ),
      // The team in front of the screen: comments pinned, a lens checking, a person approving.
      product: stage(
        PINK,
        '#1FE08A',
        `${screen(350, 170, 900, 540, PALE, page3(900, 540))}
      ${[
        [600, 420, BLUE],
        [900, 330, GOLD],
      ]
        .map(
          ([x, y, c]) =>
            `<g transform="translate(${x} ${y})" filter="url(#shadow)"><path d="M0 0V-34A44 44 0 1 1 44 0z" transform="translate(0 0)" fill="${c}"/><g fill="${INK}"><circle cx="26" cy="-38" r="6"/><circle cx="45" cy="-38" r="6"/><circle cx="64" cy="-38" r="6"/></g></g>`,
        )
        .join('')}
      <g transform="translate(800 540)" filter="url(#shadow)"><path d="M72 72l72 72" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><circle r="84" fill="#fff" fill-opacity=".45" stroke="${INK}" stroke-width="16"/><path d="M-44-20A48 48 0 0 1-10-50" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/></g>
      ${tick(1230, 330, 100)}
      ${figure(280, 860, 1.6, BLUE, 'M24-142l70-40M-24-142l-34 52')}${figure(500, 875, 1.45, GOLD, 'M24-142l34 52M-24-142l-34 52')}${figure(1290, 860, 1.7, '#fff', 'M24-142l34 52M-24-142l-30-90')}`,
      ),
      // Six dates, six steps: from a terminal to the place where the team works.
      evolution: stage(
        '#8A5CFF',
        PINK,
        `<g filter="url(#shadow)">${range(6, (i) => `<rect x="${170 + i * 212}" y="${790 - i * 62}" width="212" height="${60 + i * 62}" fill="${['#3b2358', '#54286c', '#74307c', '#983a8a', '#c94596', PINK][i]}"/>`)}</g>
      <g transform="translate(206 666)" filter="url(#shadow)"><rect width="140" height="124" rx="10" fill="${INK}"/><path d="M26 40l24 20-24 20M64 84h40" fill="none" stroke="${GREEN}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></g>
      ${figure(458, 728, 0.6, PALE)}${figure(518, 728, 0.6, BLUE)}
      <g filter="url(#shadow)"><rect x="616" y="546" width="110" height="86" rx="10" fill="#c93c83"/><rect x="664" y="572" width="110" height="94" rx="10" fill="${PALE}"/><rect x="678" y="588" width="54" height="12" rx="6" fill="${PINK}"/></g>
      ${bubble(836, 470, 150, 100, GOLD, [70, 128], glyph('?', 75, 78, 84, INK))}
      <g transform="translate(1078 390)" filter="url(#shadow)"><rect width="84" height="152" rx="16" fill="${INK}"/><rect x="8" y="14" width="68" height="124" rx="8" fill="${PALE}"/><rect x="16" y="26" width="40" height="12" rx="6" fill="${PINK}"/><rect x="16" y="50" width="52" height="34" rx="6" fill="#f3c2d7"/><rect x="16" y="92" width="52" height="34" rx="6" fill="#f3c2d7"/></g>
      <g transform="translate(1210 220) scale(.52)">${screen(0, 0, 420, 420, PALE, page3(420, 420))}</g>
      <g transform="translate(1430 440)" filter="url(#shadow)"><circle r="50" fill="${GREEN}"/><path d="M0-26v40M-20-2L0 18l20-20" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g>`,
      ),
      // Opening night: the curtain is about to part, and the seats are waiting.
      next: stage(
        PINK,
        GOLD,
        `<ellipse cx="800" cy="800" rx="230" ry="34" fill="#fff4dc" opacity=".8" filter="url(#soft)"/>
      <path d="M700-20h200l110 820H590z" fill="#fff4dc" opacity=".22" filter="url(#soft)"/>
      <g transform="translate(800 0)"><g transform="translate(-170 420)">${screen(0, 0, 340, 330, PALE, page3(340, 330))}</g></g>
      ${[1, -1]
        .map(
          (k) =>
            `<g transform="translate(800 0) scale(${k} 1)" filter="url(#shadow)"><path d="M210 0H820V850H330C300 640 330 380 210 0z" fill="#a3174f"/>${range(5, (i) => `<path d="M${300 + i * 112} 0C${350 + i * 104} 300 ${370 + i * 98} 600 ${372 + i * 98} 850h34C${412 + i * 98} 560 ${410 + i * 104} 280 ${352 + i * 112} 0z" fill="#5f0b30" opacity=".6"/>`)}<path d="M330 836h490v22H330z" fill="${GOLD}"/></g>`,
        )
        .join('')}
      <g filter="url(#shadow)"><path d="M0 0h1600v120${range(8, () => `q-100 90-200 0`)}z" fill="#c21f60"/><path d="M1600 120${range(8, () => 'q-100 90-200 0')}" fill="none" stroke="${GOLD}" stroke-width="10"/></g>
      <g fill="#0b070c">${range(9, (i) => `<g transform="translate(${80 + i * 180} 0)"><circle cy="842" r="40"/><path d="M-72 1000c0-86 30-112 72-112s72 26 72 112z"/></g>`)}</g>`,
      ),
    },
    sammy: {
      // Code pouring out at full speed.
      context: stage(
        GOLD,
        '#FF4B1F',
        `${screen(560, 220, 720, 520, '#1b1410', code(720, 520))}
      <g stroke="${GOLD}" stroke-width="14" stroke-linecap="round" opacity=".8"><path d="M330 300h180M400 390h120M300 480h210M420 570h100"/></g>${bolt(1290, 300, 1.5)}${figure(300, 855, 1.6, '#fff4dc', POINT)}`,
      ),
      // The target is behind; the work races the other way.
      problem: stage(
        '#FF4B1F',
        '#8A5CFF',
        `<g filter="url(#shadow)">${[150, 110, 70, 30].map((r, i) => `<circle cx="330" cy="430" r="${r}" fill="${i % 2 ? '#fff4dc' : '#FF4B1F'}"/>`).join('')}<path d="M322 580h16v230h-16z" fill="#7d4313"/></g>
      <g stroke="${GOLD}" stroke-width="13" stroke-linecap="round" opacity=".8"><path d="M560 400h150M600 500h110M540 600h160"/></g>
      <g transform="rotate(-6 1000 520)">${screen(760, 330, 460, 330, '#1b1410', code(460, 330))}<g fill="${INK}" stroke="${GOLD}" stroke-width="12"><circle cx="860" cy="700" r="44"/><circle cx="1120" cy="700" r="44"/></g></g>
      ${arrow(1260, 480, 1450, 460, '#fff', 18)}${figure(500, 855, 1.3, '#ffd9cc', WAVE)}`,
      ),
      // A score everyone can read from.
      reason: stage(
        GOLD,
        '#35A7FF',
        `${list(610, 200, 380, 6, '#FF4B1F', 2)}<path d="M790 608h20v210h-20zM710 826h180" stroke="#7d4313" stroke-width="16" stroke-linecap="round" fill="#7d4313"/>
      ${figure(300, 855, 1.5, BLUE, POINT)}${figure(500, 870, 1.35, PINK, 'M24-142l34 52M-24-142l-34 52')}${figure(1110, 870, 1.35, GREEN, 'M24-142l34 52M-24-142l-34 52')}${figure(1310, 855, 1.5, '#fff4dc', POINT_LEFT)}`,
      ),
      // One conductor, two paths: short for the simple, longer for the risky.
      turn: stage(
        GOLD,
        '#FF4B1F',
        `<path d="M640 870h320l-34-80H674z" fill="#8c4a14"/>${figure(800, 798, 1.9, '#fff4dc', WAVE)}<path d="M958 408l70-86" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
      ${dashed('M620 560C540 540 480 500 430 440')}${disc(430, 420, 54, GREEN)}${tick(250, 330, 66)}${dashed('M376 400L320 370')}
      ${dashed('M980 560C1040 640 1120 650 1180 580S1200 420 1290 380 1400 320 1370 260')}${[
        [1080, 632, BLUE],
        [1190, 560, PINK],
        [1240, 410, '#8A5CFF'],
        [1370, 370, '#FF4B1F'],
      ]
        .map(([x, y, c]) => disc(x, y, 44, c))
        .join('')}${tick(1360, 230, 60)}`,
      ),
      // One conversation in front, the specialists behind it.
      product: stage(
        GOLD,
        '#1FE08A',
        `${screen(420, 180, 760, 400, '#1b1410', `<path d="M50 104l30 26-30 26M100 160h60" stroke="${GREEN}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="190" y="118" width="360" height="26" rx="13" fill="#fff4dc"/>${bars(50, 210, [520, 420, 470], '#6b5a44', 18, 44)}`)}
      ${[PINK, BLUE, GREEN, '#8A5CFF', '#FF4B1F'].map((c, i) => `${dashed(`M${480 + i * 160} 600V660`, GOLD, 6)}${disc(480 + i * 160, 720, 58, c, figure(480 + i * 160, 762, 0.42, INK))}`).join('')}${tick(1200, 230, 84)}${figure(260, 860, 1.6, '#fff4dc', POINT)}`,
      ),
      evolution: stage(
        GOLD,
        '#8A5CFF',
        `${stairs(230, 380, ['#5c3510', '#a8641a', GOLD], 120, 70)}
      ${figure(420, 776, 1.25, '#fff4dc', WAVE)}${figure(750, 656, 1.2, PINK, 'M24-142l60 16M-24-142l-34 52')}${figure(870, 656, 1.2, GOLD, 'M24-142l34 52M-24-142l-60 16')}
      ${list(1030, 196, 170, 4, '#FF4B1F', 4)}${list(1210, 236, 160, 4, '#35A7FF', 4)}`,
      ),
      // She shows the plan, he builds it.
      next: stage(
        GOLD,
        PINK,
        `${screen(180, 250, 380, 330, PALE, page3(380, 330))}${figure(420, 860, 1.6, PINK, 'M24-142l70-10M-24-142l-40-50')}${arrow(600, 430, 740, 430, '#fff', 14, '4 24')}
      <g filter="url(#shadow)">${range(5, (r) => range(5 - Math.max(0, r - 2), (c) => `<rect x="${860 + c * 104 + (r % 2) * 30}" y="${780 - r * 74}" width="96" height="66" rx="6" fill="${(r + c) % 3 ? '#e79a2b' : GOLD}"/>`))}</g>
      ${dashed('M850 470V230H1430V560')}${figure(760, 860, 1.6, '#fff4dc', 'M24-142l62-40M-24-142l-34 52')}<path d="M850 520l40-40M868 456l42 42" stroke="#c7ccd6" stroke-width="20" stroke-linecap="round"/>`,
      ),
    },
    ecoshop: {
      // Two products, two green leaves.
      context: stage(
        GREEN,
        BLUE,
        `<g filter="url(#shadow)"><path d="M620 180h800v24H620zM620 440h800v24H620zM620 710h800v24H620z" fill="#0d3a27"/><path d="M620 180h20v620h-20zM1400 180h20v620h-20z" fill="#0d3a27"/></g>
      ${[PINK, GOLD, BLUE, '#8A5CFF', '#FF8A1F'].map((c, i) => bottle(720 + i * 150, 440, 0.78, c, leaf(0, -84, 0.24))).join('')}${[GOLD, BLUE, PINK, GREEN, '#8A5CFF'].map((c, i) => bottle(720 + i * 150, 710, 0.78, c, leaf(0, -84, 0.24))).join('')}
      ${figure(380, 855, 1.75, '#e6fff2', 'M24-142l62-30M-24-142l-62-30')}${bottle(520, 560, 0.62, GOLD, leaf(0, -84, 0.24))}${bottle(240, 560, 0.62, PINK, leaf(0, -84, 0.24))}`,
      ),
      problem: stage(
        '#FF8A1F',
        GREEN,
        `${bottle(560, 700, 1.7, GOLD, leaf(0, -84, 0.26))}${bottle(1040, 700, 1.7, PINK, leaf(0, -84, 0.26))}
      ${glyph('?', 800, 560, 330, '#fff')}${glyph('?', 330, 380, 150, GOLD, -14)}${glyph('?', 1270, 360, 150, GOLD, 12)}
      ${[BLUE, GREEN, '#FF4B1F'].map((c, i) => bin(1230 + i * 130, 850, 0.95, c)).join('')}${figure(280, 860, 1.4, '#ffe9d0', 'M24-142l44-12-26-26M-24-142l-34 52')}`,
      ),
      // The finalist stays on its stand; she carries on.
      reason: stage(
        GOLD,
        GREEN,
        `<g filter="url(#shadow)"><path d="M300 640h380v190H300z" fill="#8c6414"/><path d="M280 616h420v36H280z" fill="${GOLD}"/></g>${screen(340, 290, 300, 326, '#e6fff2', page3(300, 326))}
      <g transform="translate(640 330)" filter="url(#shadow)"><path d="M-34 40l-20 100 54-30 54 30-20-100z" fill="${PINK}"/><circle r="62" fill="${GOLD}"/><path d="M0-36l11 24 26 3-19 18 5 26-23-13-23 13 5-26-19-18 26-3z" fill="#fff"/></g>
      ${dashed('M760 830C900 830 900 700 1010 700S1110 570 1210 570')}${figure(960, 850, 1.45, '#e6fff2', POINT)}
      <g transform="translate(1190 230)">${dashed('M0 20a20 20 0 0 1 20-20h240a20 20 0 0 1 20 20v240a20 20 0 0 1-20 20H20a20 20 0 0 1-20-20z', GREEN, 8)}${leaf(130, 150, 0.8)}</g>`,
      ),
      // The cart goes, the window that explains stays.
      turn: stage(
        GREEN,
        PINK,
        `<g opacity=".6"><g transform="translate(330 560)" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M-130-120h50l50 190h190l40-140H-56"/><circle cx="-10" cy="120" r="20"/><circle cx="130" cy="120" r="20"/></g></g><path d="M190 720L510 390" stroke="#FF4B1F" stroke-width="22" stroke-linecap="round"/>
      ${arrow(580, 540, 700, 540, '#fff', 16)}
      <g filter="url(#shadow)"><rect x="770" y="240" width="620" height="530" rx="16" fill="#0d3a27"/><rect x="800" y="330" width="560" height="410" rx="8" fill="#d5f7e5"/><path d="M750 210h660l30 100H720z" fill="${GREEN}"/></g>${bottle(930, 730, 1.15, GOLD, leaf(0, -84, 0.26))}
      ${bubble(1040, 380, 270, 170, '#fff', [-24, 190], `${leaf(56, 86, 0.4)}${bars(112, 48, [120, 90, 110], '#7fb79a', 14, 30)}`)}`,
      ),
      product: stage(
        GREEN,
        BLUE,
        `${bottle(520, 790, 1.8, BLUE)}<g stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M340 340v-70h70M630 270h70v70M340 740v70h70M630 810h70v-70"/></g><path d="M330 530h380" stroke="${GREEN}" stroke-width="10"/>
      ${phone(850, 210, 1.22, `${leaf(120, 130, 0.62)}${bars(44, 230, [150, 120], '#7fb79a', 16, 32)}<rect x="40" y="310" width="160" height="48" rx="24" fill="${GREEN}"/><rect x="40" y="376" width="160" height="48" rx="24" fill="${GOLD}"/>`, '#e6fff2')}${arrow(730, 530, 830, 530, '#fff', 12)}${bin(1290, 840, 1.35, '#FF4B1F')}${figure(1420, 860, 1.4, '#e6fff2', POINT_LEFT)}`,
      ),
      // A sprout, a plant, a tree.
      evolution: stage(
        GREEN,
        GOLD,
        `${[
          [330, 0.9],
          [760, 1.15],
          [1230, 1.4],
        ]
          .map(
            ([x, k]) =>
              `<g transform="translate(${x} 850) scale(${k})" filter="url(#shadow)"><path d="M-74-100H74L54 0H-54z" fill="#c8662a"/><rect x="-84" y="-116" width="168" height="28" rx="8" fill="#e07a37"/></g>`,
          )
          .join('')}
      <path d="M330 745v-90" stroke="#0f8a52" stroke-width="12"/>${leaf(352, 640, 0.42, GREEN, 20)}${leaf(306, 660, 0.34, GREEN, -70)}
      <path d="M760 716V500" stroke="#0f8a52" stroke-width="16"/>${leaf(800, 600, 0.6, GREEN, 30)}${leaf(714, 620, 0.55, '#17b56f', -80)}${leaf(770, 480, 0.6)}
      <path d="M1230 690V430" stroke="#7d4313" stroke-width="34"/><g filter="url(#shadow)"><circle cx="1130" cy="400" r="110" fill="#17b56f"/><circle cx="1330" cy="400" r="110" fill="#17b56f"/><circle cx="1230" cy="300" r="140" fill="${GREEN}"/></g><g fill="${PINK}"><circle cx="1150" cy="380" r="18"/><circle cx="1260" cy="270" r="18"/><circle cx="1330" cy="410" r="18"/></g>`,
      ),
      next: stage(
        GREEN,
        '#FF8A1F',
        `${screen(480, 250, 640, 480, '#e6fff2', page3(640, 480))}<g stroke="${GOLD}" stroke-width="16" fill="none" stroke-linecap="round"><path d="M420 190V830M1180 190V830M420 330h760M420 560h760"/><path d="M420 330l250 230M1180 330L930 560" stroke-width="9"/></g>
      ${figure(800, 552, 1.05, '#fff', POINT)}<g filter="url(#shadow)"><path d="M1290 640l70 200h-140z" fill="#FF8A1F"/><path d="M1267 706h46l18 50h-82z" fill="#fff"/><rect x="1200" y="830" width="180" height="22" rx="8" fill="#FF8A1F"/></g>${figure(270, 860, 1.5, '#e6fff2', POINT)}`,
      ),
    },
    rabisco: {
      // Painting on one side, shapes on the other.
      context: stage(
        BLUE,
        '#8A5CFF',
        `${canvas(200, 230, 520, 460, strokes(300, 390, 1.35))}${canvas(880, 230, 520, 460, curve(980, 400, 1.3))}${figure(180, 860, 1.4, '#d9ecff', POINT)}${figure(1430, 860, 1.4, '#d9c8ff', POINT_LEFT)}`,
      ),
      // The drawing loses pieces in the jump.
      problem: stage(
        '#FF4B1F',
        BLUE,
        `${screen(170, 300, 450, 400, '#f4efe6', strokes(90, 170, 1.1))}${screen(980, 300, 450, 400, '#f4efe6', `<g opacity=".45">${curve(110, 170, 1)}</g>`)}
      ${dashed('M560 270C680 120 920 120 1040 270', '#fff', 9)}<g transform="rotate(12 800 240)">${figure(800, 330, 1.05, GOLD, WAVE)}</g>
      <g filter="url(#shadow)">${[
        [720, 470, PINK, 14],
        [830, 540, BLUE, -20],
        [760, 650, GOLD, 40],
        [880, 720, PINK, 8],
        [700, 770, BLUE, 28],
      ]
        .map(
          ([x, y, c, a]) =>
            `<rect x="${x}" y="${y}" width="52" height="52" rx="6" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`,
        )
        .join('')}</g>`,
      ),
      reason: stage(
        BLUE,
        GREEN,
        `<path d="M560 850L700 150h200l140 700" fill="none" stroke="#6b4a2a" stroke-width="20" stroke-linecap="round"/>${canvas(410, 190, 780, 540, `${strokes(480, 380, 1.25)}${curve(840, 390, 1.15)}`)}${figure(1290, 860, 1.75, GOLD, 'M24-142l34 52M-24-142l-72-24')}<path d="M1124 570l-54-36" stroke="${PINK}" stroke-width="18" stroke-linecap="round"/>`,
      ),
      // The script comes before the code, which waits behind a line.
      turn: stage(
        '#8A5CFF',
        BLUE,
        `<g transform="rotate(-3 560 480)"><g filter="url(#shadow)"><rect x="250" y="240" width="640" height="440" rx="12" fill="#1c4f8c"/></g><g stroke="#9cc9f5" stroke-width="5" fill="none"><rect x="310" y="300" width="180" height="110"/><rect x="620" y="300" width="200" height="110"/><rect x="450" y="510" width="240" height="110"/><path d="M490 355h130M400 410v155h50M720 410v155h-30"/></g></g>
      <g transform="rotate(-24 760 690)" filter="url(#shadow)"><rect x="560" y="680" width="400" height="44" rx="6" fill="${GOLD}"/>${range(15, (i) => `<path d="M${584 + i * 25} 680v${i % 2 ? 14 : 24}" stroke="${INK}" stroke-width="4"/>`)}</g>
      ${dashed('M1020 180V850', PINK, 9)}<g opacity=".45">${screen(1090, 330, 360, 280, '#141418', `<path d="M120 130l-46 40 46 40M240 130l46 40-46 40M200 112l-40 116" stroke="${GREEN}" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`)}</g>${figure(240, 860, 1.5, '#d9ecff', POINT)}`,
      ),
      // Paint, shapes and text on one canvas, on a computer.
      product: stage(
        BLUE,
        PINK,
        `<path d="M720 740h160l24 90H696z" fill="#8d98a8"/><rect x="600" y="822" width="400" height="24" rx="12" fill="#c7ccd6"/>${screen(330, 170, 940, 580, '#22222c', `<rect x="24" y="76" width="70" height="480" rx="14" fill="#33333f"/><g>${[PINK, GOLD, BLUE, GREEN, '#fff'].map((c, i) => `<circle cx="59" cy="${118 + i * 68}" r="19" fill="${c}"/>`).join('')}</g><rect x="118" y="76" width="590" height="480" rx="8" fill="#f4efe6"/><g transform="translate(732 76)">${range(4, (i) => `<rect y="${i * 92}" width="184" height="78" rx="12" fill="${i === 1 ? '#35a7ff' : '#33333f'}"/><rect x="14" y="${14 + i * 92}" width="54" height="50" rx="6" fill="#f4efe6"/><rect x="84" y="${32 + i * 92}" width="${[70, 84, 60, 76][i]}" height="13" rx="6" fill="#fff" opacity=".7"/>`)}</g>`)}
      ${strokes(490, 390, 0.95)}${curve(770, 420, 0.95)}${glyph('Aa', 730, 700, 104, INK)}${tick(1270, 730, 56)}`,
      ),
      // Two thousand crashes, and the file still whole.
      evolution: stage(
        '#8A5CFF',
        GOLD,
        `${[
          [330, 300, 1.3, 30],
          [480, 620, 1, 60],
          [1250, 290, 1.3, -30],
          [1150, 640, 1, -60],
          [250, 520, 0.8, 80],
          [1370, 520, 0.8, -80],
          [560, 250, 0.8, 10],
          [1030, 250, 0.8, -10],
        ]
          .map(([x, y, k, a]) => bolt(x, y, k, GOLD, a))
          .join('')}
      <g filter="url(#shadow)"><path d="M800 170c90 60 170 76 250 76 0 260-60 440-250 540-190-100-250-280-250-540 80 0 160-16 250-76z" fill="${BLUE}"/><path d="M690 330h160l70 70v230H690z" fill="#f4efe6"/><path d="M850 330v70h70z" fill="#c9c0ae"/></g>${strokes(722, 470, 0.68)}${tick(930, 640, 70)}`,
      ),
      // One founder, one computer working and two still to light up.
      next: stage(
        BLUE,
        GOLD,
        `<g transform="translate(560 220)" filter="url(#shadow)"><rect y="110" width="480" height="300" rx="16" fill="#141418"/><g transform="rotate(-14 0 100)"><rect y="20" width="480" height="76" rx="8" fill="#fff"/>${range(5, (i) => `<path d="M${30 + i * 96} 20h50l-30 76h-50z" fill="${INK}"/>`)}</g><path d="M190 190l-60 60 60 60M290 190l60 60-60 60" stroke="${GREEN}" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
      ${figure(330, 865, 1.6, '#d9ecff', WAVE)}<g filter="url(#shadow)">${[GREEN, GOLD, PINK].map((c, i) => `<rect x="${1090 + i * 130}" y="${660 - i * 90}" width="150" height="100" rx="10" fill="${INK}"/><rect x="${1102 + i * 130}" y="${672 - i * 90}" width="126" height="76" rx="5" fill="${c}" opacity="${i ? 0.35 : 1}"/><path d="M${1150 + i * 130} ${760 - i * 90}h30v${90 + i * 90}h-30z" fill="#8d98a8"/>`).join('')}</g>`,
      ),
    },
    reciclaki: {
      // The jar is clean, the paper is sorted, the bag is full.
      context: stage(
        '#FF8A1F',
        GREEN,
        `${skyline('#2b1708')}<g filter="url(#shadow)"><path d="M640 640h720l30 36H610z" fill="#a35c1e"/><path d="M660 676h30v164h-30zM1310 676h30v164h-30z" fill="#5f320d"/></g>
      ${bottle(780, 640, 1, BLUE)}<g filter="url(#shadow)"><rect x="900" y="500" width="170" height="140" rx="8" fill="#c98a4b"/><path d="M900 540h170M985 500v140" stroke="#8a5723" stroke-width="7"/></g><g filter="url(#shadow)"><rect x="1120" y="540" width="100" height="100" rx="10" fill="#c7ccd6"/><ellipse cx="1170" cy="540" rx="50" ry="14" fill="#eef1f5"/></g>${bag(1290, 640, 0.9)}${figure(420, 860, 1.8, '#ffe9d0', POINT)}`,
      ),
      problem: stage(
        '#FF4B1F',
        '#FF8A1F',
        `${skyline('#2b0f08')}<g filter="url(#shadow)"><path d="M788 260h24v560h-24z" fill="#7d4313"/><path d="M820 280h250l50 46-50 46H820zM780 400H540l-50 46 50 46h240zM820 520h210l50 46-50 46H820z" fill="${GOLD}"/></g>${glyph('?', 950, 356, 82, INK)}${glyph('?', 650, 476, 82, INK)}${glyph('?', 930, 596, 82, INK)}
      ${figure(400, 860, 1.7, '#ffe9d0', 'M24-142l34 52M-24-142l44-60')}${bag(520, 850, 0.95)}${[BLUE, GOLD, GREEN].map((c, i) => bin(1190 + i * 130, 850, 1.05, c)).join('')}`,
      ),
      // Sorted material becomes work and income.
      reason: stage(
        GREEN,
        GOLD,
        `${bag(290, 640, 1.2)}${arrow(420, 540, 520, 540, '#fff', 14)}
      <g filter="url(#shadow)"><path d="M590 560h400l-40 180H630z" fill="#a35c1e"/><path d="M590 560h400M610 650h360" stroke="#5f320d" stroke-width="10"/><circle cx="700" cy="780" r="54" fill="${INK}"/><circle cx="700" cy="780" r="20" fill="#c7ccd6"/><circle cx="890" cy="780" r="54" fill="${INK}"/><circle cx="890" cy="780" r="20" fill="#c7ccd6"/></g>${bag(690, 566, 0.95, BLUE)}${bag(800, 550, 1.05, GOLD)}${bag(900, 566, 0.95, PINK)}
      <path d="M980 600l90-40" stroke="#5f320d" stroke-width="14" stroke-linecap="round"/>${figure(1110, 860, 1.7, '#fff', POINT_LEFT)}<g filter="url(#shadow)">${range(7, (i) => `<ellipse cx="1330" cy="${800 - i * 44}" rx="80" ry="28" fill="${i % 2 ? '#e79a2b' : GOLD}"/>`)}</g>`,
      ),
      turn: stage(
        GREEN,
        '#FF8A1F',
        `<g transform="translate(250 210)" filter="url(#shadow)"><path d="M0 40L366 0 734 40 1100 0V520L734 560 366 520 0 560z" fill="#e9f3e4"/><path d="M366 0V520M734 40V560" stroke="${INK}" stroke-opacity=".14" stroke-width="4"/><g fill="none" stroke="#c4d9bd" stroke-width="22"><path d="M0 200L1100 150M0 410L1100 380M220 30L250 540M560 20L540 540M900 20L930 530"/></g></g>
      ${dashed('M470 470L720 640 960 440 1190 610', '#12844f', 9)}${[
        [470, 480, '#FF8A1F'],
        [720, 650, BLUE],
        [960, 450, PINK],
        [1190, 620, '#8A5CFF'],
      ]
        .map(([x, y, c]) =>
          pin(x, y, 1.75, c, `<circle cy="-92" r="37" fill="#fff"/>${figure(0, -64, 0.32, INK)}`),
        )
        .join('')}`,
      ),
      product: stage(
        '#FF8A1F',
        GREEN,
        `${phone(330, 200, 1.28, `<rect x="14" y="14" width="212" height="452" rx="24" fill="#e9f3e4"/><g stroke="#c4d9bd" stroke-width="16"><path d="M20 130L220 100M20 300L220 280M90 24V456"/></g>${pin(150, 230, 0.9, '#FF8A1F')}${pin(70, 380, 0.7, GREEN)}`)}${arrow(680, 500, 760, 500, '#fff', 12)}
      <g filter="url(#shadow)"><rect x="800" y="720" width="280" height="80" rx="14" fill="#c7ccd6"/><rect x="780" y="696" width="320" height="26" rx="10" fill="#eef1f5"/><rect x="890" y="742" width="100" height="38" rx="8" fill="${INK}"/><path d="M906 762h50" stroke="${GREEN}" stroke-width="10"/></g>${bag(940, 696, 1.5)}${arrow(1110, 500, 1190, 500, '#fff', 12)}
      <g transform="translate(1330 480)" filter="url(#shadow)"><path d="M0-130l38 82 90 10-67 61 18 89-79-45-79 45 18-89-67-61 90-10z" fill="${GOLD}"/></g><g transform="translate(1230 640)" filter="url(#shadow)"><path d="M0 0h210v32a20 20 0 0 0 0 40v32H0V72a20 20 0 0 0 0-40z" fill="${PINK}"/><path d="M150 12v80" stroke="#fff" stroke-width="5" stroke-dasharray="8 8"/></g>`,
      ),
      // Seven people, one wall.
      evolution: stage(
        '#FF8A1F',
        '#8A5CFF',
        `<g filter="url(#shadow)">${range(4, (r) => range(7 - r, (c) => `<rect x="${310 + r * 70 + c * 142}" y="${600 - r * 104}" width="134" height="96" rx="10" fill="${['#FF8A1F', GREEN, BLUE, GOLD, PINK, '#8A5CFF', '#fff4dc'][(c + r * 2) % 7]}"/>`))}</g>
      ${['#FF8A1F', GREEN, BLUE, '#fff4dc', PINK, '#8A5CFF', GOLD].map((c, i) => figure(300 + i * 166, 865, 1.05, c, i % 2 ? WAVE : 'M24-142l34-60M-24-142l-34 52')).join('')}`,
      ),
      // Out of the classroom, into the city.
      next: stage(
        GREEN,
        '#FF8A1F',
        `${skyline('#123b29')}<g filter="url(#shadow)"><rect x="180" y="240" width="560" height="380" rx="12" fill="#7d4313"/><rect x="206" y="266" width="508" height="328" fill="#17402d"/></g><g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="8" stroke-linecap="round"><path d="M260 340h170M260 390h120"/><rect x="480" y="330" width="180" height="120" rx="8"/><path d="M260 520c60-60 120 40 190-20"/></g>
      ${dashed('M690 830C820 830 860 760 980 760S1120 680 1260 660', '#fff', 9)}${figure(860, 850, 1.7, '#ffe9d0', POINT)}${pin(1280, 640, 1.6, '#FF8A1F')}${pin(1090, 560, 0.9, GREEN)}${pin(1440, 520, 0.9, BLUE)}`,
      ),
    },
    recolhe: {
      // Closing time at the market, dinner time next door.
      context: stage(
        '#FF8A1F',
        '#8A5CFF',
        `${stall(520, 850, 1.45)}${figure(870, 860, 1.4, '#fff4dc', 'M24-142l34 52M-24-142l-60-10')}${kitchen(1250, 790, 0.72)}${pot(1250, 850, 0.85)}`,
      ),
      problem: stage(
        '#FF4B1F',
        BLUE,
        `${stall(330, 850, 1.05)}${kitchen(1270, 800, 0.82)}${dashed('M590 620H690M910 620h100', '#fff', 10)}<path d="M740 560l120 120M860 560L740 680" stroke="#FF4B1F" stroke-width="24" stroke-linecap="round"/>${clock(800, 360, 124)}
      ${figure(570, 860, 1.25, '#fff4dc', 'M24-142l44-12-26-26M-24-142l-34 52')}${figure(1010, 860, 1.25, '#d9ecff', 'M24-142l34 52M-24-142l-44-12 26-26')}`,
      ),
      // Not the bin: the plate.
      reason: stage(
        GREEN,
        GOLD,
        `${crate(420, 610, 1.7)}<g opacity=".55">${bin(420, 850, 1.3, '#8d93a1')}</g><path d="M340 700l160 140M500 700L340 840" stroke="#FF4B1F" stroke-width="18" stroke-linecap="round"/>${arrow(660, 520, 850, 520, '#fff', 18)}
      <g filter="url(#shadow)"><ellipse cx="1150" cy="620" rx="260" ry="80" fill="#fff"/><ellipse cx="1150" cy="608" rx="190" ry="52" fill="#e4e8ee"/><g><circle cx="1080" cy="580" r="48" fill="#FF4B1F"/><circle cx="1160" cy="560" r="56" fill="${GREEN}"/><circle cx="1235" cy="584" r="44" fill="${GOLD}"/></g></g><g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="12" stroke-linecap="round"><path d="M1090 470c-24-36 24-48 0-84M1160 450c-24-36 24-48 0-84M1230 470c-24-36 24-48 0-84"/></g>`,
      ),
      // Bigger slices for whoever is closer, a slice for everyone.
      turn: stage(
        GREEN,
        PINK,
        `<g transform="translate(800 480)" filter="url(#shadow)"><circle r="290" fill="#fff4dc"/>${[
          [0, 150, GREEN],
          [150, 240, GOLD],
          [240, 305, BLUE],
          [305, 360, PINK],
        ]
          .map(([a, b, c]) => {
            const at = (deg) =>
              `${(Math.sin((deg * Math.PI) / 180) * 264).toFixed(1)} ${(-Math.cos((deg * Math.PI) / 180) * 264).toFixed(1)}`;
            return `<path d="M0 0L${at(a)}A264 264 0 0 1 ${at(b)}z" fill="${c}" stroke="#fff4dc" stroke-width="8"/>`;
          })
          .join(
            '',
          )}<circle r="40" fill="${INK}"/></g><path d="M800 230l-36-70h72z" fill="#FF4B1F" filter="url(#shadow)"/>
      <path d="M770 770l-50 90h160l-50-90z" fill="#0d3a27"/>${pin(930, 520, 0.9, INK)}${pin(840, 690, 0.8, INK)}${pin(640, 600, 0.7, INK)}${pin(700, 420, 0.6, INK)}${figure(330, 860, 1.7, '#e6fff2', POINT)}${figure(1270, 860, 1.7, GOLD, POINT_LEFT)}`,
      ),
      product: stage(
        GREEN,
        BLUE,
        `${stall(340, 850, 1.1)}${[
          [300, 0],
          [520, 1],
          [740, 0],
        ]
          .map(
            ([y, on], i) =>
              `${dashed(`M590 560L${1130} ${y - 20}`, on ? GREEN : '#fff', on ? 11 : 7)}<g transform="translate(${820} ${[430, 540, 650][i] - 34})" filter="url(#shadow)"><rect width="104" height="70" rx="8" fill="${on ? GREEN : '#fff'}"/><path d="M4 8l48 36 48-36" fill="none" stroke="${INK}" stroke-width="7"/></g>${kitchen(1270, y + 70, 0.42)}`,
          )
          .join('')}${tick(1420, 480, 58)}${clock(700, 300, 84)}`,
      ),
      // Three frames and it is done.
      evolution: stage(
        GOLD,
        GREEN,
        `<g transform="rotate(-3 800 500)"><g filter="url(#shadow)"><rect x="130" y="260" width="1340" height="470" fill="${INK}"/></g><g fill="#fff4dc">${range(20, (i) => `<rect x="${150 + i * 66}" y="280" width="36" height="30" rx="6"/><rect x="${150 + i * 66}" y="680" width="36" height="30" rx="6"/>`)}</g>${[0, 1, 2].map((i) => `<rect x="${160 + i * 434}" y="335" width="412" height="320" rx="10" fill="${['#17402d', '#1c4f8c', '#8c4a14'][i]}"/>`).join('')}
      ${leaf(400, 480, 0.6, GREEN, 30)}<path d="M366 640V500" stroke="#0f8a52" stroke-width="12"/>${pin(700, 560, 1, '#FF4B1F')}${pin(850, 480, 0.8, GREEN)}${pin(900, 620, 0.8, GREEN)}${dashed('M710 560L850 484M710 564L890 620', '#fff', 7)}<g filter="url(#shadow)"><rect x="1110" y="430" width="250" height="160" rx="10" fill="${BLUE}"/>${range(5, (i) => `<path d="M${1140 + i * 48} 450v120" stroke="${INK}" stroke-opacity=".4" stroke-width="10"/>`)}</g>${tick(1360, 430, 44)}</g>`,
      ),
      // The bridge to the real thing is still dotted.
      next: stage(
        GREEN,
        '#8A5CFF',
        `${stall(330, 850, 1.1)}${kitchen(1270, 800, 0.85)}${dashed('M560 760C660 560 940 560 1050 760M620 690V770M710 632V770M800 612V770M890 632V770M990 690V770M560 770H1050', GOLD, 10)}${figure(800, 600, 1.15, '#fff4dc', WAVE)}${glyph('?', 800, 330, 130, GOLD)}`,
      ),
    },
    sites: {
      // One phone, three wishes.
      context: stage(
        GOLD,
        PINK,
        `${figure(420, 870, 2.2, '#fff4dc', 'M24-142l58-26M-24-142l-34 52')}${phone(590, 420, 0.42, '')}
      ${[
        [850, 330, GOLD, wheel(850, 330, 58)],
        [1120, 300, PINK, scissors(1120, 306, 0.95)],
        [1350, 460, '#FF8A1F', cutlery(1350, 460, 0.95)],
      ]
        .map(([x, y, c, b]) => disc(x, y, 110, c, b))
        .join(
          '',
        )}<g fill="#fff"><circle cx="720" cy="430" r="14"/><circle cx="752" cy="400" r="9"/></g>`,
      ),
      // The price here, the address there, and they give up.
      problem: stage(
        '#FF4B1F',
        GOLD,
        `<g transform="rotate(-12 420 360)" filter="url(#shadow)"><path d="M320 300h170l60 60-60 60H320z" fill="${GOLD}"/><circle cx="500" cy="360" r="13" fill="${INK}"/><path d="M345 345h100M345 378h70" stroke="${INK}" stroke-width="10" stroke-linecap="round"/></g>${clock(760, 270, 84, PINK)}${pin(1010, 500, 1.4, BLUE)}<g transform="rotate(10 640 600)" filter="url(#shadow)"><rect x="520" y="540" width="230" height="130" rx="12" fill="#fff4dc"/>${bars(546, 574, [170, 120], '#c9b48b', 16, 36)}</g>
      ${dashed('M470 440L560 540M740 360L690 520M860 300L960 380', '#fff', 6)}${glyph('?', 890, 700, 170, '#fff', 8)}${figure(1290, 860, 1.75, '#ffd9cc', 'M24-142l34 52M-24-142l-34 52')}${arrow(1380, 640, 1510, 640, GOLD, 14)}`,
      ),
      // Three characters, three voices.
      reason: stage(
        PINK,
        GOLD,
        `${[
          [360, GOLD],
          [800, PINK],
          [1240, '#FF8A1F'],
        ]
          .map(
            ([x, c]) =>
              `<ellipse cx="${x}" cy="856" rx="170" ry="28" fill="${c}" opacity=".7"/>${figure(x, 860, 1.95, c, 'M24-142l34 52M-24-142l-34 52')}`,
          )
          .join('')}
      ${bubble(250, 200, 220, 170, '#fff4dc', [110, 230], wheel(110, 85, 52))}${bubble(690, 200, 220, 170, PALE, [110, 230], scissors(110, 90, 0.8))}${bubble(1130, 200, 220, 170, '#ffe9d0', [110, 230], cutlery(110, 84, 0.85))}`,
      ),
      turn: stage(
        GOLD,
        GREEN,
        `${[
          [190, GOLD, '#fff4dc'],
          [630, PINK, '#2b1420'],
          [1070, '#FF8A1F', '#ffe9d0'],
        ]
          .map(
            ([x, c, f], i) =>
              `${screen(x, 190, 340, 240, f, `<rect x="30" y="80" width="${[180, 280, 130][i]}" height="34" rx="${[17, 0, 8][i]}" fill="${c}"/><rect x="30" y="134" width="${[280, 130, 280][i]}" height="76" rx="${[20, 0, 38][i]}" fill="${c}" opacity=".45"/>`)}${arrow(x + 170, 460, [660, 800, 940][i], 560, '#fff', 11)}`,
          )
          .join('')}
      ${bubble(560, 600, 480, 170, GREEN, [70, 226], `<rect x="40" y="46" width="400" height="22" rx="11" fill="${INK}" opacity=".75"/><rect x="40" y="92" width="280" height="22" rx="11" fill="${INK}" opacity=".75"/>`)}`,
      ),
      product: stage(
        PINK,
        GOLD,
        `${[
          [290, '#fff4dc', GOLD, wheel(120, 130, 58)],
          [660, '#2b1420', PINK, scissors(120, 134, 0.95, PALE)],
          [1030, '#ffe9d0', '#FF8A1F', cutlery(120, 130, 0.95)],
        ]
          .map(([x, f, c, b], i) =>
            phone(
              x,
              i === 1 ? 180 : 220,
              1.2,
              `<rect x="14" y="14" width="212" height="200" rx="24" fill="${c}" opacity="${i === 1 ? 0.5 : 1}"/>${b}${bars(38, 244, [150, 164, 110], i === 1 ? '#8c5a74' : '#b99f72', 14, 30)}<rect x="34" y="372" width="172" height="58" rx="29" fill="${GREEN}"/><path d="M88 402h64" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>`,
              f,
            ),
          )
          .join('')}`,
      ),
      // Looks on hangers, tried on until one fits.
      evolution: stage(
        PINK,
        '#8A5CFF',
        `<path d="M220 270h1160M280 270V850M1320 270V850" stroke="#c7ccd6" stroke-width="18" stroke-linecap="round"/>${[
          ['#8A5CFF', '#f1e8ff', 0],
          ['#FF4B1F', '#ffe3da', 0],
          [INK, '#f6edda', 1],
          [GOLD, '#fff4dc', 0],
        ]
          .map(
            ([c, f, on], i) =>
              `<path d="M${456 + i * 230} 270v30l-70 50h140l-70-50" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><g transform="translate(${366 + i * 230} ${on ? 344 : 350})" filter="url(#shadow)"><rect width="180" height="${on ? 320 : 280}" rx="14" fill="${f}"/><rect width="180" height="${on ? 130 : 110}" rx="14" fill="${c}"/>${bars(24, on ? 160 : 140, [130, 90, 110], c === INK ? '#b99a4b' : c, 14, 32)}</g>`,
          )
          .join('')}${tick(1006, 660, 48)}${figure(700, 865, 1.15, '#fff', WAVE)}`,
      ),
      // Now showing, with one poster still waiting for its photos.
      next: stage(
        GOLD,
        '#FF4B1F',
        `<g filter="url(#shadow)"><rect x="230" y="160" width="1140" height="120" rx="16" fill="#c21f60"/></g><g fill="#ffe2a0">${range(24, (i) => `<circle cx="${258 + i * 47}" cy="182" r="8"/><circle cx="${258 + i * 47}" cy="258" r="8"/>`)}</g><g fill="#fff"><path d="M790 196l8 16 18 2-13 12 3 18-16-9-16 9 3-18-13-12 18-2z"/></g>
      ${[
        [290, '#fff4dc', GOLD, wheel(140, 150, 74)],
        [660, '#2b1420', PINK, scissors(140, 156, 1.25, PALE)],
      ]
        .map(
          ([x, f, c, b]) =>
            `<g transform="translate(${x} 330)" filter="url(#shadow)"><rect width="280" height="430" rx="12" fill="${f}"/><rect x="20" y="20" width="240" height="260" rx="8" fill="${c}" opacity=".8"/>${b}${bars(20, 316, [240, 170], c, 20, 44)}</g>`,
        )
        .join('')}
      <g transform="translate(1030 330)"><g filter="url(#shadow)"><rect width="280" height="430" rx="12" fill="#ffe9d0"/></g>${dashed('M28 28h224v244H28z', '#c8662a', 7)}${cutlery(140, 150, 1.1, '#c8662a')}${bars(20, 316, [240, 170], '#FF8A1F', 20, 44)}</g>`,
      ),
    },
  };
}
