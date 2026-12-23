// Tiến độ người học: lưu localStorage, dùng chung cho mọi feature.
import { reactive, toRefs, watch } from 'vue';
import { defineStore } from 'pinia';
import { useContentStore } from './content.js';
import { fresh, mergeProgress, same } from './merge.js';
import { dayStr, addDays, norm } from './utils.js';

const KEY = 'medeng.v1'; // giữ key cũ để không mất tiến độ của bản HTML
const USER_KEY = 'medeng.uid';
const INTERVALS = [0, 1, 2, 4, 8, 16, 32];
const keyWords = t => t.split(/,\s*/).map(s => s.trim().toLowerCase()).filter(Boolean);

export const useProgressStore = defineStore('progress', () => {
  const content = useContentStore();
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  // mỗi tài khoản có bản lưu riêng trên máy, để hai người dùng chung máy không lẫn tiến độ
  const keyOf = uid => uid ? `${KEY}.${uid}` : KEY;
  let user = null;
  try { user = localStorage.getItem(USER_KEY); } catch (e) {}
  const S = reactive({ ...fresh(), ...read(keyOf(user)) });
  const save = () => { try { localStorage.setItem(keyOf(user), JSON.stringify(S)); return true; } catch (e) { return false; } };
  watch(S, save, { deep: true });

  function switchUser(uid) {
    if (uid === user) return;
    save();
    user = uid;
    try { uid ? localStorage.setItem(USER_KEY, uid) : localStorage.removeItem(USER_KEY); } catch (e) {}
    Object.assign(S, fresh(), read(keyOf(uid)));
  }
  // gộp bản trên tài khoản, và phần đã học trước khi đăng nhập, vào máy này; trả về bản cần lưu lên tài khoản
  function absorb(remote) {
    let m = mergeProgress(S, remote);
    const guest = user && read(KEY);
    if (guest) m = mergeProgress(m, { ...guest, reset: m.reset });
    m = JSON.parse(JSON.stringify(m));
    if (!same(m, S)) Object.assign(S, JSON.parse(JSON.stringify(m)));
    if (save() && guest) localStorage.removeItem(KEY);
    return m;
  }

  const resetProgress = () => Object.assign(S, fresh(), { reset: user ? Math.max(Date.now(), S.reset + 1) : 0 });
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
  // bài test: pct = null khi chỉ luyện một phần, lúc đó n = 0 và chưa có điểm cả đề; parts = { tên phần: { r: đúng, n: đã trả lời } }, cộng dồn
  function saveTestResult(id, pct, parts) {
    if (pct != null) saveExResult(id, pct);
    else { S.ex[id] ??= { best: 0, n: 0 }; S.ex[id].at = dayStr(); markDay(); }
    const all = { ...S.ex[id].parts };
    for (const k in parts) all[k] = { r: (all[k]?.r ?? 0) + parts[k].r, n: (all[k]?.n ?? 0) + parts[k].n };
    S.ex[id].parts = all;
  }
  const unitPct = u => Math.round(u.ex.filter(e => S.ex[e.id]).length / u.ex.length * 100);
  function unitAvg(u) {
    const a = u.ex.map(e => S.ex[e.id]?.best).filter(x => x != null);
    return a.length ? Math.round(a.reduce((p, c) => p + c, 0) / a.length) : null;
  }

  return { ...toRefs(S), switchUser, absorb, resetProgress, markDay, streak, grade, due, flagWrong, flagRight, saveExResult, saveTestResult, unitPct, unitAvg };
});
