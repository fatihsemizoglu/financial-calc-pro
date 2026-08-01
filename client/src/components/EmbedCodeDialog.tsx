import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, X, Check, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface EmbedCodeDialogProps {
  open: boolean;
  onClose: () => void;
  slug: string;
  title: string;
}

/**
 * Gömülebilir Widget (Feature #7) — iframe embed kodu üretici/kopyalayıcı.
 */
export function EmbedCodeDialog({ open, onClose, slug, title }: EmbedCodeDialogProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const path = `/embed/${slug}`;
  const iframeCode = `<iframe src="${window.location.origin}${path}" width="100%" height="620" style="border:none;border-radius:12px;overflow:hidden" loading="lazy" title="${title}"></iframe>`;
  const scriptCode = `<div id="fcp-widget"></div>\n<script>\n  (function() {\n    var s = document.createElement('script');\n    s.src = "${window.location.origin}/widget.js";\n    s.dataset.slug = "${slug}";\n    s.dataset.target = "fcp-widget";\n    document.body.appendChild(s);\n  })();\n</script>`;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: 'Kopyalandı', description: 'Embed kodu panoya kopyalandı.' });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: 'Hata', description: 'Kopyalama başarısız oldu.', variant: 'destructive' });
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden"
          >
            <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />
            <div className="p-6">
              <button
                onClick={onClose}
                className="absolute top-3 right-3 p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4">
                <Code2 className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Widget Ekle</h3>
              <p className="text-sm text-slate-500 mb-6">
                Bu hesaplayıcıyı sitenize{' '}
                <code className="text-xs bg-slate-100 px-1 rounded">iframe</code> ile
                gömebilirsiniz.
              </p>

              <div className="space-y-5">
                <div>
                  <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-1.5">
                    iframe Kodu
                    <button
                      onClick={() => copy(iframeCode)}
                      className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Kopyala
                    </button>
                  </label>
                  <pre className="bg-slate-900 text-emerald-300 text-xs rounded-xl p-3 overflow-x-auto whitespace-pre-wrap break-all">
                    {iframeCode}
                  </pre>
                </div>

                <div>
                  <label className="flex items-center justify-between text-sm font-medium text-slate-700 mb-1.5">
                    Script (dinamik)
                    <button
                      onClick={() => copy(scriptCode)}
                      className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Kopyala
                    </button>
                  </label>
                  <pre className="bg-slate-900 text-emerald-300 text-xs rounded-xl p-3 overflow-x-auto whitespace-pre-wrap break-all">
                    {scriptCode}
                  </pre>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <p className="text-xs text-slate-500">Önizleme:</p>
                  <iframe
                    src={path}
                    title={`${title} önizleme`}
                    className="w-full rounded-lg border border-slate-200 mt-2"
                    height={260}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
