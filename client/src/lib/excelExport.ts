import ExcelJS from 'exceljs';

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
 */
export async function exportCalculationExcel(input: ExcelExportInput): Promise<void> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'FinancialCalcPro';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Rapor', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  // Column widths
  sheet.columns = [
    { key: 'label', width: 32 },
    { key: 'value', width: 22 },
  ];

  const brandColor = '10B981';

  // Title
  sheet.mergeCells('A1', 'B1');
  const titleCell = sheet.getCell('A1');
  titleCell.value = input.title;
  titleCell.font = { size: 18, bold: true, color: { argb: '1F2937' } };
  titleCell.alignment = { vertical: 'middle' };
  sheet.getRow(1).height = 34;

  if (input.description) {
    sheet.mergeCells('A2', 'B2');
    const desc = sheet.getCell('A2');
    desc.value = input.description;
    desc.font = { size: 11, color: { argb: '6B7280' } };
  }

  let row = 4;

  // Sections (girdiler / özet)
  if (input.sections && input.sections.length > 0) {
    sheet.mergeCells(row, 1, row, 2);
    const header = sheet.getCell(row, 1);
    header.value = 'Girdiler';
    header.font = { bold: true, size: 13, color: { argb: '1F2937' } };
    row += 1;
    for (const s of input.sections) {
      sheet.getCell(row, 1).value = s.label;
      sheet.getCell(row, 1).font = { color: { argb: '374151' } };
      sheet.getCell(row, 2).value = s.value;
      sheet.getCell(row, 2).alignment = { horizontal: 'right' };
      row += 1;
    }
    row += 1;
  }

  // Results
  if (input.results) {
    sheet.mergeCells(row, 1, row, 2);
    const header = sheet.getCell(row, 1);
    header.value = 'Sonuçlar';
    header.font = { bold: true, size: 13, color: { argb: 'FFFFFF' } };
    header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: brandColor } };
    header.alignment = { vertical: 'middle' };
    sheet.getRow(row).height = 22;
    row += 1;
    for (const [key, value] of Object.entries(input.results)) {
      sheet.getCell(row, 1).value = key;
      sheet.getCell(row, 1).font = { color: { argb: '374151' } };
      sheet.getCell(row, 2).value = value;
      sheet.getCell(row, 2).alignment = { horizontal: 'right' };
      row += 1;
    }
    row += 1;
  }

  // Data rows (ör. amortisman tablosu)
  if (input.rows && input.rows.length > 0) {
    sheet.mergeCells(row, 1, row, 2);
    const header = sheet.getCell(row, 1);
    header.value = 'Detay Tablosu';
    header.font = { bold: true, size: 13, color: { argb: '1F2937' } };
    row += 1;

    const firstRow = input.rows[0];
    const keys = firstRow ? Object.keys(firstRow) : [];
    const headerRow = sheet.getRow(row);
    keys.forEach((k, i) => {
      const cell = headerRow.getCell(i + 1);
      cell.value = k;
      cell.font = { bold: true, color: { argb: 'FFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '334155' } };
    });
    row += 1;

    for (const dataRow of input.rows) {
      const r = sheet.getRow(row);
      keys.forEach((k, i) => {
        r.getCell(i + 1).value = dataRow[k] ?? '';
      });
      row += 1;
    }
  }

  // Footer
  row += 1;
  sheet.mergeCells(row, 1, row, 2);
  sheet.getCell(row, 1).value =
    `FinancialCalcPro tarafından oluşturuldu — ${new Date().toLocaleString('tr-TR')}`;
  sheet.getCell(row, 1).font = { size: 9, color: { argb: '9CA3AF' } };

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(input.fileName || input.title || 'rapor').replace(/[^\w-]+/g, '_')}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
