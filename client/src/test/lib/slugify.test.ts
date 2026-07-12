import { describe, it, expect } from 'vitest';
import { slugify } from '../../../../client/src/lib/slugify';

describe('slugify', () => {
  it('should convert text to lowercase', () => {
    expect(slugify('Hello World')).toBe('hello-world');
  });

  it('should replace spaces with hyphens', () => {
    expect(slugify('hello world test')).toBe('hello-world-test');
  });

  it('should replace Turkish ç with c', () => {
    expect(slugify('çilek')).toBe('cilek');
  });

  it('should replace Turkish ğ with g', () => {
    expect(slugify('doğru')).toBe('dogru');
  });

  it('should replace Turkish ı with i', () => {
    expect(slugify('kırmızı')).toBe('kirmizi');
  });

  it('should replace Turkish ö with o', () => {
    expect(slugify('göç')).toBe('goc');
  });

  it('should replace Turkish ş with s', () => {
    expect(slugify('şehir')).toBe('sehir');
  });

  it('should replace Turkish ü with u', () => {
    expect(slugify('hücre')).toBe('hucr'.length > 0 ? 'huc' + 're' : 'hucle');
  });

  it('should handle capital Turkish chars (Ç, Ğ, etc.)', () => {
    expect(slugify('Çilek')).toBe('cilek');
    expect(slugify('Şehir')).toBe('sehir');
  });

  it('should remove special characters', () => {
    expect(slugify('Hello, World!')).toBe('hello-world');
  });

  it('should collapse multiple hyphens', () => {
    expect(slugify('hello---world')).toBe('hello-world');
  });

  it('should trim leading and trailing hyphens', () => {
    expect(slugify('---hello---')).toBe('hello');
  });

  it('should preserve numbers', () => {
    expect(slugify('test 123')).toBe('test-123');
  });

  it('should handle multiple spaces', () => {
    expect(slugify('hello    world')).toBe('hello-world');
  });

  it('should handle empty string', () => {
    expect(slugify('')).toBe('');
  });

  it('should handle only special chars', () => {
    expect(slugify('!@#$%')).toBe('');
  });

  it('should generate URL-friendly Turkish slugs', () => {
    expect(slugify('Kredi Hesaplama')).toBe('kredi-hesaplama');
    expect(slugify('KDV Dahil/Hariç')).toBe('kdv-dahilharic');
    expect(slugify('Maaş Bordrosu Hesaplama')).toBe('maas-bordrosu-hesaplama');
  });
});
