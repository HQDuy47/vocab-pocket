// Mô tả các cột của từng loại dữ liệu bài học (định dạng: xem mock/units.js), dọn và kiểm tra trước khi lưu.
import { norm } from '../../../shared/utils.js';
import { toQuestion } from '../../exercises/lib/questions.js';
import { segments } from '../../practice/lib/dissect.js';

// type: bỏ trống = chữ, list = mỗi dòng một mục, index = chọn một trong pick(row), bool, chk = cờ "cần kiểm tra" ở cuối
export const text = (label, hint) => ({ label, hint }), opt = (label, hint) => ({ label, hint, optional: true });
export const explain = opt('Giải thích'), chk = { label: 'Cần kiểm tra', type: 'chk' };
export const COLS = {
  vocab: [text('Thuật ngữ'), text('Nghĩa tiếng Anh'), text('Nghĩa tiếng Việt')],
  build: [text('Thuật ngữ'), { label: 'Các phần', type: 'list', hint: 'Mỗi dòng một phần, vd: hyper- · glyc/o · -emia' }, text('Nghĩa tiếng Anh'), text('Nghĩa tiếng Việt')],
  intro: [text('Mục'), text('Tiếng Anh'), text('Tiếng Việt')],
  examples: [text('Thuật ngữ'), text('Cấu tạo'), text('Nghĩa tiếng Việt')],
  match: [text('Vế trái'), text('Vế phải')],
  mcq: [text('Câu hỏi', 'Gạch chân bằng <u>từ</u>'), { label: 'Lựa chọn', type: 'list', hint: 'Mỗi dòng một lựa chọn, 2 đến 4 dòng' }, { label: 'Đáp án đúng', type: 'index', pick: r => r[1] }, explain, chk],
  tf: [text('Câu'), { label: 'Câu này đúng', type: 'bool' }, explain],
  fill: [text('Câu hỏi', 'Dùng ___ cho chỗ trống'), { label: 'Đáp án chấp nhận', type: 'list', hint: 'Mỗi dòng một đáp án' }, opt('Gợi ý'), explain, chk],
  split: [text('Câu'), text('Thuật ngữ'), text('Cách tách', 'vd: append/ectomy'), explain],
  err: [text('Câu', 'Đánh dấu các phần: {A:từ} {B:từ} {C:từ}'), { label: 'Phần sai', type: 'index', pick: r => toQuestion('err', r).opts }, text('Sửa lại'), explain, chk],
  order: [text('Các từ xáo trộn'), text('Câu đúng')],
};
export const TYPES = { match: 'Nối cặp', mcq: 'Trắc nghiệm', tf: 'Đúng / Sai', fill: 'Điền từ', split: 'Tách từ', err: 'Tìm lỗi sai', order: 'Sắp xếp câu' };

export const blankRow = cols => cols.filter(c => c.type !== 'chk').map(c => c.type === 'list' ? [] : c.type === 'bool' ? true : c.type === 'index' ? 0 : '');
export const rowsOf = e => e.type === 'match' ? e.pairs : e.items;
export const newId = prefix => prefix + Date.now().toString(36);
export const newExercise = (uid, type) => ({ id: newId(uid + '-'), title: '', vi: '', type, [type === 'match' ? 'pairs' : 'items']: [blankRow(COLS[type])] });
export const newUnit = position => ({ id: newId('u'), position, title: '', vi: '', src: '', color: '#0f766e', intro: null, examples: null, vocab: [], build: [], reading: { title: '', src: '', text: [] }, ex: [] });

