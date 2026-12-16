/**
 * One picture per show, drawn here as line art and then handed to the particles. Original drawings
 * of what each story is remembered for; no artwork or logo is copied.
 */
type Ctx = CanvasRenderingContext2D;
export const SHEET = { width: 1200, height: 800 } as const;

const gold = '#FFC045';
const pink = '#FF4F9E';
const emerald = '#1FE08A';
const violet = '#8A5CFF';
const blue = '#35A7FF';
const red = '#FF3B3B';
const bone = '#EDE8DF';

const line = (c: Ctx, color: string, d: string, width = 5) => {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke(new Path2D(d));
};
/** Low alpha = sparse particles, so a surface reads as a surface without eating the outline. */
const fill = (c: Ctx, color: string, d: string, density = 0.2) => {
  c.globalAlpha = density;
  c.fillStyle = color;
  c.fill(new Path2D(d));
  c.globalAlpha = 1;
};
const ring = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const both = (c: Ctx, color: string, d: string, density = 0.2, width = 5) => {
  fill(c, color, d, density);
  line(c, color, d, width);
};
const at = (c: Ctx, x: number, y: number, turn: number, draw: () => void, scale = 1) => {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(scale, scale);
  draw();
  c.restore();
};
const star = (x: number, y: number, r: number) =>
  `M${x} ${y - r}L${x + r * 0.22} ${y - r * 0.22}L${x + r} ${y}L${x + r * 0.22} ${y + r * 0.22}L${x} ${y + r}L${x - r * 0.22} ${y + r * 0.22}L${x - r} ${y}L${x - r * 0.22} ${y - r * 0.22}Z`;
const heart = 'M0 34C-60 -6 -34 -50 0 -20C34 -50 60 -6 0 34Z';
const waves = (c: Ctx, color: string, y: number, from: number, to: number, phase: number) => {
  let d = `M${from} ${y}`;
  for (let x = from; x < to; x += 80) d += `q20 ${-26 * phase} 40 0t40 0`;
  line(c, color, d, 5);
};

/** Croquet on the lawn: three mallets in their colours, and the one in blue. */
function heathers(c: Ctx) {
  line(c, bone, 'M330 690V330Q330 120 600 120T870 330V690', 9);
  const mallet = (x: number, turn: number, color: string) => {
    at(c, x, 660, turn, () => {
      line(c, color, 'M0 -60V-520', 13);
      line(c, bone, 'M-9 -470H9M-9 -490H9M-9 -450H9', 4);
      both(c, color, 'M-92 -62h184v76h-184z', 0.45, 7);
      line(c, bone, 'M-62 -62v76M62 -62v76', 6);
    });
  };
  mallet(350, 0.5, emerald);
  mallet(850, -0.5, gold);
  mallet(600, 0, red);
  const balls = [red, gold, emerald, blue];
  balls.forEach((color, i) => {
    both(c, color, ring(270 + i * 220, 716, 34), 0.4, 6);
  });
  // The scrunchie that says who is in charge.
  let d = '';
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const r = 62 + 14 * Math.cos(a * 12);
    d += `${i ? 'L' : 'M'}${600 + Math.cos(a) * r} ${230 + Math.sin(a) * r * 0.8}`;
  }
  both(c, red, `${d}Z${ring(600, 230, 26)}`, 0.35, 5);
}

