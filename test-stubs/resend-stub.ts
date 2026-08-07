/**
 * Vitest stub for the real `resend` SDK (installed dependency).
 * The alias in vitest.config.ts swaps the real SDK for this stub so unit
 * tests never make network calls to the Resend API.
 */
class Resend {
  constructor(_apiKey?: string) {}
  emails = {
    send: async (_payload: any) => ({ id: 'mock-email-id' }),
  };
}
export { Resend };
export default { Resend };
