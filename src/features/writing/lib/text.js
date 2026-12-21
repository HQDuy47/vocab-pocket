import { esc } from '../../../shared/utils.js';

export const countWords = s => (s.trim().match(/[A-Za-zÀ-ỹ0-9'’-]+/g) || []).length;
const stem = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/s$/, '');
export const usedTerm = (txt, t) => new RegExp('\\b' + stem(t), 'i').test(txt);
// Escape bài viết rồi tô <mark> các thuật ngữ gợi ý.
export const highlight = (s, terms) => terms.reduce((h, t) => h.replace(new RegExp('\\b(' + stem(t) + '\\w*)', 'gi'), '<mark>$1</mark>'), esc(s));
