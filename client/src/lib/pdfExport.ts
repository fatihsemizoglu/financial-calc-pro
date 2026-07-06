interface PdfExportOptions {
  title: string;
  description?: string;
  fields?: { label: string; value: string }[];
  results?: Record<string, number | string>;
  url?: string;
  amortization?: { label: string; value: string | number }[][];
  /** Optional custom company name (defaults to "FinancialCalcPro") */
  companyName?: string;
  /** Optional logo image URL (will be drawn in header) */
  logoUrl?: string;
  /** Optional custom brand color as hex string (defaults to "#10b981") */
  brandColor?: string;
  /** Whether to show "FinancialCalcPro" watermark in footer (default true) */
  showWatermark?: boolean;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function getBrand(hex?: string) {
  const primary = hex ? hexToRgb(hex) : ([16, 185, 129] as [number, number, number]);
  const darken = (c: number) => Math.max(0, c - 40);
  return {
    primary: primary as [number, number, number],
    primaryDark: primary.map(darken) as [number, number, number],
    accent: [59, 130, 246] as [number, number, number],
    bg: [245, 247, 250] as [number, number, number],
    bgLight: [249, 250, 251] as [number, number, number],
    text: [30, 30, 30] as [number, number, number],
    textMuted: [100, 100, 100] as [number, number, number],
    border: [220, 220, 220] as [number, number, number],
  };
}

async function loadLogoImage(logoUrl: string): Promise<string | null> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const loaded = new Promise<string>((resolve, reject) => {
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = reject;
    });
    const timeout = new Promise<null>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), 5000),
    );
    img.src = logoUrl;
    return await Promise.race([loaded, timeout]);
  } catch {
    return null;
  }
}

