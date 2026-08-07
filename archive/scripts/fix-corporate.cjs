const { createClient } = require('@supabase/supabase-js');

const sb = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
);

const EXTRA_CSS = `
.radio-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px;margin-bottom:4px}
.radio-grid .radio-opt{position:relative}
.radio-grid .radio-opt input{position:absolute;opacity:0;pointer-events:none}
.radio-grid .radio-opt label{display:flex;align-items:center;justify-content:center;padding:10px 8px;border:1.5px solid #cbd5e1;border-radius:4px;cursor:pointer;font-weight:600;font-size:.85rem;color:#475569;background:#fff;text-align:center;transition:all .2s;min-height:42px;font-family:'Inter',sans-serif}
.radio-grid .radio-opt input:checked+label{background:#0f2a54;border-color:#0f2a54;color:#fff;font-weight:700}
.radio-grid .radio-opt label:hover{border-color:#0f2a54}
.radio-grid.cols-2,.radio-grid.cols-3{grid-template-columns:repeat(2,1fr)}
.radio-grid.cols-3{grid-template-columns:repeat(3,1fr)}
@media(max-width:480px){.radio-grid,.radio-grid.cols-2,.radio-grid.cols-3{grid-template-columns:1fr}}
.input-group{width:100%}
.input-group .input-wrap{position:relative;display:flex;align-items:center}
.input-group input,.input-group select{width:100%;padding:10px 36px 10px 12px;background:#fff;border:1.5px solid #cbd5e1;border-radius:4px;font-family:'Inter',sans-serif;font-size:.95rem;font-weight:600;color:#000!important;transition:all .2s}
.input-group input:focus,.input-group select:focus{outline:none;border-color:#0f2a54;box-shadow:0 0 0 3px rgba(15,42,84,.12)}
.input-group .field{display:flex;align-items:center;gap:6px;margin-bottom:5px;font-size:.78rem;font-weight:700;color:#1e3a5f;text-transform:uppercase;letter-spacing:.5px;font-style:normal}
.input-group .field .ico{width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;background:rgba(15,42,84,.08);border-radius:4px;font-size:.7rem}
.input-group .unit{position:absolute;right:12px;font-size:.82rem;font-weight:700;color:#0f2a54;pointer-events:none}
.input-group select{appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%230f2a54' stroke-width='2.5'><polyline points='6 9 12 15 18 9'/></svg>")!important;background-repeat:no-repeat!important;background-position:right 12px center!important;padding-right:32px!important}
.input-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:600px){.input-grid{grid-template-columns:1fr}}
.result-card.total{grid-column:1/-1;background:linear-gradient(135deg,rgba(15,42,84,.06),rgba(20,83,45,.04));border-color:rgba(15,42,84,.2)}
.result-card.total .rvalue{background:linear-gradient(135deg,#0f2a54,#14532d);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;font-size:1.3rem}
`;

async function fetchHtml(slug) {
  const { data, error } = await sb
    .from('calculations')
    .select('custom_html')
    .eq('slug', slug)
    .single();
  if (error) throw new Error(`${slug} fetch: ${error.message}`);
  if (!data?.custom_html) throw new Error(`${slug}: no custom_html`);
  return data.custom_html;
}

async function updateHtml(slug, html) {
  const { error } = await sb.from('calculations').update({ custom_html: html }).eq('slug', slug);
  if (error) console.error(`${slug}: UPDATE FAILED - ${error.message}`);
  else console.log(`${slug}: OK`);
}

function injectCss(html, extraCss) {
  const styleMatch = html.match(/<style>[\s\S]*?<\/style>/);
  if (!styleMatch) return html;
  const existing = styleMatch[0];
  const updated = existing.replace('</style>', extraCss + '\n</style>');
  return html.replace(existing, updated);
}

