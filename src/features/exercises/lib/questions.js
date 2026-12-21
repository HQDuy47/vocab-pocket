// Chuyển một mục dữ liệu bài tập (mảng trong units.js) thành câu hỏi thống nhất cho QuizExercise.
import { esc, norm } from '../../../shared/utils.js';

export function splitOk(v, ans) {
  const canon = s => s.toLowerCase().replace(/\s+/g, '').replace(/^-|-$/g, '').split('/').filter(p => p && p !== 'o').map(p => p.replace(/^-/, '').replace(/o$/, ''));
  const a = canon(v), b = canon(ans);
  return a.length === b.length && a.every((p, k) => p === b[k]);
}

const BLANK = '<b style="color:var(--acc)">_____</b>';

export function toQuestion(type, it) {
  if (type === 'mcq') {
    const [q, opts, a, ex, chk] = it;
    return { kind: 'choice', html: q, opts, keys: 'ABCD', a, chk, explain: esc(ex), wrongFlag: opts[a], rightFlag: opts[a] };
  }
  if (type === 'tf') {
    const opts = ['True', 'False'];
    return { kind: 'choice', html: esc(it[0]), opts, keys: 'TF', a: it[1] ? 0 : 1, explain: esc(it[2]), wrongFlag: opts[it[1] ? 0 : 1] + ' ' + it[0] };
  }
  if (type === 'err') {
    const parts = [];
    const html = esc(it[0]).replace(/\{([A-D]):([^}]*)\}/g, (m, k, w) => { parts.push(w); return `<u>${w}</u><sup>${k}</sup>`; });
    const a = it[1];
    return { kind: 'choice', html, err: true, opts: parts, keys: 'ABCD', a, chk: it[4], explain: `Sửa: <b>${esc(parts[a])}</b> → <b>${esc(it[2])}</b>. ${esc(it[3])}`, wrongFlag: parts[a] + ' ' };
  }
  if (type === 'fill') {
    const [q, acc, hint, ex, chk] = it;
    return { kind: 'input', html: esc(q).replace('___', BLANK), wrongHtml: esc(q), acc, hint, ex, chk, placeholder: 'Nhập đáp án',
      check: v => acc.some(x => norm(x) === norm(v)), wrongFlag: acc[0] + ' ', rightFlag: acc[0] };
  }
  if (type === 'split') {
    const [sentence, term, ans, ex] = it;
    return { kind: 'input', html: `Tách <b>${esc(term)}</b> thành các phần:<br><span class="mute small">${esc(sentence)}</span>`, wrongHtml: esc(term),
      acc: [ans], hint: 'Ví dụ: arthr/o/scopy', ex, placeholder: 'vd: my/o/plasty', check: v => splitOk(v, ans), wrongFlag: ans + ' ' + term, rightFlag: term };
  }
  if (type === 'order') return { kind: 'order', words: it[0].split(/\s+/), answer: it[1] };
  throw new Error('Unknown exercise type: ' + type);
}
