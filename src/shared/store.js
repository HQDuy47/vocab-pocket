// Tiến độ người học: lưu localStorage, dùng chung cho mọi feature.
import { reactive, toRefs, watch } from 'vue';
import { defineStore } from 'pinia';
import { useContentStore } from './content.js';
import { dayStr, addDays, norm } from './utils.js';

const KEY = 'medeng.v1'; // giữ key cũ để không mất tiến độ của bản HTML
const INTERVALS = [0, 1, 2, 4, 8, 16, 32];
// writing, drafts: bài của tính năng luyện viết đã bỏ; giữ lại để không mất bài đã lưu và để nút xóa tiến độ vẫn xóa được
const fresh = () => ({ ex: {}, cards: {}, days: [], writing: [], drafts: {}, best: {} });
const keyWords = t => t.split(/,\s*/).map(s => s.trim().toLowerCase()).filter(Boolean);

export const useProgressStore = defineStore('progress', () => {
  const content = useContentStore();
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const S = reactive({ ...fresh(), ...saved });
  watch(S, () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, { deep: true });

  const resetProgress = () => Object.assign(S, fresh());
  const markDay = () => { const t = dayStr(); if (!S.days.includes(t)) S.days.push(t); };
  function streak() {
    const set = new Set(S.days); let n = 0; const d = new Date();
    if (!set.has(dayStr(d))) d.setDate(d.getDate() - 1);
    while (set.has(dayStr(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }

  /* lặp lại ngắt quãng */
  function grade(term, ok) {
    const c = S.cards[term] ??= { b: 0, due: dayStr(), w: 0, r: 0 };
    if (ok) { c.b = Math.min(c.b + 1, INTERVALS.length - 1); c.r++; }
    else { c.b = 0; c.w++; }
    c.due = addDays(INTERVALS[c.b]);
    c.last = dayStr();
    markDay();
  }
  const due = uid => Object.entries(S.cards).filter(([t, c]) => c.due <= dayStr() && content.vocabMap[t] && (!uid || content.vocabMap[t].u === uid)).map(([t]) => t);

  function flagWrong(text) {
    const n = ' ' + norm(text) + ' ';
    for (const v of content.allVocab) {
      if (/^-|-$|\//.test(v.t)) continue;
      if (keyWords(v.t).some(k => k.length > 3 && n.includes(' ' + k + ' '))) grade(v.t, false);
    }
  }
  function flagRight(text) {
    if (content.vocabMap[text]) return grade(text, true);
    const v = content.allVocab.find(v => norm(v.t) === norm(text));
    if (v && S.cards[v.t]) grade(v.t, true);
  }

  /* kết quả bài tập */
  function saveExResult(eid, pct) {
    const r = S.ex[eid] ??= { best: 0, n: 0 };
    r.best = Math.max(r.best, pct); r.last = pct; r.n++; r.at = dayStr();
    markDay();
  }
  const unitPct = u => Math.round(u.ex.filter(e => S.ex[e.id]).length / u.ex.length * 100);
  function unitAvg(u) {
    const a = u.ex.map(e => S.ex[e.id]?.best).filter(x => x != null);
    return a.length ? Math.round(a.reduce((p, c) => p + c, 0) / a.length) : null;
  }

  return { ...toRefs(S), resetProgress, markDay, streak, grade, due, flagWrong, flagRight, saveExResult, unitPct, unitAvg };
});
