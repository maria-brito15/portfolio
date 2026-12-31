// The covers of the projects without a case study, drawn by renderWork.mjs: one per project, on
// the same stage as the others, in the colour of its group. No words, so both languages share them.
import { props } from './scenes.mjs';

const INK = '#0a0a0c';
const PALE = '#f4efe6';
const PINK = '#FF4F9E';
const GREEN = '#1FE08A';
const GOLD = '#FFC045';
const BLUE = '#35A7FF';
const VIOLET = '#8A5CFF';
const RED = '#FF4B1F';
const BONE = '#B9B4AB';

export function drawCovers(kit) {
  const { stage, screen, range } = kit;
  const { bars, bubble, tick, glyph, phone, bolt, clock, arrow, dashed, code, disc, list } =
    props(kit);
  const at = (x, y, body, more = '') =>
    `<g transform="translate(${x} ${y})${more}" filter="url(#shadow)">${body}</g>`;
  const line = (d, stroke, w = 12) =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const note = (x, y, k, fill) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="26" ry="19" transform="rotate(-20)" fill="${fill}"/><ellipse cx="96" cy="-22" rx="26" ry="19" transform="rotate(-20 96 -22)" fill="${fill}"/>${line('M24-6V-128L120-150V-28', fill, 11)}<path d="M24-128L120-150v28L24-100z" fill="${fill}"/></g>`;
  const lens = (x, y, k, stroke = GOLD) =>
    at(
      x,
      y,
      `<circle r="86" fill="#fff" fill-opacity=".2" stroke="${stroke}" stroke-width="22"/>${line('M64 64L136 136', stroke, 34)}`,
      ` scale(${k})`,
    );
  const coins = (x, y, n) =>
    `<g>${range(n, (i) => `<g transform="translate(${x + (i % 2) * 6} ${y - i * 30})"><path d="M-66-16v16a66 20 0 0 0 132 0v-16z" fill="#b8791a"/><ellipse cy="-16" rx="66" ry="20" fill="${GOLD}"/><ellipse cy="-16" rx="44" ry="12" fill="none" stroke="#b8791a" stroke-width="5"/></g>`)}</g>`;
  const box = (x, y, w, h, fill = '#c98a4b') =>
    `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${fill}"/><rect x="${x + w * 0.4}" y="${y}" width="${w * 0.2}" height="${h * 0.42}" fill="${INK}" opacity=".25"/></g>`;
  const envelope = (x, y, k, fill = PALE) =>
    at(
      x,
      y,
      `<rect x="-120" y="-80" width="240" height="160" rx="14" fill="${fill}"/>${line('M-112-72L0 22 112-72', INK, 9)}`,
      ` scale(${k}) rotate(-7)`,
    );
  const terminal = (x, y, w, h, body) => screen(x, y, w, h, '#1b1b24', body);
  const plug = (x, y, fill, turn = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-34" y="-30" width="68" height="60" rx="12" fill="${fill}"/><path d="M34-16h28M34 16h28" stroke="${PALE}" stroke-width="11" stroke-linecap="round"/></g>`;
  const led = (x, y, r, fill, on) =>
    `<g>${on ? `<circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="${fill}" opacity=".45" filter="url(#soft)"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${on ? 1 : 0.35}"/><ellipse cx="${x - r * 0.3}" cy="${y - r * 0.4}" rx="${r * 0.28}" ry="${r * 0.18}" fill="#fff" opacity="${on ? 0.8 : 0.25}"/></g>`;
  const board = (x, y, w, h) =>
    at(
      x,
      y,
      `<rect width="${w}" height="${h}" rx="18" fill="#0f7f8a"/><rect x="24" y="${h - 58}" width="${w * 0.42}" height="34" rx="6" fill="${INK}"/><rect x="${w - 86}" y="-14" width="66" height="58" rx="6" fill="#c7ccd6"/>${range(8, (i) => `<circle cx="${w * 0.52 + i * ((w * 0.42) / 8)}" cy="${h - 28}" r="8" fill="${GOLD}"/>`)}`,
    );

  return {
    // The car, its key, and the contract that lets it leave.
    'car-rental': stage(
      GREEN,
      BLUE,
      `${at(1030, 220, `<rect width="290" height="370" rx="16" fill="${PALE}"/>${bars(36, 50, [190, 218, 150, 210], '#9fb3a8', 16, 42)}${line('M40 300c30-50 50 30 80-6s40 10 60-4', INK, 8)}`, ' rotate(6)')}
      ${tick(1290, 600, 62)}
      ${at(610, 800, `<path d="M-400-70c0-62 30-86 98-94l80-10 92-96c16-16 34-24 60-24h170c30 0 50 8 70 28l98 92 82 14c50 10 70 36 70 90 0 22-10 34-32 34H-366c-24 0-34-10-34-34z" fill="${GREEN}"/><path d="M-176-178l72-74c10-10 20-14 34-14h50v88zM10-266h84c18 0 30 4 42 16l74 72H10z" fill="#0d2b22"/><rect x="-384" y="-112" width="44" height="26" rx="8" fill="#fff3cf"/><rect x="376" y="-112" width="42" height="26" rx="8" fill="${RED}"/>${line('M30-140h44', INK, 9)}<g><circle cx="-230" cy="-30" r="72" fill="${INK}"/><circle cx="-230" cy="-30" r="34" fill="#c7ccd6"/><circle cx="250" cy="-30" r="72" fill="${INK}"/><circle cx="250" cy="-30" r="34" fill="#c7ccd6"/></g>`)}
      ${at(330, 330, `<circle r="60" fill="none" stroke="${GOLD}" stroke-width="26"/>${line('M58 14L210 52M168 42l-10 40M204 50l-10 40', GOLD, 24)}`, ' rotate(-8)')}`,
    ),
    // A book that turns into cards.
    tutoria: stage(
      GREEN,
      VIOLET,
      `<g fill="none">${dashed('M620 560C560 420 480 380 400 380M980 560C1040 420 1120 380 1200 380M800 540V330')}</g>
      ${at(400, 330, `<rect x="-130" y="-90" width="260" height="180" rx="18" fill="${VIOLET}"/>${glyph('?', 0, 46, 130, '#fff')}`, ' rotate(-10)')}
      ${at(800, 250, `<rect x="-130" y="-90" width="260" height="180" rx="18" fill="${PALE}"/>${range(3, (i) => `<circle cx="-86" cy="${-44 + i * 46}" r="13" fill="${i === 1 ? GREEN : '#c9c2b4'}"/><rect x="-56" y="${-52 + i * 46}" width="${[140, 110, 150][i]}" height="16" rx="8" fill="${i === 1 ? GREEN : '#c9c2b4'}"/>`)}`)}
      ${at(1200, 330, `<rect x="-130" y="-90" width="260" height="180" rx="18" fill="${GOLD}"/>${line('M-52 2l36 38 70-78', INK, 20)}`, ' rotate(10)')}
      ${at(800, 830, `<path d="M0-30C-90-90-250-100-380-70V-300C-250-330-90-320 0-260 90-320 250-330 380-300V-70C250-100 90-90 0-30z" fill="${PALE}"/><path d="M0-30v-230" stroke="#c9c2b4" stroke-width="8"/>${bars(-330, -258, [250, 270, 230, 260], '#c9c2b4', 14, 38)}${bars(70, -258, [250, 230, 270, 200], '#c9c2b4', 14, 38)}<path d="M-400-60C-260-92-90-82 0-14 90-82 260-92 400-60v26C260-62 90-54 0 14-90-54-260-62-400-34z" fill="${GREEN}"/>`)}`,
    ),
    // The month in a chart, and the money in piles.
    financeapp: stage(
      GREEN,
      GOLD,
      `${screen(400, 200, 800, 520, PALE, `<g fill="${GREEN}">${range(6, (i) => `<rect x="${60 + i * 78}" y="${440 - [120, 170, 140, 220, 190, 270][i]}" width="48" height="${[120, 170, 140, 220, 190, 270][i]}" rx="8" opacity="${0.45 + i * 0.11}"/>`)}</g>${line('M84 300L162 240 240 262 318 170 396 196 474 110', INK, 9)}<g transform="translate(655 220)"><circle r="92" fill="none" stroke="${GOLD}" stroke-width="44"/><circle r="92" fill="none" stroke="${PINK}" stroke-width="44" stroke-dasharray="150 600"/><circle r="92" fill="none" stroke="${BLUE}" stroke-width="44" stroke-dasharray="110 600" stroke-dashoffset="-150"/></g>${bars(570, 380, [170, 120], '#c9c2b4', 16, 36)}`)}
      ${coins(300, 860, 5)}${coins(440, 880, 3)}${coins(1270, 860, 7)}${coins(1130, 885, 2)}`,
    ),
    // A week with a line the tasks may not cross.
    planoriza: stage(
      GREEN,
      PINK,
      `${at(330, 200, `<rect width="860" height="560" rx="22" fill="${PALE}"/><path d="M0 22a22 22 0 0 1 22-22h816a22 22 0 0 1 22 22v62H0z" fill="${GREEN}"/><g fill="${INK}">${range(5, (i) => `<rect x="${110 + i * 156}" y="-26" width="20" height="60" rx="10"/>`)}</g>${range(5, (i) => `<g transform="translate(${34 + i * 162} 0)"><rect y="112" width="142" height="418" rx="12" fill="#e4dccd"/>${range([2, 3, 1, 3, 2][i], (j) => `<rect x="12" y="${450 - j * 82}" width="118" height="68" rx="10" fill="${[GREEN, GOLD, BLUE, PINK][(i + j) % 4]}"/>`)}</g>`)}`)}
      <path d="M340 472h840" stroke="${RED}" stroke-width="10" stroke-dasharray="26 16" stroke-linecap="round"/>
      ${clock(1240, 700, 104, PINK)}`,
    ),
    // The chart, the pulse and the prescription.
    'health-management': stage(
      GREEN,
      BLUE,
      `${at(500, 200, `<rect width="460" height="600" rx="26" fill="#0d6f52"/><rect x="28" y="40" width="404" height="532" rx="12" fill="${PALE}"/><rect x="150" y="-24" width="160" height="72" rx="18" fill="#c7ccd6"/><g transform="translate(104 142)"><rect x="-46" y="-46" width="92" height="92" rx="20" fill="${RED}"/>${line('M-24 0h48M0-24v48', '#fff', 17)}</g>${bars(178, 112, [210, 150], '#c9c2b4', 18, 40)}${line('M52 300h78l28-68 44 132 40-96 22 32h142', GREEN, 13)}${bars(56, 412, [330, 280, 310], '#c9c2b4', 16, 40)}`)}
      ${at(1130, 700, `<rect x="-130" y="-46" width="260" height="92" rx="46" fill="${PALE}"/><path d="M0-46h84a46 46 0 0 1 0 92H0z" fill="${PINK}"/>`, ' rotate(-28)')}
      ${at(1230, 800, `<circle r="52" fill="${GOLD}"/>${line('M-30 0h60', INK, 8)}`)}
      ${line('M330 300c-70 120-10 260 70 250s60-150 20-250M368 556c0 120 40 180 110 190', '#c7ccd6', 16)}<g filter="url(#shadow)"><circle cx="470" cy="748" r="42" fill="${BLUE}"/></g>`,
    ),
    // Shelves, boxes, one being looked for.
    'inventory-manager': stage(
      GREEN,
      GOLD,
      `${at(
        330,
        180,
        `<path d="M0 0h20v660H0zM900 0h20v660h-20z" fill="#3a4a44"/>${range(3, (i) => `<rect x="-20" y="${190 + i * 210}" width="960" height="22" rx="6" fill="#4d635b"/>`)}
      ${box(50, 70, 150, 120)}${box(220, 40, 110, 150, '#a86c33')}${box(350, 100, 180, 90)}${box(620, 60, 130, 130, '#a86c33')}${box(770, 96, 110, 94)}
      ${box(60, 270, 120, 130, '#a86c33')}${box(200, 300, 170, 100)}${box(420, 260, 160, 140, GREEN)}${box(610, 310, 110, 90)}${box(740, 280, 130, 120, '#a86c33')}
      ${box(50, 490, 190, 120)}${box(260, 510, 120, 100, '#a86c33')}${box(690, 470, 170, 140)}`,
      )}
      ${lens(822, 508, 1.35)}`,
    ),
    // A very long link goes in; a short one comes out.
    shorturl: stage(
      BLUE,
      VIOLET,
      `<g filter="url(#shadow)">${range(7, (i) => `<rect x="${110 + i * 92}" y="${440 + (i % 2) * 14}" width="124" height="62" rx="31" fill="none" stroke="${i % 2 ? BLUE : '#9fd2ff'}" stroke-width="20"/>`)}</g>
      ${at(860, 470, `<rect x="-120" y="-190" width="240" height="380" rx="30" fill="${VIOLET}"/><circle r="74" fill="${INK}"/><path d="M-24-44L40 0l-64 44z" fill="${GOLD}"/><rect x="-80" y="118" width="160" height="42" rx="10" fill="${INK}"/>${range(4, (i) => `<rect x="${-68 + i * 36}" y="126" width="26" height="26" rx="5" fill="${GREEN}"/>`)}`)}
      <g filter="url(#shadow)"><rect x="1040" y="440" width="140" height="70" rx="35" fill="none" stroke="${GOLD}" stroke-width="24"/><rect x="1140" y="454" width="140" height="70" rx="35" fill="none" stroke="#ffe2a0" stroke-width="24"/></g>
      ${bolt(1370, 480, 0.9)}${range(4, (i) => line(`M${1010 + i * 90} ${660 + (i % 2) * 24}l0 60M${1010 + i * 90} ${720 + (i % 2) * 24}l-20-18M${1010 + i * 90} ${720 + (i % 2) * 24}l20-18`, '#9fd2ff', 9))}`,
    ),
    // A round globe of matches: teams joined by the games they played, and the ranking beside it.
    'cs-atlas': stage(
      GREEN,
      GOLD,
      `<g filter="url(#shadow)"><circle cx="640" cy="490" r="290" fill="#142a22" stroke="${GREEN}" stroke-width="12"/><g fill="none" stroke="${GREEN}" stroke-width="5" opacity=".5"><ellipse cx="640" cy="490" rx="130" ry="290"/><path d="M350 490h580M392 340h496M392 640h496"/></g></g>
      ${line('M480 380L700 330L820 520L620 640L480 380M700 330L620 640', GOLD, 7)}
      <g filter="url(#shadow)"><circle cx="480" cy="380" r="34" fill="${PINK}"/><circle cx="700" cy="330" r="42" fill="${GOLD}"/><circle cx="820" cy="520" r="30" fill="${BLUE}"/><circle cx="620" cy="640" r="38" fill="${PALE}"/></g>
      ${screen(
        980,
        330,
        380,
        440,
        '#25222d',
        range(
          5,
          (i) =>
            `<g transform="translate(32 ${84 + i * 68})"><rect width="40" height="40" rx="10" fill="${[GOLD, PALE, '#c98a4b', BONE, BONE][i]}"/><rect x="60" y="10" width="${[250, 210, 170, 130, 100][i]}" height="20" rx="10" fill="${i ? PALE : GREEN}" opacity="${i ? 0.6 : 1}"/></g>`,
        ),
      )}`,
    ),
    // The record the app spins, and the sound going into it.
    ouvido: stage(
      PINK,
      VIOLET,
      `<g filter="url(#shadow)"><circle cx="800" cy="470" r="280" fill="#16131a"/><g fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="4"><circle cx="800" cy="470" r="245"/><circle cx="800" cy="470" r="205"/><circle cx="800" cy="470" r="165"/></g><circle cx="800" cy="470" r="110" fill="${PINK}"/><circle cx="800" cy="470" r="20" fill="${PALE}"/></g>
      <g fill="${PALE}">${range(5, (i) => `<rect x="${270 + i * 46}" y="${470 - [50, 110, 80, 140, 60][i]}" width="22" height="${[100, 220, 160, 280, 120][i]}" rx="11"/><rect x="${1124 + i * 46}" y="${470 - [60, 140, 80, 110, 50][i]}" width="22" height="${[120, 280, 160, 220, 100][i]}" rx="11"/>`)}</g>
      ${note(1010, 300, 1.1, GOLD)}`,
    ),
    // An empty orchestra, a searchlight, and the letter that says when.
    'genshin-orchestra-watcher': stage(
      BLUE,
      GOLD,
      `<g filter="url(#shadow)">${range(5, (i) => {
        const x = 420 + i * 190;
        const y = 820 - Math.abs(2 - i) * 34;
        return `<path d="M${x} ${y}v-150M${x - 50} ${y}l50-40 50 40" stroke="${BONE}" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M${x - 74} ${y - 236}l148-20v104l-148 20z" fill="${PALE}"/><path d="M${x - 54} ${y - 208}l108-14M${x - 54} ${y - 184}l108-14M${x - 54} ${y - 160}l70-9" stroke="#8d98a8" stroke-width="7"/>`;
      })}</g>
      ${note(560, 420, 1.15, GOLD)}${note(900, 330, 1.5, PALE)}${note(300, 520, 0.8, BLUE)}
      ${lens(780, 360, 1.05, BLUE)}
      ${envelope(1230, 380, 1.15)}<circle cx="1352" cy="282" r="34" fill="${RED}"/>`,
    ),
    // A terminal selling the seat on the plane above it.
    xavi: stage(
      BLUE,
      PINK,
      `${dashed('M190 520C400 260 700 200 1040 230', '#9fd2ff', 8)}
      ${at(1130, 250, `<path d="M-170 26c-40-6-46-40-6-46l120-10L-120-140h46L50-36l110-8c60 0 60 60 0 62L50 26-70 130h-46l54-100z" fill="${PALE}"/><path d="M-176-18l-46-74h40l44 66z" fill="${PINK}"/>`, ' rotate(-10) scale(1.2)')}
      ${terminal(330, 400, 560, 400, `${range(5, (i) => `<g transform="translate(36 ${92 + i * 56})"><rect width="22" height="22" rx="5" fill="${GREEN}"/><rect x="42" y="3" width="${[260, 330, 210, 300, 180][i]}" height="16" rx="8" fill="${[PALE, '#9fd2ff', PALE, GOLD, PALE][i]}" opacity=".85"/></g>`)}<rect x="78" y="372" width="0" height="0"/>`)}
      ${at(940, 560, `<path d="M0 0h400v76a30 30 0 0 0 0 60v84H0v-84a30 30 0 0 0 0-60z" fill="${GOLD}"/><path d="M290 14v192" stroke="${INK}" stroke-width="6" stroke-dasharray="8 14"/>${bars(40, 44, [200, 150, 180], '#7a5310', 18, 48)}<g fill="${INK}">${range(6, (i) => `<rect x="${318 + i * 11}" y="40" width="${i % 2 ? 4 : 7}" height="140"/>`)}</g>`, ' rotate(-6)')}`,
    ),
    // The flow is built; the last leg, sending, is still an outline.
    'whatsapp-dispatcher': stage(
      BLUE,
      GREEN,
      `${line('M400 500H620M760 460L900 330M760 540L900 670', '#9fd2ff', 10)}
      ${at(320, 500, `<circle r="92" fill="${GOLD}"/><path d="M-40-18l64-36V54L-40 18z" fill="${INK}"/>${line('M44-26c18 16 18 36 0 52', INK, 11)}`)}
      ${at(690, 500, `<rect x="-86" y="-86" width="172" height="172" rx="26" fill="${BLUE}" transform="rotate(45) scale(.82)"/>${glyph('?', 0, 40, 112, INK)}`)}
      ${bubble(910, 215, 270, 170, GREEN, [30, 230], bars(36, 44, [190, 150, 100], '#0d5b39', 18, 34))}
      ${bubble(910, 590, 270, 170, GREEN, [30, 232], bars(36, 44, [160, 190, 120], '#0d5b39', 18, 34))}
      <g fill="none" stroke="${PALE}" stroke-width="7" stroke-dasharray="4 18" stroke-linecap="round"><path d="M1200 300h90M1200 676h90"/><rect x="1310" y="210" width="130" height="230" rx="24"/><rect x="1310" y="560" width="130" height="230" rx="24"/></g>`,
    ),
    // Data behind a lock, and the cookie that opens it.
    'products-api': stage(
      BLUE,
      GOLD,
      `${terminal(260, 220, 700, 500, code(700, 500))}
      ${at(1010, 480, `<path d="M-90-40v-70a90 90 0 0 1 180 0v70" fill="none" stroke="#c7ccd6" stroke-width="34"/><rect x="-140" y="-50" width="280" height="230" rx="30" fill="${BLUE}"/><circle cy="46" r="30" fill="${INK}"/><path d="M-13 50h26l10 74h-46z" fill="${INK}"/>`)}
      ${at(1270, 720, `<path d="M104-28A108 108 0 1 1 28-104 42 42 0 0 0 64-60 42 42 0 0 0 104-28z" fill="#d99a4e"/><g fill="#5f320d"><circle cx="-44" cy="-34" r="15"/><circle cx="10" cy="22" r="17"/><circle cx="-40" cy="44" r="13"/><circle cx="56" cy="46" r="12"/><circle cx="-4" cy="-60" r="10"/></g>`)}`,
    ),
    // The list on the page, and the ones and zeros it is kept as.
    'binary-to-do': stage(
      BLUE,
      GREEN,
      `${list(290, 270, 440, 7, BLUE, 4)}
      ${arrow(770, 500, 900, 500, GOLD, 13)}
      ${at(940, 260, `<path d="M0 26A26 26 0 0 1 26 0h300l74 74v380a26 26 0 0 1-26 26H26a26 26 0 0 1-26-26z" fill="#1d3a57"/><rect x="90" width="200" height="110" rx="8" fill="#c7ccd6"/><rect x="226" y="16" width="38" height="78" rx="6" fill="#1d3a57"/><rect x="40" y="180" width="320" height="270" rx="12" fill="${PALE}"/>${range(4, (r) => range(6, (c) => `<text x="${72 + c * 48}" y="${240 + r * 58}" font-family="Mono" font-size="46" fill="${(r + c) % 3 ? '#28527a' : BLUE}">${(r * 5 + c * 3 + (r & c)) % 2}</text>`))}`)}`,
    ),
    // Two terminals, one cable, several people talking.
    chatapp: stage(
      BLUE,
      PINK,
      `${line('M420 760C420 900 700 880 760 850M1180 760C1180 900 900 880 840 850', '#9fd2ff', 16)}${plug(742, 852, BLUE)}<g filter="url(#shadow)"><rect x="806" y="818" width="80" height="66" rx="14" fill="${PINK}"/></g>
      ${terminal(210, 330, 460, 400, `<g fill="${BLUE}"><rect x="34" y="92" width="250" height="60" rx="26"/><rect x="34" y="250" width="200" height="60" rx="26"/></g><g fill="${PINK}"><rect x="190" y="170" width="236" height="60" rx="26"/></g><rect x="34" y="342" width="26" height="30" fill="${GREEN}"/>`)}
      ${terminal(930, 330, 460, 400, `<g fill="${PINK}"><rect x="34" y="92" width="220" height="60" rx="26"/></g><g fill="${GOLD}"><rect x="34" y="170" width="270" height="60" rx="26"/></g><g fill="${BLUE}"><rect x="206" y="250" width="220" height="60" rx="26"/></g><rect x="34" y="342" width="26" height="30" fill="${GREEN}"/>`)}
      ${bubble(560, 170, 210, 130, PALE, [30, 180], '<g fill="#35A7FF"><circle cx="60" cy="65" r="14"/><circle cx="105" cy="65" r="14"/><circle cx="150" cy="65" r="14"/></g>')}
      ${bubble(850, 200, 190, 116, GOLD, [150, 165], bars(32, 36, [126, 86], '#7a5310', 15, 30))}`,
    ),
    // The week as one long receipt.
    'expense-receipt': stage(
      VIOLET,
      PINK,
      `${at(590, 150, `<path d="M0 0h420v680l-35-30-35 30-35-30-35 30-35-30-35 30-35-30-35 30-35-30-35 30-35-30-35 30z" fill="${PALE}"/><rect x="130" y="44" width="160" height="26" rx="8" fill="${INK}"/><path d="M36 104h348M36 474h348" stroke="${INK}" stroke-width="5" stroke-dasharray="12 12"/>${range(6, (i) => `<rect x="40" y="${138 + i * 52}" width="${[180, 130, 200, 150, 110, 170][i]}" height="18" rx="6" fill="#8b8478"/><rect x="${[304, 320, 296, 312, 304, 320][i]}" y="${138 + i * 52}" width="${380 - [304, 320, 296, 312, 304, 320][i]}" height="18" rx="6" fill="${VIOLET}"/>`)}<rect x="40" y="504" width="120" height="30" rx="8" fill="${INK}"/><rect x="270" y="504" width="110" height="30" rx="8" fill="${PINK}"/><g fill="${INK}">${range(24, (i) => `<rect x="${64 + i * 12.4}" y="562" width="${[4, 8, 3, 6][i % 4]}" height="56"/>`)}</g>`, ' rotate(-4)')}
      ${coins(400, 860, 4)}${coins(1180, 870, 2)}`,
    ),
    // Papers in a mess on one side, one straight pile on the other.
    'file-name-standardizer': stage(
      VIOLET,
      BLUE,
      `${[
        [250, 300, -24, PINK],
        [470, 250, 16, GOLD],
        [300, 560, 11, GREEN],
        [500, 540, -15, BLUE],
      ]
        .map(([x, y, turn, c], i) =>
          at(
            x,
            y,
            `<path d="M0 14A14 14 0 0 1 14 0h96l50 50v146a14 14 0 0 1-14 14H14a14 14 0 0 1-14-14z" fill="${PALE}"/><path d="M110 0l50 50h-50z" fill="#c9c2b4"/>${glyph(['@#', '%20', '__', '(1)'][i], 80, 140, 52, c, 0)}`,
            ` rotate(${turn})`,
          ),
        )
        .join('')}
      ${arrow(740, 500, 900, 500, GOLD, 15)}
      <g>${range(4, (i) => at(960 + i * 26, 640 - i * 104, `<rect width="380" height="84" rx="14" fill="${PALE}"/><rect x="22" y="22" width="40" height="40" rx="8" fill="${VIOLET}"/><rect x="84" y="32" width="230" height="20" rx="10" fill="#8b8478"/>${line('M334 42l12 13 20-26', GREEN, 8)}`))}</g>`,
    ),
    // The set, and the seconds until the next one.
    'workout-tracker': stage(
      VIOLET,
      GOLD,
      `${clock(800, 340, 158, GOLD)}<path d="M800 128a212 212 0 0 1 184 318" fill="none" stroke="${GREEN}" stroke-width="20" stroke-linecap="round"/>
      ${at(800, 730, `<rect x="-300" y="-20" width="600" height="40" rx="12" fill="#c7ccd6"/>${[-1, 1].map((s) => `<rect x="${s * 330 - 34}" y="-150" width="68" height="300" rx="20" fill="${VIOLET}"/><rect x="${s * 408 - 28}" y="-112" width="56" height="224" rx="18" fill="${PINK}"/><rect x="${s * 466 - 22}" y="-28" width="44" height="56" rx="10" fill="#c7ccd6"/>`).join('')}`)}
      ${list(210, 200, 280, 4, VIOLET, 3)}${range(3, (i) => bolt(1190 + i * 90, 380 - i * 30, 0.7 + i * 0.12, GOLD, 8))}`,
    ),
    // The glass, and the bell that asks for it.
    'water-reminder': stage(
      VIOLET,
      BLUE,
      `${at(690, 830, `<path d="M-190-480h380l-46 460a22 22 0 0 1-22 20h-244a22 22 0 0 1-22-20z" fill="#dff1ff" opacity=".35"/><path d="M-168-300c60-34 110 30 168 0s110-30 168 0l-28 266a18 18 0 0 1-18 16h-244a18 18 0 0 1-18-16z" fill="${BLUE}"/><path d="M-168-300c60-34 110 30 168 0s110-30 168 0l-4 36c-56-30-108 28-164 0s-108-34-164 0z" fill="#9fd2ff"/><path d="M-130-430l24 300" stroke="#fff" stroke-opacity=".6" stroke-width="16" stroke-linecap="round"/>`)}
      ${at(1130, 420, `<path d="M0-150c80 0 106 62 106 130 0 60 34 76 34 110h-280c0-34 34-50 34-110 0-68 26-130 106-130z" fill="${GOLD}"/><circle cy="112" r="30" fill="${GOLD}"/><circle cy="-160" r="18" fill="${GOLD}"/>`, ' rotate(12)')}${line('M950 300c-26 40-30 90-14 130M1330 340c20 46 14 90-10 126', GOLD, 14)}
      <g fill="${BLUE}">${[
        [340, 380, 1.2],
        [420, 560, 0.8],
        [300, 640, 0.6],
      ]
        .map(
          ([x, y, k]) =>
            `<path transform="translate(${x} ${y}) scale(${k})" d="M0-90C50-20 60 0 60 30a60 60 0 0 1-120 0c0-30 10-50 60-120z"/>`,
        )
        .join('')}</g>`,
    ),
    // Seven days of temperature: the table and its line.
    'weather-report': stage(
      VIOLET,
      GOLD,
      `<g filter="url(#shadow)"><circle cx="400" cy="340" r="104" fill="${GOLD}"/></g><g stroke="${GOLD}" stroke-width="20" stroke-linecap="round">${range(
        10,
        (i) => {
          const a = (i / 10) * Math.PI * 2;
          return `<path d="M${400 + Math.cos(a) * 140} ${340 + Math.sin(a) * 140}L${400 + Math.cos(a) * 184} ${340 + Math.sin(a) * 184}"/>`;
        },
      )}</g>
      <g filter="url(#shadow)"><path d="M330 520a72 72 0 0 1 20-140 106 106 0 0 1 198 20 62 62 0 0 1 12 120z" fill="${PALE}"/></g>
      ${screen(660, 230, 640, 490, PALE, `<path d="M60 90v340h530" fill="none" stroke="${INK}" stroke-width="7"/><path d="M60 180h530M60 270h530M60 360h530" stroke="#c9c2b4" stroke-width="3"/><path d="M96 340L172 290 248 310 324 210 400 160 476 220 552 130V430H96z" fill="${VIOLET}" opacity=".28"/>${line('M96 340L172 290 248 310 324 210 400 160 476 220 552 130', VIOLET, 12)}<g fill="${PINK}">${[340, 290, 310, 210, 160, 220, 130].map((y, i) => `<circle cx="${96 + i * 76}" cy="${y}" r="14"/>`).join('')}</g>`)}
      ${at(440, 830, `<rect x="-32" y="-230" width="64" height="200" rx="32" fill="${PALE}"/><circle r="54" fill="${PALE}"/><circle r="36" fill="${RED}"/><rect x="-11" y="-150" width="22" height="150" rx="11" fill="${RED}"/>`)}`,
    ),
    // The door, half open, with the sensor watching it.
    safedoor: stage(
      RED,
      BLUE,
      `${at(560, 180, `<rect width="380" height="650" rx="10" fill="#2a1712"/><rect x="26" y="26" width="328" height="624" fill="${GOLD}" opacity=".85"/><path d="M26 26l210 56v600L26 650z" fill="#a33416"/><path d="M60 104l138 34v170L60 296zM60 350l138 12v210L60 560z" fill="#7c240d"/><circle cx="206" cy="372" r="15" fill="${GOLD}"/>`)}
      <path d="M1130 300L760 790h340z" fill="${BLUE}" opacity=".26"/>
      ${at(1130, 270, `<rect x="-74" y="-52" width="148" height="104" rx="18" fill="${PALE}"/><circle r="30" fill="${INK}"/><circle r="15" fill="${BLUE}"/><circle cx="52" cy="-30" r="9" fill="${RED}"/>`)}
      ${phone(250, 330, 0.95, `<g transform="translate(120 190)">${line('M-34-34L34 34 0 66V-66L34-34-34 34', BLUE, 14)}</g><rect x="46" y="340" width="148" height="62" rx="31" fill="${GREEN}"/><circle cx="162" cy="371" r="24" fill="#fff"/>`)}
      <g fill="none" stroke="${BLUE}" stroke-width="12" stroke-linecap="round"><path d="M494 500c16 20 16 44 0 64M522 480c28 32 28 72 0 104"/></g>
      ${board(1090, 640, 300, 180)}`,
    ),
    // Four lights, one lit, and the phone repeating them.
    'memory-game': stage(
      RED,
      VIOLET,
      `${line('M430 420V640M610 420V640M790 420V640M970 420V640', '#c7ccd6', 9)}
      ${led(430, 350, 76, RED, false)}${led(610, 350, 76, GREEN, true)}${led(790, 350, 76, GOLD, false)}${led(970, 350, 76, BLUE, false)}
      ${board(340, 610, 720, 210)}
      ${at(520, 700, `<circle r="50" fill="${INK}"/><circle r="12" fill="#5b5b66"/>`)}
      ${phone(1150, 280, 1.12, `<g>${[RED, GREEN, GOLD, BLUE].map((c, i) => `<rect x="${32 + (i % 2) * 92}" y="${110 + Math.floor(i / 2) * 92}" width="82" height="82" rx="18" fill="${c}" opacity="${i === 1 ? 1 : 0.45}"/>`).join('')}</g><g>${[GREEN, RED, GREEN, BLUE].map((c, i) => `<circle cx="${54 + i * 44}" cy="350" r="15" fill="${c}"/>`).join('')}</g>`)}`,
    ),
    // A search tree with one path lit, over an array.
    'algorithms-and-data-structures': stage(
      BONE,
      VIOLET,
      `${line('M800 250L560 400M800 250L1040 400M560 400L440 560M560 400L680 560M1040 400L920 560M1040 400L1160 560', '#8b8478', 9)}${line('M800 250L1040 400L920 560', GOLD, 15)}
      ${[
        [800, 250, 1],
        [560, 400, 0],
        [1040, 400, 1],
        [440, 560, 0],
        [680, 560, 0],
        [920, 560, 1],
        [1160, 560, 0],
      ]
        .map(([x, y, on], i) =>
          disc(
            x,
            y,
            58,
            on ? GOLD : PALE,
            glyph([50, 30, 70, 20, 40, 60, 80][i], x, y + 17, 48, INK),
          ),
        )
        .join('')}
      <g filter="url(#shadow)">${range(9, (i) => `<rect x="${395 + i * 91}" y="710" width="82" height="82" rx="10" fill="${i === 5 ? GOLD : '#3a3742'}"/>`)}${range(9, (i) => `<rect x="${419 + i * 91}" y="${770 - i * 5}" width="34" height="${6 + i * 5}" rx="4" fill="${i === 5 ? INK : BONE}"/>`)}</g>`,
    ),
    // Solved, solved, solved: each balloon is one accepted answer.
    'competitive-programming': stage(
      BONE,
      GOLD,
      `${[
        [330, 330, RED],
        [450, 250, GOLD],
        [1150, 250, BLUE],
        [1270, 330, GREEN],
      ]
        .map(
          ([x, y, c]) =>
            `${line(`M${x} ${y + 100}C${x + 20} ${y + 260} ${x - 30} ${y + 340} ${x < 800 ? 470 : 1130} 800`, BONE, 5)}<g filter="url(#shadow)"><path d="M${x} ${y + 104}c-80-40-92-90-92-124a92 92 0 0 1 184 0c0 34-12 84-92 124z" fill="${c}"/><ellipse cx="${x - 34}" cy="${y - 50}" rx="15" ry="26" fill="#fff" opacity=".45" transform="rotate(30 ${x - 34} ${y - 50})"/></g>`,
        )
        .join('')}
      ${terminal(500, 250, 600, 400, code(600, 400))}
      ${tick(1090, 640, 84)}
      <g filter="url(#shadow)"><rect x="700" y="690" width="200" height="140" fill="${GOLD}"/><rect x="500" y="740" width="200" height="90" fill="${BONE}"/><rect x="900" y="764" width="200" height="66" fill="#a35c1e"/></g>${glyph(1, 800, 790, 84, INK)}${glyph(2, 600, 812, 66, INK)}${glyph(3, 1000, 820, 54, INK)}`,
    ),
    // Posters, one of them a favourite, and the clapperboard.
    'movie-catalog': stage(
      BONE,
      RED,
      `${screen(340, 190, 920, 530, '#25222d', `${range(5, (i) => `<g transform="translate(${36 + i * 172} 84)"><rect width="156" height="230" rx="12" fill="${[RED, VIOLET, GREEN, GOLD, BLUE][i]}"/>${['<circle cx="78" cy="96" r="40" fill="#fff" opacity=".5"/>', '<path d="M20 170L78 60l58 110z" fill="#fff" opacity=".45"/>', '<path d="M0 180c50-70 100-10 156-60v98a12 12 0 0 1-12 12H12a12 12 0 0 1-12-12z" fill="#fff" opacity=".4"/>', '<rect x="46" y="60" width="64" height="110" rx="32" fill="#fff" opacity=".5"/>', '<path d="M78 54l16 40 42 2-33 27 12 42-37-24-37 24 12-42-33-27 42-2z" fill="#fff" opacity=".5"/>'][i]}</g>`)}${bars(36, 346, [420, 300], '#5d586b', 18, 40)}<g transform="translate(818 380)"><path d="M0 40C-90-20-46-80 0-34 46-80 90-20 0 40z" fill="${PINK}"/></g>`)}
      ${at(330, 560, `<rect y="60" width="380" height="240" rx="14" fill="${INK}" stroke="${BONE}" stroke-width="6"/><g transform="rotate(-13 0 50)"><rect width="380" height="58" rx="8" fill="${PALE}"/><g fill="${INK}">${range(4, (i) => `<path d="M${20 + i * 96} 0h46l-30 58h-46z"/>`)}</g></g>${bars(36, 130, [300, 220, 260], BONE, 14, 48)}`)}
      ${at(1200, 830, `<path d="M-100-210H100L72 0H-72z" fill="${PALE}"/><path d="M-60-210H-20L-14 0H-46zM20-210H60L46 0H14z" fill="${RED}"/><g fill="#fff3cf">${range(6, (i) => `<circle cx="${-80 + i * 32}" cy="${-222 - (i % 2) * 26}" r="30"/>`)}</g>`)}`,
    ),
    // Records of students and teachers, filed in a drawer.
    'people-management': stage(
      BONE,
      BLUE,
      `${[
        [430, 230, -9, BLUE],
        [660, 190, 2, GOLD],
        [890, 230, 10, PINK],
      ]
        .map(([x, y, turn, c]) =>
          at(
            x,
            y,
            `<rect width="280" height="380" rx="20" fill="${PALE}"/><path d="M0 20A20 20 0 0 1 20 0h240a20 20 0 0 1 20 20v44H0z" fill="${c}"/><circle cx="140" cy="150" r="42" fill="${c}"/><path d="M66 262c0-50 32-72 74-72s74 22 74 72z" fill="${c}"/>${bars(56, 288, [168, 120], '#c9c2b4', 14, 30)}`,
            ` rotate(${turn})`,
          ),
        )
        .join('')}
      ${at(380, 590, `<path d="M0 0h840l-26 240H26z" fill="#6f6a62"/><path d="M0 0h840v44H0z" fill="${BONE}"/><rect x="320" y="104" width="200" height="66" rx="12" fill="${PALE}"/><rect x="360" y="190" width="120" height="22" rx="11" fill="${INK}"/>`)}`,
    ),
    // One safe, money in, money out, money across.
    'bank-account-simulator': stage(
      BONE,
      GREEN,
      `${at(560, 250, `<rect width="480" height="500" rx="34" fill="#8b8478"/><rect x="36" y="36" width="408" height="428" rx="22" fill="#5d584f"/><rect x="60" y="500" width="70" height="44" fill="#5d584f"/><rect x="350" y="500" width="70" height="44" fill="#5d584f"/><circle cx="240" cy="240" r="124" fill="${BONE}"/><circle cx="240" cy="240" r="92" fill="#5d584f"/>${line('M240 170V310M170 240H310M190 190L290 290M290 190L190 290', PALE, 15)}<circle cx="240" cy="240" r="28" fill="${GOLD}"/>${range(3, (i) => `<rect x="410" y="${110 + i * 110}" width="50" height="60" rx="10" fill="${INK}"/>`)}`)}
      ${arrow(300, 380, 510, 380, GREEN, 17)}${arrow(510, 620, 300, 620, RED, 17)}${line('M1090 380h200M1130 340l-40 40 40 40M1290 520h-200M1250 480l40 40-40 40', GOLD, 17)}
      ${coins(260, 860, 4)}${coins(1290, 860, 5)}${coins(1150, 880, 2)}`,
    ),
  };
}
