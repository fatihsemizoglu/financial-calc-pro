import DOMPurify from 'dompurify';

/**
 * Print the #calculation-results block in a styled standalone window.
 * Extracted from CalculationDetail to keep the page component lean.
 */

const ALLOWED_TAGS = [
  'p',
  'br',
  'strong',
  'em',
  'b',
  'i',
  'u',
  's',
  'del',
  'ins',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'ul',
  'ol',
  'li',
  'a',
  'span',
  'div',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'caption',
  'blockquote',
  'code',
  'pre',
  'img',
  'hr',
] as const;

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function printCalculationResults(title: string): void {
  const resultsElement = document.getElementById('calculation-results');
  if (!resultsElement) {
    window.print();
    return;
  }

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    window.print();
    return;
  }

  // Escape title to prevent XSS in <title> tag context
  const escapedTitle = escapeHtmlText(title);

  // Sanitize content with DOMPurify — allow rich formatting for print output
  const sanitizedContent = DOMPurify.sanitize(resultsElement.innerHTML, {
    ALLOWED_TAGS: [...ALLOWED_TAGS],
    ALLOWED_ATTR: ['href', 'title', 'src', 'alt', 'class', 'style', 'colspan', 'rowspan'],
    ALLOW_DATA_ATTR: false,
  });

  printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${escapedTitle}</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              padding: 20px;
              max-width: 800px;
              margin: 0 auto;
            }
            h1 {
              color: #1f2937;
              font-size: 24px;
              margin-bottom: 20px;
              border-bottom: 2px solid #10b981;
              padding-bottom: 10px;
            }
            .result-card {
              background: #f9fafb;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 20px;
            }
            .result-item {
              display: flex;
              justify-content: space-between;
              padding: 12px 0;
              border-bottom: 1px solid #e5e7eb;
            }
            .result-item:last-child {
              border-bottom: none;
            }
            .result-label {
              font-weight: 500;
              color: #374151;
            }
            .result-value {
              font-weight: bold;
              color: #059669;
            }
            .footer {
              margin-top: 20px;
              font-size: 12px;
              color: #6b7280;
              text-align: center;
            }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          <div class="result-card">
            ${sanitizedContent}
          </div>
          <div class="footer">
            FinancialCalcPro - ${window.location.href}
          </div>
        </body>
      </html>
    `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
}
