// The notes of a straight. Each die of a run rings one step higher: do re mi fa sol, and eight in a row is the whole octave.
import { isMuted } from '../../js/audio.js';
let ctx = null; let out = null;
const STEP = [0, 2, 4, 5, 7, 9, 11, 12, 14]; const CHORD = [0, 4, 7, 12, 16, 19, 24]; const hz = (n) => 523.25 * 2 ** (n / 12);
// A phone only lets sound start from a tap, so the fight calls this on every tap until it is ready
export function wake() {
  if (isMuted()) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  if (!ctx) { ctx = new A(); out = ctx.createGain(); out.gain.value = 0.7; const echo = ctx.createDelay(1); echo.delayTime.value = 0.19; const back = ctx.createGain(); back.gain.value = 0.22; out.connect(ctx.destination); out.connect(echo); echo.connect(back); back.connect(echo); back.connect(ctx.destination); }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
function tone(f, at, long, loud, type = 'sine') { const o = ctx.createOscillator(); const g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(loud, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + long); o.connect(g).connect(out); o.start(at); o.stop(at + long + 0.02); }
const bell = (n, at, long, loud) => { const f = hz(n); tone(f, at, long, loud); tone(f * 2, at, long * 0.6, loud * 0.4); tone(f * 3.01, at, long * 0.25, loud * 0.16); tone(f / 2, at, long * 0.7, loud * 0.3, 'triangle'); };
const ready = () => ctx?.state === 'running' && !isMuted();
export function note(i) { if (ready()) bell(STEP[Math.min(i, 8)], ctx.currentTime, 0.5, 0.1 + i * 0.006); }
// the finish: a wider, longer chord for every die past five
export function chord(n) { if (!ready()) return; const t = ctx.currentTime; const many = Math.min(CHORD.length, n - 2); for (let i = 0; i < many; i++) bell(CHORD[i], t + i * 0.022, 0.8 + (n - 5) * 0.28, 0.075); if (n > 6) tone(130.8, t, 0.9 + (n - 7) * 0.3, 0.2, 'triangle'); }
