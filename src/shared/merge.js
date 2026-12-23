// Gộp tiến độ của hai máy sao cho không máy nào mất dữ liệu.
// writing, drafts: bài của tính năng luyện viết đã bỏ; giữ lại để không mất bài đã lưu và để nút xóa tiến độ vẫn xóa được
export const fresh = () => ({ ex: {}, cards: {}, days: [], writing: [], drafts: {}, best: {}, reset: 0 });

// jsonb của Postgres đổi thứ tự key, nên phải sắp key trước khi so sánh
const canon = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x);
export const same = (a, b) => canon(a) === canon(b);

const mergeMap = (a, b, pick) => {
  const out = { ...b };
  for (const k in a) out[k] = k in b ? pick(a[k], b[k]) : a[k];
  return out;
};
const newerCard = (a, b) => {
  const x = a.last ?? '', y = b.last ?? '';
  return x !== y ? (x > y ? a : b) : (b.r + b.w > a.r + a.w ? b : a);
};
const mergeEx = (a, b) => ({
  ...((b.at ?? '') > (a.at ?? '') ? b : a), best: Math.max(a.best, b.best), n: Math.max(a.n, b.n),
  ...((a.parts || b.parts) && { parts: mergeMap(a.parts ?? {}, b.parts ?? {}, (x, y) => y.n > x.n ? y : x) }),
});

export function mergeProgress(a, b) {
  a = { ...fresh(), ...a }; b = { ...fresh(), ...b };
  // `reset` là lúc bấm "Xóa tiến độ": bên xóa sau thắng, nếu không dữ liệu cũ trên máy khác sẽ sống lại
  if (a.reset !== b.reset) return a.reset > b.reset ? a : b;
  return {
    ex: mergeMap(a.ex, b.ex, mergeEx),
    cards: mergeMap(a.cards, b.cards, newerCard),
    days: [...new Set([...a.days, ...b.days])].sort(),
    writing: [...new Map([...a.writing, ...b.writing].map(w => [canon(w), w])).entries()].sort(([x], [y]) => x < y ? -1 : 1).map(([, w]) => w),
    drafts: { ...b.drafts, ...a.drafts },
    best: mergeMap(a.best, b.best, Math.min),
    reset: a.reset,
  };
}
