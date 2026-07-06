import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, X, Image, Palette, Building2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useReportSettings } from '@/hooks/useReportSettings';

interface PdfReportDialogProps {
  open: boolean;
  onClose: () => void;
  onGenerate: (settings: {
    companyName: string;
    logoUrl: string;
    brandColor: string;
    showWatermark: boolean;
  }) => void;
  isGenerating?: boolean;
}

export function PdfReportDialog({ open, onClose, onGenerate, isGenerating }: PdfReportDialogProps) {
  const { settings, updateSetting } = useReportSettings();
  const [logoPreview, setLogoPreview] = useState<string | null>(settings.logoUrl || null);

  const handleLogoUrlChange = (url: string) => {
    updateSetting('logoUrl', url);
    setLogoPreview(url || null);
  };

  const handleGenerate = () => {
    onGenerate({
      companyName: settings.companyName,
      logoUrl: settings.logoUrl,
      brandColor: settings.brandColor,
      showWatermark: settings.showWatermark,
    });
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
            className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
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
                <FileText className="h-6 w-6 text-emerald-600" />
              </div>

              <h3 className="text-lg font-semibold text-slate-900 mb-1">
                Profesyonel Rapor Oluştur
              </h3>
              <p className="text-sm text-slate-500 mb-6">
                Raporunuza şirket adınızı ve logonuzu ekleyerek kişiselleştirin.
              </p>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="report-company"
                    className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5"
                  >
                    <Building2 className="h-4 w-4 text-slate-400" />
                    Şirket Adı (Opsiyonel)
                  </label>
                  <input
                    id="report-company"
                    type="text"
                    value={settings.companyName}
                    onChange={(e) => updateSetting('companyName', e.target.value)}
                    placeholder="Kendi şirket adınızı girin"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label
                    htmlFor="report-logo"
                    className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5"
                  >
                    <Image className="h-4 w-4 text-slate-400" />
                    Logo URL (Opsiyonel)
                  </label>
                  <input
                    id="report-logo"
                    type="url"
                    value={settings.logoUrl}
                    onChange={(e) => handleLogoUrlChange(e.target.value)}
                    placeholder="https://sirketiniz.com/logo.png"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                  {logoPreview && (
                    <div className="mt-2 p-2 bg-slate-50 rounded-lg border border-slate-200 flex items-center gap-3">
                      <img
                        src={logoPreview}
                        alt="Logo önizleme"
                        className="h-8 w-8 object-contain rounded"
                        onError={() => setLogoPreview(null)}
                      />
                      <span className="text-xs text-slate-500 truncate">Logo önizleme</span>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="report-color"
                    className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5"
                  >
                    <Palette className="h-4 w-4 text-slate-400" />
                    Rapor Rengi
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="report-color"
                      type="color"
                      value={settings.brandColor}
                      onChange={(e) => updateSetting('brandColor', e.target.value)}
                      className="h-9 w-12 rounded cursor-pointer border border-slate-200"
                    />
                    <span className="text-xs text-slate-500">{settings.brandColor}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    id="report-watermark"
                    type="checkbox"
                    checked={settings.showWatermark}
                    onChange={(e) => updateSetting('showWatermark', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <label htmlFor="report-watermark" className="text-sm text-slate-600">
                    Rapor altbilgisinde marka adını göster
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-6">
                <Button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                      Oluşturuluyor...
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4 mr-1.5" />
                      Raporu Oluştur
                    </>
                  )}
                </Button>
                <Button variant="ghost" onClick={onClose} className="text-slate-500">
                  İptal
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
