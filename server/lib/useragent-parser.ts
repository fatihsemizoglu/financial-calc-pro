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
  if (/mobile|iphone|ipod|android.*mobile|windows phone/i.test(ua)) {
    device = 'Mobile';
  } else if (/tablet|ipad|android(?!.*mobile)/i.test(ua)) {
    device = 'Tablet';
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
  } else if (ua.includes('macintosh') || ua.includes('mac os x')) {
    os = 'macOS';
  } else if (ua.includes('android')) {
    os = 'Android';
  } else if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) {
    os = 'iOS';
  } else if (ua.includes('linux')) {
    os = 'Linux';
  } else if (ua.includes('chrome os')) {
    os = 'Chrome OS';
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