/** The long way home: one ship, the sea, and a god who disagrees. */
function epic(c: Ctx) {
  const hull =
    'M250 470C300 600 400 620 600 620S880 610 930 440C950 380 1000 380 1004 430C984 400 966 430 960 470C930 620 840 680 600 680S290 640 210 430C190 380 240 380 250 470Z';
  both(c, gold, hull, 0.32, 6);
  line(c, gold, 'M285 540Q600 590 915 520', 4);
  line(c, bone, `${ring(884, 560, 20)}${ring(884, 560, 6)}`, 5);
  line(c, bone, 'M600 620V120', 10);
  const sail = 'M380 190Q600 160 820 190Q880 330 820 480Q600 430 380 480Q440 330 380 190Z';
  both(c, bone, sail, 0.12, 6);
  line(c, red, 'M398 250Q600 222 802 250M412 330Q600 302 846 330M404 410Q600 372 838 410', 9);
  line(c, bone, 'M380 190L280 520M820 190L920 500', 3);
  for (let i = 0; i < 7; i++) line(c, gold, `M${360 + i * 78} 610l-50 130`, 6);
  waves(c, blue, 716, 60, 1140, 1);
  waves(c, blue, 752, 20, 1180, -1);
  waves(c, violet, 786, 60, 1140, 1);
  const bolt = 'M1010 40L920 210H985L930 370L1090 170H1020L1070 40Z';
  both(c, gold, bolt, 0.7, 5);
  const small = 'M170 70L120 170H158L126 270L222 150H180L208 70Z';
  both(c, blue, small, 0.5, 4);
}

/** Under the big top. */
function showman(c: Ctx) {
  const peak = { x: 600, y: 120 };
  const eaves = [180, 320, 460, 600, 740, 880, 1020];
  eaves.slice(0, -1).forEach((x, i) => {
    const next = eaves[i + 1] as number;
    const d = `M${peak.x} ${peak.y}L${x} 380Q${(x + next) / 2} 430 ${next} 380Z`;
    both(c, i % 2 ? gold : red, d, i % 2 ? 0.1 : 0.4, 5);
  });
  eaves.slice(0, -1).forEach((x, i) => {
    const next = eaves[i + 1] as number;
    line(c, gold, `M${x} 380q35 56 70 0t70 0`, 5);
    if (i !== 2 && i !== 3)
      both(c, i % 2 ? gold : red, `M${x + 20} 412H${next}V700H${x + 10}Z`, i % 2 ? 0.05 : 0.22, 4);
  });
  line(c, gold, 'M460 700Q470 500 600 420Q730 500 740 700', 7);
  line(c, red, `M600 120V40`, 6);
  both(c, red, 'M600 40L680 62L600 86Z', 0.6, 4);
  line(c, gold, 'M120 700H1080', 7);
  // The ringmaster, hat in the air.
  both(c, bone, ring(600, 528, 20), 0.5, 4);
  both(c, red, 'M572 556H628L646 640H554Z', 0.6, 5);
  line(c, bone, 'M580 640L566 700M620 640L634 700', 9);
  line(c, red, 'M576 562L530 600M624 562L668 500', 9);
  both(c, bone, 'M650 492L700 506M660 488L672 446L708 456L696 500', 0.6, 6);
  for (const [x, y] of [
    [120, 180],
    [240, 90],
    [960, 90],
    [1080, 200],
    [380, 60],
    [830, 50],
  ] as const)
    both(c, gold, star(x, y, 30), 0.6, 3);
}

/** A chapel on a rock, the sea, and Saturday night above it. */
function mamma(c: Ctx) {
  both(
    c,
    gold,
    'M200 690L270 560L340 520L390 410L470 380L560 350H700L760 420L830 440L880 560L960 600L1010 690Z',
    0.14,
    6,
  );
  line(c, gold, 'M640 690L600 640L680 600L610 550L670 500L630 450L650 352', 5);
  both(c, bone, 'M560 350V240H700V350Z', 0.3, 6);
  both(c, blue, 'M560 240Q566 160 630 154Q694 160 700 240Z', 0.5, 6);
  line(c, bone, 'M630 154V104M612 122H648', 6);
  line(c, blue, 'M612 350V300Q630 276 648 300V350', 6);
  both(c, bone, 'M440 384V316H500V368Z', 0.2, 5);
  line(c, bone, 'M440 316Q470 282 500 316M470 300V268', 5);
  waves(c, blue, 712, 40, 1160, 1);
  waves(c, blue, 748, 80, 1120, -1);
  waves(c, emerald, 782, 40, 1160, 1);
  // Disco ball.
  const x = 950;
  const y = 220;
  const r = 110;
  line(c, bone, `M${x} 0V${y - r}`, 4);
  both(c, pink, ring(x, y, r), 0.16, 6);
  for (const k of [0.3, 0.62, 0.88])
    line(
      c,
      pink,
      `M${x} ${y - r}Q${x + r * k * 1.9} ${y} ${x} ${y + r}Q${x - r * k * 1.9} ${y} ${x} ${y - r}`,
      3,
    );
  for (const k of [-0.66, -0.34, 0, 0.34, 0.66]) {
    const half = r * Math.sqrt(1 - k * k);
    line(c, pink, `M${x - half} ${y + r * k}Q${x} ${y + r * k + 12} ${x + half} ${y + r * k}`, 3);
  }
  for (const a of [0.5, 1.1, 2.1, 2.7, 3.5, 5.8]) {
    const [u, v] = [Math.cos(a), Math.sin(a)];
    line(c, gold, `M${x + u * 135} ${y + v * 135}L${x + u * 200} ${y + v * 200}`, 5);
  }
  both(c, gold, star(220, 180, 40), 0.6, 3);
  both(c, pink, star(350, 90, 26), 0.6, 3);
}