function fixResultGrid(html, cols, mobileCols) {
  const styleMatch = html.match(/<style>[\s\S]*?<\/style>/);
  if (!styleMatch) return html;
  let css = styleMatch[0];
  css = css.replace(
    /\.result-grid\{display:grid;grid-template-columns:repeat\(4,1fr\);gap:8px;padding:12px 16px\}/,
    `.result-grid{display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px;padding:12px 16px}`,
  );
  css = css.replace(
    /@media\(max-width:600px\)\{\.result-grid\{grid-template-columns:repeat\(2,1fr\)\}\}/,
    `@media(max-width:600px){.result-grid{grid-template-columns:repeat(${mobileCols},1fr)}}`,
  );
  return html.replace(styleMatch[0], css);
}

// ──────────────────────────────────────────────
// GROUP B: Remove duplicate card-head/card-body, close card properly, add CSS
// ──────────────────────────────────────────────

async function fixGroupB(slug, headText) {
  try {
    let h = await fetchHtml(slug);
    const original = h;

    // 1. Remove duplicate inner card-head + card-body (keep outer pair)
    h = h.replace(
      new RegExp(
        '(<div class="card-head"><h2>' +
          headText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
          '</h2></div>\\s*<div class="card-body">)\\s*<div class="card-head"><h2>[^<]*</h2></div>\\s*<div class="card-body">',
      ),
      '$1',
    );

    // 2. Remove the stray </div> that was closing the inner card-body (it's the last </div> before the button)
    h = h.replace(
      /\n[ \t]*<\/div>\s*\n\s*<button class="btn-corp green"/,
      '\n<button class="btn-corp green"',
    );

    // 3. Close card-body + card after the button, before empty-state
    h = h.replace(/(<\/button>\s*)\n\s*(<div class="empty-state")/, '$1  </div>\n</div>\n\n$2');

    // 4. Inject missing CSS classes
    h = injectCss(h, EXTRA_CSS);

    if (h === original) {
      console.log(`${slug}: no changes needed`);
      return;
    }
    await updateHtml(slug, h);
  } catch (e) {
    console.error(`${slug}: ${e.message}`);
  }
}

// ──────────────────────────────────────────────
// GROUP C: Add CSS for old class names
// ──────────────────────────────────────────────

const KIRA_CSS = `
.row{display:flex;flex-direction:column;gap:4px;margin-bottom:14px}
.row label{display:flex;align-items:center;gap:6px;font-size:.78rem;font-weight:700;color:#1e3a5f;text-transform:uppercase;letter-spacing:.5px;margin-bottom:2px}
.row .input-group{display:flex;align-items:center;gap:8px;position:relative}
.row .input-group span{font-size:.9rem;font-weight:700;color:#0f2a54;flex-shrink:0}
.row .input-group input{flex:1;padding:10px 12px;background:#fff;border:1.5px solid #cbd5e1;border-radius:4px;font-family:'Inter',sans-serif;font-size:.95rem;font-weight:600;color:#000!important;transition:all .2s}
.row .input-group input:focus{outline:none;border-color:#0f2a54;box-shadow:0 0 0 3px rgba(15,42,84,.12)}
.radio-group{display:flex;gap:8px;flex-wrap:wrap}
.radio-group label{display:flex;align-items:center;gap:6px;padding:9px 14px;border:1.5px solid #cbd5e1;border-radius:4px;cursor:pointer;font-weight:600;font-size:.85rem;color:#475569;background:#fff;transition:all .2s}
.radio-group input[type="radio"]{accent-color:#0f2a54;margin:0;width:16px;height:16px}
.radio-group label:has(input:checked){background:#0f2a54;border-color:#0f2a54;color:#fff}
.radio-group label:hover{border-color:#0f2a54}
.expense-box{background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:14px;margin-bottom:14px}
.subhead{font-size:.85rem;color:#475569;margin-bottom:18px;padding:10px 14px;background:#fef9e7;border:1px solid #fde68a;border-radius:4px;line-height:1.5}
.subhead strong{color:#92400e}
.result-area{background:#fff;border:1px solid #cbd5e1;border-radius:6px;overflow:hidden;margin-top:10px}
.result-item{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #e2e8f0}
.result-item:last-child{border-bottom:none}
.result-item .label{font-size:.82rem;font-weight:600;color:#475569}
.result-item .value{font-family:'JetBrains Mono',monospace;font-size:1rem;font-weight:800;color:#0f172a}
.result-item .value.negative{color:#dc2626}
.result-item .value.zero{color:#9ca3af}
.result-item.total{background:linear-gradient(135deg,rgba(15,42,84,.04),rgba(20,83,45,.03));border-top:2px solid rgba(15,42,84,.15)}
.result-item.total .label{font-size:.85rem;color:#0f2a54;font-weight:800;text-transform:uppercase;letter-spacing:.5px}
.result-item.total .value{font-size:1.15rem;background:linear-gradient(135deg,#0f2a54,#14532d);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.footnote{background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:12px 16px;margin-top:16px;font-size:.82rem;color:#475569;line-height:1.5}
.footnote strong{color:#1e3a5f}
`;

