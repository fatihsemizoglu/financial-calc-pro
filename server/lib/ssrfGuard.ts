/**
 * SSRF Guard — Server-Side Request Forgery protection
 *
 * Blocks requests to private/reserved IP ranges before making outbound calls:
 *  - RFC1918 private (10/8, 172.16/12, 192.168/16)
 *  - Loopback (127/8, ::1)
 *  - Link-local (169.254/16, fe80::/10)
 *  - CGNAT (100.64/10)
 *  - Unrouted/benchmarking (0/8, 192.0.2/24, 198.51.100/24, 203.0.113/24)
 *  - IPv6 ULA (fc00::/7)
 *  - IPv4-mapped IPv6
 *
 * Also performs DNS rebinding detection: resolves the hostname and verifies
 * that ALL resolved addresses are public before allowing the request.
 */

import { lookup as dnsLookup, promises as dnsPromises } from 'dns';
import * as net from 'net';

const PRIVATE_IPV4_CIDRS: Array<{ base: number; mask: number }> = [
  { base: ipToInt('0.0.0.0'), mask: ipToInt('255.0.0.0') }, // 0/8
  { base: ipToInt('10.0.0.0'), mask: ipToInt('255.0.0.0') }, // 10/8
  { base: ipToInt('100.64.0.0'), mask: ipToInt('255.192.0.0') }, // 100.64/10 CGNAT
  { base: ipToInt('127.0.0.0'), mask: ipToInt('255.0.0.0') }, // 127/8 loopback
  { base: ipToInt('169.254.0.0'), mask: ipToInt('255.255.0.0') }, // 169.254/16 link-local
  { base: ipToInt('172.16.0.0'), mask: ipToInt('255.240.0.0') }, // 172.16/12
  { base: ipToInt('192.0.2.0'), mask: ipToInt('255.255.255.0') }, // 192.0.2/24 TEST-NET-1
  { base: ipToInt('192.168.0.0'), mask: ipToInt('255.255.0.0') }, // 192.168/16
  { base: ipToInt('198.18.0.0'), mask: ipToInt('255.254.0.0') }, // 198.18/15 benchmark
  { base: ipToInt('198.51.100.0'), mask: ipToInt('255.255.255.0') }, // 198.51.100/24 TEST-NET-2
  { base: ipToInt('203.0.113.0'), mask: ipToInt('255.255.255.0') }, // 203.0.113/24 TEST-NET-3
  { base: ipToInt('224.0.0.0'), mask: ipToInt('240.0.0.0') }, // 224/4 multicast
  { base: ipToInt('240.0.0.0'), mask: ipToInt('240.0.0.0') }, // 240/4 reserved
];

function ipToInt(ip: string): number {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => p === undefined || isNaN(p) || p < 0 || p > 255)) {
    return 0;
  }
  const p0 = parts[0] ?? 0;
  const p1 = parts[1] ?? 0;
  const p2 = parts[2] ?? 0;
  const p3 = parts[3] ?? 0;
  return ((p0 << 24) + (p1 << 16) + (p2 << 8) + p3) >>> 0;
}

function isPrivateIPv4(ip: string): boolean {
  const ipInt = ipToInt(ip);
  return PRIVATE_IPV4_CIDRS.some(({ base, mask }) => (ipInt & mask) === (base & mask));
}

function isPrivateIPv6(ip: string): boolean {
  const lower = ip.toLowerCase();
  // Loopback
  if (lower === '::1') return true;
  // Link-local fe80::/10
  if (
    lower.startsWith('fe8') ||
    lower.startsWith('fe9') ||
    lower.startsWith('fea') ||
    lower.startsWith('feb')
  ) {
    return true;
  }
  // Unique local fc00::/7
  if (lower.startsWith('fc') || lower.startsWith('fd')) return true;
  // IPv4-mapped IPv6 ::ffff:a.b.c.d
  const v4MappedMatch = lower.match(/::ffff:([0-9.]+)$/);
  if (v4MappedMatch && v4MappedMatch[1]) {
    return isPrivateIPv4(v4MappedMatch[1]);
  }
  // IPv4-compatible ::a.b.c.d
  const v4CompatMatch = lower.match(/^::([0-9.]+)$/);
  if (v4CompatMatch && v4CompatMatch[1]) {
    return isPrivateIPv4(v4CompatMatch[1]);
  }
  // Multicast ff00::/8
  if (lower.startsWith('ff')) return true;
  // Unspecified
  if (lower === '::') return true;
  return false;
}

export function isPrivateIP(ip: string): boolean {
  if (net.isIPv4(ip)) return isPrivateIPv4(ip);
  if (net.isIPv6(ip)) return isPrivateIPv6(ip);
  return false;
}

/**
 * Resolve a hostname and check all resolved addresses.
 * Returns true if ALL addresses are public (safe to fetch).
 * Returns false if ANY address is private/blocked (SSRF attempt).
 */
export async function isHostSafe(hostname: string): Promise<boolean> {
  // If it's already an IP literal, check directly
  if (net.isIP(hostname)) {
    return !isPrivateIP(hostname);
  }

  try {
    const records = await dnsPromises.lookup(hostname, { all: true });
    if (records.length === 0) return false;
    return records.every((r) => !isPrivateIP(r.address));
  } catch {
    return false;
  }
}

/**
 * Synchronous host check using dns.lookup (callback-based).
 * Kept for compatibility with code paths that prefer sync-style.
 */
export function isHostSafeSync(hostname: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (net.isIP(hostname)) {
      resolve(!isPrivateIP(hostname));
      return;
    }
    dnsLookup(hostname, { all: true }, (err, addresses) => {
      if (err || !addresses || addresses.length === 0) {
        resolve(false);
        return;
      }
      resolve(addresses.every((r) => !isPrivateIP(r.address)));
    });
  });
}

/**
 * Validate a URL is safe for server-side fetching.
 * Checks: protocol, hostname safety, and DNS rebinding.
 * Throws Error if the URL is unsafe.
 */
export async function assertSafeUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL');
  }

  // Only allow http/https
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Blocked protocol: ${parsed.protocol}`);
  }

  // Block userinfo (credentials in URL) — common SSRF vector
  if (parsed.username || parsed.password) {
    throw new Error('URL credentials are not allowed');
  }

  const hostname = parsed.hostname;

  // DNS rebinding check: resolve and verify all addresses are public
  const safe = await isHostSafe(hostname);
  if (!safe) {
    throw new Error(`Blocked host (SSRF guard): ${hostname}`);
  }

  return parsed;
}

/**
 * Safe fetch wrapper that validates the URL before making the request.
 * Use this instead of global fetch() for any user-influenced URL.
 */
export async function safeFetch(rawUrl: string, init?: RequestInit): Promise<Response> {
  await assertSafeUrl(rawUrl);
  return fetch(rawUrl, init);
}
