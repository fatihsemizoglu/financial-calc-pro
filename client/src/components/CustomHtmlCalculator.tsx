import { useEffect, useRef, useState, useMemo, useCallback } from 'react';

interface CustomHtmlCalculatorProps {
  customHtml: string;
}

const MAX_IFRAME_HEIGHT = 60000;

function decodeHtmlEntities(value: string): string {
  if (!value.includes('&')) return value;

  return value.replace(/&(#(?:x[0-9a-fA-F]+|\d+)|[a-zA-Z]+);/g, (_match, entity) => {
    if (entity[0] === '#') {
      const code =
        entity[1] === 'x' || entity[1] === 'X'
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCharCode(code) : _match;
    }

    const namedEntities: Record<string, string> = {
      lt: '<',
      gt: '>',
      amp: '&',
      quot: '"',
      apos: "'",
      nbsp: ' ',
      copy: '©',
      reg: '®',
      euro: '€',
    };

    return namedEntities[entity] ?? _match;
  });
}

export function CustomHtmlCalculator({ customHtml }: CustomHtmlCalculatorProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [error] = useState<string | null>(null);
  const [iframeHeight, setIframeHeight] = useState<number>(600);
  const [key, setKey] = useState(0);
  const isInitializedRef = useRef(false);
  const geoWatchMapRef = useRef<Record<string, number>>({});

  const applyIframeHeight = useCallback((height: number) => {
    if (height > 30 && height < MAX_IFRAME_HEIGHT) {
      setIframeHeight(Math.ceil(height));
    }
  }, []);

  const getVisibleContentHeight = useCallback((doc: Document): number => {
    const body = doc.body;
    const html = doc.documentElement;
    if (!body || !html) return 0;

    const bodyRect = body.getBoundingClientRect();
    let maxBottom = 0;

    const elements = Array.from(body.querySelectorAll<HTMLElement>('body *'));
    for (const element of elements) {
      const style = doc.defaultView?.getComputedStyle(element);
      if (!style || style.display === 'none' || style.visibility === 'hidden') continue;

      const rect = element.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;

      const marginBottom = parseFloat(style.marginBottom || '0') || 0;
      maxBottom = Math.max(maxBottom, rect.bottom - bodyRect.top + marginBottom);
    }

    return Math.max(
      maxBottom,
      body.offsetHeight,
      html.offsetHeight,
      body.scrollHeight,
      html.scrollHeight,
    );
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

          if (nestedHeight > 30 && nestedHeight < MAX_IFRAME_HEIGHT) {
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
          if (typeof newHeight === 'number' && newHeight > 30 && newHeight < MAX_IFRAME_HEIGHT) {
            setIframeHeight(newHeight);
            isInitializedRef.current = true;
          }
        }
        // Geolocation bridge requests from iframe
        if (
          event.data.type === 'fcp-geo-request' ||
          event.data.type === 'fcp-geo-watch' ||
          event.data.type === 'fcp-geo-clear'
        ) {
          const reqId = event.data.requestId;
          if (!reqId) return;

          try {
            if (event.data.type === 'fcp-geo-request') {
              if (
                navigator.geolocation &&
                typeof navigator.geolocation.getCurrentPosition === 'function'
              ) {
                navigator.geolocation.getCurrentPosition(
                  (pos) => {
                    const response = {
                      type: 'fcp-geo-response',
                      requestId: reqId,
                      coords: {
                        latitude: pos.coords.latitude,
                        longitude: pos.coords.longitude,
                        accuracy: pos.coords.accuracy,
                        altitude: pos.coords.altitude,
                        heading: pos.coords.heading,
                        speed: pos.coords.speed,
                      },
                      timestamp: pos.timestamp,
                    };
                    iframeRef.current?.contentWindow?.postMessage(response, '*');
                    iframeRef.current?.contentWindow?.postMessage(
                      {
                        type: 'gezegen-dua-konum-v5',
                        ok: true,
                        latitude: pos.coords.latitude,
                        longitude: pos.coords.longitude,
                        accuracy: pos.coords.accuracy,
                        altitude: pos.coords.altitude,
                        heading: pos.coords.heading,
                        speed: pos.coords.speed,
                        timestamp: pos.timestamp,
                      },
                      '*',
                    );
                  },
                  (err) => {
                    iframeRef.current?.contentWindow?.postMessage(
                      {
                        type: 'fcp-geo-response',
                        requestId: reqId,
                        error: err?.message || 'geolocation_error',
                      },
                      '*',
                    );
                    iframeRef.current?.contentWindow?.postMessage(
                      {
                        type: 'gezegen-dua-konum-v5',
                        ok: false,
                        message: err?.message || 'geolocation_error',
                      },
                      '*',
                    );
                  },
                );
              } else {
                iframeRef.current?.contentWindow?.postMessage(
                  { type: 'fcp-geo-response', requestId: reqId, error: 'geolocation_unavailable' },
                  '*',
                );
                iframeRef.current?.contentWindow?.postMessage(
                  { type: 'gezegen-dua-konum-v5', ok: false, message: 'geolocation_unavailable' },
                  '*',
                );
              }
            }

            if (event.data.type === 'fcp-geo-watch') {
              if (
                navigator.geolocation &&
                typeof navigator.geolocation.watchPosition === 'function'
              ) {
                const watchId = navigator.geolocation.watchPosition(
                  (pos) => {
                    iframeRef.current?.contentWindow?.postMessage(
                      {
                        type: 'fcp-geo-response',
                        requestId: reqId,
                        coords: {
                          latitude: pos.coords.latitude,
                          longitude: pos.coords.longitude,
                          accuracy: pos.coords.accuracy,
                          altitude: pos.coords.altitude,
                          heading: pos.coords.heading,
                          speed: pos.coords.speed,
                        },
                        timestamp: pos.timestamp,
                      },
                      '*',
                    );
                  },
                  (err) => {
                    iframeRef.current?.contentWindow?.postMessage(
                      {
                        type: 'fcp-geo-response',
                        requestId: reqId,
                        error: err?.message || 'geolocation_watch_error',
                      },
                      '*',
                    );
                  },
                );
                geoWatchMapRef.current[reqId] = watchId;
              } else {
                iframeRef.current?.contentWindow?.postMessage(
                  { type: 'fcp-geo-response', requestId: reqId, error: 'geolocation_unavailable' },
                  '*',
                );
              }
            }

            if (event.data.type === 'fcp-geo-clear') {
              const watchId = geoWatchMapRef.current[reqId];
              if (typeof watchId === 'number') {
                try {
                  navigator.geolocation.clearWatch(watchId);
                } catch {
                  // clearWatch failure is not actionable — ignore
                }
                delete geoWatchMapRef.current[reqId];
              }
            }
          } catch {
            // ignore
          }
        }
        if (event.data.type === 'print') {
          try {
            const iframeDoc = iframeRef.current?.contentDocument;
            if (!iframeDoc) return;

            const styles = Array.from(iframeDoc.querySelectorAll('style'))
              .map((s) => s.textContent)
              .join('');

            const isVisible = (element: HTMLElement | null): element is HTMLElement => {
              if (!element) return false;
              const view = iframeDoc.defaultView;
              const style = view?.getComputedStyle(element);
              return !element.classList.contains('hidden') && style?.display !== 'none';
            };

            const results = [
              iframeDoc.getElementById('results-section'),
              iframeDoc.getElementById('results'),
              iframeDoc.getElementById('result'),
              iframeDoc.getElementById('calculationResults'),
              iframeDoc.querySelector<HTMLElement>('.results'),
              iframeDoc.querySelector<HTMLElement>('.result'),
            ].find((element): element is HTMLElement => isVisible(element as HTMLElement | null));
            const infoBoxes = Array.from(iframeDoc.querySelectorAll('.info-box'))
              .map((el) => el.outerHTML)
              .join('');
            const title = iframeDoc.title || 'Rapor';

            const content = results ? results.outerHTML : iframeDoc.body.innerHTML;
            const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${title}</title>
<style>body{font-family:Inter,sans-serif;padding:24px;color:#0f172a;background:#fff}@media print{body{background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style>
<style>${styles}</style></head>
<body><div style="max-width:780px;margin:0 auto">${content}${infoBoxes}</div></body></html>`;

            // Avoid window.open here: this handler is triggered via postMessage from
            // the sandboxed calculator iframe, so browsers may treat a new window as
            // a popup and block it. Printing a temporary same-origin iframe keeps the
            // PDF dialog working for embedded custom HTML calculators.
            const printFrame = document.createElement('iframe');
            printFrame.style.position = 'fixed';
            printFrame.style.right = '0';
            printFrame.style.bottom = '0';
            printFrame.style.width = '0';
            printFrame.style.height = '0';
            printFrame.style.border = '0';
            printFrame.setAttribute('aria-hidden', 'true');

            const cleanup = () => {
              setTimeout(() => {
                printFrame.remove();
              }, 500);
            };

            printFrame.onload = () => {
              const printWindow = printFrame.contentWindow;
              if (!printWindow) {
                cleanup();
                return;
              }
              printWindow.focus();
              setTimeout(() => {
                printWindow.print();
                cleanup();
              }, 150);
            };

            document.body.appendChild(printFrame);
            const printDoc = printFrame.contentDocument || printFrame.contentWindow?.document;
            if (!printDoc) {
              cleanup();
              return;
            }
            printDoc.open();
            printDoc.write(html);
            printDoc.close();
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

    const decodedHtml = decodeHtmlEntities(customHtml.trim());

    // Check if it's already a complete HTML document
    const isCompleteDoc =
      decodedHtml.toLowerCase().startsWith('<!doctype') ||
      decodedHtml.toLowerCase().startsWith('<html');

    const autoResizeScript = `
  <script>
    (function() {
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

      function applyResponsiveFixes() {
        document.documentElement.style.setProperty('--fcp-viewport-width', window.innerWidth + 'px');

        var tables = Array.prototype.slice.call(document.querySelectorAll('table'));
        tables.forEach(function(table) {
          if (!table.parentElement || !table.parentElement.classList.contains('fcp-responsive-table')) {
            var wrapper = document.createElement('div');
            wrapper.className = 'fcp-responsive-table';
            table.parentNode.insertBefore(wrapper, table);
            wrapper.appendChild(table);
          }
        });

        // Batch reads then writes to avoid layout thrashing
        var nodes = Array.prototype.slice.call(document.body.querySelectorAll('*'));
        var toFix = [];
        for (var i = 0; i < nodes.length; i++) {
          var node = nodes[i];
          var style = window.getComputedStyle(node);
          var rect = node.getBoundingClientRect();
          var hasFixedOverflow = rect.width > window.innerWidth - 8;
          var inlineWidth = node.style && node.style.width;
          var inlineMinWidth = node.style && node.style.minWidth;

          if (hasFixedOverflow && style.position !== 'fixed' && style.position !== 'absolute') {
            toFix.push({ node: node, maxWidth: true });
          }
          if (window.innerWidth <= 640 && inlineWidth && /px$/.test(inlineWidth)) {
            toFix.push({ node: node, width: true });
          }
          if (window.innerWidth <= 640 && inlineMinWidth && /px$/.test(inlineMinWidth)) {
            toFix.push({ node: node, minWidth: true });
          }
        }

        for (var j = 0; j < toFix.length; j++) {
          var fix = toFix[j];
          if (fix.maxWidth) {
            fix.node.style.maxWidth = '100%';
            fix.node.style.boxSizing = 'border-box';
          }
          if (fix.width) {
            fix.node.style.width = '100%';
          }
          if (fix.minWidth) {
            fix.node.style.minWidth = '0';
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
              var nodes = Array.prototype.slice.call(doc.body.querySelectorAll('body *'));
              nodes.forEach(function(node) {
                var style = doc.defaultView && doc.defaultView.getComputedStyle(node);
                if (!style || style.display === 'none' || style.visibility === 'hidden') return;
                var rect = node.getBoundingClientRect();
                if (rect.width === 0 && rect.height === 0) return;
                var marginBottom = parseFloat(style.marginBottom || '0') || 0;
                maxBottom = Math.max(maxBottom, rect.bottom - bodyRect.top + marginBottom);
              });
              var height = Math.max(maxBottom, doc.body.offsetHeight, doc.documentElement.offsetHeight, doc.body.scrollHeight, doc.documentElement.scrollHeight);
              if (height > 30 && height < 60000) {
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
        var nodes = Array.prototype.slice.call(body.querySelectorAll('body *'));
        nodes.forEach(function(node) {
          var style = window.getComputedStyle(node);
          if (!style || style.display === 'none' || style.visibility === 'hidden') return;
          var rect = node.getBoundingClientRect();
          if (rect.width === 0 && rect.height === 0) return;
          var marginBottom = parseFloat(style.marginBottom || '0') || 0;
          maxBottom = Math.max(maxBottom, rect.bottom - bodyRect.top + marginBottom);
        });
        return Math.max(maxBottom, body.offsetHeight, html.offsetHeight, body.scrollHeight, html.scrollHeight);
      }
      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        fixLayout();
        applyResponsiveFixes();
        expandNestedIframes();
      } else {
        document.addEventListener('DOMContentLoaded', function(){fixLayout();applyResponsiveFixes();expandNestedIframes();});
      }
      function sendHeight() {
        applyResponsiveFixes();
        expandNestedIframes();
        const height = getVisibleContentHeight();
        if (height > 30 && height < 60000) {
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
      window.addEventListener('resize', function() { debouncedSend(100); });

      // Forward resize messages from nested iframes to the top-level React app
      window.addEventListener('message', function(event) {
        if (event.data && event.data.type === 'resize' && typeof event.data.height === 'number') {
          var h = Math.ceil(event.data.height);
          if (h > 30 && h < 60000) {
            parent.postMessage({ type: 'resize', height: h }, '*');
          }
        }
      });
    })();
  </script>`;

    // Shim to allow custom html inside the iframe to request geolocation via the parent frame.
    // Note: the iframe is rendered via srcDoc (an about:srcdoc opaque origin), so native
    // geolocation is always denied by Permissions Policy even though `allow="geolocation"`
    // is set. The API object still exists though, so we must ALWAYS route through the parent
    // bridge instead of only when the API is missing.
    const geoBridgeScript = `
    <script>
      (function() {
        try {
          if (typeof window === 'undefined') return;
          var nav = window.navigator;

          var watchCallbacks = {};
          var watchIdCounter = 1;

          function handleMessage(e) {
            if (!e.data || !e.data.type) return;
            if (e.data.type !== 'fcp-geo-response') return;
            var reqId = e.data.requestId;
            if (!reqId) return;
            var payload = e.data;

            // Single-response or watch updates
            var cb = watchCallbacks[reqId];
            if (cb && cb.onSuccess && !payload.error) {
              try { cb.onSuccess({ coords: payload.coords || {}, timestamp: payload.timestamp || Date.now() }); } catch (err) {}
              if (!cb.isWatch) {
                delete watchCallbacks[reqId];
              }
            }
            if (cb && cb.onError && payload.error) {
              try { cb.onError({ code: 1, message: payload.error }); } catch (err) {}
              if (!cb.isWatch) {
                delete watchCallbacks[reqId];
              }
            }
          }

          window.addEventListener('message', handleMessage);

          var geoImpl = {
            getCurrentPosition: function(success, error) {
              var id = 'g' + Math.random().toString(36).slice(2);
              watchCallbacks[id] = { onSuccess: success, onError: error, isWatch: false };
              try { parent.postMessage({ type: 'fcp-geo-request', requestId: id }, '*'); } catch (e) { if (error) error({ code: 1, message: 'parent_post_failed' }); }
            },
            watchPosition: function(success, error) {
              var id = 'w' + (watchIdCounter++);
              watchCallbacks[id] = { onSuccess: success, onError: error, isWatch: true };
              try { parent.postMessage({ type: 'fcp-geo-watch', requestId: id }, '*'); } catch (e) { if (error) error({ code: 1, message: 'parent_post_failed' }); }
              return id;
            },
            clearWatch: function(id) {
              try { parent.postMessage({ type: 'fcp-geo-clear', requestId: id }, '*'); } catch (e) {}
              if (watchCallbacks[id]) delete watchCallbacks[id];
            }
          };

          // navigator.geolocation is a getter on Navigator.prototype, so a plain assignment
          // silently does nothing. Replace it with our bridge via defineProperty instead.
          try {
            Object.defineProperty(nav, 'geolocation', { value: geoImpl, configurable: true, writable: true });
          } catch (e) {
            try { nav.geolocation = geoImpl; } catch (e2) {}
          }
        } catch (e) {}
      })();
    </script>`;

    // Responsive safety net for legacy/custom HTML calculators.
    // It keeps the original design as much as possible while preventing mobile overflow.
    const ourStyles = `
  <style>
    *,
    *::before,
    *::after {
      box-sizing: border-box !important;
    }
    html {
      height: auto !important;
      min-height: 0 !important;
      overflow-x: hidden !important;
      overflow-y: visible !important;
      width: 100% !important;
    }
    body {
      margin: 0 !important;
      overflow-x: hidden !important;
      overflow-y: visible !important;
      height: auto !important;
      min-height: 0 !important;
      width: 100% !important;
      max-width: 100% !important;
    }
    .fcp-custom-html-root {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      overflow-x: hidden !important;
    }
    iframe {
      max-width: 100% !important;
      overflow: hidden !important;
    }
    img,
    video,
    canvas,
    svg {
      max-width: 100% !important;
      height: auto !important;
    }
    table {
      max-width: 100% !important;
    }
    .fcp-responsive-table {
      width: 100% !important;
      max-width: 100% !important;
      overflow-x: auto !important;
      -webkit-overflow-scrolling: touch !important;
    }
    input,
    select,
    textarea,
    button {
      max-width: 100% !important;
    }
    @media print {
      html,
      body {
        background: #fff !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      /* Kullanıcı girişi/UI öğeleri raporda görünmemeli. Bazı custom
         hesaplayıcılar doğrudan window.print() çağırır (sandbox içinden);
         bu kurallar o çıktıyı temizler. Sonuç konteyneri olan formlar
         (ör. <form id="results">) asla gizlenmez. */
      form:not(#results):not(.results):not(#result):not(#calculationResults):not(.result),
      .account-selector,
      .empty-state,
      .page-header,
      .print-area,
      .card-head {
        display: none !important;
      }
      /* Form kartının boş kabuğu, yalnızca içinde sonuç da barındırmıyorsa
         gizlensin (sonuç form kartının içindeyse kart görünür kalır). */
      .card:has(form):not(:has(#results, .results, #result, #calculationResults, .result)) {
        display: none !important;
      }
      .card,
      .results,
      .result,
      .result-grid,
      .result-card,
      .info-box {
        box-shadow: none !important;
      }
    }
    @media (max-width: 640px) {
      html,
      body {
        width: 100% !important;
        max-width: 100% !important;
      }
      body {
        padding-left: min(10px, 3vw) !important;
        padding-right: min(10px, 3vw) !important;
      }
      [style*="width"],
      [style*="min-width"] {
        max-width: 100% !important;
      }
      .container,
      .wrapper,
      .wrap,
      .page,
      .card,
      .content,
      .calculator,
      .calc-container,
      .form-container,
      .results,
      .result,
      .result-card,
      .info,
      .info-box {
        width: 100% !important;
        max-width: 100% !important;
        min-width: 0 !important;
        margin-left: 0 !important;
        margin-right: 0 !important;
      }
      .grid,
      .form-grid,
      .input-grid,
      .fields,
      .summary,
      .result-grid,
      .info-grid,
      .kpi-grid,
      #kpiGrid {
        display: grid !important;
        grid-template-columns: 1fr !important;
        gap: 12px !important;
      }
      .row,
      .actions,
      .button-group,
      .btn-group,
      .result-actions {
        display: flex !important;
        flex-wrap: wrap !important;
        gap: 10px !important;
      }
      input,
      select,
      textarea,
      button {
        width: 100% !important;
        min-width: 0 !important;
        font-size: 16px !important;
      }
      label {
        max-width: 100% !important;
      }
      .table-wrap,
      .table-container,
      .responsive-table,
      .fcp-responsive-table,
      [class*="table"]:has(table) {
        width: 100% !important;
        max-width: 100% !important;
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch !important;
      }
      table {
        width: max-content !important;
        min-width: 100% !important;
      }
      th,
      td {
        white-space: nowrap;
      }
    }
  </style>`;

    if (isCompleteDoc) {
      // Inject our styles and script into full HTML documents, case-insensitively.
      let html = decodedHtml;
      if (/<head[\s>]/i.test(html) && /<\/head>/i.test(html)) {
        html = html.replace(/<\/head>/i, `${ourStyles}${geoBridgeScript}</head>`);
      } else {
        html = html.replace(
          /<html[^>]*>/i,
          (match) => `${match}<head>${ourStyles}${geoBridgeScript}</head>`,
        );
      }

      if (/<body[\s>]/i.test(html)) {
        html = html.replace(
          /<body([^>]*)>/i,
          '<body$1>' + geoBridgeScript + '<div class="fcp-custom-html-root">',
        );
      }

      if (/<\/body>/i.test(html)) {
        // Custom HTML'ler bazen <body>/</body>/<script> etiketlerini JS template
        // literal'lerinin İÇİNDE de içerir (ör. popup for popup HTML'si).
        // İlk </body> eşleşmesi bu tür bir popup şablonuna düşebilir; bu da
        // script bloğunun erken kapanmasına ve geri kalan kodun internetin
        // iframe'inde metin olarak görünmesine neden olur. En son </body>
        // gerçek sayfa kapanışıdır ve enjeksiyonu ona yapmalıyız.
        const bodyClosePattern = /<\/body>/gi;
        let lastMatch: RegExpExecArray | null = null;
        let m: RegExpExecArray | null;
        while ((m = bodyClosePattern.exec(html))) lastMatch = m;
        if (lastMatch) {
          const idx = lastMatch.index;
          html =
            html.slice(0, idx) +
            `</div>${autoResizeScript}</body>` +
            html.slice(idx + lastMatch[0].length);
        } else {
          html += `${autoResizeScript}`;
        }
      } else {
        html += `${autoResizeScript}`;
      }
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
<div class="fcp-custom-html-root">
${decodedHtml}
</div>
${autoResizeScript}${geoBridgeScript}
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

  // NOTE: allow-modals is required — several custom HTML calculators wire their
  // "PDF Olarak Kaydet" button to a direct window.print() call (and validation
  // alerts) inside this sandboxed frame. Without allow-modals the browser
  // silently ignores print()/alert() ("The document is sandboxed, and the
  // 'allow-modals' keyword is not set").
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
          width: '100%',
          minHeight: '100px',
          backgroundColor: 'white',
          overflow: 'hidden',
        }}
        scrolling="no"
        title="Hesaplama Aracı"
        tabIndex={-1}
        sandbox="allow-scripts allow-forms allow-popups allow-same-origin allow-modals"
        allow="geolocation"
      />
    </div>
  );
}
