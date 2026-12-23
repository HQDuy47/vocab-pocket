// Bài test (định dạng: xem supabase/tests.sql): tải đề, chấm điểm và lưu bài đang làm.
import { api } from '../../../shared/api.js';
import { esc, norm, shuffle } from '../../../shared/utils.js';

const COLS = 'select=id,title,vi,sections&published=is.true&order=position';
async function get(query) {
  const { data } = await api.get(`/tests?${COLS}${query}`);
  if (!Array.isArray(data)) throw new Error('tests: expected an array'); // sai URL trả về trang HTML với mã 200
  return data;
}
export const loadTests = () => get('');
export const loadTest = async id => (await get('&id=eq.' + encodeURIComponent(id)))[0];

export const countItems = t => t.sections.reduce((n, s) => n + s.items.length, 0);
export const marks = q => [...q.matchAll(/\{([^}]+)\}/g)].map(m => m[1]);
export const optsOf = (type, it) => type === 'mcq' ? it[1] : type === 'err' ? marks(it[0]) : null;
export const html = s => esc(s).replace(/\{([^}]*)\}/g, '<u>$1</u>').replace(/___/g, '<span class="gap">_____</span>');

// Câu điền vào đoạn văn chỉ ghi "(3)": lấy cả câu chứa chỗ trống đó để khỏi phải cuộn lên.
export const isGap = q => /^\(\d+\)$/.test(q);
export const gapLine = (sec, q) => (sec.passage ?? []).flatMap(p => p.split(/(?<=[.!?]) (?=[A-Z(])/)).find(s => s.includes(q + ' ___'));
function questionHtml(sec, q) {
  const line = isGap(q) && gapLine(sec, q);
  return line ? html(line).replace(q, `<b>${q}</b>`) : html(q);
}

// Nhận ra câu theo nội dung, không theo số thứ tự, để admin sửa đề thì bài làm dở vẫn khớp đúng câu.
export const keyOf = (sec, it) => [sec.title, it[0], ...(optsOf(sec.type, it) ?? [])].join('|');
export const questionsOf = sec => sec.items.map((it, i) => {
  const opts = optsOf(sec.type, it), accept = opts ? [opts[it[sec.type === 'mcq' ? 2 : 1]]] : it[1];
  return { i, key: keyOf(sec, it), html: questionHtml(sec, it[0]), opts, accept, why: it[sec.type === 'mcq' ? 3 : 2],
    flag: sec.type === 'err' ? '' : [...marks(it[0]), accept[0]].join(' ') }; // chữ để dò từ vựng cần ôn lại
});
export const answered = v => !!v?.trim();
export const isRight = (q, v) => answered(v) && (q.opts ? v === q.accept[0] : q.accept.some(x => norm(x) === norm(v)));

// Rút ngẫu nhiên size câu của cả đề hoặc của một phần: phần nào cũng có mặt nếu đủ chỗ, phần nhiều câu được rút nhiều hơn.
export const SIZE = 20;
export function drawKeys(test, size = SIZE, part = '') {
  const secs = test.sections.filter(s => s.items.length && (!part || s.title === part));
  const pools = shuffle(secs.map(s => ({ keys: shuffle(questionsOf(s).map(q => q.key)), n: 0 })));
  const share = p => p.n === p.keys.length ? -1 : p.n ? p.keys.length / (p.n + 1) : Infinity;
  for (let left = Math.min(size, countItems({ sections: secs })); left; left--) pools.reduce((a, b) => share(b) > share(a) ? b : a).n++;
  return pools.flatMap(p => p.keys.slice(0, p.n));
}

// Bài đang làm: pick = key các câu của lượt này, a = { key của câu: lựa chọn hoặc chữ đã gõ },
// part = tên phần nếu chỉ luyện một phần, redo = lượt làm lại câu sai, words = số từ vừa đưa vào ôn tập
// shortcut: chỉ lưu trên máy này, đưa vào progress nếu cần làm tiếp trên máy khác
const store = id => 'medeng.test.' + id;
export const blankAttempt = () => ({ pick: [], a: {}, done: false, part: '', redo: false, words: 0 });
export function loadAttempt(id) {
  try { const v = JSON.parse(localStorage.getItem(store(id))); if (v?.pick) return v; } catch (e) {}
  return blankAttempt();
}
export function saveAttempt(id, v) { try { localStorage.setItem(store(id), JSON.stringify(v)); } catch (e) {} }
