import { useState, useRef, useCallback, useEffect } from 'react';
import { useSwipeToDismiss } from '@/hooks/useSwipeToDismiss';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  Upload,
  X,
  Loader2,
  AlertTriangle,
  ScanLine,
  FileText,
  Receipt,
  Building2,
  Edit3,
  ArrowRight,
  Lock,
  RefreshCw,
  FileCode,
  Sparkles,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  processFile,
  type AnyExtraction,
  type DocumentType,
} from '@/lib/scanner/documentDispatcher';
import { type BankTransaction, type TransactionCategory } from '@/lib/scanner/bankStatementParser';
import { saveScan } from '@/lib/scanner/scanHistory';

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: (data: PayrollFormData) => void;
  onInvoiceConfirm?: (data: InvoiceFormData) => void;
  onBankConfirm?: (data: BankFormData) => void;
  defaultDocType?: DocumentType;
  /** Skip the document-type selection step and go straight to capture. */
  skipSelect?: boolean;
}

export interface PayrollFormData {
  gross: number | null;
  net: number | null;
  sgk: number | null;
  incomeTax: number | null;
  stampTax: number | null;
  unemployment: number | null;
  period: string | null;
}

export interface InvoiceFormData {
  subtotal: number | null;
  kdvTotal: number | null;
  total: number | null;
  kdvRate: number | null;
  invoiceNumber: string | null;
  invoiceDate: string | null;
  supplierName: string | null;
}

export interface BankFormData {
  bankName: string | null;
  accountHolder: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  totalIncome: number | null;
  totalExpense: number | null;
  transactions: BankTransaction[];
}

type Step = 'select' | 'capture' | 'processing' | 'review' | 'confirm';

const DOC_TYPES: Array<{
  id: DocumentType;
  label: string;
  desc: string;
  Icon: typeof ScanLine;
  gradient: string;
  badge: string;
}> = [
  {
    id: 'payroll',
    label: 'Maaş Bordrosu',
    desc: 'Brüt/net maaş, SGK, gelir vergisi',
    Icon: FileText,
    gradient: 'from-violet-500 to-fuchsia-500',
    badge: 'Popüler',
  },
  {
    id: 'invoice',
    label: 'Fatura',
    desc: 'KDV, matrah, toplam, e-Fatura XML',
    Icon: Receipt,
    gradient: 'from-emerald-500 to-teal-500',
    badge: 'e-Fatura',
  },
  {
    id: 'bank_statement',
    label: 'Banka Ekstresi',
    desc: 'Hesap hareketleri, gelir/gider analizi',
    Icon: Building2,
    gradient: 'from-blue-500 to-cyan-500',
    badge: 'Yeni',
  },
];

const CATEGORY_LABELS: Record<
  TransactionCategory,
  { label: string; color: string; Icon: typeof Sparkles }
> = {
  salary: { label: 'Maaş', color: 'bg-emerald-100 text-emerald-700', Icon: TrendingUp },
  transfer: { label: 'Transfer', color: 'bg-blue-100 text-blue-700', Icon: TrendingUp },
  food: { label: 'Yemek/Market', color: 'bg-orange-100 text-orange-700', Icon: TrendingDown },
  transport: { label: 'Ulaşım', color: 'bg-sky-100 text-sky-700', Icon: TrendingDown },
  bill: { label: 'Fatura', color: 'bg-amber-100 text-amber-700', Icon: TrendingDown },
  shopping: { label: 'Alışveriş', color: 'bg-pink-100 text-pink-700', Icon: TrendingDown },
  rent: { label: 'Kira', color: 'bg-purple-100 text-purple-700', Icon: TrendingDown },
  tax: { label: 'Vergi', color: 'bg-red-100 text-red-700', Icon: TrendingDown },
  atm: { label: 'ATM', color: 'bg-slate-100 text-slate-700', Icon: TrendingDown },
  subscription: { label: 'Abonelik', color: 'bg-indigo-100 text-indigo-700', Icon: TrendingDown },
  health: { label: 'Sağlık', color: 'bg-rose-100 text-rose-700', Icon: TrendingDown },
  education: { label: 'Eğitim', color: 'bg-cyan-100 text-cyan-700', Icon: TrendingDown },
  entertainment: { label: 'Eğlence', color: 'bg-fuchsia-100 text-fuchsia-700', Icon: TrendingDown },
  other: { label: 'Diğer', color: 'bg-slate-100 text-slate-600', Icon: TrendingDown },
};

