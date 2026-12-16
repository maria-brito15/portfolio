import { encore } from '../motion/tokens';

/**
 * Original score, synthesised on the fly: no samples, no downloads. An acoustic guitar drives four
 * bars (Em7, Cadd9, Am7, Dsus4 → D) over stomps and claps, strings swell under the last two, and
 * it opens onto a wide G as the name lands. Loaded on the first click.
 */
const midi = (note: number) => 440 * 2 ** ((note - 69) / 12);
/** G major pentatonic, used by the pointer and the scroll so every note fits the final chord. */
const SCALE = [55, 57, 59, 62, 64, 67, 69, 71, 74, 76, 79, 81, 83];

/** Guitar voicings, low string first. */
const EM7 = [40, 47, 52, 55, 62, 67];
const CADD9 = [48, 52, 55, 62, 67];
const AM7 = [45, 52, 55, 60, 64];
const DSUS = [50, 57, 62, 67];
const D = [50, 57, 62, 66];
const G = [43, 47, 50, 55, 62, 67, 71];

/** [beat, chord, strength]. Pushed accents, the way a guitarist drives a room. */
type Strum = [number, number[], number];
const groove = (chord: number[], late = chord): Strum[] => [
  [0, chord, 1],
  [0.75, chord, 0.65],
  [1.5, chord, 0.85],
  [2, late, 0.55],
  [2.75, late, 0.8],
  [3.5, late, 0.7],
];
const BARS = [groove(EM7), groove(CADD9), groove(AM7), groove(DSUS, D)];

/** [bar, beat, note]: picked on the top strings, climbing bar by bar. */
const TUNE: [number, number, number][] = [
  [0, 0.5, 71],
  [0, 1, 74],
  [0, 1.5, 76],
  [0, 3, 74],
  [0, 3.5, 71],
  [1, 0.5, 72],
  [1, 1, 76],
  [1, 1.5, 79],
  [1, 3, 76],
  [1, 3.5, 74],
  [2, 0, 76],
  [2, 0.5, 79],
  [2, 1, 81],
  [2, 1.5, 84],
  [2, 3, 83],
  [2, 3.5, 81],
  [3, 0, 79],
  [3, 0.5, 81],
  [3, 1, 83],
  [3, 1.5, 86],
  [3, 2.5, 81],
  [3, 3, 83],
  [3, 3.5, 86],
];

export interface Score {
  /** Plays the encore; returns the seconds until its first sound actually leaves the speakers. */
  play: () => number;
  stop: () => void;
  /** 0 → 1, low to high */
  note: (height: number) => void;
  setOn: (on: boolean) => Promise<void>;
}

