// Redesign 5 calculators with site design language + UX improvements
// Approach: keep all existing JS logic, swap CSS, set numeric defaults to 0,
// add empty state + auto-calc on load.

import { createClient } from '@supabase/supabase-js';
import { writeFileSync } from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const SUPA_URL = process.env.SUPABASE_URL;
const SUPA_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE';

const sb = createClient(SUPA_URL, SUPA_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ============================================================================
// COMMON CSS (site brand: violet/fuchsia/indigo, glassmorphism, light theme)
// ============================================================================
const COMMON_CSS = `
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
.pill .dot::before{content:'';position:absolute;inset:0;border-radius:50%;background:#8b5cf6;animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite}
.pill .dot::after{content:'';position:absolute;inset:0;border-radius:50%;background:#8b5cf6}
@keyframes ping{75%,100%{transform:scale(2);opacity:0}}
.pill .icon{width:14px;height:14px;color:#8b5cf6}
.pill .text{font-size:12px;font-weight:700;color:#6d28d9;text-transform:uppercase;letter-spacing:.6px}
.header{text-align:center;margin-bottom:28px;padding:8px 0}
h1{font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:clamp(1.8rem,4vw,2.6rem);font-weight:800;color:#1e293b;letter-spacing:-.02em;line-height:1.15;margin-bottom:10px}
h1 .brand{background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.subtitle{color:#64748b;font-size:1rem;max-width:600px;margin:0 auto}
.card{background:rgba(255,255,255,.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(167,139,250,.18);border-radius:20px;padding:22px;box-shadow:0 8px 32px rgba(139,92,246,.08),0 0 0 1px rgba(255,255,255,.5) inset;margin-bottom:20px}
.card-title{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.05rem;font-weight:700;margin-bottom:14px;display:flex;align-items:center;gap:10px}
.card-title .ico{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:linear-gradient(135deg,rgba(139,92,246,.15),rgba(217,70,239,.15));font-size:1rem}
.input-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
@media(max-width:600px){.input-grid{grid-template-columns:1fr}}
.input-group{background:rgba(255,255,255,.6);padding:14px 16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.15);transition:all .3s}
.input-group:hover{border-color:rgba(167,139,250,.35)}
.input-group:focus-within{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.12)}
label.field{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#475569;font-size:.85rem;font-weight:600}
label.field .ico{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:linear-gradient(135deg,rgba(139,92,246,.12),rgba(217,70,239,.12));color:#8b5cf6;font-size:.95rem}
.input-wrap{position:relative;display:flex;align-items:center}
input[type="text"],input[type="number"],select{width:100%;padding:11px 52px 11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1.05rem;font-weight:700;transition:all .25s;font-family:inherit}
input[type="number"]{-moz-appearance:textfield}
input[type="number"]::-webkit-outer-spin-button,input[type="number"]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
input:focus,select:focus{outline:none;border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15)}
select{padding-right:14px;appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b5cf6' stroke-width='2.5'><polyline points='6 9 12 15 18 9'/></svg>");background-repeat:no-repeat;background-position:right 14px center;padding-right:36px}
.unit{position:absolute;right:14px;color:#94a3b8;font-size:.85rem;font-weight:600;pointer-events:none}
.radio-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(80px,1fr));gap:8px;margin-top:8px}
.radio-grid.cols-3{grid-template-columns:repeat(3,1fr)}
@media(max-width:480px){.radio-grid,.radio-grid.cols-3{grid-template-columns:repeat(2,1fr)}}
.radio-opt input[type="radio"]{position:absolute;opacity:0;pointer-events:none}
.radio-opt label{display:flex;align-items:center;justify-content:center;padding:10px 8px;border:1.5px solid rgba(167,139,250,.2);border-radius:10px;text-align:center;cursor:pointer;font-weight:600;font-size:.85rem;color:#475569;background:#fff;transition:all .25s;min-height:42px;line-height:1.2}
.radio-opt input[type="radio"]:checked + label{background:linear-gradient(135deg,rgba(139,92,246,.1),rgba(217,70,239,.08));border-color:#8b5cf6;color:#6d28d9;box-shadow:0 2px 8px rgba(139,92,246,.18);font-weight:700}
.radio-opt label:hover{border-color:rgba(139,92,246,.4)}
.calc-btn{width:100%;padding:16px;background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);background-size:200% 200%;color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700;cursor:pointer;transition:all .3s;box-shadow:0 10px 28px rgba(139,92,246,.35);display:flex;align-items:center;justify-content:center;gap:10px;letter-spacing:.2px;font-family:inherit;animation:gs 6s ease infinite}
.calc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(139,92,246,.5)}
.calc-btn:active{transform:translateY(0)}
@keyframes gs{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.empty-state{text-align:center;padding:40px 20px;background:rgba(255,255,255,.6);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1.5px dashed rgba(167,139,250,.35);border-radius:20px;margin-top:24px;animation:su .5s cubic-bezier(.16,1,.3,1)}
.empty-state.hidden{display:none}
.empty-state .ic{font-size:2.4rem;margin-bottom:10px;display:inline-block;animation:bo 2.4s ease-in-out infinite}
@keyframes bo{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.empty-state .t{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.05rem;font-weight:700;margin-bottom:4px}
.empty-state .s{color:#64748b;font-size:.88rem;max-width:420px;margin:0 auto}
.results{margin-top:24px}
.results.hidden{display:none}
.headline{text-align:center;background:linear-gradient(135deg,rgba(139,92,246,.06) 0%,rgba(217,70,239,.04) 100%);border:1.5px solid rgba(139,92,246,.25);border-radius:20px;padding:24px 20px;margin-bottom:20px;position:relative;overflow:hidden}
.headline::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#8b5cf6,#d946ef,#6366f1)}
.headline-label{color:#64748b;font-size:.78rem;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;margin-bottom:8px}
.headline-value{font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:clamp(1.8rem,5vw,2.6rem);font-weight:900;background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;line-height:1.05;margin-bottom:6px;word-break:break-word;letter-spacing:-.02em}
.headline-sub{color:#475569;font-size:.9rem}
.headline-sub b{color:#1e293b}
.result-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
@media(max-width:600px){.result-grid{grid-template-columns:1fr}}
.result-card{background:#fff;padding:16px 18px;border-radius:14px;border:1.5px solid rgba(167,139,250,.12);box-shadow:0 2px 8px rgba(139,92,246,.04);transition:all .3s}
.result-card:hover{transform:translateY(-2px);box-shadow:0 8px 20px rgba(139,92,246,.1);border-color:rgba(167,139,250,.3)}
.result-card .rlabel{color:#64748b;font-size:.82rem;font-weight:600;margin-bottom:6px;display:flex;align-items:center;gap:6px}
.result-card .rvalue{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.25rem;font-weight:800}
.result-card .rvalue.positive{color:#059669}
.result-card .rvalue.negative{color:#dc2626}
.result-card.total{background:linear-gradient(135deg,#8b5cf6,#d946ef);border-color:transparent;color:#fff;grid-column:1/-1}
.result-card.total .rlabel{color:rgba(255,255,255,.9)}
.result-card.total .rvalue{color:#fff;font-size:1.5rem}
.summary-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:8px}
@media(max-width:600px){.summary-grid{grid-template-columns:1fr}}
.summary-card{background:#fff;padding:16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.12);text-align:center;transition:all .3s}
.summary-card:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(139,92,246,.1)}
.summary-card .sico{font-size:1.6rem;margin-bottom:6px}
.summary-card .sval{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.1rem;font-weight:800}
.summary-card .slbl{color:#64748b;font-size:.78rem;margin-top:2px}
.warning{background:linear-gradient(135deg,#fef2f2,#fee2e2);border:1.5px solid rgba(239,68,68,.3);color:#991b1b;padding:12px 16px;border-radius:12px;margin-top:16px;font-size:.9rem;display:flex;align-items:center;gap:8px}
.warning.hidden{display:none}
.info-box{background:linear-gradient(135deg,rgba(59,130,246,.06),rgba(99,102,241,.04));border:1.5px solid rgba(59,130,246,.2);border-radius:14px;padding:14px 18px;margin-bottom:20px;color:#1e40af;font-size:.88rem;display:flex;align-items:flex-start;gap:10px;line-height:1.5}
.info-box .iico{flex-shrink:0;font-size:1.1rem;margin-top:1px}
.formula-box{background:rgba(255,255,255,.6);border:1.5px solid rgba(167,139,250,.15);border-radius:14px;padding:16px 18px;margin-top:16px}
.formula-box h3{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1rem;font-weight:700;margin-bottom:10px;display:flex;align-items:center;gap:8px}
.formula-box ul{list-style:none;padding:0}
.formula-box li{padding:6px 0;color:#475569;font-size:.88rem;border-bottom:1px solid rgba(167,139,250,.08)}
.formula-box li:last-child{border-bottom:none}
.formula-box li strong{color:#1e293b}
.table-wrap{background:#fff;border-radius:14px;overflow:hidden;border:1.5px solid rgba(167,139,250,.12);margin-top:16px}
.table-wrap .ttitle{background:linear-gradient(135deg,#8b5cf6,#d946ef);color:#fff;padding:14px;text-align:center;font-family:'Plus Jakarta Sans','Inter',sans-serif;font-weight:700;font-size:1rem}
.table-wrap table{width:100%;border-collapse:collapse;font-size:.88rem}
.table-wrap th,.table-wrap td{padding:10px 12px;text-align:right;border-bottom:1px solid rgba(167,139,250,.08)}
.table-wrap th:first-child,.table-wrap td:first-child{text-align:left;font-weight:600}
.table-wrap th{background:rgba(139,92,246,.05);font-weight:700;color:#1e293b;border-bottom:2px solid rgba(167,139,250,.2);font-size:.78rem;text-transform:uppercase;letter-spacing:.5px}
.table-wrap tr:nth-child(even){background:rgba(139,92,246,.02)}
.table-wrap tr.total-row{background:linear-gradient(135deg,rgba(139,92,246,.08),rgba(217,70,239,.06));font-weight:700;border-top:2px solid #8b5cf6}
.table-wrap tr.total-row td{color:#1e293b}
.footer-note{text-align:center;color:#94a3b8;font-size:.8rem;margin-top:18px;font-style:italic}
@keyframes su{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
.fade-in{animation:su .5s cubic-bezier(.16,1,.3,1) backwards}
`;

// ============================================================================
// TEMPLATE: Generate complete HTML for a calculator
// ============================================================================
function makeHtml({
  title,
  brandText,
  subtitle,
  pill,
  formHtml,
  resultsHtml,
  jsLogic,
  formulaHtml,
  infoBox,
  totalAmountLabel,
  inputsToCheck,
}) {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800;900&display=swap" rel="stylesheet">
<style>${COMMON_CSS}</style>
</head>
<body>

<div class="orbs" aria-hidden="true">
  <div class="orb orb-1"></div>
  <div class="orb orb-2"></div>
  <div class="orb orb-3"></div>
  <div class="orb orb-4"></div>
</div>
<div class="dot-grid" aria-hidden="true"></div>

<div class="container">
  <div class="header">
    <div class="pill">
      <span class="dot"></span>
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      <span class="text">${pill}</span>
    </div>
    <h1>${brandText}</h1>
    <p class="subtitle">${subtitle}</p>
  </div>

  ${infoBox || ''}

  <div class="card">${formHtml}</div>

  <button class="calc-btn" id="calcBtn" type="button">
    <span>🧮</span> <span id="calcBtnText">Hesapla</span>
  </button>

  <div class="empty-state" id="emptyState">
    <div class="ic">💡</div>
    <p class="t">Değerleri girin, sonuçlar burada görünsün</p>
    <p class="s">${totalAmountLabel || 'Alanları doldurduktan sonra "Hesapla" butonuna basın.'}</p>
  </div>

  <div class="results hidden" id="results">${resultsHtml}</div>

  ${formulaHtml ? '<div class="results hidden" id="formulaSection" style="margin-top:16px">' + formulaHtml + '</div>' : ''}

  <p class="footer-note">⚕️ Bu hesaplama bilgi amaçlıdır. Kesin sonuçlar için uzmana danışın.</p>
</div>

<script>
(function() {
  const calcBtn = document.getElementById('calcBtn');
  const emptyState = document.getElementById('emptyState');
  const results = document.getElementById('results');
  const formulaSection = document.getElementById('formulaSection');

  function hasAnyValue() {
    return [${inputsToCheck}].some(id => {
      const el = document.getElementById(id);
      if (!el) return false;
      const v = el.value || '';
      if (el.type === 'radio') return false;
      const num = parseFloat(v.toString().replace(/\\./g, '').replace(',', '.'));
      return !isNaN(num) && num > 0;
    });
  }

  function runCalc(isAuto) {
    if (!hasAnyValue()) {
      emptyState.classList.remove('hidden');
      results.classList.add('hidden');
      if (formulaSection) formulaSection.classList.add('hidden');
      if (!isAuto) {
        const firstInput = document.querySelector('input[type="text"], input[type="number"]');
        if (firstInput) firstInput.focus();
      }
      return;
    }
    emptyState.classList.add('hidden');
    results.classList.remove('hidden');
    if (formulaSection) formulaSection.classList.remove('hidden');
    ${jsLogic}
  }

  calcBtn.addEventListener('click', () => runCalc(false));

  // Enter tuşu ile hesaplama
  document.querySelectorAll('input').forEach(el => {
    el.addEventListener('keypress', (e) => { if (e.key === 'Enter') { e.preventDefault(); runCalc(false); } });
  });

  // Sayfa yüklendiğinde otomatik hesapla (değerler > 0 ise)
  setTimeout(() => runCalc(true), 200);
})();
</script>
</body>
</html>`;
}

// ============================================================================
// CALCULATOR 1: KDV Hesaplama
// ============================================================================
const kdvHtml = makeHtml({
  title: 'KDV Hesaplama',
  brandText: '🧾 KDV <span class="brand">Hesaplama</span>',
  subtitle: 'KDV dahil, hariç ve matrah tutarlarını kolayca hesaplayın.',
  pill: 'Vergi · KDV',
  infoBox: `<div class="info-box"><span class="iico">💡</span><span>KDV hesaplaması için tutarı girin, hesaplama yönünü ve KDV oranını seçin. 1%, 10% ve 20% oranları mevcuttur.</span></div>`,
  totalAmountLabel: 'Tutar alanına bir değer girin, KDV oranını seçin, "Hesapla" butonuna basın.',
  formHtml: `
    <div class="card-title"><span class="ico">⚙️</span> Hesaplama Yönü</div>
    <div class="radio-grid cols-3" style="margin-bottom:18px">
      <div class="radio-opt"><input type="radio" id="yon-dahil" name="hesaplamaYonu" value="dahil" checked><label for="yon-dahil">KDV Dahil<br><small style="font-weight:400;opacity:.7">(Hariçten Dahile)</small></label></div>
      <div class="radio-opt"><input type="radio" id="yon-haric" name="hesaplamaYonu" value="haric"><label for="yon-haric">KDV Hariç<br><small style="font-weight:400;opacity:.7">(Dahilden Harice)</small></label></div>
      <div class="radio-opt"><input type="radio" id="yon-matrah" name="hesaplamaYonu" value="matrah"><label for="yon-matrah">KDV'den Matrah<br><small style="font-weight:400;opacity:.7">(KDV Tutarından)</small></label></div>
    </div>
    <div class="card-title" style="margin-top:18px"><span class="ico">💰</span> <span id="tutarLabel">Tutar</span></div>
    <div class="input-group">
      <div class="input-wrap">
        <input type="text" id="tutar" inputmode="decimal" placeholder="0,00" />
        <span class="unit">₺</span>
      </div>
    </div>
    <div class="card-title" style="margin-top:18px"><span class="ico">🧾</span> KDV Oranı</div>
    <div class="radio-grid cols-3">
      <div class="radio-opt"><input type="radio" id="kdv1" name="kdvOrani" value="1"><label for="kdv1">%1</label></div>
      <div class="radio-opt"><input type="radio" id="kdv10" name="kdvOrani" value="10"><label for="kdv10">%10</label></div>
      <div class="radio-opt"><input type="radio" id="kdv20" name="kdvOrani" value="20" checked><label for="kdv20">%20</label></div>
    </div>
  `,
  resultsHtml: `
    <div class="headline">
      <div class="headline-label" id="headlineLabel">KDV Dahil Toplam Tutar</div>
      <div class="headline-value" id="headlineValue">₺0,00</div>
      <div class="headline-sub" id="headlineSub">—</div>
    </div>
    <div class="result-grid">
      <div class="result-card">
        <div class="rlabel" id="labelHaric">💼 KDV Hariç Tutar (Matrah)</div>
        <div class="rvalue" id="sonucKdvHaric">-</div>
      </div>
      <div class="result-card">
        <div class="rlabel" id="labelKdv">🧾 KDV Tutarı</div>
        <div class="rvalue" id="sonucKdvTutari">-</div>
      </div>
      <div class="result-card total">
        <div class="rlabel" id="labelDahil">💰 KDV Dahil Toplam</div>
        <div class="rvalue" id="sonucKdvDahil">-</div>
      </div>
    </div>
  `,
  inputsToCheck: "'tutar'",
  jsLogic: `
    const tutarEl = document.getElementById('tutar');
    const yonRadios = document.querySelectorAll('input[name="hesaplamaYonu"]');
    const kdvRadios = document.querySelectorAll('input[name="kdvOrani"]');
    const tutarLabel = document.getElementById('tutarLabel');

    function formatTR(val) {
      const nums = val.replace(/[^\\d,]/g, '');
      const parts = nums.split(',');
      const intPart = parts[0] || '0';
      const decPart = parts[1] ? parts[1].slice(0, 2) : '00';
      const num = parseFloat(intPart.replace(/\\./g, '') + '.' + decPart);
      if (isNaN(num)) return '0,00';
      return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
    }
    function formatCurrency(v) {
      if (isNaN(v)) return '0,00 ₺';
      return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(v);
    }

    yonRadios.forEach(r => r.addEventListener('change', () => {
      tutarLabel.textContent = r.value === 'matrah' ? 'KDV Tutarı' : 'Tutar';
    }));
    tutarEl.addEventListener('blur', () => { if (tutarEl.value.trim() !== '') tutarEl.value = formatTR(tutarEl.value); });
    tutarEl.addEventListener('focus', () => tutarEl.select());

    function calc() {
      const raw = tutarEl.value.replace(/\\./g, '').replace(',', '.');
      const parsed = parseFloat(raw) || 0;
      const kdvOrani = parseFloat(document.querySelector('input[name="kdvOrani"]:checked').value) || 0;
      const yon = document.querySelector('input[name="hesaplamaYonu"]:checked').value;
      let haric = 0, kdv = 0, dahil = 0;
      if (yon === 'dahil') { haric = parsed / (1 + kdvOrani / 100); kdv = parsed - haric; dahil = parsed; }
      else if (yon === 'haric') { haric = parsed; kdv = parsed * (kdvOrani / 100); dahil = parsed + kdv; }
      else { kdv = parsed; haric = kdvOrani > 0 ? kdv / (kdvOrani / 100) : 0; dahil = haric + kdv; }

      document.getElementById('sonucKdvHaric').textContent = formatCurrency(haric);
      document.getElementById('sonucKdvTutari').textContent = formatCurrency(kdv);
      document.getElementById('sonucKdvDahil').textContent = formatCurrency(dahil);

      document.getElementById('labelHaric').textContent = '💼 KDV Hariç Tutar (Matrah)';
      document.getElementById('labelKdv').textContent = '🧾 KDV Tutarı';
      document.getElementById('labelDahil').textContent = '💰 KDV Dahil Toplam';

      // Headline
      const headlineLabel = document.getElementById('headlineLabel');
      const headlineValue = document.getElementById('headlineValue');
      const headlineSub = document.getElementById('headlineSub');
      if (yon === 'dahil') { headlineLabel.textContent = 'KDV Dahil Toplam Tutar'; headlineValue.textContent = formatCurrency(dahil); headlineSub.innerHTML = '<b>' + formatCurrency(haric) + '</b> matrah + <b>' + formatCurrency(kdv) + '</b> KDV'; }
      else if (yon === 'haric') { headlineLabel.textContent = 'KDV Hariç Matrah'; headlineValue.textContent = formatCurrency(haric); headlineSub.innerHTML = 'Matrah + <b>' + formatCurrency(kdv) + '</b> KDV = <b>' + formatCurrency(dahil) + '</b>'; }
      else { headlineLabel.textContent = 'KDV Tutarından Matrah'; headlineValue.textContent = formatCurrency(haric); headlineSub.innerHTML = 'Matrah + <b>' + formatCurrency(kdv) + '</b> KDV = <b>' + formatCurrency(dahil) + '</b>'; }
    }
    calc();
  `,
});

// ============================================================================
// CALCULATOR 2: KDV Tevkifat Hesaplama
// ============================================================================
const tevkifatHtml = makeHtml({
  title: 'KDV Tevkifat Hesaplama',
  brandText: '🧾 KDV <span class="brand">Tevkifat Hesaplama</span>',
  subtitle: 'Güncel 2026 oranları ile KDV tevkifatı hesaplayın.',
  pill: 'Vergi · 2026',
  totalAmountLabel: 'KDV hariç tutarı girin, KDV ve tevkifat oranlarını seçin.',
  formHtml: `
    <div class="input-grid">
      <div class="input-group">
        <label class="field" for="amount"><span class="ico">💰</span> KDV Hariç Tutar (₺)</label>
        <div class="input-wrap">
          <input type="text" id="amount" inputmode="decimal" placeholder="0,00" />
          <span class="unit">₺</span>
        </div>
      </div>
      <div class="input-group">
        <label class="field" for="kdvRate"><span class="ico">🧾</span> KDV Oranı (%) - 2026</label>
        <select id="kdvRate">
          <option value="1">%1 (Temel Gıda, İlaç)</option>
          <option value="8">%8 (Temel İhtiyaç)</option>
          <option value="10">%10 (Kitap, Dergi)</option>
          <option value="18" selected>%18 (Genel Oran)</option>
          <option value="20">%20 (Lüks Tüketim)</option>
        </select>
      </div>
      <div class="input-group" style="grid-column:1/-1">
        <label class="field" for="tevkifatRate"><span class="ico">📊</span> Tevkifat Oranı (%) - 2026</label>
        <select id="tevkifatRate">
          <option value="0">%0 (Tevkifat Yok)</option>
          <option value="10">%10 (Bazı Danışmanlık)</option>
          <option value="30">%30 (Yapı Denetim)</option>
          <option value="50" selected>%50 (Yüklenici Hizmetleri)</option>
          <option value="70">%70 (Mühendislik, Mimarlık)</option>
          <option value="90">%90 (İnşaat İşleri)</option>
          <option value="100">%100 (Tam Tevkifat)</option>
        </select>
      </div>
    </div>
  `,
  resultsHtml: `
    <div class="headline">
      <div class="headline-label">Net Satıcı Ödemesi</div>
      <div class="headline-value" id="sellerPayment">₺0,00</div>
      <div class="headline-sub">Brüt - Tevkifat Tutarı</div>
    </div>
    <div class="result-grid">
      <div class="result-card">
        <div class="rlabel">💰 KDV Hariç Tutar</div>
        <div class="rvalue" id="netAmount">-</div>
      </div>
      <div class="result-card">
        <div class="rlabel">🧾 KDV Tutarı</div>
        <div class="rvalue" id="kdvAmount">-</div>
      </div>
      <div class="result-card">
        <div class="rlabel">📊 Tevkifat Tutarı</div>
        <div class="rvalue" id="tevkifatAmount">-</div>
      </div>
      <div class="result-card">
        <div class="rlabel">💼 Brüt Tutar (KDV Dahil)</div>
        <div class="rvalue" id="grossAmount">-</div>
      </div>
      <div class="result-card total">
        <div class="rlabel">💵 Satıcıya Kalan Net KDV</div>
        <div class="rvalue" id="sellerKdv">-</div>
      </div>
    </div>
  `,
  inputsToCheck: "'amount'",
  jsLogic: `
    const amountEl = document.getElementById('amount');
    const kdvRateEl = document.getElementById('kdvRate');
    const tevkifatRateEl = document.getElementById('tevkifatRate');

    function formatTR(v) {
      const nums = v.replace(/[^\\d,]/g, '');
      const parts = nums.split(',');
      const intPart = parts[0] || '0';
      const decPart = parts[1] ? parts[1].slice(0, 2) : '00';
      const num = parseFloat(intPart.replace(/\\./g, '') + '.' + decPart);
      if (isNaN(num)) return '0,00';
      return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
    }
    function formatCurrency(v) {
      return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v) + ' ₺';
    }
    amountEl.addEventListener('blur', () => { if (amountEl.value.trim() !== '') amountEl.value = formatTR(amountEl.value); });
    amountEl.addEventListener('focus', () => amountEl.select());

    function calc() {
      const amount = parseFloat(amountEl.value.replace(/\\./g, '').replace(',', '.')) || 0;
      const kdvRate = parseFloat(kdvRateEl.value) || 0;
      const tevkifatRate = parseFloat(tevkifatRateEl.value) || 0;
      const kdvAmount = amount * (kdvRate / 100);
      const grossAmount = amount + kdvAmount;
      const tevkifatAmount = kdvAmount * (tevkifatRate / 100);
      const sellerPayment = grossAmount - tevkifatAmount;
      const sellerKdv = kdvAmount - tevkifatAmount;

      document.getElementById('netAmount').textContent = formatCurrency(amount);
      document.getElementById('kdvAmount').textContent = formatCurrency(kdvAmount);
      document.getElementById('tevkifatAmount').textContent = formatCurrency(tevkifatAmount);
      document.getElementById('grossAmount').textContent = formatCurrency(grossAmount);
      document.getElementById('sellerKdv').textContent = formatCurrency(sellerKdv);
      document.getElementById('sellerPayment').textContent = formatCurrency(sellerPayment);
    }
    calc();
  `,
});

// ============================================================================
// CALCULATOR 3: Kâr Hesaplama
// ============================================================================
const karHtml = makeHtml({
  title: 'Kâr Hesaplama',
  brandText: '💰 Kâr <span class="brand">Hesaplama</span>',
  subtitle: 'Satış fiyatı ve maliyet üzerinden kâr/zarar analizi yapın.',
  pill: 'Finans · Kâr/Zarar',
  totalAmountLabel: 'Hesaplama türünü seçin, alış/satış fiyatı ve kâr oranını girin.',
  formHtml: `
    <div class="card-title"><span class="ico">📊</span> Hesaplama Türü</div>
    <div class="radio-grid" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin-bottom:18px">
      <div class="radio-opt"><input type="radio" id="satis-fiyati-hesapla" name="hesaplama-turu" value="satis-fiyati" checked><label for="satis-fiyati-hesapla">Satış Fiyatı Hesaplama</label></div>
      <div class="radio-opt"><input type="radio" id="alis-fiyati-hesapla" name="hesaplama-turu" value="alis-fiyati"><label for="alis-fiyati-hesapla">Alış Fiyatı Hesaplama</label></div>
      <div class="radio-opt"><input type="radio" id="kar-orani-hesapla" name="hesaplama-turu" value="kar-orani"><label for="kar-orani-hesapla">Kâr Oranı Hesaplama</label></div>
    </div>
    <div class="input-grid" style="margin-bottom:14px">
      <div class="input-group">
        <label class="field"><span class="ico">📦</span> Adet</label>
        <div class="input-wrap">
          <input type="text" inputmode="numeric" id="adet" placeholder="0" />
          <span class="unit">adet</span>
        </div>
      </div>
    </div>

    <div id="satis-fiyati-inputs" class="input-grid">
      <div class="input-group">
        <label class="field"><span class="ico">💸</span> Alış Fiyatı</label>
        <div class="input-wrap">
          <input type="text" id="alis-fiyati" inputmode="decimal" placeholder="0,00" />
          <span class="unit">₺</span>
        </div>
      </div>
      <div class="input-group">
        <label class="field"><span class="ico">📊</span> Kâr Oranı (%)</label>
        <div class="input-wrap">
          <input type="text" id="kar-orani" inputmode="decimal" placeholder="0,00" />
          <span class="unit">%</span>
        </div>
      </div>
    </div>

    <div id="alis-fiyati-inputs" class="input-grid" style="display:none">
      <div class="input-group">
        <label class="field"><span class="ico">💵</span> Satış Fiyatı</label>
        <div class="input-wrap">
          <input type="text" id="satis-fiyati2" inputmode="decimal" placeholder="0,00" />
          <span class="unit">₺</span>
        </div>
      </div>
      <div class="input-group">
        <label class="field"><span class="ico">📊</span> Kâr Oranı (%)</label>
        <div class="input-wrap">
          <input type="text" id="kar-orani2" inputmode="decimal" placeholder="0,00" />
          <span class="unit">%</span>
        </div>
      </div>
    </div>

    <div id="kar-orani-inputs" class="input-grid" style="display:none">
      <div class="input-group">
        <label class="field"><span class="ico">💸</span> Alış Fiyatı</label>
        <div class="input-wrap">
          <input type="text" id="alis-fiyati3" inputmode="decimal" placeholder="0,00" />
          <span class="unit">₺</span>
        </div>
      </div>
      <div class="input-group">
        <label class="field"><span class="ico">💵</span> Satış Fiyatı</label>
        <div class="input-wrap">
          <input type="text" id="satis-fiyati3" inputmode="decimal" placeholder="0,00" />
          <span class="unit">₺</span>
        </div>
      </div>
    </div>
  `,
  resultsHtml: `
    <div class="headline">
      <div class="headline-label" id="headlineLabel">Toplam Kâr</div>
      <div class="headline-value" id="headlineValue">₺0,00</div>
      <div class="headline-sub" id="headlineSub">—</div>
    </div>
    <div class="result-grid">
      <div class="result-card">
        <div class="rlabel">📈 Birim Kârı</div>
        <div class="rvalue" id="birim-kari">0,00 ₺</div>
      </div>
      <div class="result-card">
        <div class="rlabel">📊 Kâr Oranı</div>
        <div class="rvalue" id="kar-orani-sonuc">0,00%</div>
      </div>
      <div class="result-card">
        <div class="rlabel">💵 Toplam Satış</div>
        <div class="rvalue" id="toplam-satis">0,00 ₺</div>
      </div>
      <div class="result-card">
        <div class="rlabel">💸 Toplam Alış</div>
        <div class="rvalue" id="toplam-alis">0,00 ₺</div>
      </div>
      <div class="result-card total">
        <div class="rlabel" id="karZararLabel">📈 Kâr/Zarar Durumu</div>
        <div class="rvalue" id="kar-zarar-durumu">—</div>
      </div>
    </div>
  `,
  inputsToCheck: "'alis-fiyati', 'satis-fiyati2', 'satis-fiyati3', 'kar-orani', 'kar-orani2'",
  jsLogic: `
    const tipRadios = document.querySelectorAll('input[name="hesaplama-turu"]');
    const satisFiyatiInputs = document.getElementById('satis-fiyati-inputs');
    const alisFiyatiInputs = document.getElementById('alis-fiyati-inputs');
    const karOraniInputs = document.getElementById('kar-orani-inputs');
    const adetEl = document.getElementById('adet');

    function showInputsForType(type) {
      satisFiyatiInputs.style.display = 'none';
      alisFiyatiInputs.style.display = 'none';
      karOraniInputs.style.display = 'none';
      if (type === 'satis-fiyati') satisFiyatiInputs.style.display = 'grid';
      else if (type === 'alis-fiyati') alisFiyatiInputs.style.display = 'grid';
      else if (type === 'kar-orani') karOraniInputs.style.display = 'grid';
    }

    function formatTR(val) {
      const nums = val.replace(/[^\\d,]/g, '');
      const parts = nums.split(',');
      const intPart = parts[0] || '0';
      const decPart = parts[1] ? parts[1].slice(0, 2) : '00';
      const num = parseFloat(intPart.replace(/\\./g, '') + '.' + decPart);
      if (isNaN(num)) return '0,00';
      return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
    }
    function formatCurrency(v) {
      if (isNaN(v)) return '0,00 ₺';
      return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(v);
    }
    function formatPercent(v) {
      if (isNaN(v)) return '0,00%';
      return new Intl.NumberFormat('tr-TR', { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v / 100);
    }

    ['alis-fiyati', 'kar-orani', 'satis-fiyati2', 'kar-orani2', 'alis-fiyati3', 'satis-fiyati3'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('blur', () => { if (el.value.trim() !== '') el.value = formatTR(el.value); });
        el.addEventListener('focus', () => el.select());
      }
    });

    function calc() {
      const tip = document.querySelector('input[name="hesaplama-turu"]:checked').value;
      const adet = parseFloat(adetEl.value) || 0;
      let alisFiyati = 0, satisFiyati = 0, karOrani = 0;
      if (tip === 'satis-fiyati') {
        alisFiyati = parseFloat(document.getElementById('alis-fiyati').value.replace(/\\./g, '').replace(',', '.')) || 0;
        karOrani = parseFloat(document.getElementById('kar-orani').value.replace(/\\./g, '').replace(',', '.')) || 0;
        if (alisFiyati > 0 && karOrani >= 0 && adet > 0) satisFiyati = alisFiyati * (1 + karOrani / 100);
      } else if (tip === 'alis-fiyati') {
        satisFiyati = parseFloat(document.getElementById('satis-fiyati2').value.replace(/\\./g, '').replace(',', '.')) || 0;
        karOrani = parseFloat(document.getElementById('kar-orani2').value.replace(/\\./g, '').replace(',', '.')) || 0;
        if (satisFiyati > 0 && karOrani >= 0 && adet > 0) alisFiyati = satisFiyati / (1 + karOrani / 100);
      } else if (tip === 'kar-orani') {
        alisFiyati = parseFloat(document.getElementById('alis-fiyati3').value.replace(/\\./g, '').replace(',', '.')) || 0;
        satisFiyati = parseFloat(document.getElementById('satis-fiyati3').value.replace(/\\./g, '').replace(',', '.')) || 0;
        if (alisFiyati > 0 && satisFiyati > 0 && adet > 0) karOrani = ((satisFiyati - alisFiyati) / alisFiyati) * 100;
      }
      const birimKari = satisFiyati - alisFiyati;
      const toplamKar = birimKari * adet;
      const toplamSatis = satisFiyati * adet;
      const toplamAlis = alisFiyati * adet;

      document.getElementById('birim-kari').textContent = formatCurrency(birimKari);
      document.getElementById('kar-orani-sonuc').textContent = formatPercent(karOrani);
      document.getElementById('toplam-satis').textContent = formatCurrency(toplamSatis);
      document.getElementById('toplam-alis').textContent = formatCurrency(toplamAlis);
      const karZararDurumu = document.getElementById('kar-zarar-durumu');
      karZararDurumu.textContent = birimKari >= 0 ? '✅ KÂR' : '❌ ZARAR';

      const headlineValue = document.getElementById('headlineValue');
      const headlineSub = document.getElementById('headlineSub');
      const headlineLabel = document.getElementById('headlineLabel');
      headlineLabel.textContent = birimKari >= 0 ? 'Toplam Kâr' : 'Toplam Zarar';
      headlineValue.textContent = formatCurrency(toplamKar);
      headlineSub.innerHTML = '<b>' + formatCurrency(birimKari) + '</b> birim kâr × <b>' + adet + '</b> adet';
    }
    showInputsForType('satis-fiyati');
    tipRadios.forEach(r => r.addEventListener('change', () => { showInputsForType(r.value); calc(); }));
    document.querySelectorAll('input').forEach(el => el.addEventListener('input', () => calc()));
    calc();
  `,
  formulaHtml: `
    <div class="formula-box">
      <h3><span class="ico">🔢</span> Hesaplama Formülleri</h3>
      <ul>
        <li><strong>Satış Fiyatı:</strong> Alış Fiyatı × (1 + Kâr Oranı/100)</li>
        <li><strong>Alış Fiyatı:</strong> Satış Fiyatı / (1 + Kâr Oranı/100)</li>
        <li><strong>Kâr Oranı:</strong> (Satış - Alış) / Alış × 100</li>
        <li><strong>Birim Kârı:</strong> Satış Fiyatı - Alış Fiyatı</li>
        <li><strong>Toplam Kâr:</strong> Birim Kârı × Adet</li>
      </ul>
    </div>
  `,
});

// ============================================================================
// CALCULATOR 4: Fazla Mesai Hesaplama
// ============================================================================
const mesaiHtml = makeHtml({
  title: 'Fazla Mesai Hesaplama',
  brandText: '⏰ Fazla Mesai <span class="brand">Hesaplama</span>',
  subtitle: 'Brüt fazla mesai ve serbest zaman izni hesaplayın.',
  pill: 'Maaş · Mesai',
  totalAmountLabel: 'Aylık brüt maaşınızı ve fazla mesai saatinizi girin.',
  formHtml: `
    <div class="input-grid">
      <div class="input-group">
        <label class="field" for="salary"><span class="ico">💰</span> Aylık Brüt Maaş (TL)</label>
        <div class="input-wrap">
          <input type="text" id="salary" inputmode="decimal" placeholder="0,00" />
          <span class="unit">₺</span>
        </div>
      </div>
      <div class="input-group">
        <label class="field" for="hours"><span class="ico">⏰</span> Fazla Mesai Saati</label>
        <div class="input-wrap">
          <input type="text" id="hours" inputmode="decimal" placeholder="0" />
          <span class="unit">saat</span>
        </div>
      </div>
      <div class="input-group" style="grid-column:1/-1">
        <label class="field" for="overtimeType"><span class="ico">📊</span> Fazla Mesai Türü</label>
        <select id="overtimeType">
          <option value="1.5">Hafta içi normal mesai (%50 zamlı)</option>
          <option value="1.25">Hafta içi fazla mesai (%25 zamlı)</option>
          <option value="2.0">Resmi tatil (%100 zamlı)</option>
          <option value="1.5">Hafta sonu (%50 zamlı)</option>
          <option value="2.0">Gece mesaisi (%100 zamlı)</option>
        </select>
      </div>
    </div>
  `,
  resultsHtml: `
    <div class="headline">
      <div class="headline-label">Maaş + Fazla Mesai (Brüt)</div>
      <div class="headline-value" id="totalGross">₺0,00</div>
      <div class="headline-sub" id="headlineSub">—</div>
    </div>
    <div class="result-grid">
      <div class="result-card">
        <div class="rlabel">⏰ Saatlik Brüt Ücret</div>
        <div class="rvalue" id="hourlyGross">-</div>
      </div>
      <div class="result-card">
        <div class="rlabel">📊 Mesai Zammı Oranı</div>
        <div class="rvalue" id="overtimeRate">-</div>
      </div>
      <div class="result-card">
        <div class="rlabel">💵 Saatlik Mesai (Brüt)</div>
        <div class="rvalue" id="hourlyOvertime">-</div>
      </div>
      <div class="result-card">
        <div class="rlabel">💰 Fazla Çalışma (Brüt)</div>
        <div class="rvalue" id="grossOvertime">-</div>
      </div>
    </div>
    <div class="card" style="margin-top:16px;background:linear-gradient(135deg,rgba(16,185,129,.06),rgba(6,182,212,.04));border-color:rgba(16,185,129,.3)">
      <div class="card-title" style="color:#047857"><span class="ico" style="background:linear-gradient(135deg,rgba(16,185,129,.15),rgba(6,182,212,.15))">🌿</span> Serbest Zaman İzni Hakkı (4857 sayılı İş Kanunu Md. 41)</div>
      <div class="result-grid">
        <div class="result-card" style="border-color:rgba(16,185,129,.3)">
          <div class="rlabel">⏰ İzin Saati</div>
          <div class="rvalue" style="color:#047857" id="timeOffHours">-</div>
        </div>
        <div class="result-card" style="border-color:rgba(16,185,129,.3)">
          <div class="rlabel">📅 İzin Günü</div>
          <div class="rvalue" style="color:#047857" id="timeOffDays">-</div>
        </div>
      </div>
    </div>
  `,
  inputsToCheck: "'salary', 'hours'",
  jsLogic: `
    const salaryEl = document.getElementById('salary');
    const hoursEl = document.getElementById('hours');
    const typeEl = document.getElementById('overtimeType');

    function formatTR(v) {
      const nums = v.replace(/[^\\d,]/g, '');
      const parts = nums.split(',');
      const intPart = parts[0] || '0';
      const decPart = parts[1] ? parts[1].slice(0, 2) : '00';
      const num = parseFloat(intPart.replace(/\\./g, '') + '.' + decPart);
      if (isNaN(num)) return '0,00';
      return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
    }
    function formatCurrency(v) {
      return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v) + ' ₺';
    }
    [salaryEl, hoursEl].forEach(el => {
      el.addEventListener('blur', () => { if (el.value.trim() !== '') el.value = formatTR(el.value); });
      el.addEventListener('focus', () => el.select());
    });

    function calc() {
      const salary = parseFloat(salaryEl.value.replace(/\\./g, '').replace(',', '.')) || 0;
      const hours = parseFloat(hoursEl.value.replace(/\\./g, '').replace(',', '.')) || 0;
      const type = parseFloat(typeEl.value) || 0;
      const hourlyGross = salary / 30 / 7.5;
      const overtimeRate = (type - 1) * 100;
      const hourlyOvertime = hourlyGross * type;
      const grossOvertime = hourlyOvertime * hours;
      const totalGross = salary + grossOvertime;
      const compensatoryHours = hours * type;
      const compensatoryDays = compensatoryHours / 7.5;

      document.getElementById('hourlyGross').textContent = formatCurrency(hourlyGross);
      document.getElementById('overtimeRate').textContent = '%' + overtimeRate;
      document.getElementById('hourlyOvertime').textContent = formatCurrency(hourlyOvertime);
      document.getElementById('grossOvertime').textContent = formatCurrency(grossOvertime);
      document.getElementById('totalGross').textContent = formatCurrency(totalGross);
      document.getElementById('timeOffHours').textContent = compensatoryHours.toFixed(1) + ' saat';
      document.getElementById('timeOffDays').textContent = compensatoryDays.toFixed(1) + ' gün';
      document.getElementById('headlineSub').innerHTML = 'Maaş <b>' + formatCurrency(salary) + '</b> + Mesai <b>' + formatCurrency(grossOvertime) + '</b>';
    }
    calc();
  `,
});

// ============================================================================
// CALCULATOR 5: Serbest Meslek Makbuzu Hesaplama
// ============================================================================
const smmakbuzHtml = makeHtml({
  title: 'Serbest Meslek Makbuzu Hesaplama',
  brandText: '📋 Serbest Meslek <span class="brand">Makbuzu Hesaplama</span>',
  subtitle: 'Freelance ve serbest meslek gelir vergisi hesaplama aracı.',
  pill: 'Vergi · Serbest Meslek',
  infoBox: `<div class="info-box"><span class="iico">📖</span><span>Bu araç serbest meslek makbuzu düzenlenmesi durumunda oluşacak vergi yükümlülüklerini hesaplar. Stopaj oranları alıcının gerçek/tüzel kişi durumuna göre değişir.</span></div>`,
  totalAmountLabel: 'Hesaplama türünü seçin, tutarı girin, stopaj ve KDV oranlarını belirleyin.',
  formHtml: `
    <div class="card-title"><span class="ico">🎯</span> Hesaplama Başlangıcı</div>
    <div class="radio-grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr));margin-bottom:18px">
      <div class="radio-opt"><input type="radio" id="brut-radio" name="hesaplama-tipi-radio" value="brut" checked><label for="brut-radio">Brüt Ücret</label></div>
      <div class="radio-opt"><input type="radio" id="tahsil-radio" name="hesaplama-tipi-radio" value="tahsil"><label for="tahsil-radio">Tahsil Edilen</label></div>
      <div class="radio-opt"><input type="radio" id="net-radio" name="hesaplama-tipi-radio" value="net"><label for="net-radio">Net Ücret</label></div>
      <div class="radio-opt"><input type="radio" id="toplam-radio" name="hesaplama-tipi-radio" value="toplam"><label for="toplam-radio">Toplam Ücret</label></div>
    </div>

    <div class="input-grid">
      <div class="input-group">
        <label class="field"><span class="ico">💰</span> <span id="tutarLabel">Brüt Ücret (KDV Hariç)</span></label>
        <div class="input-wrap">
          <input type="text" id="tutar-input" inputmode="decimal" placeholder="0,00" />
          <span class="unit">₺</span>
        </div>
      </div>
      <div class="input-group">
        <label class="field"><span class="ico">📊</span> Stopaj Oranı</label>
        <div class="radio-grid" style="grid-template-columns:1fr 1fr;margin-top:0">
          <div class="radio-opt"><input type="radio" id="stopaj-20" name="stopaj-orani-radio" value="20" checked><label for="stopaj-20">%20</label></div>
          <div class="radio-opt"><input type="radio" id="stopaj-0" name="stopaj-orani-radio" value="0"><label for="stopaj-0">%0</label></div>
        </div>
      </div>
      <div class="input-group" style="grid-column:1/-1">
        <label class="field"><span class="ico">🧾</span> KDV Oranı</label>
        <div class="radio-grid cols-3" style="grid-template-columns:repeat(4,1fr);margin-top:0">
          <div class="radio-opt"><input type="radio" id="kdv-20" name="kdv-orani-radio" value="20" checked><label for="kdv-20">%20</label></div>
          <div class="radio-opt"><input type="radio" id="kdv-10" name="kdv-orani-radio" value="10"><label for="kdv-10">%10</label></div>
          <div class="radio-opt"><input type="radio" id="kdv-1" name="kdv-orani-radio" value="1"><label for="kdv-1">%1</label></div>
          <div class="radio-opt"><input type="radio" id="kdv-0" name="kdv-orani-radio" value="0"><label for="kdv-0">%0</label></div>
        </div>
      </div>
    </div>
  `,
  resultsHtml: `
    <div class="headline">
      <div class="headline-label">Müşteriden Tahsil Edilecek</div>
      <div class="headline-value" id="tahsil-tutari">₺0,00</div>
      <div class="headline-sub" id="headlineSub">Net ücret + KDV</div>
    </div>
    <div class="result-grid">
      <div class="result-card">
        <div class="rlabel">💼 Brüt Ücret (KDV Hariç)</div>
        <div class="rvalue" id="brut-sonuc">-</div>
      </div>
      <div class="result-card">
        <div class="rlabel">📉 Gelir Vergisi Stopajı</div>
        <div class="rvalue" id="stopaj-tutari">-</div>
      </div>
      <div class="result-card">
        <div class="rlabel">✅ Net Ücret (Stopaj Sonrası)</div>
        <div class="rvalue" id="net-ucret">-</div>
      </div>
      <div class="result-card">
        <div class="rlabel">📋 KDV Tutarı</div>
        <div class="rvalue" id="kdv-tutari">-</div>
      </div>
      <div class="result-card total">
        <div class="rlabel">🎯 Toplam Ücret (KDV Dahil)</div>
        <div class="rvalue" id="toplam-ucret">-</div>
      </div>
    </div>
  `,
  inputsToCheck: "'tutar-input'",
  jsLogic: `
    const tutarEl = document.getElementById('tutar-input');
    const tipRadios = document.querySelectorAll('input[name="hesaplama-tipi-radio"]');
    const stopajRadios = document.querySelectorAll('input[name="stopaj-orani-radio"]');
    const kdvRadios = document.querySelectorAll('input[name="kdv-orani-radio"]');
    const tutarLabel = document.getElementById('tutarLabel');

    const labels = { 'brut': 'Brüt Ücret (KDV Hariç)', 'tahsil': 'Tahsil Edilecek Tutar', 'net': 'Net Ücret (Stopaj Sonrası)', 'toplam': 'Toplam Ücret (KDV Dahil)' };
    tipRadios.forEach(r => r.addEventListener('change', () => { tutarLabel.textContent = labels[r.value]; }));

    function formatTR(v) {
      const nums = v.replace(/[^\\d,]/g, '');
      const parts = nums.split(',');
      const intPart = parts[0] || '0';
      const decPart = parts[1] ? parts[1].slice(0, 2) : '00';
      const num = parseFloat(intPart.replace(/\\./g, '') + '.' + decPart);
      if (isNaN(num)) return '0,00';
      return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
    }
    function formatCurrency(v) {
      return new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v) + ' ₺';
    }
    tutarEl.addEventListener('blur', () => { if (tutarEl.value.trim() !== '') tutarEl.value = formatTR(tutarEl.value); });
    tutarEl.addEventListener('focus', () => tutarEl.select());

    function calc() {
      const val = parseFloat(tutarEl.value.replace(/\\./g, '').replace(',', '.')) || 0;
      const tip = document.querySelector('input[name="hesaplama-tipi-radio"]:checked').value;
      const stopajOran = parseFloat(document.querySelector('input[name="stopaj-orani-radio"]:checked').value) || 0;
      const kdvOran = parseFloat(document.querySelector('input[name="kdv-orani-radio"]:checked').value) || 0;
      let brut = 0, stopaj = 0, net = 0, kdv = 0, toplam = 0, tahsil = 0;
      switch (tip) {
        case 'brut': brut = val; break;
        case 'net': if (stopajOran < 100) brut = val / (1 - stopajOran / 100); break;
        case 'toplam': if (kdvOran > -100) brut = val / (1 + kdvOran / 100); break;
        case 'tahsil': const bolen = (1 - stopajOran / 100) + (kdvOran / 100); if (bolen !== 0) brut = val / bolen; break;
      }
      stopaj = brut * (stopajOran / 100); net = brut - stopaj;
      kdv = brut * (kdvOran / 100); toplam = brut + kdv; tahsil = net + kdv;
      document.getElementById('brut-sonuc').textContent = formatCurrency(brut);
      document.getElementById('stopaj-tutari').textContent = formatCurrency(stopaj);
      document.getElementById('net-ucret').textContent = formatCurrency(net);
      document.getElementById('kdv-tutari').textContent = formatCurrency(kdv);
      document.getElementById('toplam-ucret').textContent = formatCurrency(toplam);
      document.getElementById('tahsil-tutari').textContent = formatCurrency(tahsil);
      document.getElementById('headlineSub').innerHTML = 'Net <b>' + formatCurrency(net) + '</b> + KDV <b>' + formatCurrency(kdv) + '</b>';
    }
    calc();
  `,
  formulaHtml: `
    <div class="formula-box">
      <h3><span class="ico">🔢</span> Hesaplama Adımları</h3>
      <ul>
        <li><strong>1.</strong> Brüt ücret belirlenir (Hizmet bedeli KDV hariç)</li>
        <li><strong>2.</strong> Stopaj hesaplanır (Brüt × Stopaj Oranı)</li>
        <li><strong>3.</strong> Net ücret bulunur (Brüt - Stopaj)</li>
        <li><strong>4.</strong> KDV hesaplanır (Brüt × KDV Oranı)</li>
        <li><strong>5.</strong> Tahsil tutarı = Net Ücret + KDV</li>
      </ul>
    </div>
  `,
});

// ============================================================================
// PUSH TO DB
// ============================================================================
const calculators = [
  { id: undefined, slug: 'kdv-hesaplama', html: kdvHtml },
  { id: undefined, slug: 'kdv-tevkifat-hesaplama', html: tevkifatHtml },
  { id: undefined, slug: 'kar-hesaplama', html: karHtml },
  { id: undefined, slug: 'fazla-mesai-hesaplama', html: mesaiHtml },
  { id: undefined, slug: 'serbest-meslek-makbuzu-hesaplama', html: smmakbuzHtml },
];

console.log('🔍 Fetching IDs...');
for (const c of calculators) {
  const { data, error } = await sb
    .from('calculations')
    .select('id, title')
    .eq('slug', c.slug)
    .single();
  if (error) {
    console.log('❌', c.slug, error.message);
    process.exit(1);
  }
  c.id = data.id;
  writeFileSync('redesigned-' + c.slug + '.html', c.html);
  console.log('   ✓', data.title, '| HTML:', c.html.length, 'bytes');
}

console.log('\n🚀 Pushing to DB...');
for (const c of calculators) {
  const { error } = await sb
    .from('calculations')
    .update({ custom_html: c.html, updated_at: new Date().toISOString() })
    .eq('id', c.id);
  if (error) {
    console.log('❌', c.slug, error.message);
    process.exit(1);
  }
  console.log('   ✅', c.slug);
}

console.log('\n🎉 All 5 calculators redesigned and pushed to DB.');