export function ScanModal({
  isOpen,
  onClose,
  onConfirm,
  onInvoiceConfirm,
  onBankConfirm,
  defaultDocType = 'payroll',
  skipSelect = false,
}: ScanModalProps) {
  const [step, setStep] = useState<Step>(skipSelect ? 'capture' : 'select');
  const [docType, setDocType] = useState<DocumentType>(defaultDocType);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ status: string; progress: number } | null>(null);
  const [result, setResult] = useState<AnyExtraction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const xmlInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  useSwipeToDismiss({ onDismiss: onClose, ref: modalRef });
  const streamRef = useRef<MediaStream | null>(null);

  // Reset on open/close
  // Reset state when modal opens (transition from closed to open)
  const prevIsOpen = useRef(false);
  useEffect(() => {
    if (isOpen && !prevIsOpen.current) {
      setStep(skipSelect ? 'capture' : 'select');
      setDocType(defaultDocType);
      setImageUrl(null);
      setProgress(null);
      setResult(null);
      setError(null);
      setCameraOn(false);
      // Reset file inputs so previously selected files can be re-chosen
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (xmlInputRef.current) xmlInputRef.current.value = '';
      stopCamera();
    }
    prevIsOpen.current = isOpen;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const startCamera = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
    } catch {
      setError('Kamera erişimi reddedildi. Dosya yüklemeyi deneyin.');
    }
  }, []);

  const captureFromCamera = useCallback(async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      async (blob) => {
        if (blob) {
          await handleFile(blob, 'camera-capture.jpg');
        }
      },
      'image/jpeg',
      0.92,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFile = async (file: File | Blob, filename: string) => {
    setError(null);
    if (file instanceof File) {
      setImageUrl(URL.createObjectURL(file));
    } else {
      setImageUrl(URL.createObjectURL(file));
    }
    setStep('processing');

    try {
      const extraction = await processFile(file, filename, docType, setProgress);
      setResult(extraction);
      setStep('review');
    } catch (e) {
      console.error(e);
      setError('Görsel işlenemedi. Lütfen daha net bir fotoğraf deneyin.');
      setStep('capture');
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file, file.name);
  };

  const handleConfirm = () => {
    if (!result) return;
    // Reset file inputs so the same file can be re-selected later
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (xmlInputRef.current) xmlInputRef.current.value = '';
    if (result.type === 'payroll' && onConfirm) {
      onConfirm({
        gross: result.data.gross,
        net: result.data.net,
        sgk: result.data.sgk,
        incomeTax: result.data.incomeTax,
        stampTax: result.data.stampTax,
        unemployment: result.data.unemployment,
        period: result.data.period,
      });
    } else if (result.type === 'invoice' && onInvoiceConfirm) {
      onInvoiceConfirm({
        subtotal: result.data.subtotal,
        kdvTotal: result.data.kdvTotal,
        total: result.data.total,
        kdvRate: result.data.kdvRate,
        invoiceNumber: result.data.invoiceNumber,
        invoiceDate: result.data.invoiceDate,
        supplierName: result.data.supplierName,
      });
    } else if (result.type === 'bank_statement' && onBankConfirm) {
      onBankConfirm({
        bankName: result.data.bankName,
        accountHolder: result.data.accountHolder,
        periodStart: result.data.periodStart,
        periodEnd: result.data.periodEnd,
        totalIncome: result.data.totalIncome,
        totalExpense: result.data.totalExpense,
        transactions: result.data.transactions,
      });
    }
    // Save to history in background
    saveScan({
      id: `${Date.now()}`,
      documentType: result.type,
      createdAt: Date.now(),
      extraction: result.data as any,
      thumbnail: imageUrl ? undefined : undefined,
    }).catch(() => undefined);
    onClose();
  };

  const selectedType = DOC_TYPES.find((d) => d.id === docType)!;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] bg-slate-900/60 backdrop-blur-sm flex items-stretch sm:items-center justify-center p-0 sm:p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Belge tarayıcı"
        >
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 32 }}
            className="relative w-full sm:max-w-3xl bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[100dvh] sm:max-h-[90vh] touch-pan-y"
            onClick={(e) => e.stopPropagation()}
            ref={modalRef}
          >
            {/* Header */}
            <div className="relative px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 bg-gradient-to-br ${selectedType.gradient} rounded-xl`}>
                  <ScanLine className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Belge Tarayıcı
                  </h2>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Lock className="h-3 w-3" />
                    <span>Verileriniz cihazınızda işleniyor</span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                aria-label="Kapat"
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              {step === 'select' && (
                <DocTypeStep
                  selected={docType}
                  onSelect={(t) => {
                    setDocType(t);
                    setStep('capture');
                  }}
                />
              )}

              {step === 'capture' && !cameraOn && (
                <CaptureStep
                  docType={docType}
                  onPickFile={() => fileInputRef.current?.click()}
                  onPickXml={() => xmlInputRef.current?.click()}
                  onStartCamera={startCamera}
                  error={error}
                />
              )}

              {step === 'capture' && cameraOn && (
                <CameraStep
                  videoRef={videoRef}
                  onCapture={captureFromCamera}
                  onCancel={() => {
                    stopCamera();
                    setCameraOn(false);
                  }}
                />
              )}

              {step === 'processing' && (
                <ProcessingStep imageUrl={imageUrl} progress={progress} docType={docType} />
              )}

              {step === 'review' && result && (
                <ReviewStep
                  result={result}
                  onRetry={() => {
                    setImageUrl(null);
                    setResult(null);
                    setStep('capture');
                  }}
                />
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-slate-100 dark:border-slate-800 px-5 py-3 flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-800/30">
              {/* Image file input — visible off-screen, NOT display:none, so mobile .click() works */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileSelect}
                className="absolute h-0 w-0 opacity-0 overflow-hidden pointer-events-none"
                style={{ position: 'absolute', left: '-9999px', top: 'auto' }}
                aria-hidden
              />
              {/* XML file input for e-Fatura */}
              <input
                ref={xmlInputRef}
                type="file"
                accept="application/xml,text/xml,.xml"
                onChange={handleFileSelect}
                className="absolute h-0 w-0 opacity-0 overflow-hidden pointer-events-none"
                style={{ position: 'absolute', left: '-9999px', top: 'auto' }}
                aria-hidden
              />
              {step === 'review' && result ? (
                <>
                  <Button variant="ghost" onClick={() => setStep('capture')}>
                    <RefreshCw className="h-4 w-4 mr-1.5" />
                    Yeniden Tara
                  </Button>
                  <Button
                    onClick={handleConfirm}
                    className={`bg-gradient-to-r ${selectedType.gradient} text-white`}
                  >
                    Devam Et
                    <ArrowRight className="h-4 w-4 ml-1.5" />
                  </Button>
                </>
              ) : step === 'select' ? (
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Tesseract.js · Türkçe · Cihazda işlenir
                </span>
              ) : (
                <button
                  onClick={() => setStep('select')}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  ← Belge türünü değiştir
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function DocTypeStep({
  selected,
  onSelect,
}: {
  selected: DocumentType;
  onSelect: (t: DocumentType) => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
          Hangi belgeyi tarayacaksınız?
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Doğru türü seçmek, alanların daha doğru çıkarılmasını sağlar
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {DOC_TYPES.map(({ id, label, desc, Icon, gradient, badge }) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            className={`group relative p-4 rounded-2xl border-2 text-left transition-all ${
              selected === id
                ? 'border-violet-500 bg-violet-50/50 dark:bg-violet-900/20'
                : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800/30'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${gradient}`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <Badge variant="secondary" className="text-[10px] font-semibold uppercase">
                {badge}
              </Badge>
            </div>
            <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{label}</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{desc}</p>
            {selected === id && (
              <div className="absolute top-3 right-3 h-2 w-2 rounded-full bg-violet-500" />
            )}
          </button>
        ))}
      </div>

      <div className="bg-violet-50/50 dark:bg-violet-900/10 border border-violet-100 dark:border-violet-900/30 rounded-xl p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
        <p className="font-semibold text-violet-700 dark:text-violet-300 flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" />
          Gizlilik & Güvenlik
        </p>
        <p>• Tüm OCR işlemi tarayıcınızda yapılır, sunucuya görsel gönderilmez</p>
        <p>• e-Fatura XML dosyaları doğrudan cihazda parse edilir</p>
        <p>• KVKK uyumlu — kişisel verileriniz sistemden asla çıkmaz</p>
      </div>
    </div>
  );
}

function CaptureStep({
  docType,
  onPickFile,
  onPickXml,
  onStartCamera,
  error,
}: {
  docType: DocumentType;
  onPickFile: () => void;
  onPickXml?: () => void;
  onStartCamera: () => void;
  error: string | null;
}) {
  const acceptXml = docType === 'invoice';
  return (
    <div className="space-y-4">
      <div
        className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-8 sm:p-12 text-center bg-slate-50/50 dark:bg-slate-800/30"
        onClick={onPickFile}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onPickFile();
          }
        }}
      >
        <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-violet-500/10 to-fuchsia-500/10 flex items-center justify-center mb-4 pointer-events-none">
          {acceptXml ? (
            <FileCode className="h-8 w-8 text-violet-500" />
          ) : (
            <FileText className="h-8 w-8 text-violet-500" />
          )}
        </div>
        <p className="font-medium text-slate-900 dark:text-slate-100 pointer-events-none">
          {docType === 'payroll' && 'Bordro fotoğrafını buraya sürükle'}
          {docType === 'invoice' && 'Fatura görselini veya e-Fatura XML dosyasını sürükle'}
          {docType === 'bank_statement' && 'Banka ekstresi fotoğrafını buraya sürükle'}
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 pointer-events-none">
          {acceptXml ? 'PNG, JPG, WebP veya XML · Maks 10MB' : 'PNG, JPG, WebP · Maks 10MB'}
        </p>
        <div
          className="mt-6 flex flex-col sm:flex-row gap-2 justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            onClick={onPickFile}
            variant="default"
            className="bg-gradient-to-r from-violet-500 to-fuchsia-500"
            type="button"
          >
            <Upload className="h-4 w-4 mr-2" />
            Dosya Seç
          </Button>
          {acceptXml && onPickXml && (
            <Button onClick={onPickXml} variant="outline" type="button">
              <FileCode className="h-4 w-4 mr-2" />
              XML Seç
            </Button>
          )}
          <Button onClick={onStartCamera} variant="outline" type="button">
            <Camera className="h-4 w-4 mr-2" />
            Kamera ile Çek
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-700 dark:text-red-300">
          <AlertTriangle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

function CameraStep({
  videoRef,
  onCapture,
  onCancel,
}: {
  videoRef: React.RefObject<HTMLVideoElement>;
  onCapture: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] bg-slate-900 rounded-2xl overflow-hidden">
        <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
        <div className="absolute inset-0 border-2 border-white/30 rounded-2xl pointer-events-none">
          <div className="absolute inset-8 border-2 border-dashed border-white/60 rounded-xl" />
        </div>
        <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-red-500 text-white text-xs font-medium flex items-center gap-1.5">
          <div className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
          KAMERA
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={onCancel} className="flex-1">
          İptal
        </Button>
        <Button
          onClick={onCapture}
          className="flex-1 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white"
        >
          <Camera className="h-4 w-4 mr-2" />
          Çek
        </Button>
      </div>
    </div>
  );
}

function ProcessingStep({
  imageUrl,
  progress,
  docType,
}: {
  imageUrl: string | null;
  progress: { status: string; progress: number } | null;
  docType: DocumentType;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      {imageUrl && (
        <div className="relative w-32 h-32 rounded-xl overflow-hidden mb-6 ring-4 ring-violet-100 dark:ring-violet-900/40">
          <img src={imageUrl} alt="Yüklenen belge" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-violet-500/30 to-transparent" />
        </div>
      )}
      <Loader2 className="h-10 w-10 text-violet-500 animate-spin mb-3" />
      <p className="font-medium text-slate-900 dark:text-slate-100">
        {(progress as any)?.message ?? 'Belge analiz ediliyor...'}
      </p>
      <div className="w-64 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden mt-4">
        <motion.div
          className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
          initial={{ width: 0 }}
          animate={{ width: `${(progress?.progress ?? 0) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
        {docType === 'invoice'
          ? 'Fatura işleniyor'
          : docType === 'bank_statement'
            ? 'Ekstre işleniyor'
            : 'Bordro işleniyor'}{' '}
        · ilk seferde dil modeli indirilir
      </p>
    </div>
  );
}

function ReviewStep({ result, onRetry: _onRetry }: { result: AnyExtraction; onRetry: () => void }) {
  if (result.type === 'payroll') {
    return <PayrollReview extraction={result.data} />;
  }
  if (result.type === 'invoice') {
    return <InvoiceReview extraction={result.data} />;
  }
  return <BankReview extraction={result.data} />;
}

function PayrollReview({ extraction }: { extraction: any }) {
  return (
    <div className="space-y-3">
      <ReviewHeader
        title="Maaş Bordrosu"
        confidence={extraction.confidence}
        found={extraction.foundFields.length}
        total={6}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          { key: 'gross', label: 'Brüt Ücret', required: true },
          { key: 'net', label: 'Net Ücret', required: true },
          { key: 'sgk', label: 'SGK İşçi' },
          { key: 'incomeTax', label: 'Gelir Vergisi' },
          { key: 'stampTax', label: 'Damga Vergisi' },
          { key: 'unemployment', label: 'İşsizlik Sigortası' },
        ].map(({ key, label, required }) => {
          const v = extraction[key];
          return (
            <div key={key}>
              <Label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                {label}
                {required && <span className="text-red-500">*</span>}
              </Label>
              <Input
                type="number"
                step="0.01"
                value={v !== null ? String(v) : ''}
                readOnly
                className="text-sm bg-slate-50 dark:bg-slate-800/50"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function InvoiceReview({ extraction }: { extraction: any }) {
  return (
    <div className="space-y-3">
      <ReviewHeader
        title="Fatura"
        confidence={extraction.confidence}
        found={extraction.foundFields.length}
        total={9}
      />

      {extraction.lineItems && extraction.lineItems.length > 0 && (
        <details className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
          <summary className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
            📋 {extraction.lineItems.length} kalem ürün/hizmet
          </summary>
          <div className="mt-3 space-y-1.5 text-xs">
            {extraction.lineItems.slice(0, 10).map((li: any, i: number) => (
              <div
                key={i}
                className="flex justify-between gap-2 p-2 bg-white dark:bg-slate-900 rounded"
              >
                <span className="truncate flex-1">{li.description}</span>
                <span className="font-medium tabular-nums">
                  {li.amount?.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺
                </span>
              </div>
            ))}
          </div>
        </details>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <ReadOnlyField label="Matrah (KDV hariç)" value={extraction.subtotal} />
        <ReadOnlyField
          label="KDV Tutarı"
          value={extraction.kdvTotal}
          suffix={extraction.kdvRate ? `%${extraction.kdvRate}` : undefined}
        />
        <ReadOnlyField label="Toplam (KDV dahil)" value={extraction.total} highlight />
        <ReadOnlyField label="Fatura No" value={extraction.invoiceNumber} isText />
        <ReadOnlyField label="Tarih" value={extraction.invoiceDate} isText />
        <ReadOnlyField label="Tedarikçi" value={extraction.supplierName} isText />
        <ReadOnlyField label="VKN" value={extraction.supplierVkn} isText />
        <ReadOnlyField label="Alıcı" value={extraction.buyerName} isText />
      </div>
    </div>
  );
}

function BankReview({ extraction }: { extraction: any }) {
  const transactions: BankTransaction[] = extraction.transactions || [];
  const totalIncome: number | null = extraction.totalIncome;
  const totalExpense: number | null = extraction.totalExpense;
  const bankName: string | null = extraction.bankName;
  const topCategories = transactions.reduce<Record<string, { count: number; total: number }>>(
    (acc, t: BankTransaction) => {
      const c = t.category;
      if (!acc[c]) acc[c] = { count: 0, total: 0 };
      acc[c].count++;
      acc[c].total += Math.abs(t.amount);
      return acc;
    },
    {},
  );
  const sortedCategories = Object.entries(topCategories)
    .sort(([, a], [, b]) => b.total - a.total)
    .slice(0, 5);

  return (
    <div className="space-y-3">
      <ReviewHeader
        title={bankName ? `${bankName} Ekstresi` : 'Banka Ekstresi'}
        confidence={extraction.confidence}
        found={extraction.foundFields.length}
        total={7}
      />

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
          <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">Toplam Gelir</p>
          <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
            {totalIncome?.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺
          </p>
        </div>
        <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
          <p className="text-xs text-red-700 dark:text-red-300 font-medium">Toplam Gider</p>
          <p className="text-lg font-bold text-red-700 dark:text-red-300 tabular-nums">
            {totalExpense?.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺
          </p>
        </div>
      </div>

      {sortedCategories.length > 0 && (
        <div>
          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
            En çok harcama yapılan kategoriler
          </p>
          <div className="flex flex-wrap gap-1.5">
            {sortedCategories.map(([cat, data]) => {
              const meta = CATEGORY_LABELS[cat as TransactionCategory] ?? CATEGORY_LABELS.other;
              return (
                <Badge key={cat} className={`${meta.color} text-[10px] font-medium`}>
                  {meta.label} · {data.count} ·{' '}
                  {data.total.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}₺
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      <details className="bg-slate-50 dark:bg-slate-800/50 rounded-xl">
        <summary className="text-sm font-medium text-slate-700 dark:text-slate-300 p-3 cursor-pointer">
          📊 {transactions.length} işlem bulundu
        </summary>
        <div className="px-3 pb-3 max-h-60 overflow-y-auto">
          <table className="w-full text-xs">
            <thead className="text-slate-500 sticky top-0 bg-slate-50 dark:bg-slate-800">
              <tr>
                <th className="text-left py-1.5">Tarih</th>
                <th className="text-left py-1.5">Açıklama</th>
                <th className="text-left py-1.5">Kategori</th>
                <th className="text-right py-1.5">Tutar</th>
              </tr>
            </thead>
            <tbody>
              {transactions.slice(0, 50).map((t: BankTransaction, i: number) => {
                const meta = CATEGORY_LABELS[t.category];
                return (
                  <tr key={i} className="border-t border-slate-100 dark:border-slate-700">
                    <td className="py-1 text-slate-600">{t.date}</td>
                    <td className="py-1 truncate max-w-[200px]">{t.description}</td>
                    <td className="py-1">
                      <Badge className={`${meta.color} text-[9px]`}>{meta.label}</Badge>
                    </td>
                    <td
                      className={`py-1 text-right tabular-nums font-medium ${t.amount >= 0 ? 'text-emerald-600' : 'text-red-600'}`}
                    >
                      {t.amount.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </details>

      {extraction.periodStart && extraction.periodEnd && (
        <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
          Dönem: {extraction.periodStart} → {extraction.periodEnd}
        </p>
      )}
    </div>
  );
}

function ReviewHeader({
  title,
  confidence,
  found,
  total,
}: {
  title: string;
  confidence: number;
  found: number;
  total: number;
}) {
  const pct = Math.round(confidence * 100);
  const color =
    pct >= 70
      ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 dark:text-emerald-300'
      : pct >= 40
        ? 'text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-300'
        : 'text-red-600 bg-red-50 dark:bg-red-900/30 dark:text-red-300';

  return (
    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
      <div className="flex items-center gap-2">
        <Edit3 className="h-4 w-4 text-slate-500" />
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {title} çıkarıldı
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {found}/{total} alan doğrulandı
          </p>
        </div>
      </div>
      <div className={`px-2.5 py-1 rounded-full text-xs font-semibold ${color}`}>%{pct} güven</div>
    </div>
  );
}

function ReadOnlyField({
  label,
  value,
  suffix,
  isText,
  highlight,
}: {
  label: string;
  value: number | string | null;
  suffix?: string;
  isText?: boolean;
  highlight?: boolean;
}) {
  let display: string;
  if (value === null || value === undefined || value === '') {
    display = '—';
  } else if (isText) {
    display = String(value);
  } else {
    display = (value as number).toLocaleString('tr-TR', { maximumFractionDigits: 2 });
  }

  return (
    <div>
      <Label className="text-xs font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
        {label}
        {suffix && (
          <Badge variant="secondary" className="text-[9px]">
            {suffix}
          </Badge>
        )}
      </Label>
      <div
        className={`text-sm font-medium tabular-nums px-3 py-2 rounded-lg border ${
          highlight
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-300'
            : 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800/50 dark:border-slate-700 dark:text-slate-200'
        }`}
      >
        {display} {!isText && display !== '—' && '₺'}
      </div>
    </div>
  );
}