export function createScore(): Score {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  const limiter = ctx.createDynamicsCompressor();
  master.connect(limiter).connect(ctx.destination);

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  // A theatre: two seconds of decaying noise as the impulse response.
  const hall = ctx.createConvolver();
  const impulse = ctx.createBuffer(2, ctx.sampleRate * 2, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = impulse.getChannelData(c);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  }
  hall.buffer = impulse;
  const wet = ctx.createGain();
  wet.gain.value = 0.22;
  hall.connect(wet).connect(master);

  let band = ctx.createGain();
  const seat = () => {
    band = ctx.createGain();
    band.connect(master);
    band.connect(hall);
  };
  seat();
  const effects = ctx.createGain();
  effects.connect(master);
  effects.connect(hall);

  const envelope = (at: number, peak: number, attack: number, length: number, out: AudioNode) => {
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + length);
    gain.connect(out);
    return gain;
  };
  const osc = (
    type: OscillatorType,
    frequency: number,
    at: number,
    end: number,
    out: AudioNode,
    detune = 0,
  ) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = frequency;
    o.detune.value = detune;
    o.connect(out);
    o.start(at);
    o.stop(end);
    return o;
  };

  // Plucked string (Karplus-Strong): a burst of noise circling a delay line as long as the note.
  const strings = new Map<number, AudioBuffer>();
  const string = (note: number) => {
    const known = strings.get(note);
    if (known) return known;
    const rate = ctx.sampleRate;
    const period = rate / midi(note);
    // The averaging filter below delays by half a sample; the rest is tuned on playback.
    const size = Math.floor(period - 0.5);
    const buffer = ctx.createBuffer(1, Math.floor(rate * 4), rate);
    const out = buffer.getChannelData(0);
    // Softened pick attack, plucked at about a fifth of the string.
    let soft = 0;
    const burst = Array.from(
      { length: size },
      () => (soft += (Math.random() * 2 - 1 - soft) * 0.55),
    );
    const pick = Math.max(1, Math.round(size * 0.19));
    const mean = burst.reduce((a, b) => a + b, 0) / size;
    for (let i = 0; i < size; i++)
      out[i] =
        (burst[i] as number) - 0.75 * (burst[(i + size - pick) % size] as number) - mean * 0.25;
    const loss = 0.9985 - Math.max(0, note - 55) * 0.00004;
    for (let i = size + 1; i < out.length; i++)
      out[i] = loss * 0.5 * ((out[i - size] as number) + (out[i - size - 1] as number));
    let peak = 0;
    for (const v of out) peak = Math.max(peak, Math.abs(v));
    for (let i = 0; i < out.length; i++) out[i] = (out[i] as number) / peak;
    strings.set(note, buffer);
    return buffer;
  };
  /** The wooden box: air and top-plate resonances, with the harsh end rolled off. */
  const body = (out: AudioNode) => {
    const air = ctx.createBiquadFilter();
    air.type = 'peaking';
    air.frequency.value = 105;
    air.Q.value = 1.4;
    air.gain.value = 5;
    const top = ctx.createBiquadFilter();
    top.type = 'peaking';
    top.frequency.value = 215;
    top.Q.value = 1.2;
    top.gain.value = 4;
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 5200;
    air.connect(top).connect(tone).connect(out);
    return air;
  };
  const pluck = (
    note: number,
    at: number,
    peak: number,
    length: number,
    out: AudioNode,
    release = 0.06,
  ) => {
    const source = ctx.createBufferSource();
    const buffer = string(note);
    source.buffer = buffer;
    const size = Math.floor(ctx.sampleRate / midi(note) - 0.5);
    source.playbackRate.value = (midi(note) * (size + 0.5)) / ctx.sampleRate;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peak, at);
    // Left to ring, then damped by the hand.
    gain.gain.setTargetAtTime(0, at + length, release);
    source.connect(gain).connect(out);
    source.start(at);
    source.stop(at + length + release * 7);
  };
  const strum = (
    chord: number[],
    at: number,
    strength: number,
    length: number,
    out: AudioNode,
    release?: number,
  ) => {
    chord.forEach((note, i) => {
      pluck(
        note,
        at + i * 0.011,
        0.17 * strength * (0.85 + Math.random() * 0.3),
        length,
        out,
        release,
      );
    });
  };
  /** Foot on a wooden stage. */
  const stomp = (at: number, peak: number) => {
    const o = osc('sine', 110, at, at + 0.4, envelope(at, peak, 0.004, 0.26, band));
    o.frequency.setValueAtTime(120, at);
    o.frequency.exponentialRampToValueAtTime(46, at + 0.12);
    hiss(at, 0.05, peak * 0.12, 900);
  };
  /** The company claps, never quite together. */
  const clap = (at: number, peak: number) => {
    for (const late of [0, 0.011, 0.019, 0.031]) hiss(at + late, 0.09, peak, 1300);
  };
  const bow = (notes: number[], at: number, length: number, peak: number) => {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, at);
    filter.frequency.linearRampToValueAtTime(2600, at + length);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(peak, at + length * 0.85);
    gain.gain.linearRampToValueAtTime(0, at + length + 0.25);
    filter.connect(gain).connect(band);
    for (const note of notes)
      for (const detune of [-9, 0, 8])
        osc('sawtooth', midi(note), at, at + length + 0.3, filter, detune);
  };
  const hiss = (at: number, length: number, peak: number, frequency: number, attack = 0.002) => {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = frequency;
    source.connect(filter).connect(envelope(at, peak, attack, length, band));
    source.start(at);
    source.stop(at + attack + length + 0.1);
  };

  const guitarEffects = body(effects);

  return {
    play() {
      const lead = 0.06;
      const { beat, pickup } = encore;
      const t0 = ctx.currentTime + lead;
      const at = (bar: number, b: number) => t0 + (pickup + bar * 4 + b) * beat;

      const guitar = body(band);

      // Pickup: one picked run while the house lights go down.
      [52, 55, 59, 62, 64, 67, 71, 74].forEach((n, i) => {
        pluck(n, t0 + i * ((pickup * beat) / 8), 0.16 + i * 0.012, 0.7, guitar);
      });

      BARS.forEach((strums, bar) => {
        strums.forEach(([b, chord, strength], i) => {
          const next = strums[i + 1]?.[0] ?? 4;
          strum(chord, at(bar, b), strength, (next - b) * beat, guitar);
        });
        // The band joins in: stomps from the top, claps from the second bar.
        for (const b of [0, 1.5, 2.5]) stomp(at(bar, b), 0.34 + bar * 0.04);
        if (bar > 0) for (const b of [1, 3]) clap(at(bar, b), 0.055 + bar * 0.01);
        for (let b = 0.5; b < 4; b += 0.5) hiss(at(bar, b), 0.03, 0.018, 7000);
      });
      for (const [bar, b, n] of TUNE) pluck(n, at(bar, b), 0.3, beat * 1.4, guitar);

      // Strings lift the soloist.
      bow([57, 64, 69], at(2, 0), 4 * beat, 0.018);
      bow([50, 62, 69, 74], at(3, 0), 4 * beat, 0.032);
      hiss(at(3, 1), 0.06, 0.06, 4000, 3 * beat);

      // Everyone lands together.
      const hit = at(4, 0);
      // Let it ring.
      strum(G, hit, 1.5, 1.2, guitar, 0.45);
      pluck(83, hit + 0.08, 0.3, 1.2, guitar, 0.45);
      stomp(hit, 0.6);
      clap(hit, 0.08);
      bow([43, 55, 62, 67, 71, 79], hit - 0.02, 0.5, 0.03);
      hiss(hit, 2.2, 0.07, 4500);
      return lead + (ctx.outputLatency || 0);
    },
    stop() {
      const old = band;
      old.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      window.setTimeout(() => {
        old.disconnect();
      }, 400);
      seat();
    },
    note(height) {
      const i = Math.round(Math.min(1, Math.max(0, height)) * (SCALE.length - 1));
      pluck(SCALE[i] as number, ctx.currentTime, 0.3, 1.2, guitarEffects);
    },
    async setOn(on) {
      if (on) await ctx.resume();
      master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.03);
      if (!on) {
        await new Promise((done) => setTimeout(done, 200));
        await ctx.suspend();
      }
    },
  };
}
