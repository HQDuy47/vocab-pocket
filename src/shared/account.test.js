import { beforeEach, expect, test, vi } from 'vitest';
import { nextTick } from 'vue';
import { createPinia, setActivePinia } from 'pinia';
import { mergeProgress, same } from './merge.js';

let disk, emit, session, cloud;
vi.mock('@supabase/auth-js', () => ({ GoTrueClient: class {
  onAuthStateChange(cb) { emit = cb; }
  async getSession() { return { data: { session } }; }
  async signOut() { session = null; delete disk['medeng.auth']; emit('SIGNED_OUT', null); return { error: null }; }
} }));
const { api } = await import('./api.js');
const { useAccountStore } = await import('./account.js');
const { useProgressStore } = await import('./store.js');

const card = (last, r, b = 1) => ({ b, due: last, w: 0, r, last });
const login = id => { session = { access_token: 't-' + id, user: { id, email: id + '@x.test' } }; disk['medeng.auth'] = '1'; emit('SIGNED_IN', session); };
const settle = () => vi.advanceTimersByTimeAsync(5000);

beforeEach(() => {
  vi.useFakeTimers(); vi.restoreAllMocks(); vi.spyOn(console, 'warn').mockImplementation(() => {});
  disk = {}; cloud = {}; session = null;
  vi.stubGlobal('localStorage', { getItem: k => disk[k] ?? null, setItem: (k, v) => { disk[k] = String(v); }, removeItem: k => { delete disk[k]; } });
  const who = o => o.headers.Authorization.slice('Bearer t-'.length);
  vi.spyOn(api, 'get').mockImplementation(async (p, o) => ({ data: cloud[who(o)] ? [{ data: structuredClone(cloud[who(o)]) }] : [] }));
  vi.spyOn(api, 'post').mockImplementation(async (p, body, o) => { expect(body.user_id).toBe(who(o)); cloud[who(o)] = JSON.parse(JSON.stringify(body.data)); });
  setActivePinia(createPinia());
});

test('merge keeps the newest card, best score, fastest time and every day', () => {
  const a = { cards: { x: card('2026-01-02', 5), y: card('2026-01-01', 1) }, ex: { e: { best: 90, n: 1, last: 90, at: '2026-01-01' } }, days: ['2026-01-02'], best: { all: 20 } };
  const b = { cards: { x: card('2026-01-01', 9), z: card('2026-01-01', 1) }, ex: { e: { best: 60, n: 3, last: 60, at: '2026-01-05' } }, days: ['2026-01-01', '2026-01-02'], best: { all: 12 } };
  const m = mergeProgress(a, b);
  expect(m.cards.x.r).toBe(5);
  expect(Object.keys(m.cards).sort()).toEqual(['x', 'y', 'z']);
  expect(m.ex.e).toEqual({ best: 90, n: 3, last: 60, at: '2026-01-05' });
  expect(m.days).toEqual(['2026-01-01', '2026-01-02']);
  expect(m.best.all).toBe(12);
  expect(same(mergeProgress(b, a), m)).toBe(true);
  expect(same(mergeProgress(m, m), m)).toBe(true);
});

test('guest progress joins the account on login, even if the account was reset before', async () => {
  disk['medeng.v1'] = JSON.stringify({ days: ['2026-01-01'] });
  cloud.u1 = mergeProgress({ days: ['2026-01-05'], reset: 99 }, {});
  useAccountStore(); login('u1'); await settle();
  expect(cloud.u1.days).toEqual(['2026-01-01', '2026-01-05']);
  expect(useProgressStore().days).toEqual(['2026-01-01', '2026-01-05']);
  expect(disk['medeng.v1']).toBeUndefined();
});

test('stops talking to the server once both sides match', async () => {
  useAccountStore(); login('u1'); await settle();
  const n = api.get.mock.calls.length + api.post.mock.calls.length;
  await vi.advanceTimersByTimeAsync(60000);
  expect(api.get.mock.calls.length + api.post.mock.calls.length).toBe(n);
});

test('two people on one computer never see or upload each other\'s progress', async () => {
  const a = useAccountStore(), p = useProgressStore();
  login('u1'); await settle();
  p.days.push('2026-01-01'); await settle();
  await a.signOut(); await settle();
  expect(p.days).toEqual([]);
  login('u2'); await settle();
  expect(p.days).toEqual([]);
  expect(cloud.u1.days).toEqual(['2026-01-01']);
  expect(cloud.u2.days).toEqual([]);
});

test('a failed login sync keeps guest progress, and a later sync uploads it', async () => {
  disk['medeng.v1'] = JSON.stringify({ days: ['2026-01-01'] });
  const a = useAccountStore();
  api.get.mockRejectedValueOnce(new Error('offline'));
  login('u1'); await vi.advanceTimersByTimeAsync(10);
  expect(a.status).toBe('error');
  expect(JSON.parse(disk['medeng.v1']).days).toEqual(['2026-01-01']);
  await a.sync();
  expect(a.status).toBe('synced');
  expect(cloud.u1.days).toEqual(['2026-01-01']);
});

test('reset clears the account too and does not come back', async () => {
  cloud.u1 = mergeProgress({ days: ['2026-01-01'] }, {});
  const a = useAccountStore(), p = useProgressStore();
  login('u1'); await settle();
  p.resetProgress(); await nextTick(); await settle(); await a.sync();
  expect(p.days).toEqual([]);
  expect(cloud.u1.days).toEqual([]);
});

test('opening the app offline keeps showing the account\'s progress', async () => {
  disk['medeng.uid'] = 'u1'; disk['medeng.auth'] = '1';
  disk['medeng.v1.u1'] = JSON.stringify({ days: ['2026-01-01'] });
  useAccountStore(); emit('INITIAL_SESSION', null); await settle();
  expect(useProgressStore().days).toEqual(['2026-01-01']);
});
