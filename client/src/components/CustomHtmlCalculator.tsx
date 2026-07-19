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

  const applyIframeHeight = useCallback((height: number) => {
    if (height > 30 && height < 15000) {
      setIframeHeight(Math.ceil(height));
    }
  }, []);

  const getVisibleContentHeight = useCallback((doc: Document): number => {
    const body = doc.body;
    const html = doc.documentElement;
    if (!body || !html) return 0;

    const bodyRect = body.getBoundingClientRect();
    let maxBottom = 0;

    const elements = Array.from(
      body.querySelectorAll<HTMLElement>('body > *, main, section, article'),
    );
    for (const element of elements) {
      const style = doc.defaultView?.getComputedStyle(element);
      if (!style || style.display === 'none' || style.visibility === 'hidden') continue;

      const rect = element.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;

      const marginBottom = parseFloat(style.marginBottom || '0') || 0;
      maxBottom = Math.max(maxBottom, rect.bottom - bodyRect.top + marginBottom);
    }

    return Math.max(maxBottom, body.offsetHeight, html.offsetHeight);
  }, []);

  const measureIframeHeight = useCallback(
    (iframe: HTMLIFrameElement): number | null => {
      const doc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!doc?.body || !doc.documentElement) return null;

      const nestedIframes = Array.from(doc.querySelectorAll('iframe'));

      for (const nestedIframe of nestedIframes) {
        try {
          const nestedDoc = nestedIframe.contentDocument || nestedIframe.contentWindow?.document;
          if (!nestedDoc?.body || !nestedDoc.documentElement) continue;

          const nestedHeight = Math.max(
            getVisibleContentHeight(nestedDoc),
            nestedDoc.body.offsetHeight,
            nestedDoc.documentElement.offsetHeight,
          );

          if (nestedHeight > 30 && nestedHeight < 15000) {
            nestedIframe.style.height = `${Math.ceil(nestedHeight)}px`;
            nestedIframe.setAttribute('scrolling', 'no');
          }
        } catch {
          // Cross-origin nested iframe, ignore.
        }
      }

      return getVisibleContentHeight(doc);
    },
    [getVisibleContentHeight],
  );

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
        const height = measureIframeHeight(iframe);
        if (height !== null) {
          applyIframeHeight(height);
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

          const nestedIframes = Array.from(iframe.contentDocument.querySelectorAll('iframe'));
          nestedIframes.forEach((nestedIframe) => {
            nestedIframe.addEventListener('load', updateHeight);
          });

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
  }, [key, measureIframeHeight, applyIframeHeight]);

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
      function expandNestedIframes() {
        var frames = Array.prototype.slice.call(document.querySelectorAll('iframe'));
        frames.forEach(function(frame) {
          frame.style.width = '100%';
          frame.style.border = '0';
          frame.style.overflow = 'hidden';
          frame.setAttribute('scrolling', 'no');

          function resizeFrame() {
            try {
              var doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
              if (!doc || !doc.body || !doc.documentElement) return;
              doc.documentElement.style.overflow = 'visible';
              doc.body.style.overflow = 'visible';
              doc.body.style.height = 'auto';
              var bodyRect = doc.body.getBoundingClientRect();
              var maxBottom = 0;
              var nodes = Array.prototype.slice.call(doc.body.querySelectorAll('body > *, main, section, article'));
              nodes.forEach(function(node) {
                var style = doc.defaultView && doc.defaultView.getComputedStyle(node);
                if (!style || style.display === 'none' || style.visibility === 'hidden') return;
                var rect = node.getBoundingClientRect();
                if (rect.width === 0 && rect.height === 0) return;
                var marginBottom = parseFloat(style.marginBottom || '0') || 0;
                maxBottom = Math.max(maxBottom, rect.bottom - bodyRect.top + marginBottom);
              });
              var height = Math.max(maxBottom, doc.body.offsetHeight, doc.documentElement.offsetHeight);
              if (height > 30 && height < 15000) {
                frame.style.height = Math.ceil(height) + 'px';
              }
            } catch (e) {}
          }

          frame.addEventListener('load', function() {
            resizeFrame();
            scheduleSend(50);
            scheduleSend(150);
            scheduleSend(300);
          });
          resizeFrame();
        });
      }
      function getVisibleContentHeight() {
        var body = document.body;
        var html = document.documentElement;
        var bodyRect = body.getBoundingClientRect();
        var maxBottom = 0;
        var nodes = Array.prototype.slice.call(body.querySelectorAll('body > *, main, section, article'));
        nodes.forEach(function(node) {
          var style = window.getComputedStyle(node);
          if (!style || style.display === 'none' || style.visibility === 'hidden') return;
          var rect = node.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) return;
          var marginBottom = parseFloat(style.marginBottom || '0') || 0;
          maxBottom = Math.max(maxBottom, rect.bottom - bodyRect.top + marginBottom);
        });
        return Math.max(maxBottom, body.offsetHeight, html.offsetHeight);
      }
      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        addRecalcButtons();
        fixLayout();
        expandNestedIframes();
      } else {
        document.addEventListener('DOMContentLoaded', function(){addRecalcButtons();fixLayout();expandNestedIframes();});
      }
      function sendHeight() {
        expandNestedIframes();
        const height = getVisibleContentHeight();
        if (height > 30 && height < 15000) {
          parent.postMessage({ type: 'resize', height: Math.ceil(height) }, '*');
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
      document.addEventListener('click', function() { scheduleSend(0); scheduleSend(80); scheduleSend(200); scheduleSend(500); });
      document.addEventListener('change', function() { debouncedSend(100); });
    })();
  </script>`;

    // Minimal wrapper styles - do NOT override the custom HTML's own design
    // (table, input, label, button styles are handled by the custom HTML itself)
    const ourStyles = `
  <style>
    html {
      height: auto !important;
      min-height: 0 !important;
      overflow: visible !important;
    }
    body {
      margin: 0 !important;
      overflow-x: hidden !important;
      overflow-y: visible !important;
      height: auto !important;
      min-height: 0 !important;
    }
    iframe {
      max-width: 100% !important;
      overflow: hidden !important;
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
      const height = measureIframeHeight(iframe);

      if (height !== null) {
        applyIframeHeight(height);
      }
    } catch (err) {
      console.error('Error accessing iframe:', err);
    }
  }, [measureIframeHeight, applyIframeHeight]);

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
          overflow: 'hidden',
        }}
        scrolling="no"
        title="Hesaplama Aracı"
        tabIndex={-1}
        sandbox="allow-scripts allow-forms allow-popups allow-same-origin"
      />
    </div>
  );
}
