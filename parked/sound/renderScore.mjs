// Renders the encore score to review/score.wav and prints its levels: node scripts/renderScore.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const url = process.env.URL ?? 'http://localhost:4173/';
const RATE = 44100;
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-gpu', '--use-angle=gl-egl'],
});
const page = await browser.newPage();
await page.addInitScript((rate) => {
  // Same score code, rendered offline instead of to the speakers.
  window.AudioContext = class extends OfflineAudioContext {
    constructor() {
      super(2, rate * 14, rate);
      window.offline = this;
    }
    async resume() {}
    async suspend() {}
  };
}, RATE);
await page.goto(url);
await page.getByRole('button', { name: 'Play with sound' }).click({ timeout: 15000 });
await page.waitForTimeout(500);
const base64 = await page.evaluate(async () => {
  const buffer = await window.offline.startRendering();
  const [l, r] = [buffer.getChannelData(0), buffer.getChannelData(1)];
  const pcm = new Int16Array(l.length * 2);
  let peak = 0;
  const loud = Array(28).fill(0);
  for (let i = 0; i < l.length; i++) {
    peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
    loud[Math.floor(i / (buffer.sampleRate / 2))] += l[i] * l[i];
    pcm[i * 2] = Math.max(-1, Math.min(1, l[i])) * 32767;
    pcm[i * 2 + 1] = Math.max(-1, Math.min(1, r[i])) * 32767;
  }
  window.levels = { peak, rmsPerHalfSecond: loud.map((v) => +Math.sqrt(v / 22050).toFixed(3)) };
  let s = '';
  const bytes = new Uint8Array(pcm.buffer);
  for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
});
console.log(JSON.stringify(await page.evaluate(() => window.levels)));
const data = Buffer.from(base64, 'base64');
const header = Buffer.alloc(44);
header.write('RIFF', 0);
header.writeUInt32LE(36 + data.length, 4);
header.write('WAVEfmt ', 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(RATE, 24);
header.writeUInt32LE(RATE * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write('data', 36);
header.writeUInt32LE(data.length, 40);
mkdirSync('review', { recursive: true });
writeFileSync('review/score.wav', Buffer.concat([header, data]));
await browser.close();
