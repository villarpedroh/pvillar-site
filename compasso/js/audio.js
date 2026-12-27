// Real recorded piano (Salamander) and steel-string guitar, pitch-shifted between samples.
import { Hear, HearChord } from './hear.js';
const SEMI = { C: 0, Cs: 1, D: 2, Ds: 3, E: 4, F: 5, Fs: 6, G: 7, A: 9, B: 11 }, mid = (n) => { const m = /^([A-G]s?)(\d)$/.exec(n); return 12 * (+m[2] + 1) + SEMI[m[1]]; };
const SET = { p: 'A0 C1 Ds1 Fs1 A1 C2 Ds2 Fs2 A2 C3 Ds3 Fs3 A3 C4 Ds4 Fs4 A4 C5 Ds5 Fs5 A5 C6 Ds6 Fs6 A6 C7 Ds7 Fs7 A7 C8', g: 'E2 G2 A2 B2 C3 D3 E3 F3 G3 A3 B3 C4 D4 E4 F4 G4 A4 B4 C5 D5' };
for (const k in SET) SET[k] = SET[k].split(' ').map((n) => ({ n, m: mid(n) }));
let ac, out, used = 0, idle = 0; const buf = {}, live = new Set();
export const ctx = () => {
  used = performance.now(); if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); out = ac.createDynamicsCompressor(); out.threshold.value = -12; out.ratio.value = 4; out.connect(ac.destination); clearInterval(idle); idle = setInterval(rest, 3000); }
  if (ac.state !== 'running') { session(mic ? 'play-and-record' : 'playback'); ac.resume().catch(() => {}); } return ac;
};
const session = (t) => { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch { /* older iOS */ } };
export const wake = () => { session(mic ? 'play-and-record' : 'playback'); const c = ctx(); if (lost) { const k = lost; lost = null; openMic(k).then((ok) => { if (ok && armed) arm(armed); }); } return c; };
// The iPhone lists an app as "playing" for as long as it holds the sound, even in silence.
// So: let go after a quiet spell, and give everything back when the app is closed or the phone is locked.
function rest() { if (ac && !mic && !live.size && ac.state === 'running' && performance.now() - used > 12000) { ac.suspend().catch(() => {}); session('auto'); } }
export function release() {
  const k = mic && mic.kind; if (k) { closeMic(); lost = k; } clearInterval(idle); live.forEach(({ src }) => { try { src.onended = null; src.stop(); } catch { /* ended */ } }); live.clear();
  if (ac) { const a = ac; ac = out = null; a.close().catch(() => {}); } session('auto');
}
document.addEventListener('visibilitychange', () => { if (document.hidden) release(); }); addEventListener('pagehide', release);
// decoding needs no speaker, so it must not take the sound either
const reader = () => new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
const load = (k, n) => buf[k + n] || (buf[k + n] = fetch(`audio/${k}_${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => new Promise((ok, no) => reader().decodeAudioData(b, ok, no))).then((b) => (buf[k + n] = b)).catch(() => { delete buf[k + n]; return null; }));
const near = (k, m) => SET[k].reduce((a, b) => Math.abs(b.m - m) < Math.abs(a.m - m) ? b : a);
export const warm = (k, ms) => Promise.all([...new Set(ms.map((m) => near(k, m).n))].map((n) => load(k, n)));
export function hit(k, m, when = 0, dur = 1, vol = 0.8) {
  if (document.hidden) return; const s = near(k, m), b = buf[k + s.n]; if (!b || b.then) { load(k, s.n); return; }
  const c = ctx(), t = Math.max(c.currentTime, when), src = c.createBufferSource(), g = c.createGain(); src.buffer = b; src.playbackRate.value = Math.pow(2, (m - s.m) / 12);
  g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur); g.gain.exponentialRampToValueAtTime(0.0008, t + dur + (k === 'g' ? 0.5 : 0.28)); src.connect(g); g.connect(out); src.start(t); src.stop(t + dur + 0.6);
  const v = { g, src }; live.add(v); src.onended = () => live.delete(v);
}
export function hush() { if (!ac) return; const t = ac.currentTime; live.forEach(({ g, src }) => { try { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.05); src.stop(t + 0.35); } catch { /* ended */ } }); }
export function tick(when, strong) { if (document.hidden) return; const c = ctx(), o = c.createOscillator(), g = c.createGain(), t = Math.max(c.currentTime, when); o.frequency.value = strong ? 1760 : 1175; g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.05); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.06); }

// microphone
let mic = null, lost = null, armed = null; // lost: what it listened for when the app was closed
export const micOn = () => !!mic;
export async function openMic(kind) {
  if (!mic) {
    if (!navigator.mediaDevices?.getUserMedia) return false;
    session('play-and-record');
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch { session('playback'); return false; }
    if (document.hidden) { st.getTracks().forEach((t) => t.stop()); return false; }
    const c = ctx(), src = c.createMediaStreamSource(st), an = c.createAnalyser(); an.fftSize = 16384; an.smoothingTimeConstant = 0; an.minDecibels = -140; src.connect(an);
    mic = { st, src, an, db: new Float32Array(an.frequencyBinCount) };
  }
  mic.kind = kind; mic.h = new (kind === 'chord' ? HearChord : Hear)(ctx().sampleRate, mic.an.frequencyBinCount); return true;
}
export const closeMic = () => { lost = null; if (!mic) return; mic.st.getTracks().forEach((t) => t.stop()); mic.src.disconnect(); mic = null; session('playback'); };
export const arm = (ms) => (armed = ms, mic) && mic.h.arm(ms, performance.now() / 1000);
export const heard = () => { if (!mic) return false; mic.an.getFloatFrequencyData(mic.db); return mic.h.frame(mic.db, performance.now() / 1000); };
export const level = () => mic ? Math.min(1, Math.max(0, (20 * Math.log10((mic.h.loud || 1e-6)) + 80) / 60)) : 0;