export async function exportCalculationPdf(options: PdfExportOptions): Promise<void> {
  const {
    title,
    description,
    fields,
    results,
    url,
    amortization,
    companyName,
    logoUrl,
    brandColor,
    showWatermark,
  } = options;
  const BRAND = getBrand(brandColor);
  const brandName = companyName || 'FinancialCalcPro';
  const hasLogo = logoUrl && logoUrl.length > 0;

  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 18;
  const contentWidth = pageWidth - margin * 2;
  let cursorY = 0;

  // --- HEADER ---
  // Top gradient band
  pdf.setFillColor(...BRAND.primary);
  pdf.rect(0, 0, pageWidth, 3, 'F');
  pdf.setFillColor(...BRAND.accent);
  pdf.rect(0, 3, pageWidth * 0.5, 1.5, 'F');
  pdf.setFillColor(...BRAND.primaryDark);
  pdf.rect(pageWidth * 0.5, 3, pageWidth * 0.5, 1.5, 'F');

  cursorY = 16;

  // Brand name + date row
  pdf.setFontSize(9);
  pdf.setTextColor(...BRAND.textMuted);

  // Draw logo if provided
  let logoDataUrl: string | null = null;
  if (hasLogo) {
    logoDataUrl = await loadLogoImage(logoUrl!);
  }

  if (logoDataUrl) {
    try {
      pdf.addImage(logoDataUrl, 'PNG', margin, cursorY - 7, 18, 9);
    } catch {
      logoDataUrl = null;
    }
  }

  if (!logoDataUrl) {
    pdf.text(brandName, margin, cursorY);
  } else {
    pdf.text(brandName, margin + 21, cursorY);
  }

  const dateStr = new Date().toLocaleDateString('tr-TR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  pdf.text(dateStr, pageWidth - margin, cursorY, { align: 'right' });
  cursorY += 10;

  // Title with box accent
  pdf.setFillColor(...BRAND.primary);
  pdf.rect(margin - 2, cursorY - 5, 3, 12, 'F');
  pdf.setFontSize(20);
  pdf.setTextColor(...BRAND.text);
  const titleLines = pdf.splitTextToSize(title, contentWidth - 8);
  pdf.text(titleLines, margin + 5, cursorY);
  cursorY += titleLines.length * 9 + 4;

  // Description
  if (description) {
    pdf.setFontSize(10);
    pdf.setTextColor(80, 80, 80);
    const descLines = pdf.splitTextToSize(description, contentWidth);
    pdf.text(descLines, margin, cursorY);
    cursorY += descLines.length * 5 + 6;
  }

  // Thin separator
  pdf.setDrawColor(...BRAND.border);
  pdf.setLineWidth(0.3);
  pdf.line(margin, cursorY, pageWidth - margin, cursorY);
  cursorY += 8;

  // --- INPUT FIELDS TABLE ---
  if (fields && fields.length > 0) {
    pdf.setFontSize(12);
    pdf.setTextColor(...BRAND.text);
    pdf.text('Giris Degerleri', margin, cursorY);
    cursorY += 6;

    autoTable(pdf, {
      head: [['Parametre', 'Deger']],
      body: fields.map((f) => [f.label, String(f.value)]),
      startY: cursorY,
      margin: { left: margin, right: margin },
      headStyles: {
        fillColor: BRAND.primary,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 10,
      },
      alternateRowStyles: { fillColor: BRAND.bgLight },
      styles: {
        fontSize: 10,
        cellPadding: 5,
        lineColor: BRAND.border,
        lineWidth: 0.1,
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: contentWidth * 0.5 },
        1: { halign: 'right' },
      },
      tableWidth: contentWidth,
    });

    cursorY = (pdf as any).lastAutoTable.finalY + 10;
  }

  // --- RESULTS SECTION ---
  if (results && Object.keys(results).length > 0) {
    // Check page space
    if (cursorY > pageHeight - 60) {
      pdf.addPage();
      cursorY = 20;
    }

    // Highlight box for primary result
    const resultEntries = Object.entries(results);
    const primaryResult = resultEntries[0];
    if (primaryResult) {
      const primaryLabel = primaryResult[0]
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
      const primaryValue =
        typeof primaryResult[1] === 'number'
          ? primaryResult[1].toLocaleString('tr-TR', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })
          : String(primaryResult[1]);

      // Draw highlight box
      pdf.setFillColor(236, 253, 245); // emerald-50
      pdf.roundedRect(margin, cursorY, contentWidth, 18, 3, 3, 'F');
      pdf.setDrawColor(...BRAND.primary);
      pdf.setLineWidth(0.5);
      pdf.roundedRect(margin, cursorY, contentWidth, 18, 3, 3, 'S');

      pdf.setFontSize(10);
      pdf.setTextColor(6, 95, 70); // emerald-800
      pdf.text(primaryLabel, margin + 5, cursorY + 7);
      pdf.setFontSize(14);
      pdf.setTextColor(...BRAND.primaryDark);
      pdf.text(`${primaryValue} TL`, pageWidth - margin - 5, cursorY + 12, { align: 'right' });
      cursorY += 24;
    }

    // Full results table
    pdf.setFontSize(12);
    pdf.setTextColor(...BRAND.text);
    pdf.text('Hesaplama Sonuclari', margin, cursorY);
    cursorY += 6;

    const resultRows = resultEntries.map(([key, value]) => {
      const label = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      const formattedValue =
        typeof value === 'number'
          ? value.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
          : String(value);
      return [label, formattedValue];
    });

    autoTable(pdf, {
      head: [['Sonuc', 'Deger']],
      body: resultRows,
      startY: cursorY,
      margin: { left: margin, right: margin },
      headStyles: {
        fillColor: BRAND.primaryDark,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 10,
      },
      alternateRowStyles: { fillColor: BRAND.bgLight },
      styles: {
        fontSize: 10,
        cellPadding: 5,
        lineColor: BRAND.border,
        lineWidth: 0.1,
      },
      columnStyles: {
        0: { fontStyle: 'bold' },
        1: { halign: 'right' },
      },
      tableWidth: contentWidth,
    });

    cursorY = (pdf as any).lastAutoTable.finalY + 10;
  }

  // --- AMORTIZATION TABLE (new page) ---
  if (amortization && amortization.length > 0 && amortization[0]) {
    pdf.addPage();
    cursorY = 20;

    pdf.setFontSize(14);
    pdf.setTextColor(...BRAND.text);
    pdf.text('Odeme Plani', margin, cursorY);
    cursorY += 8;

    const headers = amortization[0].map((_, i) => {
      const labels = ['Donem', 'Taksit', 'Anapara', 'Faiz', 'Kalan'];
      return labels[i] || `Kolon ${i + 1}`;
    });

    autoTable(pdf, {
      head: [headers.map(String)],
      body: amortization.map((row) => row.map((v) => String(v))),
      startY: cursorY,
      margin: { left: margin, right: margin },
      headStyles: {
        fillColor: BRAND.accent,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 9,
      },
      bodyStyles: { fontSize: 9 },
      alternateRowStyles: { fillColor: BRAND.bgLight },
      styles: {
        cellPadding: 3,
        lineColor: BRAND.border,
        lineWidth: 0.1,
        halign: 'right',
      },
      columnStyles: {
        0: { halign: 'center', fontStyle: 'bold' },
      },
      tableWidth: contentWidth,
      didParseCell: (data: any) => {
        // Bold last row (final payment)
        if (data.row.index === amortization.length - 1) {
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fillColor = [254, 243, 199]; // amber-100
        }
      },
    });
  }

  // --- FOOTER (all pages) ---
  const totalPages = pdf.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    pdf.setPage(i);
    const footerY = pageHeight - 12;

    // Footer line
    pdf.setDrawColor(...BRAND.border);
    pdf.setLineWidth(0.3);
    pdf.line(margin, footerY - 4, pageWidth - margin, footerY - 4);

    pdf.setFontSize(8);
    pdf.setTextColor(...BRAND.textMuted);
    pdf.text(
      showWatermark !== false ? `${brandName} - Profesyonel Finansal Analiz Raporu` : brandName,
      margin,
      footerY,
    );

    // Page number
    pdf.text(`${i} / ${totalPages}`, pageWidth / 2, footerY, { align: 'center' });

    if (url) {
      pdf.setTextColor(59, 130, 246);
      pdf.text(url, pageWidth - margin, footerY, { align: 'right' });
    }
  }

  // Save
  const filename = `${title
    .toLowerCase()
    .replace(/[^a-z0-9gusioc]/gi, '_')
    .substring(0, 50)}.pdf`;
  pdf.save(filename);
}