/** Two people, one street lamp, a city that has not woken up yet. */
function lalaland(c: Ctx) {
  both(c, violet, 'M0 560Q200 430 420 520T820 500T1200 470V600H0Z', 0.2, 5);
  let city = 'M40 600';
  [60, 110, 70, 150, 90, 190, 120, 80, 160, 100, 60, 130, 70].forEach((h) => {
    city += `V${600 - h * 0.6}h${40}V600h${44}`;
  });
  line(c, blue, city, 3);
  line(c, gold, 'M0 690H1200', 6);
  // The lamp.
  line(c, bone, 'M300 690V230M276 690H324M286 640H314', 9);
  both(c, gold, 'M266 220L280 130H320L334 220Z', 0.8, 6);
  line(c, bone, 'M256 222H344M276 128L300 96L324 128', 6);
  fill(c, gold, 'M266 224L120 690H480L334 224Z', 0.07);
  // Him: white shirt, dark trousers. Her: the yellow dress.
  both(c, bone, ring(660, 330, 24), 0.6, 5);
  both(c, bone, 'M636 366H688L694 490H640Z', 0.3, 5);
  line(c, blue, 'M652 490L600 600L560 684M682 490L716 590L700 688', 17);
  line(c, bone, 'M640 376L560 330L520 262M686 376L770 400L838 372', 9);
  both(c, gold, ring(880, 322, 22), 0.5, 5);
  line(c, pink, 'M896 306Q934 320 924 362', 8);
  both(c, gold, 'M858 356H904L914 440Q1010 520 1030 580Q930 560 800 600Q830 500 856 440Z', 0.5, 6);
  line(c, gold, 'M862 366L838 372M902 366L968 310L1010 240', 8);
  line(c, bone, 'M860 584L836 686M930 566L1000 640L1050 636', 9);
  for (let i = 0; i < 34; i++) {
    const x = (i * 397) % 1180;
    const y = (i * 151) % 400;
    if (Math.abs(x - 300) < 80 || (x > 490 && x < 1040 && y > 220)) continue;
    both(c, i % 3 ? bone : gold, star(x + 10, y + 12, 8 + (i % 4) * 5), 0.7, 2);
  }
}

