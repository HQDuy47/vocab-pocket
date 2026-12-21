// Phản hồi khi học: âm thanh (Web Audio, không cần file), rung (Android), pháo giấy.
import { ref, watch } from 'vue';

const KEY = 'medeng.sound';
export const soundOn = ref(localStorage.getItem(KEY) !== '0');
watch(soundOn, v => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {} });

let ac;
function tone(freq, at, len, type = 'sine', vol = 0.18) {
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.02);
}
// notes: [Hz, start s, length s, wave?, volume?]
function play(notes) {
  if (!soundOn.value) return;
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume(); // iOS starts it suspended until a tap
    notes.forEach(n => tone(...n));
  } catch (e) {}
}
const buzz = ms => { if (soundOn.value) try { navigator.vibrate?.(ms); } catch (e) {} };

export const fx = {
  ok: () => play([[880, 0, .12], [1318.5, .07, .22]]),
  bad: () => { play([[196, 0, .22, 'triangle', .22], [155.6, .09, .26, 'triangle', .2]]); buzz(70); },
  tap: () => play([[660, 0, .06, 'sine', .08]]),
  streak: () => play([[784, 0, .1], [1046.5, .08, .1], [1568, .16, .25]]),
  // score 0–100: from 80 a fanfare and confetti, below that a calm two-note close
  finish(score) {
    if (score >= 80) {
      play([[523.25, 0, .14], [659.25, .1, .14], [783.99, .2, .14], [1046.5, .3, .4]]);
      buzz([30, 40, 30]);
      confetti();
    } else play([[523.25, 0, .16], [659.25, .12, .3]]);
  },
};

const COLORS = ['#f2d03b', '#d9a91a', '#3fbf7f', '#2f6fd6', '#f06a5a', '#1c2130'];
export function confetti() {
  const c = Object.assign(document.createElement('canvas'), { ariaHidden: 'true' });
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:700';
  document.body.append(c);
  const dpr = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
  c.width = W * dpr; c.height = H * dpr;
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  const ps = Array.from({ length: 90 }, (_, k) => ({
    x: W / 2 + (Math.random() - .5) * 80, y: H * .42,
    vx: (Math.random() - .5) * 9, vy: -6 - Math.random() * 8,
    r: Math.random() * Math.PI, vr: (Math.random() - .5) * .35,
    w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, col: COLORS[k % COLORS.length],
  }));
  const t0 = performance.now();
  (function frame(t) {
    const life = (t - t0) / 1800;
    if (life >= 1) return c.remove();
    x.clearRect(0, 0, W, H); x.globalAlpha = Math.min(1, (1 - life) * 3);
    for (const p of ps) {
      p.vy += .32; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.col;
      x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); // flutter
      x.restore();
    }
    requestAnimationFrame(frame);
  })(t0);
}
