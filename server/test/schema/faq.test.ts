import { describe, it, expect } from 'vitest';
import { faqItemSchema } from '../../../shared/schema.js';

describe('faqItemSchema', () => {
  it('accepts a valid FAQ item', () => {
    const result = faqItemSchema.safeParse({
      question: 'KDV oranı kaçtır?',
      answer: 'Türkiye genel uygulama KDV oranı %20dir.',
    });
    expect(result.success).toBe(true);
  });

  it('rejects empty question or answer', () => {
    expect(faqItemSchema.safeParse({ question: '', answer: 'x' }).success).toBe(false);
    expect(faqItemSchema.safeParse({ question: 'x', answer: '' }).success).toBe(false);
  });

  it('rejects over-limit content', () => {
    expect(faqItemSchema.safeParse({ question: 'q'.repeat(501), answer: 'a' }).success).toBe(false);
    expect(faqItemSchema.safeParse({ question: 'q', answer: 'a'.repeat(2001) }).success).toBe(
      false,
    );
  });
});
