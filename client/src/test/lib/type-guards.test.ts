import { describe, it, expect } from 'vitest';
import {
  isString,
  isNumber,
  isInteger,
  isPositiveNumber,
  isEmail,
  isUrl,
  isDate,
  isSlug,
  isHexColor,
  isUser,
  isCategory,
  isCalculation,
  isBlogPost,
  isComment,
  isFeedback,
  isImageMimeType,
  isMedia,
  isUserArray,
  isCategoryArray,
} from '../../lib/type-guards';

describe('type-guards - primitive', () => {
  it('isString: should identify strings', () => {
    expect(isString('hello')).toBe(true);
    expect(isString(123)).toBe(false);
    expect(isString(null)).toBe(false);
    expect(isString(undefined)).toBe(false);
  });

  it('isNumber: should identify numbers', () => {
    expect(isNumber(42)).toBe(true);
    expect(isNumber(3.14)).toBe(true);
    expect(isNumber('42')).toBe(false);
    expect(isNumber(NaN)).toBe(false);
  });

  it('isInteger: should reject non-integers', () => {
    expect(isInteger(42)).toBe(true);
    expect(isInteger(-5)).toBe(true);
    expect(isInteger(3.14)).toBe(false);
    expect(isInteger('42')).toBe(false);
    expect(isInteger(NaN)).toBe(false);
  });

  it('isPositiveNumber: should reject negative and zero', () => {
    expect(isPositiveNumber(1)).toBe(true);
    expect(isPositiveNumber(0)).toBe(false);
    expect(isPositiveNumber(-1)).toBe(false);
    expect(isPositiveNumber('1')).toBe(false);
  });
});

describe('type-guards - format', () => {
  it('isEmail: should validate email format', () => {
    expect(isEmail('test@example.com')).toBe(true);
    expect(isEmail('user.name+tag@domain.co.uk')).toBe(true);
    expect(isEmail('not-an-email')).toBe(false);
    expect(isEmail('missing@domain')).toBe(false);
    expect(isEmail('')).toBe(false);
  });

  it('isUrl: should validate URLs', () => {
    expect(isUrl('https://example.com')).toBe(true);
    expect(isUrl('http://localhost:3000/path')).toBe(true);
    expect(isUrl('not-a-url')).toBe(false);
    expect(isUrl('ftp://files.example.com')).toBe(true);
  });

  it('isSlug: should validate slug format', () => {
    expect(isSlug('hello-world')).toBe(true);
    expect(isSlug('test123')).toBe(true);
    expect(isSlug('Hello-World')).toBe(false); // uppercase
    expect(isSlug('hello world')).toBe(false); // space
    expect(isSlug('-leading')).toBe(false); // leading dash
  });

  it('isHexColor: should validate hex colors', () => {
    expect(isHexColor('#fff')).toBe(true);
    expect(isHexColor('#FFFFFF')).toBe(true);
    expect(isHexColor('#aabbcc')).toBe(true);
    expect(isHexColor('red')).toBe(false);
    expect(isHexColor('#xyz')).toBe(false);
  });

  it('isImageMimeType: should validate MIME types', () => {
    expect(isImageMimeType('image/jpeg')).toBe(true);
    expect(isImageMimeType('image/png')).toBe(true);
    expect(isImageMimeType('image/webp')).toBe(true);
    expect(isImageMimeType('application/pdf')).toBe(false);
  });
});

