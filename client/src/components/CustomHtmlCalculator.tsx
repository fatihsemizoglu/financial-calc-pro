import { useEffect, useRef, useState, useMemo, useCallback } from 'react';

interface CustomHtmlCalculatorProps {
  customHtml: string;
}

export function CustomHtmlCalculator({ customHtml }: CustomHtmlCalculatorProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [error] = useState<string | null>(null);
  const [iframeHeight, setIframeHeight] = useState<number>(600);
  const [key, setKey] = useState(0);
  const isInitializedRef = useRef(false);

  useEffect(() => {
    setKey((prev) => prev + 1);
    setIframeHeight(600);
    isInitializedRef.current = false;
  }, [customHtml]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!iframeRef.current) return;
      if (event.source !== iframeRef.current.contentWindow) return;

      if (event.data && typeof event.data === 'object') {
        if (event.data.type === 'resize') {
          const newHeight = event.data.height;
          if (typeof newHeight === 'number' && newHeight > 30 && newHeight < 15000) {
            setIframeHeight(newHeight);
            isInitializedRef.current = true;
          }
        }
        if (event.data.type === 'print') {
          try {
            const iframeDoc = iframeRef.current?.contentDocument;
            if (!iframeDoc) return;

            const styles = Array.from(iframeDoc.querySelectorAll('style'))
              .map((s) => s.textContent)
              .join('');

            const results = iframeDoc.getElementById('results-section');
            const infoBoxes = Array.from(iframeDoc.querySelectorAll('.info-box'))
              .map((el) => el.outerHTML)
              .join('');
            const title = iframeDoc.title || 'Rapor';

            const content = results ? results.innerHTML : iframeDoc.body.innerHTML;
            const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${title}</title>
<style>body{font-family:Inter,sans-serif;padding:24px;color:#0f172a;background:#fff}@media print{body{background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style>
<style>${styles}</style></head>
<body><div style="max-width:780px;margin:0 auto">${content}${infoBoxes}</div></body></html>`;

            const w = window.open('', '_blank');
            if (w) {
              w.document.write(html);
              w.document.close();
              w.focus();
              setTimeout(() => {
                w.print();
              }, 300);
            }
          } catch (e) {
            console.error('Print failed:', e);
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
          if (height > 30 && height < 15000) {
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
      function addRecalcButtons() {
        var calcIds = ['calcBtn', 'calculateBtn', 'addCalcBtn'];
        for (var i = 0; i < calcIds.length; i++) {
          var origBtn = document.getElementById(calcIds[i]);
          if (origBtn && !document.getElementById('recalc' + calcIds[i])) {
            var wrap = document.createElement('div');
            wrap.id = 'btnWrap' + calcIds[i];
            wrap.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:10px;grid-column:1/-1';
            origBtn.style.marginTop = '0';
            origBtn.style.boxShadow = '0 3px 0 #050d1f,0 6px 14px rgba(15,42,84,0.25)';
            var btn = document.createElement('button');
            btn.id = 'recalc' + calcIds[i];
            btn.type = 'button';
            btn.textContent = '\u27F3 Yeniden Hesapla';
            btn.style.cssText = "width:100%;padding:14px;background:linear-gradient(180deg,#0f2a54 0%,#0a1f3d 100%);color:#fff;border:1px solid #0a1f3d;border-radius:4px;font-family:'Plus Jakarta Sans',sans-serif;font-size:1rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;cursor:pointer;transition:all 0.15s;box-shadow:0 4px 0 #050d1f,0 6px 14px rgba(15,42,84,0.3);display:flex;align-items:center;justify-content:center;gap:10px";
            btn.addEventListener('mouseenter',function(){this.style.background='linear-gradient(180deg,#1e3a5f 0%,#0f2a54 100%)'});
            btn.addEventListener('mouseleave',function(){this.style.background='linear-gradient(180deg,#0f2a54 0%,#0a1f3d 100%)'});
            btn.addEventListener('mousedown',function(){this.style.transform='translateY(2px)';this.style.boxShadow='0 1px 0 #050d1f'});
            btn.addEventListener('mouseup',function(){this.style.transform='';this.style.boxShadow='0 3px 0 #050d1f,0 6px 14px rgba(15,42,84,0.25)'});
            btn.addEventListener('click', function(b) { return function() { b.click(); }; }(origBtn));
            origBtn.parentNode.insertBefore(wrap, origBtn);
            wrap.appendChild(origBtn);
            wrap.appendChild(btn);
          }
        }
      }
      function fixLayout() {
        var kpiCard = document.getElementById('kpiGrid');
        var results = document.getElementById('results');
        if (kpiCard && results) {
          var kpiParent = kpiCard.closest('.card');
          if (kpiParent && kpiParent.nextElementSibling !== results) {
            results.parentNode.insertBefore(kpiParent, results.nextSibling);
          }
        }
      }
      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        addRecalcButtons();
        fixLayout();
      } else {
        document.addEventListener('DOMContentLoaded', function(){addRecalcButtons();fixLayout();});
      }
      function sendHeight() {
        const body = document.body;
        const html = document.documentElement;
        const height = Math.max(
          body.scrollHeight,
          body.offsetHeight,
          html.scrollHeight,
          html.offsetHeight
        );
        if (height > 30 && height < 15000) {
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

    // Minimal wrapper styles - do NOT override the custom HTML's own design
    // (table, input, label, button styles are handled by the custom HTML itself)
    const ourStyles = `
  <style>
    body {
      margin: 0 !important;
      overflow-x: hidden !important;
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
        const body = iframeDoc.body;
        const html = iframeDoc.documentElement;
        const height = Math.max(
          body.scrollHeight,
          body.offsetHeight,
          html.scrollHeight,
          html.offsetHeight,
        );
        if (height > 30 && height < 15000) {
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
        sandbox="allow-scripts allow-forms allow-popups allow-same-origin"
      />
    </div>
  );
}
