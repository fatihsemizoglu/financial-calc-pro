import type { ScenarioSnapshot } from '@/pages/calculation-detail/ScenarioCompare';

const SHARE_PARAM = 'sc';

/**
 * Encode scenarios into a compact, URL-safe string.
 * Format: base64url(JSON) — keeps the URL short and safe.
 */
export function encodeScenarios(scenarios: ScenarioSnapshot[]): string {
  const json = JSON.stringify(
    scenarios.map((s) => ({
      l: s.label,
      r: s.results,
    })),
  );
  return btoa(unescape(encodeURIComponent(json)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** Decode scenarios from a URL-safe base64 string. Returns [] on failure. */
export function decodeScenarios(encoded: string): ScenarioSnapshot[] {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(escape(atob(padded)));
    const parsed = JSON.parse(json) as Array<{ l: string; r: Record<string, number | string> }>;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((s, i) => ({
      id: `shared-${i}-${Date.now()}`,
      label: s.l,
      results: s.r,
      timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    }));
  } catch {
    return [];
  }
}

/** Read scenarios from the current URL search params. */
export function readScenariosFromUrl(search: string = window.location.search): ScenarioSnapshot[] {
  const params = new URLSearchParams(search);
  const raw = params.get(SHARE_PARAM);
  if (!raw) return [];
  return decodeScenarios(raw);
}

/** Build a shareable URL containing the encoded scenarios. */
export function buildShareUrl(
  scenarios: ScenarioSnapshot[],
  origin: string = window.location.origin + window.location.pathname,
): string {
  const encoded = encodeScenarios(scenarios);
  if (!encoded) return origin;
  const url = new URL(origin);
  url.searchParams.set(SHARE_PARAM, encoded);
  return url.toString();
}

/** Copy a share URL to clipboard. Returns true on success. */
export async function copyShareUrl(scenarios: ScenarioSnapshot[]): Promise<boolean> {
  const url = buildShareUrl(scenarios);
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}
