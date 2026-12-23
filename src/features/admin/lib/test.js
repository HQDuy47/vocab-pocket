// Mô tả cột, dọn và kiểm tra bài test trước khi lưu (định dạng: xem supabase/tests.sql).
import { gapLine, isGap, keyOf, marks } from '../../practice/lib/test.js';
import { RULES, blankRow, explain, lines, newId, rowProblems, text } from './unit.js';

export const TYPES = { mcq: 'Trắc nghiệm', err: 'Tìm lỗi sai', fill: 'Tự điền', text: 'Tự luận, không chấm điểm' };
const ask = text('Câu hỏi', 'Chỗ trống: ___  Gạch chân: {từ}  Theo đoạn văn: (1)');
export const COLS = {
  mcq: [ask, { label: 'Lựa chọn', type: 'list', hint: 'Mỗi dòng một lựa chọn, 2 đến 4 dòng' }, { label: 'Đáp án đúng', type: 'index', pick: r => r[1] }, explain],
  err: [text('Câu', 'Đánh dấu các phần: {từ} {từ} {từ} {từ}'), { label: 'Phần sai', type: 'index', pick: r => marks(r[0]) }, explain],
  fill: [ask, { label: 'Đáp án chấp nhận', type: 'list', hint: 'Mỗi dòng một đáp án' }, explain],
};
export const newTest = position => ({ id: newId('test-'), position, title: '', vi: '', published: false, sections: [] });
export const newSection = type => ({ title: '', vi: '', type, items: COLS[type] ? [blankRow(COLS[type])] : [] });

// → bản sao sạch để lưu
export function cleanTest(t) {
  const c = JSON.parse(JSON.stringify(t));
  c.title = c.title.trim(); c.vi = c.vi.trim();
  for (const s of c.sections) {
    s.title = s.title.trim(); s.vi = s.vi.trim();
    for (const k of ['passage', 'sample']) if (s[k]) s[k] = lines(s[k]);
    s.items = s.items.map(r => {
      const out = r.map(v => typeof v === 'string' ? v.trim() : Array.isArray(v) ? lines(v) : v);
      if (s.type === 'mcq') out[2] = out[1].indexOf((r[1][r[2]] ?? '').trim()); // bỏ dòng trống làm lệch số thứ tự đáp án
      return out;
    });
  }
  return c;
}

const twice = a => a.find((x, i) => x && a.indexOf(x) !== i);
// nhận bản đã qua cleanTest; → danh sách lỗi, rỗng là đăng được
export function testProblems(t) {
  const out = [];
  if (!t.title) out.push('Thiếu tên bài test');
  if (!t.vi) out.push('Thiếu chủ đề');
  if (!Number.isInteger(t.position)) out.push('Thứ tự phải là số nguyên');
  if (!t.sections.some(s => s.items.length)) out.push('Cần ít nhất một phần có câu hỏi chấm điểm');
  // bài đang làm được lưu theo tên phần và nội dung câu, nên hai thứ này không được trùng
  const same = twice(t.sections.map(s => s.title));
  if (same) out.push('Hai phần trùng tên: ' + same);
  t.sections.forEach((s, i) => {
    const where = `Phần ${i + 1}`;
    if (!s.title) out.push(`${where}: thiếu tên`);
    if (s.type === 'text') { if (!s.passage?.length) out.push(`${where}: thiếu đoạn văn`); return; }
    const rule = r => {
      if (isGap(r[0]) && !gapLine(s, r[0])) return `đoạn văn không có chỗ trống "${r[0]} ___"`;
      if (s.type === 'err') { const n = marks(r[0]); return n.length < 2 || n.length > 4 ? 'cần đánh dấu 2 đến 4 phần bằng {…}' : twice(n) ? 'có hai phần đánh dấu giống nhau' : n[r[1]] == null ? 'chưa chọn phần sai' : null; }
      return s.type === 'mcq' ? RULES.mcq(r) : null;
    };
    out.push(...rowProblems(s.items, s.type, where, COLS[s.type], rule));
    const keys = s.items.map(r => keyOf(s, r)), q = twice(keys);
    if (q) out.push(`${where}, dòng ${keys.lastIndexOf(q) + 1}: câu này bị trùng`);
  });
  return out;
}
