import { useEffect } from 'react';
import { useLocation } from 'wouter';

interface DeepLinkConfig {
  scheme?: string;
  paths?: Record<string, string>;
}

export function useDeepLinking(config: DeepLinkConfig = {}) {
  const [, navigate] = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleDeepLink = (url: string) => {
      try {
        const parsed = new URL(url);
        let path = parsed.pathname;

        if (config.paths) {
          for (const [pattern, replacement] of Object.entries(config.paths)) {
            const regex = new RegExp(pattern);
            if (regex.test(path)) {
              path = path.replace(regex, replacement);
              break;
            }
          }
        }

        navigate(path);
      } catch {
        // Ignore invalid deep-link URLs.
      }
    };

    const handleUrlChange = () => {
      handleDeepLink(window.location.href);
    };

    window.addEventListener('popstate', handleUrlChange);

    return () => window.removeEventListener('popstate', handleUrlChange);
  }, [navigate, config]);
}
