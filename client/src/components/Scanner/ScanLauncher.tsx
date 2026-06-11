import { useState } from 'react';
import { ScanModal, type PayrollFormData, type InvoiceFormData, type BankFormData } from './ScanModal';
import { ScanLine } from 'lucide-react';
import { useLocation } from 'wouter';
import type { DocumentType } from '@/lib/scanner/documentDispatcher';

interface ScanLauncherProps {
  variant?: 'hero' | 'inline' | 'compact';
  label?: string;
  defaultDocType?: DocumentType;
  onComplete?: (type: DocumentType, data: any) => void;
}

/**
 * Reusable launcher that opens the scanner modal and, on confirm,
 * navigates to the appropriate calculation with the values pre-filled.
 */
export function ScanLauncher({
  variant = 'inline',
  label = 'Belge Tara',
  defaultDocType: _defaultDocType,
  onComplete,
}: ScanLauncherProps) {
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();

  const handlePayroll = (data: PayrollFormData) => {
    if (onComplete) {
      onComplete('payroll', data);
      return;
    }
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
    if (onComplete) {
      onComplete('invoice', data);
      return;
    }
    const params = new URLSearchParams();
    if (data.subtotal) params.set('subtotal', String(data.subtotal));
    if (data.kdvTotal) params.set('kdv', String(data.kdvTotal));
    if (data.kdvRate) params.set('rate', String(data.kdvRate));
    setLocation(`/hesaplama/kdv-hesaplama?${params.toString()}`);
  };

  const handleBank = (data: BankFormData) => {
    if (onComplete) {
      onComplete('bank_statement', data);
      return;
    }
    // No specific bank calc yet — could navigate to a generic budget/expense page
    const params = new URLSearchParams();
    if (data.totalIncome) params.set('income', String(data.totalIncome));
    if (data.totalExpense) params.set('expense', String(data.totalExpense));
    if (data.periodStart) params.set('from', data.periodStart);
    if (data.periodEnd) params.set('to', data.periodEnd);
    setLocation(`/karsilastir?${params.toString()}`);
  };

  const classes = {
    hero: 'inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/80 backdrop-blur-md border border-violet-200/60 shadow-sm hover:shadow-md hover:border-violet-300/80 text-sm font-semibold text-violet-700 transition-all dark:bg-slate-800/70 dark:border-violet-800/50 dark:text-violet-200 dark:hover:border-violet-700',
    inline: 'inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white text-sm font-medium shadow-sm hover:shadow-md transition-all',
    compact: 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-medium transition-colors dark:bg-violet-900/30 dark:hover:bg-violet-900/50 dark:text-violet-200',
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={classes[variant]}
        aria-label="Belge tara"
      >
        <ScanLine className={variant === 'compact' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
        {label}
        {variant === 'hero' && (
          <span className="px-1.5 py-0.5 rounded-md bg-violet-100 dark:bg-violet-900/50 text-[10px] font-bold uppercase tracking-wider">
            Yeni
          </span>
        )}
      </button>
      <ScanModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={handlePayroll}
        onInvoiceConfirm={handleInvoice}
        onBankConfirm={handleBank}
      />
    </>
  );
}