const DAMGA_CSS = `
.calc-title{font-family:'Plus Jakarta Sans',sans-serif;font-size:.85rem;font-weight:700;color:#0f2a54;margin-bottom:16px;padding-bottom:8px;border-bottom:1.5px solid #e2e8f0;text-transform:uppercase;letter-spacing:1px;display:flex;align-items:center;gap:8px;justify-content:space-between}
.calc-title small{font-size:.7rem;font-weight:500;color:#64748b;text-transform:none;letter-spacing:0}
.calc-row{display:flex;flex-direction:column;gap:14px}
.calc-line1,.calc-line2{width:100%}
.calc-group{display:flex;flex-direction:column;gap:6px;margin-bottom:14px}
.calc-group label{display:flex;align-items:center;gap:6px;font-size:.78rem;font-weight:700;color:#1e3a5f;text-transform:uppercase;letter-spacing:.5px}
.calc-group select,.calc-group input{width:100%;padding:10px 12px;background:#fff;border:1.5px solid #cbd5e1;border-radius:4px;font-family:'Inter',sans-serif;font-size:.95rem;font-weight:600;color:#000!important;transition:all .2s}
.calc-group select:focus,.calc-group input:focus{outline:none;border-color:#0f2a54;box-shadow:0 0 0 3px rgba(15,42,84,.12)}
.calc-group select{appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%230f2a54' stroke-width='2.5'><polyline points='6 9 12 15 18 9'/></svg>")!important;background-repeat:no-repeat!important;background-position:right 12px center!important;padding-right:32px!important}
.calc-hint{font-size:.72rem;color:#64748b;margin-top:2px;font-style:italic}
.calc-result-box{max-width:780px;margin:0 auto 16px;background:#fff;border:1px solid #cbd5e1;border-top:none;text-align:center;padding:22px 20px 20px;position:relative;overflow:hidden}
.calc-result-box::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#0f2a54,#14532d)}
.result-label{color:#64748b;font-size:.72rem;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;margin-bottom:6px}
.result-amount{font-family:'Plus Jakarta Sans',sans-serif;font-size:clamp(1.8rem,4vw,2.4rem);font-weight:900;background:linear-gradient(135deg,#0f2a54 0%,#14532d 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;line-height:1.05;margin-bottom:4px}
.result-amount span{font-size:1rem;font-weight:700}
.result-badge{display:inline-block;background:rgba(15,42,84,.08);padding:3px 12px;border-radius:3px;font-size:.7rem;font-weight:600;color:#0f2a54;text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px}
.result-note{color:#475569;font-size:.82rem;margin-top:6px}
.rates-section{max-width:780px;margin:0 auto 16px;background:#fff;border:1px solid #cbd5e1;border-radius:6px;overflow:hidden}
.rates-section h2{font-family:'Plus Jakarta Sans',sans-serif;font-size:.85rem;font-weight:700;color:#0f2a54;padding:12px 16px;border-bottom:1px solid #e2e8f0;text-transform:uppercase;letter-spacing:1px;display:flex;align-items:center;gap:8px}
.rates-grid{display:grid;grid-template-columns:1fr;padding:0}
.rate-item{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-bottom:1px solid #e2e8f0;font-size:.85rem}
.rate-item:last-child{border-bottom:none}
.rate-name{color:#1e3a5f;font-weight:600}
.rate-value{font-family:'JetBrains Mono',monospace;font-size:.85rem;font-weight:700;color:#0f2a54}
.rate-value.maktu{color:#14532d}
`;

