import { describe, it, expect, beforeEach } from 'vitest';
import { assertResendOk, sendEmail } from '../../lib/email';

describe('assertResendOk', () => {
  it('returns data on success', () => {
    expect(assertResendOk({ data: { id: 'mail_1' }, error: null })).toEqual({ id: 'mail_1' });
  });

  it('returns falsy-but-valid data on success (data: 0 / empty string)', () => {
    expect(assertResendOk({ data: '', error: null })).toBe('');
  });

  it('throws with the API message when resend resolves { data: null, error }', () => {
    // resend v6 SDK resolves with an error field on API failures instead of rejecting
    expect(() => assertResendOk({ data: null, error: { message: 'API key is invalid' } })).toThrow(
      'Resend API error: API key is invalid',
    );
  });

  it('throws on quota / rate-limit style errors too', () => {
    expect(() =>
      assertResendOk({ data: null, error: { message: 'daily_quota_exceeded' } }),
    ).toThrow(/daily_quota_exceeded/);
  });
});

describe('sendEmail without RESEND_API_KEY', () => {
  beforeEach(() => {
    delete process.env.RESEND_API_KEY;
  });

  it('returns null and does not throw when the API key is missing', async () => {
    const result = await sendEmail({ to: 'x@example.com', subject: 's', html: '<p>x</p>' });
    expect(result).toBeNull();
  });
});