/** Trees, a tower, and a girl who should not leave the path. */
function woods(c: Ctx) {
  both(c, gold, ring(690, 190, 110), 0.22, 6);
  const tree = (x: number, w: number, flip: number, color: string) => {
    at(c, x, 0, 0, () => {
      c.scale(flip, 1);
      const d = `M${-w} 720Q${-w * 0.4} 660 ${-w * 0.5} 480Q${-w * 0.4} 300 ${-w * 0.7} 0M${w * 0.7} 0Q${w * 0.4} 200 ${w * 0.45} 290Q120 250 190 130M${w * 0.45} 340Q150 300 260 210M${w * 0.45} 340Q${w * 0.4} 560 ${w * 1.3} 720M${-w * 0.45} 400Q-110 370 -160 270M140 248Q150 190 120 130M196 266Q240 280 290 270`;
      fill(
        c,
        color,
        `M${-w} 720Q${-w * 0.4} 560 ${-w * 0.5} 300L${-w * 0.7} 0H${w * 0.7}L${w * 0.45} 300Q${w * 0.4} 560 ${w * 1.3} 720Z`,
        0.16,
      );
      line(c, color, d, 7);
    });
  };
  tree(130, 60, 1, emerald);
  tree(1080, 70, -1, emerald);
  tree(330, 30, 1, blue);
  tree(900, 26, -1, blue);
  // Her tower, and her way down.
  both(c, bone, 'M560 640V330H680V640Z', 0.12, 6);
  both(c, violet, 'M540 330L620 190L700 330Z', 0.5, 6);
  line(c, bone, 'M600 420V384Q620 360 640 384V420Z', 5);
  line(c, gold, 'M616 420Q590 470 622 520T612 620T640 700Q660 720 690 700', 11);
  line(c, gold, 'M628 420Q606 470 636 520T626 620T652 690', 6);
  line(c, emerald, 'M0 720Q300 690 600 716T1200 720', 7);
  line(c, gold, 'M440 790Q520 730 470 716', 4);
  // Red cloak, basket.
  both(c, red, 'M470 560Q430 590 412 700H530Q514 590 470 560Z', 0.65, 6);
  both(c, red, 'M470 520Q430 540 446 588H496Q512 540 470 520Z', 0.4, 5);
  both(c, gold, 'M526 640h44l-6 30h-32zM530 640Q548 606 566 640', 0.4, 4);
}

/** What, like it is hard? A very small dog, a very pink bag, and a gavel. */
function blonde(c: Ctx) {
  const bag = 'M330 450H790L830 720H290Z';
  both(c, pink, bag, 0.35, 8);
  line(c, bone, 'M318 520H802', 4);
  line(c, pink, 'M400 450Q400 250 480 250M720 450Q720 250 640 250', 10);
  at(c, 560, 610, 0, () => both(c, bone, heart, 0.6, 5), 1.3);
  // The dog.
  both(c, gold, 'M470 450Q452 380 480 330Q520 290 560 290T640 330Q668 380 650 450Z', 0.3, 7);
  both(c, gold, 'M478 356Q392 344 336 262Q430 208 540 298Z', 0.35, 7);
  both(c, gold, 'M642 356Q728 344 784 262Q690 208 580 298Z', 0.35, 7);
  fill(c, bone, `${ring(522, 362, 15)}${ring(598, 362, 15)}`, 1);
  both(c, bone, 'M546 396H574L560 412Z', 1, 4);
  line(c, bone, 'M560 412V424Q540 440 528 426M560 424Q580 440 592 426', 5);
  both(c, pink, 'M560 282L516 254V306ZM560 282L604 254V306Z', 0.8, 5);
  // The verdict.
  at(c, 990, 360, 0.6, () => {
    both(c, gold, 'M-100 -46H100V46H-100Z', 0.4, 8);
    line(c, bone, 'M-66 -46V46M66 -46V46', 7);
    line(c, gold, 'M0 46V290', 16);
  });
  both(c, gold, 'M900 690H1120V722H900Z', 0.4, 7);
  [
    [200, 240, 1.2],
    [280, 100, 0.7],
    [140, 420, 0.7],
    [860, 130, 0.9],
    [1110, 140, 0.7],
  ].forEach(([x = 0, y = 0, s]) => {
    at(c, x, y, 0, () => both(c, pink, heart, 0.45, 6), s);
  });
}

