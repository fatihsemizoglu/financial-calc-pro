/**
 * URL Paylaşma yardımcıları.
 *
 * Hesap durumunu (form girdileri + sonuçlar) kompakt şekilde URL'e kodlar ve
 * URL'den geri okur. `?d=` parametresi kullanılır: base64url + LZ-string benzeri
 * basit sıkıştırma (DecompressionStream yerine tarayıcı-uyumlu basit yaklaşım).
 */

/**
 * Kodlamadan önce UTF-8 baytlarına çevirip base64url üretir.
 * LZ-string benzeri bir sıkıştırma yerine basit, deterministik encodig tercih
 * edildi; kısa form durumları için yeterlidir.
 */
function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  const b64 = btoa(binary);
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(input: string): string {
  let b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const binary = atob(b64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export interface ShareableState {
  v: number; // version
  fields?: Record<string, string>;
  results?: Record<string, number | string>;
}

/** Hesap durumunu URL parametre stringine kodlar ('' dönebilir). */
export function encodeShareState(state: ShareableState): string {
  try {
    return toBase64Url(JSON.stringify(state));
  } catch {
    return '';
  }
}

/** `?d=` değerinden hesap durumunu çözer; geçersizse null döner. */
export function decodeShareState(encoded: string): ShareableState | null {
  try {
    const parsed = JSON.parse(fromBase64Url(encoded)) as ShareableState;
    if (!parsed || typeof parsed !== 'object' || parsed.v !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Verilen durumu içeren paylaşım URL'ini üretir (== slug sayfası + d). */
export function buildShareUrl(basePath: string, state: ShareableState): string {
  const encoded = encodeShareState(state);
  const url = `${window.location.origin}${basePath.startsWith('/') ? basePath : `/${basePath}`}`;
  return encoded ? `${url}?d=${encoded}` : url;
}

/** Geçerli sayfanın `?d=` parametresinden durumu okur. */
export function readShareStateFromUrl(): ShareableState | null {
  const params = new URLSearchParams(window.location.search);
  const d = params.get('d');
  return d ? decodeShareState(d) : null;
}
