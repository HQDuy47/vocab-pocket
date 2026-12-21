// Tách một thuật ngữ theo các phần cấu tạo của nó: ['gastr/o', '-algia'] + 'gastralgia' → gastr | algia.
// Nguyên âm nối (o) có thể rụng trước nguyên âm nên phải dò thử cả hai cách.
export const kind = p => p.endsWith('-') ? 'pre' : p.startsWith('-') ? 'suf' : 'root';
const stem = p => p.replace(/^-|-$/g, '').split('/')[0].toLowerCase();
const vowel = p => (p.split('/')[1] || '').toLowerCase();

// → [{ text, part, kind, v }] (v: nguyên âm nối dính ở cuối text) hoặc null nếu không khớp
export function segments(word, parts) {
  const w = word.toLowerCase();
  const go = (i, pos) => {
    if (i === parts.length) return pos === w.length ? [] : null;
    const p = parts[i], s = stem(p), v = vowel(p);
    if (!w.startsWith(s, pos)) return null;
    const opts = v && w.startsWith(v, pos + s.length) ? [v, ''] : [''];
    for (const tail of opts) {
      const len = s.length + tail.length, rest = go(i + 1, pos + len);
      if (rest) return [{ text: word.slice(pos, pos + len), part: p, kind: kind(p), v: tail }, ...rest];
    }
    return null;
  };
  return go(0, 0);
}

// Mỗi ranh giới là danh sách vị trí cắt được chấp nhận: cắt trước hay sau nguyên âm nối đều đúng.
export function cuts(segs) {
  const out = []; let pos = 0;
  for (const s of segs.slice(0, -1)) {
    pos += s.text.length;
    out.push(s.v ? [pos, pos - s.v.length] : [pos]);
  }
  return out;
}