/** A desk, a candle, and far too much left to write. */
function hamilton(c: Ctx) {
  at(c, 560, 520, -0.12, () => {
    both(c, bone, 'M-290 -210H230Q270 -210 270 -170V180H-250Q-290 180 -290 140Z', 0.14, 6);
    let script = '';
    for (let row = 0; row < 6; row++) {
      script += `M-240 ${-150 + row * 48}`;
      for (let i = 0; i < (row === 5 ? 6 : 15); i++)
        script += `q7 ${-16 - ((i * 7 + row) % 3) * 6} 14 0t14 0`;
    }
    line(c, blue, script, 4);
  });
  // Quill
  both(
    c,
    gold,
    'M640 560Q700 330 900 120Q980 60 1010 40Q1010 170 930 290Q830 430 690 500Z',
    0.35,
    6,
  );
  line(c, bone, 'M600 640Q720 380 1000 50', 6);
  line(c, gold, 'M760 340L840 350M800 280L900 280M850 220L950 210M720 410L800 430', 4);
  both(c, violet, 'M960 560H1080L1110 720H930Z', 0.4, 6);
  line(c, violet, 'M976 560V530H1064V560', 6);
  // Candle
  both(c, bone, 'M140 400H210V690H140Z', 0.25, 6);
  both(c, gold, 'M175 380Q130 330 175 250Q220 330 175 380Z', 0.7, 5);
  line(c, gold, 'M90 700H260M175 200V170M100 250L80 230M250 250L270 230', 6);
}

/** The hat, the broom, and a city that glows green. */
function wicked(c: Ctx) {
  let towers = 'M180 700';
  [120, 210, 300, 400, 500, 400, 300, 210, 120].forEach((h, i) => {
    const x = 180 + i * 93;
    towers += `V${700 - h}L${x + 46} ${640 - h}L${x + 93} ${700 - h}V700`;
  });
  both(c, emerald, towers, 0.16, 5);
  line(c, emerald, 'M60 700H1140', 6);
  for (const a of [-1.2, -0.8, -0.4, 0.4, 0.8, 1.2])
    line(
      c,
      gold,
      `M${600 + Math.sin(a) * 420} ${560 - Math.cos(a) * 420}L${600 + Math.sin(a) * 500} ${560 - Math.cos(a) * 500}`,
      5,
    );
  // Hat
  both(
    c,
    violet,
    'M400 470Q500 440 530 300Q560 170 690 90Q660 180 700 300Q730 440 810 470Z',
    0.6,
    7,
  );
  both(c, violet, 'M270 490Q600 400 930 490Q600 590 270 490Z', 0.7, 7);
  both(c, pink, 'M470 430Q600 470 742 430L762 470Q600 510 444 470Z', 0.6, 5);
  // Broom
  line(c, gold, 'M210 740L870 600', 13);
  both(c, gold, 'M860 570L1080 500Q1110 560 1090 640L876 632Z', 0.4, 6);
  line(c, bone, 'M900 600L1080 540M900 606L1090 590M886 566L898 630', 4);
}

/** The ones the particles perform. Hamilton and Wicked have staged scenes of their own there. */
export const tableaux = { heathers, epic, showman, mamma, lalaland, woods, blonde } as const;

export const drawings = { ...tableaux, hamilton, wicked } as const;
export type Show = keyof typeof drawings;

/**
 * Points on the picture: x, y from the centre in sheet heights, z a little depth, w the colour of
 * the ink packed into one float. Alpha is the chance that a pixel takes particles.
 */
export function pictureTargets(draw: (c: Ctx) => void, count: number, random = Math.random) {
  const { width, height } = SHEET;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  const out = new Float32Array(count * 4);
  if (!c) return out;
  c.lineCap = c.lineJoin = 'round';
  draw(c);
  const { data } = c.getImageData(0, 0, width, height);
  const ink: number[] = [];
  for (let i = 0; i < width * height; i++)
    if (random() * 255 < (data[i * 4 + 3] as number)) ink.push(i);
  if (!ink.length) return out;
  for (let i = 0; i < count; i++) {
    const pixel = ink[Math.floor(random() * ink.length)] as number;
    const o = i * 4;
    out[o] = ((pixel % width) + random() - width / 2) / height;
    out[o + 1] = (height / 2 - Math.floor(pixel / width) - random()) / height;
    out[o + 2] = random() - 0.5;
    const [r = 0, g = 0, b = 0] = data.subarray(pixel * 4, pixel * 4 + 3);
    out[o + 3] = r * 65536 + g * 256 + b;
  }
  return out;
}
