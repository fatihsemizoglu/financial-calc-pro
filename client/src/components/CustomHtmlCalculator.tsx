import { useEffect, useRef, useState, useMemo, useCallback } from 'react';

interface CustomHtmlCalculatorProps {
  customHtml: string;
  id?: string;
}

export function CustomHtmlCalculator({ customHtml, id }: CustomHtmlCalculatorProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [iframeHeight, setIframeHeight] = useState<number>(100);
  const [key, setKey] = useState(0);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    setKey((prev) => prev + 1);
    setIframeHeight(100);
    isInitializedRef.current = false;
  }, [customHtml]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!iframeRef.current) return;
      if (event.source !== iframeRef.current.contentWindow) return;

      if (event.data && typeof event.data === 'object') {
        if (event.data.type === 'resize') {
          const newHeight = event.data.height;
          if (typeof newHeight === 'number' && newHeight > 30 && newHeight < 5000) {
            setIframeHeight(newHeight);
            isInitializedRef.current = true;
          }
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    if (!iframeRef.current) return;

    const iframe = iframeRef.current;
    let animationFrameId: number;

    const updateHeight = () => {
      try {
        if (iframe.contentDocument?.body) {
          const body = iframe.contentDocument.body;
          const html = iframe.contentDocument.documentElement;
          const height = Math.max(
            body.scrollHeight,
            body.offsetHeight,
            html.scrollHeight,
            html.offsetHeight,
          );
          if (height > 30 && height < 5000) {
            setIframeHeight(height);
          }
        }
      } catch {
        // Cross-origin access denied, ignore
      }
    };

    const mutationObserver = new MutationObserver(() => {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = requestAnimationFrame(updateHeight);
    });

    let resizeObserver: ResizeObserver | null = null;

    const checkAndObserve = () => {
      try {
        if (iframe.contentDocument?.body) {
          mutationObserver.observe(iframe.contentDocument.body, {
            childList: true,
            subtree: true,
            attributes: true,
          });

          resizeObserver = new ResizeObserver(() => {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = requestAnimationFrame(updateHeight);
          });
          resizeObserver.observe(iframe.contentDocument.body);

          updateHeight();
        } else {
          animationFrameId = requestAnimationFrame(checkAndObserve);
        }
      } catch {
        // Cross-origin access denied, ignore
      }
    };

    checkAndObserve();

    return () => {
      mutationObserver.disconnect();
      resizeObserver?.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, [key]);

  // Prepare full HTML content
  const fullHtml = useMemo(() => {
    if (!customHtml) return '';

    // Check if it's already a complete HTML document
    const isCompleteDoc =
      customHtml.trim().toLowerCase().startsWith('<!doctype') ||
      customHtml.trim().toLowerCase().startsWith('<html');

    const autoResizeScript = `
  <script>
    (function() {
      function sendHeight() {
        const body = document.body;
        const html = document.documentElement;
        const height = Math.max(
          body.scrollHeight,
          body.offsetHeight,
          html.scrollHeight,
          html.offsetHeight
        );
        if (height > 30 && height < 5000) {
          parent.postMessage({ type: 'resize', height: height }, '*');
        }
      }

      function scheduleSend(delay) {
        setTimeout(sendHeight, delay);
      }

      // Initial load - multiple attempts to catch late-rendering content
      scheduleSend(50);
      scheduleSend(150);
      scheduleSend(300);
      scheduleSend(600);
      scheduleSend(1000);

      if (document.readyState === 'complete') {
        sendHeight();
      } else {
        window.addEventListener('load', function() {
          sendHeight();
          scheduleSend(100);
          scheduleSend(300);
        });
      }

      // MutationObserver for dynamic content changes
      var observer = new MutationObserver(function() {
        sendHeight();
      });
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
      });

      // ResizeObserver for layout changes
      if (typeof ResizeObserver !== 'undefined') {
        var ro = new ResizeObserver(function() {
          sendHeight();
        });
        ro.observe(document.body);
      }

      // User interactions
      var debounceTimer;
      function debouncedSend(delay) {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(sendHeight, delay);
      }
      document.addEventListener('input', function() { debouncedSend(150); });
      document.addEventListener('click', function() { debouncedSend(200); });
      document.addEventListener('change', function() { debouncedSend(100); });
    })();
  </script>`;

    // Always wrap with our styles
    const ourStyles = `
  <style>
    /* Our Calculator Styles - These will override existing styles */
    body {
      margin: 0 !important;
      padding: 4px !important;
      font-family: system-ui, -apple-system, sans-serif !important;
      overflow-x: hidden !important;
    }
    button {
      background: #2563eb !important;
      color: white !important;
      font-weight: 600 !important;
      padding: 10px 20px !important;
      border-radius: 8px !important;
      border: none !important;
      cursor: pointer !important;
      font-size: 14px !important;
      transition: all 0.2s !important;
    }
    button:hover {
      background: #1d4ed8 !important;
      transform: translateY(-1px) !important;
    }
    button:active {
      transform: translateY(0) !important;
    }
    label {
      font-weight: 600 !important;
      color: #0f172a !important;
      display: block !important;
      margin-bottom: 4px !important;
      font-size: 13px !important;
    }
    .result, .sonuc {
      color: #0f172a !important;
      font-weight: 600 !important;
      font-size: 16px !important;
      text-align: left !important;
      background: #f1f5f9 !important;
      border-radius: 8px !important;
      padding: 12px !important;
      margin-top: 8px !important;
    }
    input, select, textarea {
      width: 100% !important;
      padding: 8px 12px !important;
      border: 1px solid #d1d5db !important;
      border-radius: 8px !important;
      font-size: 14px !important;
      margin-bottom: 10px !important;
      transition: border-color 0.2s, box-shadow 0.2s !important;
    }
    input:focus, select:focus, textarea:focus {
      outline: none !important;
      border-color: #2563eb !important;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1) !important;
    }
    table {
      width: 100% !important;
      border-collapse: collapse !important;
      font-size: 13px !important;
    }
    td, th {
      padding: 6px 10px !important;
      border: 1px solid #e2e8f0 !important;
    }
    div, p {
      margin: 0 0 8px 0 !important;
    }
  </style>`;

    if (isCompleteDoc) {
      // Inject our styles and script before the closing head and body tags
      let html = customHtml.replace('</head>', `${ourStyles}</head>`);
      html = html.replace('</body>', `${autoResizeScript}</body>`);
      return html;
    }

    // Wrap partial HTML in a complete document
    return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="cache-control" content="no-cache">
  <meta http-equiv="pragma" content="no-cache">
${ourStyles}
</head>
<body>
${customHtml}
${autoResizeScript}
</body>
</html>`;
  }, [customHtml]);

  const handleIframeLoad = useCallback(() => {
    if (!iframeRef.current) return;

    if (iframeRef.current) {
      iframeRef.current.blur();
    }

    try {
      const iframe = iframeRef.current;
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;

      if (iframeDoc?.body) {
        const buttons = iframeDoc.querySelectorAll('button');
        buttons.forEach((btn) => {
          btn.style.background = '#2563eb';
          btn.style.color = 'white';
          btn.style.fontWeight = '600';
          btn.style.padding = '10px 20px';
          btn.style.borderRadius = '8px';
          btn.style.border = 'none';
          btn.style.cursor = 'pointer';
        });

        const labels = iframeDoc.querySelectorAll('label');
        labels.forEach((lbl) => {
          lbl.style.fontWeight = '600';
          lbl.style.color = '#0f172a';
          lbl.style.display = 'block';
          lbl.style.marginBottom = '4px';
        });

        const body = iframeDoc.body;
        const html = iframeDoc.documentElement;
        const height = Math.max(
          body.scrollHeight,
          body.offsetHeight,
          html.scrollHeight,
          html.offsetHeight,
        );
        if (height > 30 && height < 5000) {
          setIframeHeight(height);
        }
      }
    } catch (err) {
      console.error('Error accessing iframe:', err);
    }
  }, []);

  // Otomatik kaydırmayı önle
  const preventAutoScroll = useCallback(() => {
    // iframe'in focus almasını engelle
    if (iframeRef.current) {
      iframeRef.current.blur();
    }
  }, []);

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600 font-medium">HTML Hatası</p>
        <p className="text-red-500 text-sm mt-1">{error}</p>
      </div>
    );
  }

  if (!customHtml) {
    return (
      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-yellow-600 font-medium">Hesaplama içeriği bulunamadı</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full" style={{ scrollMarginTop: '0' }}>
      <iframe
        key={key}
        ref={iframeRef}
        srcDoc={fullHtml}
        onLoad={() => {
          handleIframeLoad();
          preventAutoScroll();
        }}
        className="custom-html-calculator w-full border-0 rounded-lg"
        style={{
          height: `${iframeHeight}px`,
          minHeight: '100px',
          backgroundColor: 'white',
        }}
        title="Hesaplama Aracı"
        tabIndex={-1}
      />
    </div>
  );
}