describe('type-guards - entities', () => {
  it('isUser: should validate user object with required fields', () => {
    expect(
      isUser({
        id: 'u-1',
        username: 'admin',
        password: 'p',
        email: null,
        role: null,
      }),
    ).toBe(true);
    expect(
      isUser({
        id: 'u-1',
        username: 'admin',
        password: 'p',
        email: 'a@b.com',
        role: 'admin',
      }),
    ).toBe(true);
  });

  it('isUser: should reject invalid user', () => {
    expect(isUser(null)).toBe(false);
    expect(isUser('string')).toBe(false);
    expect(isUser({ id: 'u' })).toBe(false); // missing username, password
    expect(isUser({ id: 123, username: 'a', password: 'p' })).toBe(false); // id not string
    expect(
      isUser({ id: 'u', username: 'a', password: 'p', email: 'not-email' }),
    ).toBe(false);
  });

  it('isCategory: should validate category with required fields', () => {
    expect(
      isCategory({
        id: 'c-1',
        name: 'Kredi',
        slug: 'kredi-hesaplama',
        description: null,
        icon: null,
      }),
    ).toBe(true);
    expect(
      isCategory({
        id: 'c-1',
        name: 'Kredi',
        slug: 'kredi-hesaplama',
        description: 'Kredi açıklaması',
        icon: 'credit-card',
      }),
    ).toBe(true);
  });

  it('isCategory: should reject invalid category', () => {
    expect(isCategory(null)).toBe(false);
    expect(isCategory({ id: 'c', name: 'a' })).toBe(false); // missing slug
    expect(isCategory({ id: 'c', name: 'a', slug: 'Invalid' })).toBe(false); // uppercase slug
    expect(
      isCategory({
        id: 'c',
        name: 'a',
        slug: 'a',
        description: 123, // not string
        icon: null,
      }),
    ).toBe(false);
  });

  it('isCalculation: should validate calculation with required fields', () => {
    expect(
      isCalculation({
        id: 'c-1',
        categoryId: 'cat-1',
        title: 'Kredi Hesaplama',
        slug: 'kredi-hesaplama',
        description: null,
        formula: null,
        fields: null,
        badge: null,
      }),
    ).toBe(true);
    expect(
      isCalculation({
        id: 'c-1',
        categoryId: 'cat-1',
        title: 'Kredi',
        slug: 'kredi-hesaplama',
        description: 'Açıklama',
        formula: 'a + b',
        fields: '[]',
        badge: 'popular',
      }),
    ).toBe(true);
  });

  it('isCalculation: should reject invalid calculation', () => {
    expect(isCalculation(null)).toBe(false);
    expect(isCalculation({ id: 'c', title: 'a', slug: 'a' })).toBe(false); // missing categoryId
    expect(
      isCalculation({
        id: 'c-1',
        categoryId: 'cat-1',
        title: 'Kredi',
        slug: 'kredi',
        description: null,
        formula: null,
        fields: null,
        badge: 'invalid-badge', // not in the enum
      }),
    ).toBe(false);
  });

  it('isBlogPost: should validate blog post with required fields', () => {
    expect(
      isBlogPost({
        id: 'b-1',
        title: 'Kredi Rehberi',
        slug: 'kredi-rehberi',
        content: 'İçerik metni',
        excerpt: null,
        featuredImage: null,
        badge: null,
      }),
    ).toBe(true);
    expect(
      isBlogPost({
        id: 'b-1',
        title: 'Kredi',
        slug: 'kredi-rehberi',
        content: 'İçerik',
        excerpt: 'Özet',
        featuredImage: 'https://example.com/img.jpg',
        badge: 'new',
      }),
    ).toBe(true);
  });

  it('isBlogPost: should reject invalid blog post', () => {
    expect(isBlogPost(null)).toBe(false);
    expect(
      isBlogPost({
        id: 'b-1',
        title: 'Kredi',
        slug: 'kredi',
        content: 'X',
        excerpt: null,
        featuredImage: 'not-a-url', // invalid URL
        badge: null,
      }),
    ).toBe(false);
  });

  it('isComment: should validate comment with required fields', () => {
    expect(
      isComment({
        id: 'c-1',
        blogPostId: 'b-1',
        authorName: 'Ahmet',
        authorEmail: 'ahmet@test.com',
        content: 'Yorum içeriği',
        approved: null,
      }),
    ).toBe(true);
    expect(
      isComment({
        id: 'c-1',
        blogPostId: 'b-1',
        authorName: 'Ahmet',
        authorEmail: 'a@b.com',
        content: 'X',
        approved: true,
      }),
    ).toBe(true);
  });

  it('isComment: should reject invalid comment', () => {
    expect(isComment(null)).toBe(false);
    expect(
      isComment({
        id: 'c-1',
        blogPostId: 'b-1',
        authorName: 'Ahmet',
        authorEmail: 'not-email', // invalid email
        content: 'X',
        approved: null,
      }),
    ).toBe(false);
    expect(
      isComment({
        id: 'c-1',
        blogPostId: 'b-1',
        authorName: 'Ahmet',
        authorEmail: 'a@b.com',
        content: 'X',
        approved: 'yes', // not boolean
      }),
    ).toBe(false);
  });

  it('isFeedback: should validate feedback', () => {
    expect(
      isFeedback({
        id: 'f-1',
        name: 'A',
        email: 'a@b.com',
        subject: 'S',
        message: 'M',
      }),
    ).toBe(true);
  });

  it('isMedia: should validate media with required fields', () => {
    expect(
      isMedia({
        id: 'm-1',
        filename: 'photo.jpg',
        path: 'uploads/photo.jpg',
        url: 'https://example.com/photo.jpg',
        size: 1024,
        mimetype: 'image/jpeg',
      }),
    ).toBe(true);
  });

  it('isMedia: should reject invalid media', () => {
    expect(isMedia(null)).toBe(false);
    expect(
      isMedia({
        id: 'm-1',
        filename: 'photo.jpg',
        path: 'uploads/photo.jpg',
        url: 'not-a-url', // invalid URL
        size: 1024,
        mimetype: 'image/jpeg',
      }),
    ).toBe(false);
    expect(
      isMedia({
        id: 'm-1',
        filename: 'photo.jpg',
        path: 'uploads/photo.jpg',
        url: 'https://example.com/photo.jpg',
        size: 0, // not positive
        mimetype: 'image/jpeg',
      }),
    ).toBe(false);
    expect(
      isMedia({
        id: 'm-1',
        filename: 'photo.jpg',
        path: 'uploads/photo.jpg',
        url: 'https://example.com/photo.jpg',
        size: -1, // not positive
        mimetype: 'image/jpeg',
      }),
    ).toBe(false);
  });
});

describe('type-guards - arrays', () => {
  it('isUserArray: should validate user array', () => {
    expect(isUserArray([])).toBe(true);
    expect(isUserArray('not array')).toBe(false);
    expect(isUserArray(null)).toBe(false);
  });

  it('isCategoryArray: should validate category array', () => {
    expect(isCategoryArray([])).toBe(true);
    expect(isCategoryArray('not array')).toBe(false);
  });
});
