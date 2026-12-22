import { describe, it, expect } from 'vitest';
import { splitOk, toQuestion } from './questions.js';
import { UNITS } from '../../../../mock/units.js';

describe('splitOk', () => {
  it('accepts the combining vowel written or omitted', () => {
    expect(splitOk('arthr/o/scopy', 'arthr/o/scopy')).toBe(true);
    expect(splitOk('arthr/scopy', 'arthr/o/scopy')).toBe(true);
    expect(splitOk('Arthro/-scopy', 'arthr/o/scopy')).toBe(true);
  });
  it('rejects a wrong split', () => {
    expect(splitOk('arth/roscopy', 'arthr/o/scopy')).toBe(false);
    expect(splitOk('arthroscopy', 'arthr/o/scopy')).toBe(false);
  });
});

describe('toQuestion', () => {
  it('builds every exercise item in the data without throwing', () => {
    for (const u of UNITS) for (const e of u.ex) if (e.type !== 'match') for (const it of e.items) {
      const q = toQuestion(e.type, it);
      if (q.kind === 'choice') expect(q.opts[q.a]).toBeDefined();
    }
  });
  it('fill accepts any listed answer, case-insensitive', () => {
    const q = toQuestion('fill', ['study of blood → ___', ['hematology', 'haematology'], 'hemat/o', '']);
    expect(q.check('Haematology')).toBe(true);
    expect(q.check('hepatology')).toBe(false);
  });
  it('err marks the underlined parts', () => {
    const q = toQuestion('err', ['The {A:bones} {B:supports} it.', 1, 'support', 'x']);
    expect(q.opts).toEqual(['bones', 'supports']);
    expect(q.html).toContain('<u>supports</u><sup>B</sup>');
  });
});
