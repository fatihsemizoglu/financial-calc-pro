/**
 * Unit Tests for the shared formula engine
 */
import { describe, it, expect } from 'vitest';
import { safeEval, parseFields, parseFormula, evaluateFormulas } from './formulaEngine';

describe('formulaEngine.safeEval', () => {
  it('evaluates basic arithmetic with correct precedence', () => {
    expect(safeEval('2 + 3 * 4')).toBe(14);
    expect(safeEval('(2 + 3) * 4')).toBe(20);
    expect(safeEval('10 / 4')).toBe(2.5);
    expect(safeEval('7 - 2 - 1')).toBe(4);
  });

  it('handles unary minus and decimals', () => {
    expect(safeEval('-5 + 3')).toBe(-2);
    expect(safeEval('1.5 * 2')).toBe(3);
    expect(safeEval('(-3) * 2')).toBe(-6);
  });

  it('strips non-numeric characters from input', () => {
    expect(safeEval('(100+200)*1.05;')).toBe(315);
  });

  it('throws on invalid / empty expressions', () => {
    expect(() => safeEval('')).toThrow();
    expect(() => safeEval('abc')).toThrow();
    expect(() => safeEval('(1+2')).toThrow();
    expect(() => safeEval('1+2)')).toThrow();
    expect(() => safeEval('1..2')).toThrow();
  });

  it('never executes code (no eval/Function)', () => {
    // String with dangerous payload should be stripped to nothing → throw
    expect(() => safeEval('(1); globalThis.pwned = true')).toThrow();
    expect((globalThis as Record<string, unknown>)['pwned']).toBeUndefined();
  });
});

describe('formulaEngine.parseFields', () => {
  it('parses JSON string arrays', () => {
    const fields = parseFields('[{"name":"anaPara","label":"Ana Para","type":"number"}]');
    expect(fields).toHaveLength(1);
    expect(fields[0]?.name).toBe('anaPara');
  });

  it('returns [] for empty/invalid input', () => {
    expect(parseFields('')).toEqual([]);
    expect(parseFields('[]')).toEqual([]);
    expect(parseFields('not-json')).toEqual([]);
    expect(parseFields(null)).toEqual([]);
  });

  it('passes through arrays', () => {
    const arr = [{ name: 'a', label: 'A', type: 'number' }];
    expect(parseFields(arr)).toEqual(arr);
  });
});

describe('formulaEngine.parseFormula', () => {
  it('parses formula JSON', () => {
    expect(parseFormula('{"sonuc":"({anaPara}*0.1)"}')).toEqual({ sonuc: '({anaPara}*0.1)' });
  });

  it('returns {} for empty/invalid input', () => {
    expect(parseFormula(null)).toEqual({});
    expect(parseFormula('')).toEqual({});
    expect(parseFormula('{}')).toEqual({});
    expect(parseFormula('not-json')).toEqual({});
  });
});

describe('formulaEngine.evaluateFormulas', () => {
  it('substitutes placeholders and evaluates', () => {
    const result = evaluateFormulas(
      { toplam: '{anaPara} * (1 + {oran}/100)' },
      { anaPara: '1000', oran: '10' },
    );
    expect(result['toplam']).toBe(1100);
  });

  it('returns "Hata" for invalid formulas', () => {
    const result = evaluateFormulas({ toplam: '{anaPara} +' }, { anaPara: '1000' });
    expect(result['toplam']).toBe('Hata');
  });

  it('treats regex characters in field names as literals', () => {
    const result = evaluateFormulas(
      { vergi: '{oran+} * {matrah}' },
      { 'oran+': '0.2', matrah: '1000' },
    );
    expect(result['vergi']).toBe(200);
  });

  it('does not expand $ replacement patterns inside values', () => {
    const result = evaluateFormulas({ sonuc: '{a}+10' }, { a: "2$'" });
    expect(result['sonuc']).toBe(12);
  });

  it('returns "Hata" when the result is not finite', () => {
    const result = evaluateFormulas({ sonuc: '{pay} / {payda}' }, { pay: '1', payda: '0' });
    expect(result['sonuc']).toBe('Hata');
  });
});
