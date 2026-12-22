import { beforeEach, expect, test, vi } from 'vitest';
import { nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { UNITS } from '../../mock/units.js';
import { useContentStore } from './content.js';
import { useProgressStore } from './store.js';
import { addDays, dayStr } from './utils.js';

const KEY = 'medeng.v1', term = UNITS[0].vocab[0][0];
let disk;
beforeEach(() => {
  disk = {};
  vi.stubGlobal('localStorage', { getItem: k => disk[k] ?? null, setItem: (k, v) => { disk[k] = v; }, removeItem: k => { delete disk[k]; } });
  setActivePinia(createPinia());
  useContentStore().units = UNITS;
});

test('loads progress saved before Pinia and writes changes back to the same key', async () => {
  disk[KEY] = JSON.stringify({ cards: { [term]: { b: 1, due: dayStr(), w: 0, r: 1 } }, days: [addDays(-1)] });
  const s = useProgressStore();
  expect(s.due()).toEqual([term]);
  expect(s.streak()).toBe(1);
  s.grade(term, true);
  s.drafts.x = 'draft';
  await nextTick();
  const saved = JSON.parse(disk[KEY]);
  expect(saved.cards[term]).toMatchObject({ b: 2, r: 2, due: addDays(2) });
  expect(saved.drafts.x).toBe('draft');
  expect(s.streak()).toBe(2);
});

test('a wrong answer sends the card back to today', () => {
  const s = useProgressStore();
  s.grade(term, true);
  expect(s.due()).toEqual([]);
  s.grade(term, false);
  expect(s.due()).toEqual([term]);
});

test('reset clears saved progress', async () => {
  disk[KEY] = JSON.stringify({ days: [dayStr()], drafts: { x: 'a' } });
  const s = useProgressStore();
  s.resetProgress();
  await nextTick();
  expect(JSON.parse(disk[KEY])).toEqual({ ex: {}, cards: {}, days: [], writing: [], drafts: {}, best: {}, reset: 0 });
});
