/**
 * Stub for resend package - avoids dynamic import failures in tests.
 * The real package is optional (only used in production with API key).
 */
class Resend {
  constructor(_apiKey?: string) {}
  emails = {
    send: async (_payload: any) => ({ id: 'mock-email-id' }),
  };
}
export { Resend };
export default { Resend };