async function fixKira() {
  try {
    let h = await fetchHtml('2026-kira-vergisi-robotu');
    const original = h;

    // Remove the <h1> inside card-body (already have page-header)
    h = h.replace(/<h1>🏠 2026 Kira Vergisi Robotu<\/h1>\s*/, '');

    // Add Yeniden Hesapla button if missing
    if (!h.includes('Yeniden Hesapla') && !h.includes('id="recalcBtn"')) {
      h = h.replace(
        /(<div class="footnote">)/,
        '  <button class="btn-corp green" id="recalcBtn" type="button" style="margin-top:18px"><span>🔄</span> Yeniden Hesapla</button>\n\n$1',
      );
    }

    // Add reset button handler in script
    if (!h.includes('recalcBtn')) {
      h = h.replace(
        /(hesapla\(\);[\s]*\}\);[\s]*[\s]*\/\/ Sayfa)/,
        "hesapla();\n    });\n\n    document.getElementById('recalcBtn')?.addEventListener('click', hesapla);\n\n    // Sayfa",
      );
    }

    // Inject CSS
    h = injectCss(h, KIRA_CSS);

    if (h !== original) {
      await updateHtml('2026-kira-vergisi-robotu', h);
    } else {
      console.log('2026-kira-vergisi-robotu: no changes needed');
    }
  } catch (e) {
    console.error('2026-kira-vergisi-robotu:', e.message);
  }
}

async function fixDamga() {
  try {
    let h = await fetchHtml('2026-damga-vergisi-hesaplama-robotu');
    const original = h;

    // Inject CSS
    h = injectCss(h, DAMGA_CSS);

    if (h !== original) {
      await updateHtml('2026-damga-vergisi-hesaplama-robotu', h);
    } else {
      console.log('2026-damga-vergisi-hesaplama-robotu: no changes needed');
    }
  } catch (e) {
    console.error('2026-damga-vergisi-hesaplama-robotu:', e.message);
  }
}

// ──────────────────────────────────────────────
// MAIN
// ──────────────────────────────────────────────

async function main() {
  // Group B - fix structure and add CSS
  await fixGroupB('kdv-hesaplama', 'Hesaplama Bilgileri');
  await fixGroupB('kar-hesaplama', 'Hesap Bilgileri');
  await fixGroupB('serbest-meslek-makbuzu-hesaplama', 'Makbuz Bilgileri');
  await fixGroupB('kdv-tevkifat-hesaplama', 'Fatura Bilgileri');
  await fixGroupB('fazla-mesai-hesaplama', 'Mesai Bilgileri');

  // Fix KDV result grid specifically (3 cards, not 4)
  try {
    let h = await fetchHtml('kdv-hesaplama');
    const updated = fixResultGrid(h, 3, 1);
    if (updated !== h) {
      await updateHtml('kdv-hesaplama', updated);
    }
  } catch (e) {
    console.error('kdv-hesaplama result-grid fix:', e.message);
  }

  // Group C - add CSS for old class names
  await fixKira();
  await fixDamga();

  console.log('\nDone');
}

main().catch(console.error);
