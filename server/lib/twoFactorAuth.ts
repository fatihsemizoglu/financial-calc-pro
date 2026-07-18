import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import crypto from 'crypto';
import { getSupabase } from '../database';
import { logger } from './logger';

const ISSUER = 'FinancialCalcPro';

export function generateTOTPSecret(): string {
  return speakeasy.generateSecret({ length: 20 }).base32;
}

export async function generateQRCodeURI(secret: string, username: string): Promise<string> {
  const serviceName = process.env.SITE_NAME || ISSUER;
  const otpauth = speakeasy.otpauthURL({
    secret,
    label: username,
    issuer: serviceName,
    encoding: 'base32',
  });
  return QRCode.toDataURL(otpauth);
}

export function verifyTOTPCode(token: string, secret: string): boolean {
  try {
    return speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
      window: 1,
    });
  } catch {
    return false;
  }
}

function generateBackupCodes(): string[] {
  const codes: string[] = [];
  for (let i = 0; i < 8; i++) {
    codes.push(crypto.randomBytes(4).toString('hex').toUpperCase());
  }
  return codes;
}

export async function setup2FA(userId: string, username: string) {
  const secret = generateTOTPSecret();
  const backupCodes = generateBackupCodes();
  const qrCode = await generateQRCodeURI(secret, username);

  const sb = getSupabase();
  const { error } = await sb
    .from('users')
    .update({
      two_factor_secret: secret,
      two_factor_backup_codes: JSON.stringify(backupCodes),
      two_factor_enabled: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  if (error) {
    logger.error('[2FA] Setup error:', { error: error.message, userId });
    throw new Error('Failed to setup 2FA');
  }

  return { secret, qrCode, backupCodes };
}

export async function enable2FA(userId: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb
    .from('users')
    .update({
      two_factor_enabled: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  if (error) {
    logger.error('[2FA] Enable error:', { error: error.message, userId });
    throw new Error('Failed to enable 2FA');
  }
}

export async function disable2FA(userId: string): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb
    .from('users')
    .update({
      two_factor_secret: null,
      two_factor_backup_codes: null,
      two_factor_enabled: false,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  if (error) {
    logger.error('[2FA] Disable error:', { error: error.message, userId });
    throw new Error('Failed to disable 2FA');
  }
}

export async function is2FAEnabled(userId: string): Promise<boolean> {
  try {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('users')
      .select('two_factor_enabled')
      .eq('id', userId)
      .single();

    if (error || !data) return false;
    return !!data.two_factor_enabled;
  } catch {
    return false;
  }
}

export async function getUser2FASecret(userId: string): Promise<string | null> {
  try {
    const sb = getSupabase();
    const { data, error } = await sb
      .from('users')
      .select('two_factor_secret')
      .eq('id', userId)
      .single();

    if (error || !data) return null;
    return data.two_factor_secret as string | null;
  } catch {
    return null;
  }
}

export async function verify2FACode(userId: string, token: string): Promise<boolean> {
  const secret = await getUser2FASecret(userId);
  if (!secret) return false;
  return verifyTOTPCode(token, secret);
}
