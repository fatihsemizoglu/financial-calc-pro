import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const SUPA_URL = 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SUPA_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE';
const sb = createClient(SUPA_URL, SUPA_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ─── Glass-morphism CSS (matching site design) ───────────────────
const GM_CSS = `
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:transparent!important}
body{font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;background:linear-gradient(180deg,#f8fafc 0%,#ffffff 50%,#f5f3ff 100%);min-height:100vh;padding:20px 16px;color:#1e293b;overflow-x:hidden;-webkit-font-smoothing:antialiased}
.orbs{position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden}
.orb{position:absolute;border-radius:50%;filter:blur(70px);opacity:.45}
.orb-1{width:420px;height:420px;background:#c4b5fd;top:-120px;left:-100px;animation:fl 14s ease-in-out infinite}
.orb-2{width:380px;height:380px;background:#f0abfc;top:30%;right:-120px;animation:fl 16s ease-in-out infinite reverse;animation-delay:-3s}
.orb-3{width:460px;height:460px;background:#a5b4fc;bottom:-180px;left:30%;animation:fl 18s ease-in-out infinite;animation-delay:-6s}
.orb-4{width:280px;height:280px;background:#ddd6fe;top:55%;left:8%;animation:fl 12s ease-in-out infinite reverse;animation-delay:-2s;opacity:.35}
@keyframes fl{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(40px,-30px) scale(1.08)}66%{transform:translate(-30px,40px) scale(.95)}}
.dot-grid{position:fixed;inset:0;pointer-events:none;z-index:0;opacity:.4;background-image:radial-gradient(circle,#a78bfa 1px,transparent 1px);background-size:28px 28px;mask-image:radial-gradient(ellipse 70% 55% at 50% 40%,#000 25%,transparent 75%);-webkit-mask-image:radial-gradient(ellipse 70% 55% at 50% 40%,#000 25%,transparent 75%)}
.container{position:relative;z-index:1;max-width:980px;margin:0 auto}
.pill{display:inline-flex;align-items:center;gap:8px;padding:6px 16px;border-radius:9999px;background:rgba(255,255,255,.7);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(167,139,250,.3);box-shadow:0 1px 2px rgba(0,0,0,.04);margin-bottom:18px}
.pill .dot{position:relative;width:8px;height:8px;flex-shrink:0}
.pill .dot::before{content:'';position:absolute;inset:0;border-radius:50%;background:#8b5cf6;animation:pi 1.8s cubic-bezier(0,0,0.2,1) infinite}
.pill .dot::after{content:'';position:absolute;inset:0;border-radius:50%;background:#8b5cf6}
@keyframes pi{75%,100%{transform:scale(2);opacity:0}}
.pill .text{font-size:12px;font-weight:700;color:#6d28d9;text-transform:uppercase;letter-spacing:.6px}
.header{text-align:center;margin-bottom:28px;padding:8px 0;position:relative;z-index:2}
.header::after{content:'';position:absolute;inset:-20px -40px;z-index:-1;background:linear-gradient(135deg,rgba(139,92,246,.12) 0%,rgba(217,70,239,.08) 50%,rgba(99,102,241,.10) 100%);border-radius:32px;filter:blur(40px);opacity:.9}
h1{font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:clamp(1.8rem,4vw,2.6rem);font-weight:800;color:#1e293b;letter-spacing:-.02em;line-height:1.15;margin-bottom:10px;text-shadow:0 2px 20px rgba(139,92,246,.15)!important}
h1 .brand{background:linear-gradient(135deg,#7c3aed 0%,#c026d3 35%,#4f46e5 70%,#7c3aed 100%)!important;background-size:200% 200%!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;animation:gs 8s ease infinite;filter:drop-shadow(0 4px 12px rgba(139,92,246,.25));font-weight:900!important}
@keyframes gs{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.subtitle{color:#64748b;font-size:1rem;max-width:600px;margin:0 auto}
.card{background:rgba(255,255,255,.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(167,139,250,.18);border-radius:20px;padding:22px;box-shadow:0 8px 32px rgba(139,92,246,.08),0 0 0 1px rgba(255,255,255,.5) inset;margin-bottom:20px}
.card-title{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.05rem;font-weight:700;margin-bottom:14px;display:flex;align-items:center;gap:10px}
.card-title .ico{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:linear-gradient(135deg,rgba(139,92,246,.15),rgba(217,70,239,.15));font-size:1rem}
.input-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
@media(max-width:600px){.input-grid{grid-template-columns:1fr}}
.input-group{background:rgba(255,255,255,.6);padding:14px 16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.15);transition:all .3s}
.input-group:hover{border-color:rgba(167,139,250,.35)}
.input-group:focus-within{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.12)}
label{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#475569;font-size:.85rem;font-weight:600}
label .ico{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:linear-gradient(135deg,rgba(139,92,246,.12),rgba(217,70,239,.12));color:#8b5cf6;font-size:.95rem}
.input-wrap{position:relative;display:flex;align-items:center}
input[type="text"]{width:100%;padding:11px 52px 11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1.05rem;font-weight:700;transition:all .25s;font-family:inherit}
input[type="text"]:focus{outline:none;border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15)}
input[type="date"]{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:600;transition:all .25s;font-family:inherit}
input[type="date"]:focus{outline:none;border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15)}
select{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:600;transition:all .25s;font-family:inherit;appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b5cf6' stroke-width='2.5'><polyline points='6 9 12 15 18 9'/></svg>");background-repeat:no-repeat;background-position:right 14px center;padding-right:36px}
select:focus{outline:none;border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15)}
.unit{position:absolute;right:14px;color:#94a3b8;font-size:.85rem;font-weight:600;pointer-events:none}
.calc-btn{width:100%;padding:16px;background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);background-size:200% 200%;color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700;cursor:pointer;transition:all .3s;box-shadow:0 10px 28px rgba(139,92,246,.35);display:flex;align-items:center;justify-content:center;gap:10px;letter-spacing:.2px;font-family:inherit;animation:gs2 6s ease infinite}
.calc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(139,92,246,.5)}
.calc-btn:active{transform:translateY(0)}
@keyframes gs2{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.empty-state{text-align:center;padding:40px 20px;background:rgba(255,255,255,.6);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1.5px dashed rgba(167,139,250,.35);border-radius:20px;margin-top:24px;animation:su .5s cubic-bezier(.16,1,.3,1)}
.empty-state.hidden{display:none}
.empty-icon{font-size:2.4rem;margin-bottom:10px;display:inline-block;animation:bo 2.4s ease-in-out infinite}
@keyframes bo{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.empty-title{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.05rem;font-weight:700;margin-bottom:4px}
.empty-sub{color:#64748b;font-size:.88rem;max-width:420px;margin:0 auto}
.results{margin-top:24px}
.results.hidden{display:none}
.headline{text-align:center;background:linear-gradient(135deg,rgba(139,92,246,.06) 0%,rgba(217,70,239,.04) 100%);border:1.5px solid rgba(139,92,246,.25);border-radius:20px;padding:24px 20px;margin-bottom:20px;position:relative;overflow:hidden}
.headline::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#8b5cf6,#d946ef,#6366f1)}
.headline-label{color:#64748b;font-size:.78rem;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;margin-bottom:8px}
.headline-value{font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:clamp(2rem,5vw,2.8rem);font-weight:900;background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;line-height:1.05;margin-bottom:6px;word-break:break-word;letter-spacing:-.02em}
.headline-sub{color:#475569;font-size:.88rem}
.headline-sub b{color:#1e293b}
.result-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
@media(max-width:600px){.result-grid{grid-template-columns:1fr}}
.result-card{background:#fff;padding:16px 18px;border-radius:14px;border:1.5px solid rgba(167,139,250,.12);box-shadow:0 2px 8px rgba(139,92,246,.04);transition:all .3s}
.result-card:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(139,92,246,.1);border-color:rgba(167,139,250,.3)}
.result-card .rlabel{color:#64748b;font-size:.82rem;font-weight:600;margin-bottom:6px}
.result-card .rvalue{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.2rem;font-weight:800}
.result-card .rvalue.positive{color:#059669}
.result-card .rvalue.negative{color:#dc2626}
.result-card.total{background:linear-gradient(135deg,#8b5cf6,#d946ef);border-color:transparent;color:#fff;grid-column:1/-1}
.result-card.total .rlabel{color:rgba(255,255,255,.9)}
.result-card.total .rvalue{color:#fff;font-size:1.4rem}
.footer-note{text-align:center;color:#94a3b8;font-size:.8rem;margin-top:18px;font-style:italic}
@keyframes su{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
.old-style-card, .sub-section, .expense-box, .card {
  background: rgba(255,255,255,.78);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(167,139,250,.18);
  border-radius: 20px;
  padding: 22px;
  box-shadow: 0 8px 32px rgba(139,92,246,.08), 0 0 0 1px rgba(255,255,255,.5) inset;
  margin-bottom: 20px;
}
.radio-group{display:flex;flex-wrap:wrap;gap:8px;padding:8px 0}
.radio-group label{display:flex;align-items:center;gap:8px;font-weight:600;font-size:.9rem;color:#1e293b;cursor:pointer;padding:8px 16px;background:rgba(255,255,255,.6);border:1.5px solid rgba(167,139,250,.15);border-radius:10px;transition:all .25s}
.radio-group label:hover{border-color:rgba(167,139,250,.4);background:#fff}
.radio-group input[type="radio"]:checked+label,.radio-group label:has(input:checked){background:linear-gradient(135deg,rgba(139,92,246,.1),rgba(217,70,239,.08));border-color:#8b5cf6;color:#6d28d9;box-shadow:0 2px 8px rgba(139,92,246,.18);font-weight:700}
.radio-group input[type="radio"]{accent-color:#8b5cf6;width:16px;height:16px}
.row{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}
.row label{font-weight:600;font-size:.85rem;color:#475569}
`;

// ─── Helpers ─────────────────────────────────────────────────────
function makeHeader(brandText, pillLabel, subtitle) {
  return `<div class="header">
    <div class="pill"><span class="dot"></span><span class="text">${pillLabel}</span></div>
    <h1>${brandText}</h1>
    <p class="subtitle">${subtitle}</p>
  </div>`;
}

// Common IDs used across calculators to check if any has value
function hasAnyValueFn(inputIds) {
  return `
  function __hasValue() {
    return [${inputIds.map((id) => `'${id}'`).join(', ')}].some(function(id) {
      var el = document.getElementById(id);
      if (!el) return false;
      var v = el.value || '';
      if (el.type === 'radio' || el.type === 'checkbox') return false;
      var n = parseFloat(v.replace(/\\./g, '').replace(',', '.'));
      return !isNaN(n) && n > 0;
    });
  }`;
}

// ─── Transform each calculator ───────────────────────────────────

function transform(html, opts) {
  let h = html;
  const { brandText, pillLabel, subtitle, emptyMsg, inputIds, needsDate, skipAutoCalc } = opts;

  // Remove existing <style> (keep only our GM_CSS)
  h = h.replace(/<style>[\s\S]*?<\/style>/, '');

  // Remove existing <link> for fonts
  h = h.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, '');
  h = h.replace(/<link[^>]*fonts\.gstatic[^>]*>/g, '');

  // Replace DOCTYPE and html tag
  h = h.replace(/^[\s\S]*?<body[^>]*>/i, '');

  // Remove </body> and </html>
  h = h.replace(/<\/body>\s*<\/html>\s*$/i, '');

  // Remove old <title>
  h = h.replace(/<title>[\s\S]*?<\/title>/, '');

  // Clean up whitespace
  h = h.trim();

  // Extract existing <script> content
  let existingJS = '';
  h = h.replace(/<script>([\s\S]*?)<\/script>/g, (m, jsContent) => {
    existingJS = jsContent.trim();
    return '';
  });

  // Build the new HTML
  let inputsToCheck = inputIds || [];
  // Auto-detect input IDs from remaining HTML
  const allInputIds = [...h.matchAll(/id=["']([^"']+)["']/g)].map((m) => m[1]);
  if (inputsToCheck.length === 0) {
    inputsToCheck = allInputIds.filter(
      (id) =>
        !id.startsWith('result') &&
        !id.startsWith('r') &&
        !id.startsWith('sonuc') &&
        !id.startsWith('label'),
    );
    if (inputsToCheck.length === 0) inputsToCheck = allInputIds;
  }

  const hasValueFn = hasAnyValueFn(inputsToCheck);
  const fmtJS = `
  function __pt(v) {
    if (!v && v !== 0) return 0;
    var s = String(v).replace(/\\./g, '').replace(',', '.');
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }
  function __ft(v, d) {
    if (v === null || v === undefined || v === '') return '';
    var n = typeof v === 'number' ? v : parseFloat(String(v).replace(/\\./g, '').replace(',', '.'));
    if (isNaN(n)) return '';
    d = d !== undefined ? d : 2;
    return n.toLocaleString('tr-TR', {minimumFractionDigits: d, maximumFractionDigits: d});
  }
  document.querySelectorAll('input[type=\"text\"]').forEach(function(el) {
    el.addEventListener('blur', function() {
      if (this.value.trim() !== '') {
        var n = __pt(this.value);
        this.value = n.toLocaleString('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
      }
    });
    el.addEventListener('focus', function() { this.select(); });
  });`;

  const escHtml = h.replace(/<\/script>/g, '<\\/script>');

  const newHtml = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${brandText.replace(/<[^>]*>/g, '')}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>${GM_CSS}</style>
</head>
<body>
<div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div>
<div class="dot-grid" aria-hidden="true"></div>
<div class="container">
${makeHeader(brandText, pillLabel, subtitle)}

${h}

${!skipAutoCalc ? `<button class="calc-btn" id="calcBtn" type="button"><span>🧮</span> Hesapla</button>` : ''}

<div class="empty-state" id="emptyState">
  <div class="empty-icon">💡</div>
  <p class="empty-title">Değerleri girin, sonuçlar burada görünsün</p>
  <p class="empty-sub">${emptyMsg || 'Alanları doldurduktan sonra hesapla butonuna basın.'}</p>
</div>

<div class="results" id="results">
</div>

<p class="footer-note">⚕️ Bu hesaplama bilgi amaçlıdır. Kesin sonuçlar için uzmana danışın.</p>
</div>

<script>
(function() {
${hasValueFn}
${fmtJS}

  // Existing calculator logic (keep original JS)
  ${existingJS}

  // Empty state & calc button integration
  var calcBtn = document.getElementById('calcBtn');
  var emptyState = document.getElementById('emptyState');
  var results = document.getElementById('results');

  function __updateUI() {
    if (__hasValue()) {
      emptyState.classList.add('hidden');
      results.classList.remove('hidden');
    } else {
      emptyState.classList.remove('hidden');
      results.classList.add('hidden');
    }
  }

  // Override/replace the original calculation trigger
  // Find the original calc function and wrap it
  var origCalc = window.calc || window.hesapla || function(){};
  window.calc = function() {
    origCalc();
    __updateUI();
  };

  // Button click
  if (calcBtn) {
    calcBtn.addEventListener('click', function() {
      window.calc();
      results.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
  }

  // Enter key
  document.querySelectorAll('input').forEach(function(el) {
    el.addEventListener('keypress', function(e) {
      if (e.key === 'Enter' && calcBtn) calcBtn.click();
    });
  });

  // Initial state
  __updateUI();
})();
</script>
</body>
</html>`;

  return newHtml;
}

// ─── Calculator configs ──────────────────────────────────────────
const configs = [
  {
    slug: '2026-kira-vergisi-robotu',
    brandText: '🏠 2026 <span class="brand">Kira Vergisi</span> Robotu',
    pillLabel: 'Vergi · 2026',
    subtitle: 'Konut ve işyeri kira gelir vergisini hesaplayın.',
    emptyMsg: 'Kira geliri ve gider bilgilerini girin.',
    inputIds: ['yillikKira', 'krediFaiz', 'sigortaVergi', 'tadilat'],
  },
  {
    slug: '2026-damga-vergisi-hesaplama-robotu',
    brandText: '📄 2026 <span class="brand">Damga Vergisi</span> Hesaplama',
    pillLabel: 'Vergi · Damga',
    subtitle: 'Sözleşme ve belge damga vergisi hesaplama aracı.',
    emptyMsg: 'Tutar bilgisini girin.',
    inputIds: ['tutarInput'],
  },
  {
    slug: 'yillik-izin-hesaplama',
    brandText: '🏖️ Yıllık İzin <span class="brand">Hesaplama</span>',
    pillLabel: 'İş Hukuku · İzin',
    subtitle: 'İşe giriş tarihine göre yıllık izin hakkı hesaplayın.',
    emptyMsg: 'Tarih bilgilerini girin.',
    inputIds: ['isGirisTarihi', 'hesaplamaTarihi', 'dogumTarihi'],
    needsDate: true,
  },
  {
    slug: '2026-bag-kur-primi-hesaplama-robotu',
    brandText: '📋 2026 <span class="brand">Bağ-Kur Primi</span> Hesaplama',
    pillLabel: 'Sosyal Güvenlik · Bağ-Kur',
    subtitle: '2026 yılı Bağ-Kur primi hesaplama aracı.',
    emptyMsg: 'Prime esas kazanç bilgisini girin.',
    inputIds: ['primeEsasKazanc'],
  },
  {
    slug: 'altman-z-score-hesaplama-araci',
    brandText: '📊 <span class="brand">Altman Z-Skor</span> Hesaplama',
    pillLabel: 'Finans · Analiz',
    subtitle: 'Finansal sağlamlık ve iflas riski analizi.',
    emptyMsg: 'Finansal oranları girin.',
    inputIds: [
      'currentAssets',
      'currentLiabilities',
      'retainedEarnings',
      'ebit',
      'totalAssets',
      'marketEquity',
      'totalLiabilities',
      'netSales',
    ],
  },
  {
    slug: 'issizlik-maasi-hesaplama',
    brandText: '💼 İşsizlik Maaşı <span class="brand">Hesaplama</span>',
    pillLabel: 'Sosyal Güvenlik · İşsizlik',
    subtitle: 'İşsizlik maaşı ve serbest zaman izni hesaplayın.',
    emptyMsg: 'SGK bilgilerinizi girin.',
    inputIds: ['dailyWage', 'workedDays'],
  },
  {
    slug: 'kidem-ve-ihbar-tazminati-hesaplama',
    brandText: '📋 Kıdem ve İhbar <span class="brand">Tazminatı</span>',
    pillLabel: 'İş Hukuku · Tazminat',
    subtitle: 'Kıdem ve ihbar tazminatı hesaplama aracı.',
    emptyMsg: 'İşe giriş/çıkış tarihlerini ve brüt ücreti girin.',
    inputIds: ['giris', 'cikis', 'brut', 'diger'],
  },
  {
    slug: 'dogum-izni-hesaplama',
    brandText: '👶 Doğum İzni <span class="brand">Hesaplama</span>',
    pillLabel: 'İş Hukuku · Doğum',
    subtitle: 'Doğum izni süresi ve rapor ücreti hesaplama.',
    emptyMsg: 'Tarih ve ücret bilgilerini girin.',
    inputIds: ['adet', 'sonAdet', 'tahmini', 'iseBaslama', 'brut', 'primGun'],
    needsDate: true,
  },
  {
    slug: '7194-sayili-kanun-akaryakit-gider-hesaplama-araci',
    brandText: '⛽ 7194 Sayılı Kanun <span class="brand">Akaryakıt Gider</span>',
    pillLabel: 'Vergi · 7194',
    subtitle: '7194 sayılı kanun kapsamında akaryakıt gider hesaplama.',
    emptyMsg: 'KDV dahil tutarı girin.',
    inputIds: ['kdv-dahil-tutar'],
    skipAutoCalc: true,
  },
];

// ─── Main ────────────────────────────────────────────────────────
async function main() {
  for (const cfg of configs) {
    const { data, error } = await sb
      .from('calculations')
      .select('id, title, custom_html')
      .eq('slug', cfg.slug)
      .single();
    if (error) {
      console.log('❌', cfg.slug, error.message);
      continue;
    }

    const originalHtml = data.custom_html || '';
    const redesigned = transform(originalHtml, cfg);

    // Save local copy
    fs.writeFileSync('redesigned-' + cfg.slug + '.html', redesigned);
    console.log(
      '✅',
      cfg.slug,
      '| redesigned:',
      redesigned.length,
      'bytes (was',
      originalHtml.length,
      ')',
    );

    // Push to DB
    const { error: updateError } = await sb
      .from('calculations')
      .update({ custom_html: redesigned, updated_at: new Date().toISOString() })
      .eq('id', data.id);
    if (updateError) {
      console.log('   ❌ update error:', updateError.message);
    } else {
      console.log('   ✅ pushed to DB');
    }
  }
  console.log('\n🎉 All 9 calculators redesigned.');
}

main().catch(console.error);
