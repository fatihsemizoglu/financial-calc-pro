import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, Download, Database, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export interface BulkFieldSpec {
  name: string;
  label: string;
}

interface BulkInputDialogProps {
  open: boolean;
  onClose: () => void;
  fields: BulkFieldSpec[];
  onLoadRows: (rows: Record<string, string>[]) => void;
}

/** Feature #9 — Excel/CSV Toplu Veri Girişi. */
export function BulkInputDialog({ open, onClose, fields, onLoadRows }: BulkInputDialogProps) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [fileName, setFileName] = useState('');

  // CSV ayrıştırıcı: virgül/noktalı virgül/sekme + tırnaklı alanları kapsar
  const parseCsv = (text: string): string[][] => {
    const cleaned = text.replace(/^\uFEFF/, '');
    const lines: string[][] = [];
    let current = '';
    let inQuotes = false;
    let row: string[] = [];
    for (let i = 0; i < cleaned.length; i++) {
      const ch = cleaned[i];
      if (inQuotes) {
        if (ch === '"') {
          if (cleaned[i + 1] === '"') {
            current += '"';
            i++;
          } else {
            inQuotes = false;
          }
        } else {
          current += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',' || ch === ';' || ch === '\t') {
        row.push(current.trim());
        current = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && cleaned[i + 1] === '\n') i++;
        row.push(current.trim());
        current = '';
        if (row.some((c) => c !== '')) lines.push(row);
        row = [];
      } else {
        current += ch;
      }
    }
    row.push(current.trim());
    if (row.some((c) => c !== '')) lines.push(row);
    return lines;
  };

  const handleFile = (file: File) => {
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const parsed = parseCsv(text);
      if (parsed.length < 2) {
        toast({
          title: 'Hata',
          description: 'En az bir başlık + bir veri satırı gerekli.',
          variant: 'destructive',
        });
        return;
      }
      const headerRow = parsed[0] ?? [];
      const headers = headerRow.map((h) => h.trim().toLowerCase());
      const fieldIndex = fields.map((f) => {
        const exact = headers.indexOf(f.name.toLowerCase());
        return exact >= 0 ? exact : headers.indexOf(f.label.toLowerCase());
      });
      const mapped: Record<string, string>[] = [];
      for (let r = 1; r < parsed.length; r++) {
        const rec: Record<string, string> = {};
        const dataRow = parsed[r] ?? [];
        fields.forEach((f, i) => {
          const col = fieldIndex[i];
          rec[f.name] = col !== undefined && dataRow[col] !== undefined ? (dataRow[col] ?? '') : '';
        });
        mapped.push(rec);
      }
      setRows(mapped);
      if (mapped.length === 0) {
        toast({ title: 'Uyarı', description: 'Veri satırı bulunamadı.', variant: 'destructive' });
      }
    };
    reader.readAsText(file);
  };

  const downloadTemplate = () => {
    const header = fields.map((f) => f.label).join(',');
    const sample = fields.map(() => '1000').join(',');
    const blob = new Blob([`\uFEFF${header}\n${sample}\n`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'toplu-giris-sablonu.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const apply = () => {
    if (rows.length === 0) {
      toast({ title: 'Uyarı', description: 'Önce bir dosya yükleyin.', variant: 'destructive' });
      return;
    }
    onLoadRows(rows);
    setRows([]);
    setFileName('');
    onClose();
    toast({ title: 'Yüklendi', description: `${rows.length} satır senaryo olarak eklendi.` });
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
            className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
          >
            <div className="h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />
            <div className="p-6">
              <button
                onClick={onClose}
                className="absolute top-3 right-3 p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4">
                <Database className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-1">Toplu Veri Girişi</h3>
              <p className="text-sm text-slate-500 mb-5">
                CSV yükleyerek birden fazla senaryoyu aynı anda girin. Beklenen sütunlar:{' '}
                <span className="text-slate-700 font-medium">
                  {fields.map((f) => f.label).join(', ')}
                </span>
              </p>

              <div className="space-y-4">
                <button
                  onClick={downloadTemplate}
                  className="inline-flex items-center gap-2 text-sm text-emerald-600 hover:text-emerald-700"
                >
                  <Download className="h-4 w-4" /> Örnek şablon indir (.csv)
                </button>

                <button
                  onClick={() => fileRef.current?.click()}
                  className="w-full flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 hover:border-emerald-400 bg-slate-50 hover:bg-emerald-50 p-6 transition-colors"
                >
                  <Upload className="h-6 w-6 text-slate-400" />
                  <span className="text-sm text-slate-600">
                    {fileName || 'CSV dosyası seçmek için tıklayın'}
                  </span>
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv,text/csv,text/plain"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFile(file);
                    e.target.value = '';
                  }}
                />

                {rows.length > 0 && (
                  <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3">
                    <div className="flex items-center gap-2 text-sm text-emerald-700">
                      <CheckCircle2 className="h-5 w-5" />
                      <span>
                        <strong>{rows.length}</strong> satır hazır
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">{fileName}</div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-1">
                  <Button variant="ghost" onClick={onClose}>
                    İptal
                  </Button>
                  <Button
                    onClick={apply}
                    disabled={rows.length === 0}
                    className="bg-gradient-to-r from-emerald-500 to-cyan-500 text-white shadow-lg hover:opacity-90"
                  >
                    Senaryoları Uygula
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
