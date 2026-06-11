import { useState } from 'react';
import { motion } from 'framer-motion';
import { ScanModal, type PayrollFormData, type InvoiceFormData, type BankFormData } from './ScanModal';
import { FileText, Receipt, Building2, Camera, ScanLine } from 'lucide-react';
import { useLocation } from 'wouter';
import type { DocumentType } from '@/lib/scanner/documentDispatcher';

interface ScannerOption {
  type: DocumentType;
  label: string;
  shortLabel: string;
  desc: string;
  Icon: typeof FileText;
  gradient: string;
  glow: string;
  ringHover: string;
  textHover: string;
  badge?: string;
}

const SCANNER_OPTIONS: ScannerOption[] = [
  {
    type: 'payroll',
    label: 'Maaş Bordrosu',
    shortLabel: 'Bordro',
    desc: 'Brüt/net, SGK, vergi',
    Icon: FileText,
    gradient: 'from-violet-500 to-fuchsia-500',
    glow: 'bg-violet-500/20',
    ringHover: 'hover:border-violet-400 dark:hover:border-violet-500',
    textHover: 'group-hover:text-violet-700 dark:group-hover:text-violet-300',
    badge: 'Popüler',
  },
  {
    type: 'invoice',
    label: 'Fatura',
    shortLabel: 'Fatura',
    desc: 'KDV, matrah, e-Fatura XML',
    Icon: Receipt,
    gradient: 'from-emerald-500 to-teal-500',
    glow: 'bg-emerald-500/20',
    ringHover: 'hover:border-emerald-400 dark:hover:border-emerald-500',
    textHover: 'group-hover:text-emerald-700 dark:group-hover:text-emerald-300',
    badge: 'e-Fatura',
  },
  {
    type: 'bank_statement',
    label: 'Banka Ekstresi',
    shortLabel: 'Ekstre',
    desc: 'Hesap hareketleri analizi',
    Icon: Building2,
    gradient: 'from-blue-500 to-cyan-500',
    glow: 'bg-blue-500/20',
    ringHover: 'hover:border-blue-400 dark:hover:border-blue-500',
    textHover: 'group-hover:text-blue-700 dark:group-hover:text-blue-300',
    badge: 'Yeni',
  },
];

/**
 * Three beautiful scanner cards for the hero, each opening the
 * scanner modal pre-selected to that document type.
 */
export function ScannerTrio() {
  const [openDocType, setOpenDocType] = useState<DocumentType | null>(null);
  const [, setLocation] = useLocation();

  const handlePayroll = (data: PayrollFormData) => {
    const params = new URLSearchParams();
    if (data.gross) params.set('gross', String(data.gross));
    if (data.net) params.set('net', String(data.net));
    if (data.sgk) params.set('sgk', String(data.sgk));
    if (data.incomeTax) params.set('incomeTax', String(data.incomeTax));
    if (data.stampTax) params.set('stampTax', String(data.stampTax));
    if (data.unemployment) params.set('unemployment', String(data.unemployment));
    setLocation(`/hesaplama/net-maas-hesaplama?${params.toString()}`);
  };

  const handleInvoice = (data: InvoiceFormData) => {
    const params = new URLSearchParams();
    if (data.subtotal) params.set('subtotal', String(data.subtotal));
    if (data.kdvTotal) params.set('kdv', String(data.kdvTotal));
    if (data.kdvRate) params.set('rate', String(data.kdvRate));
    setLocation(`/hesaplama/kdv-hesaplama?${params.toString()}`);
  };

  const handleBank = (data: BankFormData) => {
    const params = new URLSearchParams();
    if (data.totalIncome) params.set('income', String(data.totalIncome));
    if (data.totalExpense) params.set('expense', String(data.totalExpense));
    if (data.periodStart) params.set('from', data.periodStart);
    if (data.periodEnd) params.set('to', data.periodEnd);
    setLocation(`/karsilastir?${params.toString()}`);
  };

  return (
    <>
      <div className="w-full max-w-3xl">
        {/* Mini label */}
        <div className="flex items-center justify-center gap-2 mb-3">
          <Camera className="h-3.5 w-3.5 text-slate-500" />
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            veya fotoğrafını çekip otomatik doldur
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SCANNER_OPTIONS.map((opt, i) => {
            const { Icon } = opt;
            return (
              <motion.button
                key={opt.type}
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.08, duration: 0.4 }}
                onClick={() => setOpenDocType(opt.type)}
                className={`group relative overflow-hidden flex flex-col items-start gap-2 p-4 rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-lg ${opt.ringHover} transition-all text-left dark:border-slate-700 dark:bg-slate-800/60`}
                aria-label={`${opt.label} tara`}
              >
                {/* Hover glow */}
                <div
                  className={`absolute -inset-1 -z-10 rounded-2xl ${opt.glow} opacity-0 group-hover:opacity-100 blur-xl transition-opacity`}
                />

                {/* Header row */}
                <div className="flex items-center justify-between w-full">
                  <div
                    className={`p-2.5 rounded-xl bg-gradient-to-br ${opt.gradient} shadow-md group-hover:scale-110 transition-transform`}
                  >
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  {opt.badge && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      {opt.badge}
                    </span>
                  )}
                </div>

                {/* Label & desc */}
                <div>
                  <p
                    className={`font-semibold text-sm text-slate-800 dark:text-slate-100 transition-colors ${opt.textHover}`}
                  >
                    {opt.label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {opt.desc}
                  </p>
                </div>

                {/* Bottom subtle action hint */}
                <div className="flex items-center gap-1 text-[11px] text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors mt-1">
                  <ScanLine className="h-3 w-3" />
                  <span>Otomatik doldur</span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      <ScanModal
        isOpen={openDocType !== null}
        onClose={() => setOpenDocType(null)}
        defaultDocType={openDocType ?? 'payroll'}
        skipSelect
        onConfirm={handlePayroll}
        onInvoiceConfirm={handleInvoice}
        onBankConfirm={handleBank}
      />
    </>
  );
}
