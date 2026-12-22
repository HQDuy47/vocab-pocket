import { beforeEach, expect, test, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { UNITS } from '../../mock/units.js';
import { api } from './api.js';
import { useContentStore } from './content.js';

beforeEach(() => { vi.restoreAllMocks(); setActivePinia(createPinia()); });

test('loads units and builds the vocabulary lookups', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ data: UNITS });
  const c = useContentStore();
  await c.load();
  expect(c.status).toBe('ready');
  const [term, , vi_] = UNITS[0].vocab[0];
  expect(c.vocabMap[term]).toMatchObject({ v: vi_, u: UNITS[0].id });
  expect(c.vocabOf(UNITS[1].id)).toHaveLength(UNITS[1].vocab.length);
});

test('reports a failed request, an HTML page or an empty table as an error, and can retry', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const get = vi.spyOn(api, 'get').mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ data: '<!doctype html>' }).mockResolvedValueOnce({ data: [] }).mockResolvedValueOnce({ data: UNITS });
  const c = useContentStore();
  for (const want of ['error', 'error', 'error', 'ready']) { await c.load(); expect(c.status).toBe(want); }
  expect(get).toHaveBeenCalledTimes(4);
});
