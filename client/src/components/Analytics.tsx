import { useEffect } from 'react';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

const GA_ID = import.meta.env.VITE_GA_ID as string | undefined;

export function Analytics() {
  useEffect(() => {
    if (!GA_ID) return;

    // Load gtag script
    const script = document.createElement('script');
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    script.async = true;
    document.head.appendChild(script);

    // Initialize dataLayer and gtag
    window.dataLayer = window.dataLayer || [];
    function gtag(...args: unknown[]) {
      window.dataLayer.push(args);
    }
    gtag('js', new Date());
    gtag('config', GA_ID, {
      send_page_view: true,
      cookie_domain: window.location.hostname,
    });

    // Expose gtag globally
    window.gtag = gtag;

    return () => {
      // Cleanup on unmount
      document.head.removeChild(script);
      (window as any).gtag = undefined;
    };
  }, []);

  return null;
}