export const lines = a => a.map(s => s.trim()).filter(Boolean);
function cleanRow(row, type) {
  const out = row.map(v => typeof v === 'string' ? v.trim() : Array.isArray(v) ? lines(v) : v);
  if (type === 'mcq') out[2] = out[1].indexOf((row[1][row[2]] ?? '').trim()); // bỏ dòng trống làm lệch số thứ tự đáp án
  const k = COLS[type].findIndex(c => c.type === 'chk');
  if (k > 0 && !out[k]) out.length = k;
  return out;
}
// → bản sao sạch để lưu
export function cleanUnit(u) {
  const c = JSON.parse(JSON.stringify(u));
  for (const k of ['title', 'vi', 'src']) c[k] = c[k].trim();
  for (const k of ['vocab', 'build', 'intro', 'examples']) if (c[k]) c[k] = c[k].map(r => cleanRow(r, k));
  for (const k of ['intro', 'examples']) if (!c[k]?.length) c[k] = null;
  c.reading = { ...c.reading, title: c.reading.title.trim(), src: c.reading.src.trim(), text: lines(c.reading.text) };
  for (const e of c.ex) {
    e.title = e.title.trim(); e.vi = e.vi.trim();
    e[e.type === 'match' ? 'pairs' : 'items'] = rowsOf(e).map(r => cleanRow(r, e.type));
  }
  return c;
}

const words = s => norm(s).split(' ').sort().join(' ');
export const RULES = {
  build: r => segments(r[0], r[1]) ? null : 'các phần ghép lại không ra thuật ngữ',
  mcq: r => r[1].length < 2 || r[1].length > 4 ? 'cần 2 đến 4 lựa chọn' : new Set(r[1]).size < r[1].length ? 'có hai lựa chọn giống nhau' : r[1][r[2]] == null ? 'chưa chọn đáp án đúng' : null,
  fill: r => r[0].includes('___') ? null : 'câu hỏi thiếu chỗ trống ___',
  split: r => r[2].includes('/') ? null : 'cách tách thiếu dấu /',
  err: r => {
    const marks = [...r[0].matchAll(/\{([A-D]):[^}]+\}/g)].map(m => m[1]).join('');
    return marks.length < 2 || !'ABCD'.startsWith(marks) ? 'cần đánh dấu ít nhất hai phần theo thứ tự {A:…} {B:…}' : r[1] >= marks.length ? 'chưa chọn phần sai' : null;
  },
  order: r => words(r[0]) === words(r[1]) ? null : 'các từ xáo trộn không khớp với câu đúng',
};
export function rowProblems(rows, type, where, cols = COLS[type], rule = RULES[type]) {
  if (!rows.length) return [`${where}: chưa có dòng nào`];
  return rows.flatMap((r, i) => {
    const missing = cols.filter((c, k) => !c.optional && (c.type === 'list' ? !r[k].length : !c.type && !r[k])).map(c => c.label);
    const p = missing.length ? 'thiếu ' + missing.join(', ') : rule?.(r);
    return p ? [`${where}, dòng ${i + 1}: ${p}`] : [];
  });
}
// nhận bản đã qua cleanUnit; → danh sách lỗi, rỗng là lưu được
export function unitProblems(u) {
  const out = [];
  if (!u.vi) out.push('Thiếu tên tiếng Việt');
  if (!u.title) out.push('Thiếu tên tiếng Anh');
  if (!Number.isInteger(u.position)) out.push('Thứ tự phải là số nguyên');
  out.push(...rowProblems(u.vocab, 'vocab', 'Từ vựng'));
  const terms = u.vocab.map(v => v[0]), twice = terms.filter((t, i) => t && terms.indexOf(t) !== i);
  if (twice.length) out.push('Từ vựng bị trùng: ' + [...new Set(twice)].join(', '));
  out.push(...rowProblems(u.build, 'build', 'Ghép từ'));
  if (u.intro) out.push(...rowProblems(u.intro, 'intro', 'Giới thiệu'));
  if (u.examples) out.push(...rowProblems(u.examples, 'examples', 'Ví dụ'));
  if (!u.reading.title || !u.reading.text.length) out.push('Bài đọc: thiếu tên hoặc nội dung');
  if (!u.ex.length) out.push('Bài tập: cần ít nhất một bài');
  u.ex.forEach((e, i) => {
    if (!e.title) out.push(`Bài tập ${i + 1}: thiếu tên`);
    out.push(...rowProblems(rowsOf(e), e.type, `Bài tập ${i + 1}`));
  });
  return out;
}
