/**
 * User-Agent Parser Utility
 * Extracts device type, browser, and OS from user-agent strings
 */

interface ParsedUA {
  device: string;
  browser: string;
  os: string;
}

export function parseUserAgent(userAgent: string): ParsedUA {
  if (!userAgent) {
    return { device: 'Unknown', browser: 'Unknown', os: 'Unknown' };
  }

  const ua = userAgent.toLowerCase();

  // Parse device type
  let device = 'Desktop';
  if (/tablet|ipad|android(?!.*mobile)/i.test(ua)) {
    // Tablet check FIRST: iPad UAs embed the "Mobile/…" token (e.g. "iPad;
    // CPU OS 16_6 … Mobile/15E148"), so the mobile regex below must never
    // run before this one or every iPad would be misclassified as Mobile.
    device = 'Tablet';
  } else if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(ua)) {
    device = 'Mobile';
  }

  // Parse browser
  let browser = 'Other';
  if (ua.includes('chrome') && !ua.includes('edg') && !ua.includes('opr')) {
    browser = 'Chrome';
  } else if (ua.includes('safari') && !ua.includes('chrome')) {
    browser = 'Safari';
  } else if (ua.includes('firefox')) {
    browser = 'Firefox';
  } else if (ua.includes('edg')) {
    browser = 'Edge';
  } else if (ua.includes('opr') || ua.includes('opera')) {
    browser = 'Opera';
  } else if (ua.includes('msie') || ua.includes('trident')) {
    browser = 'Internet Explorer';
  } else if (ua.includes('samsungbrowser')) {
    browser = 'Samsung Internet';
  }

  // Parse operating system
  let os = 'Other';
  if (ua.includes('windows')) {
    os = 'Windows';
  } else if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) {
    // iOS check FIRST: iPhone/iPad/iPod UAs embed "like Mac OS X" (e.g.
    // "CPU iPhone OS 17_0 like Mac OS X"), so the macOS check below must
    // never run before this one or every iOS device would be misclassified
    // as macOS.
    os = 'iOS';
  } else if (ua.includes('android')) {
    os = 'Android';
  } else if (ua.includes('macintosh') || ua.includes('mac os x')) {
    os = 'macOS';
  } else if (ua.includes('cros') || ua.includes('chrome os')) {
    // Chrome OS check BEFORE Linux: real Chrome OS UAs use the "CrOS" token
    // (e.g. "X11; CrOS x86_64 …"), not the words "chrome os" — the old
    // check never matched and every Chromebook was classified as "Other".
    // Ordering before Linux keeps any future "linux"-bearing variant correct.
    os = 'Chrome OS';
  } else if (ua.includes('linux')) {
    os = 'Linux';
  }

  return { device, browser, os };
}

/**
 * Extract search term from referrer URL
 */
export function extractSearchTerm(referrer: string): string | null {
  if (!referrer) return null;

  try {
    const url = new URL(referrer);

    // Google
    if (url.hostname.includes('google.')) {
      return url.searchParams.get('q');
    }

    // Bing
    if (url.hostname.includes('bing.com')) {
      return url.searchParams.get('q');
    }

    // Yahoo
    if (url.hostname.includes('yahoo.com')) {
      return url.searchParams.get('p');
    }

    // Yandex
    if (url.hostname.includes('yandex.')) {
      return url.searchParams.get('text');
    }

    // DuckDuckGo
    if (url.hostname.includes('duckduckgo.com')) {
      return url.searchParams.get('q');
    }

    // Baidu
    if (url.hostname.includes('baidu.com')) {
      return url.searchParams.get('wd');
    }

    return null;
  } catch {
    return null;
  }
}
