export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const norm = s => String(s).toLowerCase().replace(/[’']/g, "'").replace(/[.,;:!?"“”()]/g, ' ').replace(/\s+/g, ' ').trim();
const pad = n => String(n).padStart(2, '0');
export const dayStr = (d = new Date()) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayStr(d); };
export const LETTERS = 'ABCD';

export function speak(text) {
  try {
    const s = window.speechSynthesis; if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/^-|-$/g, '').replace(/\//g, ' '));
    u.lang = 'en-US'; u.rate = .9;
    const v = s.getVoices().find(v => /en[-_]US/i.test(v.lang)); if (v) u.voice = v;
    s.speak(u);
  } catch (e) {}
}
