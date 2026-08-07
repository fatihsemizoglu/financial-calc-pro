import writeXlsxFile, { type Row } from 'write-excel-file/browser';

export interface ExcelExportInput {
  title: string;
  description?: string;
  sections?: { label: string; value: string | number }[];
  results?: Record<string, number | string>;
  rows?: Record<string, string | number>[];
  fileName?: string;
}

/**
 * Profesyonel Excel (.xlsx) rapor çıktısı üretir (Feature #2).
 * Başlık, girdi/özet bölümü, sonuç tablosu ve satır verisi içerir.
 *
 * write-excel-file kullanılır (exceljs'in yerine): exceljs ~265KB gzip iken
 * bu paket ~19KB gzip'tir ve ihtiyaç duyulan tüm stilleri destekler
 * (kalın/yazı boyutu, hücre rengi, hizalama, birleştirme, sütun genişliği,
 * dondurulmuş ilk satır `stickyRowsCount` ile).
 */
export async function exportCalculationExcel(input: ExcelExportInput): Promise<void> {
  const rows: Row[] = [];

  const brandColor = '#10B981';

  // Title
  rows.push([
    {
      value: input.title,
      fontWeight: 'bold',
      fontSize: 18,
      textColor: '#1F2937',
      alignVertical: 'center',
      columnSpan: 2,
      height: 34,
    },
    null,
  ]);

  if (input.description) {
    rows.push([
      {
        value: input.description,
        fontSize: 11,
        textColor: '#6B7280',
        columnSpan: 2,
        wrap: true,
      },
      null,
    ]);
  }

  rows.push([null, null]);

  // Sections (girdiler / özet)
  if (input.sections && input.sections.length > 0) {
    rows.push([
      { value: 'Girdiler', fontWeight: 'bold', fontSize: 13, textColor: '#1F2937', columnSpan: 2 },
      null,
    ]);
    for (const s of input.sections) {
      rows.push([
        { value: s.label, textColor: '#374151' },
        { value: s.value, align: 'right' },
      ]);
    }
    rows.push([null, null]);
  }

  // Results
  if (input.results) {
    rows.push([
      {
        value: 'Sonuçlar',
        fontWeight: 'bold',
        fontSize: 13,
        textColor: '#FFFFFF',
        backgroundColor: brandColor,
        alignVertical: 'center',
        columnSpan: 2,
        height: 22,
      },
      null,
    ]);
    for (const [key, value] of Object.entries(input.results)) {
      rows.push([
        { value: key, textColor: '#374151' },
        { value, align: 'right' },
      ]);
    }
    rows.push([null, null]);
  }

  // Data rows (ör. amortisman tablosu)
  if (input.rows && input.rows.length > 0) {
    const firstRow = input.rows[0];
    const keys = firstRow ? Object.keys(firstRow) : [];

    // Başlık hücresi tüm tablo genişliğini kaplasın (2+ sütunlu detay tabloları
    // için); gizlenen hücreler write-excel-file kuralı gereği null olmalı.
    const detailSpan = Math.max(2, keys.length);
    rows.push([
      {
        value: 'Detay Tablosu',
        fontWeight: 'bold',
        fontSize: 13,
        textColor: '#1F2937',
        columnSpan: detailSpan,
      },
      ...Array(Math.max(0, detailSpan - 1)).fill(null),
    ]);

    rows.push(
      keys.map((k) => ({
        value: k,
        fontWeight: 'bold' as const,
        textColor: '#FFFFFF',
        backgroundColor: '#334155',
      })),
    );

    for (const dataRow of input.rows) {
      rows.push(keys.map((k) => ({ value: dataRow[k] ?? '' })));
    }
  }

  // Footer
  rows.push([null, null]);
  rows.push([
    {
      value: `FinancialCalcPro tarafından oluşturuldu — ${new Date().toLocaleString('tr-TR')}`,
      fontSize: 9,
      textColor: '#9CA3AF',
      columnSpan: 2,
    },
    null,
  ]);

  const fileName = `${(input.fileName || input.title || 'rapor').replace(/[^\w-]+/g, '_')}.xlsx`;

  await writeXlsxFile(rows, {
    sheet: 'Rapor',
    // İlk satırı dondur (eski exceljs `ySplit: 1` davranışının karşılığı)
    stickyRowsCount: 1,
    columns: [{ width: 32 }, { width: 22 }],
  }).toFile(fileName);
}
