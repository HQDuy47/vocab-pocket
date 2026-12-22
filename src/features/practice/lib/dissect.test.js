import { describe, it, expect } from 'vitest';
import { segments, cuts } from './dissect.js';
import { UNITS } from '../../../../mock/units.js';

describe('segments', () => {
  it('drops the combining vowel before a vowel', () => {
    expect(segments('gastralgia', ['gastr/o', '-algia']).map(s => s.text)).toEqual(['gastr', 'algia']);
    expect(segments('costotomy', ['cost/o', '-otomy']).map(s => s.text)).toEqual(['cost', 'otomy']);
  });
  it('keeps it before a consonant, and handles prefixes', () => {
    expect(segments('arthroscopy', ['arthr/o', '-scopy']).map(s => s.text)).toEqual(['arthro', 'scopy']);
    expect(segments('hyperglycemia', ['hyper-', 'glyc/o', '-emia']).map(s => s.kind)).toEqual(['pre', 'root', 'suf']);
  });
  it('returns null when the parts do not spell the word', () => {
    expect(segments('arthroscopy', ['oste/o', '-scopy'])).toBeNull();
  });
  it('resolves every word-building item in the data', () => {
    const bad = UNITS.flatMap(u => u.build).filter(([t, p]) => !segments(t, p)).map(b => b[0]);
    expect(bad).toEqual([]);
  });
});

describe('cuts', () => {
  it('accepts a cut on either side of the combining vowel', () => {
    expect(cuts(segments('osteoarthropathy', ['oste/o', 'arthr/o', '-pathy']))).toEqual([[5, 4], [11, 10]]);
    expect(cuts(segments('gastralgia', ['gastr/o', '-algia']))).toEqual([[5]]);
  });
});
