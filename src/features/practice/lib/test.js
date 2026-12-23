// Bài test (định dạng: xem supabase/tests.sql): tải đề, chấm điểm và lưu bài đang làm.
import { api } from '../../../shared/api.js';
import { esc, norm } from '../../../shared/utils.js';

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
  const opts = optsOf(sec.type, it), accept = opts ? [opts[it.at(-1)]] : it[1];
  return { i, key: keyOf(sec, it), html: questionHtml(sec, it[0]), opts, accept };
});
export const answered = v => !!v?.trim();
export const isRight = (q, v) => answered(v) && (q.opts ? v === q.accept[0] : q.accept.some(x => norm(x) === norm(v)));

// Bài đang làm: a = { key của câu: lựa chọn hoặc chữ đã gõ }
// shortcut: chỉ lưu trên máy này, đưa vào progress nếu cần làm tiếp trên máy khác
const store = id => 'medeng.test.' + id;
const blank = () => ({ a: {}, sec: 0, done: false });
export function loadAttempt(id) {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(store(id))) }; } catch (e) { return blank(); }
}
export function saveAttempt(id, v) { try { localStorage.setItem(store(id), JSON.stringify(v)); } catch (e) {} }
export function clearAttempt(id) { try { localStorage.removeItem(store(id)); } catch (e) {} }
