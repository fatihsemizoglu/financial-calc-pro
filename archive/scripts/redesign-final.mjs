import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const SUPA_URL = 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SUPA_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE';
const sb = createClient(SUPA_URL, SUPA_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const GM_CSS = `*{margin:0;padding:0;box-sizing:border-box}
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
.row{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}
.row label{font-weight:600;font-size:.85rem;color:#475569}
.input-group{display:flex;align-items:center;background:rgba(255,255,255,.6);border:1.5px solid rgba(167,139,250,.15);border-radius:14px;padding:0 16px;transition:all .3s;margin-bottom:8px}
.input-group:focus-within{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.12)}
.input-group span{color:#475569;font-weight:600;padding-right:8px;white-space:nowrap}
.input-group input[type="text"]{width:100%;padding:14px 0;border:none;background:transparent;font-size:1rem;font-weight:700;color:#000;outline:none;font-family:inherit}
.input-group input[type="text"]:focus{outline:none}
input[type="date"]{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:600;transition:all .25s;font-family:inherit}
input[type="date"]:focus{outline:none;border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15)}
select{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:600;font-family:inherit;appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b5cf6' stroke-width='2.5'><polyline points='6 9 12 15 18 9'/></svg>");background-repeat:no-repeat;background-position:right 14px center;padding-right:36px}
select:focus{outline:none;border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15)}
.radio-group{display:flex;flex-wrap:wrap;gap:8px;padding:8px 0}
.radio-group label{display:flex;align-items:center;gap:8px;font-weight:600;font-size:.9rem;color:#1e293b;cursor:pointer;padding:8px 16px;background:rgba(255,255,255,.6);border:1.5px solid rgba(167,139,250,.15);border-radius:10px;transition:all .25s}
.radio-group label:hover{border-color:rgba(167,139,250,.4);background:#fff}
.radio-group input[type="radio"]:checked+label{background:linear-gradient(135deg,rgba(139,92,246,.1),rgba(217,70,239,.08));border-color:#8b5cf6;color:#6d28d9;box-shadow:0 2px 8px rgba(139,92,246,.18);font-weight:700}
.radio-group input[type="radio"]{accent-color:#8b5cf6;width:16px;height:16px}
.calc-btn{width:100%;padding:16px;background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);background-size:200% 200%;color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700;cursor:pointer;transition:all .3s;box-shadow:0 10px 28px rgba(139,92,246,.35);display:flex;align-items:center;justify-content:center;gap:10px;letter-spacing:.2px;font-family:inherit;animation:gs2 6s ease infinite;margin-top:20px}
.calc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(139,92,246,.5)}
.calc-btn:active{transform:translateY(0)}
@keyframes gs2{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.empty-state{text-align:center;padding:40px 20px;background:rgba(255,255,255,.6);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1.5px dashed rgba(167,139,250,.35);border-radius:20px;margin-top:24px;animation:su .5s cubic-bezier(.16,1,.3,1);}
.empty-state.hidden,.results.hidden{display:none!important}
.empty-icon{font-size:2.4rem;margin-bottom:10px;display:inline-block;animation:bo 2.4s ease-in-out infinite}
@keyframes bo{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.empty-title{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.05rem;font-weight:700;margin-bottom:4px}
.empty-sub{color:#64748b;font-size:.88rem;max-width:420px;margin:0 auto}
.results{margin-top:24px}
.result-area{background:rgba(255,255,255,.78)!important;backdrop-filter:blur(14px)!important;border:1px solid rgba(167,139,250,.18)!important;border-radius:20px!important;padding:22px!important}
.footnote{background:rgba(255,255,255,.5);border:1px solid rgba(167,139,250,.12);border-radius:14px;padding:14px 18px;margin-top:20px;font-size:.85rem;color:#475569;line-height:1.6}
.footnote strong{color:#1e293b}
.footer-note{text-align:center;color:#94a3b8;font-size:.8rem;margin-top:18px;font-style:italic}
.sub-section{background:rgba(255,255,255,.78)!important;backdrop-filter:blur(14px)!important;border:1px solid rgba(167,139,250,.18)!important;border-radius:20px!important;padding:22px!important;margin-bottom:16px!important}
.expense-box{background:rgba(255,255,255,.6)!important;border:1px solid rgba(167,139,250,.15)!important;border-radius:14px!important;padding:18px!important;margin-bottom:14px!important}
@keyframes su{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
`;

function wrapInDesign(html, opts) {
  let h = html;

  // Extract JS
  let existingJS = '';
  h = h.replace(/<script>([\s\S]*?)<\/script>/g, (m, js) => {
    existingJS = js;
    return '';
  });

  // Remove <style>, <link>, <title>, DOCTYPE, html/head/body tags
  h = h.replace(/<style>[\s\S]*?<\/style>/, '');
  h = h.replace(/<link[^>]*>/g, '');
  h = h.replace(/<title>[\s\S]*?<\/title>/, '');
  h = h.replace(/<!DOCTYPE[^>]*>/i, '');
  h = h.replace(/<html[^>]*>/g, '');
  h = h.replace(/<\/html>/g, '');
  h = h.replace(/<head>[\s\S]*?<\/head>/i, '');
  h = h.replace(/<body[^>]*>/i, '');
  h = h.replace(/<\/body>/i, '');
  h = h.trim();

  // Detect input IDs
  const inputIds = [...h.matchAll(/<input[^>]*id=["']([^"']+)["'][^>]*>/g)]
    .map((m) => m[1])
    .filter((id) => {
      const fullMatch = h.match(new RegExp('<input[^>]*id="' + id + '"[^>]*>', 'i'));
      if (!fullMatch) return true;
      const el = fullMatch[0];
      return (
        !el.includes('type="radio"') &&
        !el.includes('type="checkbox"') &&
        !el.includes('type="date"')
      );
    });

  // Find result container and extract it
  let formHtml = h;
  let resultHtml = '';

  if (opts.resultId) {
    const regex = new RegExp('(<div[^>]*id="' + opts.resultId + '"[^>]*>[\\s\\S]*?<\\/div>)', 'i');
    const match = formHtml.match(regex);
    if (match) {
      resultHtml = match[1];
      formHtml = formHtml.replace(match[1], '');
    }
  } else if (opts.resultClass) {
    // Find by class instead
  }

  // Also check if formHtml already has results section
  // Some calculators already have <div class="results" id="results"> in the HTML
  // Extract that too
  if (!resultHtml) {
    const existingResults = formHtml.match(
      /<div[^>]*class="results[^"]*"[^>]*id="results"[^>]*>[\s\S]*?<\/div>/i,
    );
    if (existingResults) {
      resultHtml = existingResults[0];
      formHtml = formHtml.replace(existingResults[0], '');
    }
  }

  // Also extract any calc-btn from form (we'll replace with our own)
  formHtml = formHtml.replace(/<button[^>]*calc-btn[^>]*>[\s\S]*?<\/button>/gi, '');
  formHtml = formHtml.replace(/<button[^>]*hesapla[^>]*>[\s\S]*?<\/button>/gi, '');

  // Clean up empty lines
  formHtml = formHtml.replace(/\n\s*\n/g, '\n');

  const inputCheck =
    inputIds.length > 0 ? '[' + inputIds.map((id) => "'" + id + "'").join(',') + ']' : '[]';

  const fmtJS = `
function __pt(v){if(!v&&v!==0)return 0;var s=String(v).replace(/\\./g,'').replace(',','.');var n=parseFloat(s);return isNaN(n)?0:n;}
function __ft(v,d){if(v===null||v===undefined||v==='')return '';var n=typeof v==='number'?v:parseFloat(String(v).replace(/\\./g,'').replace(',','.'));if(isNaN(n))return '';d=d!==undefined?d:2;return n.toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d})}`;

  const headerHtml = `<div class="header">
  <div class="pill"><span class="dot"></span><span class="text">${opts.pill}</span></div>
  <h1>${opts.brand}</h1>
  <p class="subtitle">${opts.sub}</p>
</div>`;

  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${opts.brand.replace(/<[^>]*>/g, '')}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>${GM_CSS}</style>
</head>
<body>
<div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div>
<div class="dot-grid" aria-hidden="true"></div>
<div class="container">
${headerHtml}
${formHtml}

<button class="calc-btn" id="calcBtn" type="button"><span>🧮</span> Hesapla</button>

<div class="empty-state" id="emptyState">
  <div class="empty-icon">💡</div>
  <p class="empty-title">Değerleri girin, sonuçlar burada görünsün</p>
  <p class="empty-sub">${opts.msg || 'Alanları doldurduktan sonra hesapla butonuna basın.'}</p>
</div>

<div class="results hidden" id="results">
${resultHtml}
</div>

<p class="footer-note">⚕️ Bu hesaplama bilgi amaçlıdır. Kesin sonuçlar için uzmana danışın.</p>
</div>
<script>
(function() {
${fmtJS}
${existingJS}

// Empty state integration
var __ids = ${inputCheck};
function __hv() {
  return __ids.some(function(id) {
    var el = document.getElementById(id);
    if (!el) return false;
    var v = el.value || '';
    var n = __pt(v);
    return n > 0;
  });
}
function __ui() {
  var es = document.getElementById('emptyState');
  var rs = document.getElementById('results');
  if (!es || !rs) return;
  if (__hv()) {
    es.classList.add('hidden');
    rs.classList.remove('hidden');
  } else {
    es.classList.remove('hidden');
    rs.classList.add('hidden');
  }
}
var __btn = document.getElementById('calcBtn');
if (__btn) {
  __btn.addEventListener('click', function() {
    // Trigger any existing calc function
    if (typeof hesapla === 'function') hesapla();
    else if (typeof calc === 'function') calc();
    // Also click any existing calc buttons
    var ob = document.querySelector('button[id*="hesapla"],button[id*="calc"],button[id*="Hesapla"]');
    if (ob && ob !== __btn) ob.click();
    __ui();
    var rs = document.getElementById('results');
    if (rs) rs.scrollIntoView({behavior:'smooth',block:'nearest'});
  });
}
document.querySelectorAll('input,select').forEach(function(el) {
  el.addEventListener('keypress', function(e) { if (e.key === 'Enter' && __btn) __btn.click(); });
});
setTimeout(__ui, 50);
})();
</script>
</body>
</html>`;
}

const calculators = [
  {
    slug: '2026-kira-vergisi-robotu',
    brand: '🏠 2026 <span class="brand">Kira Vergisi</span> Robotu',
    pill: 'Vergi · 2026',
    sub: 'Konut ve işyeri kira gelir vergisini hesaplayın.',
    msg: 'Kira geliri ve gider bilgilerini girin.',
    resultId: 'sonucAlan',
  },
  {
    slug: '2026-damga-vergisi-hesaplama-robotu',
    brand: '📄 2026 <span class="brand">Damga Vergisi</span> Hesaplama',
    pill: 'Vergi · Damga',
    sub: 'Sözleşme ve belge damga vergisi hesaplama aracı.',
    msg: 'Tutar bilgisini girin.',
    resultId: 'sonucBox',
  },
  {
    slug: 'yillik-izin-hesaplama',
    brand: '🏖️ Yıllık İzin <span class="brand">Hesaplama</span>',
    pill: 'İş Hukuku · İzin',
    sub: 'İşe giriş tarihine göre yıllık izin hakkı hesaplayın.',
    msg: 'Tarih bilgilerinizi girin.',
    resultId: 'resultBox',
  },
  {
    slug: '2026-bag-kur-primi-hesaplama-robotu',
    brand: '📋 2026 <span class="brand">Bağ-Kur Primi</span> Hesaplama',
    pill: 'Sosyal Güvenlik · Bağ-Kur',
    sub: '2026 yılı Bağ-Kur primi hesaplama aracı.',
    msg: 'Prime esas kazanç bilgisini girin.',
    resultId: 'sonucBox',
  },
  {
    slug: 'altman-z-score-hesaplama-araci',
    brand: '📊 <span class="brand">Altman Z-Skor</span> Hesaplama',
    pill: 'Finans · Analiz',
    sub: 'Finansal sağlamlık ve iflas riski analizi.',
    msg: 'Finansal oranları giriniz.',
    resultId: 'resultPanel',
  },
  {
    slug: 'issizlik-maasi-hesaplama',
    brand: '💼 İşsizlik Maaşı <span class="brand">Hesaplama</span>',
    pill: 'Sosyal Güvenlik · İşsizlik',
    sub: 'İşsizlik maaşı hesaplama aracı.',
    msg: 'SGK bilgilerinizi girin.',
    resultId: 'calculationResults',
  },
  // kidem and dogum already have results+empty-state structure, just need CSS
  {
    slug: 'kidem-ve-ihbar-tazminati-hesaplama',
    brand: '📋 Kıdem ve İhbar <span class="brand">Tazminatı</span>',
    pill: 'İş Hukuku · Tazminat',
    sub: 'Kıdem ve ihbar tazminatı hesaplama aracı.',
    msg: 'İşe giriş/çıkış tarihlerini ve brüt ücreti girin.',
    resultId: null,
  },
  {
    slug: 'dogum-izni-hesaplama',
    brand: '👶 Doğum İzni <span class="brand">Hesaplama</span>',
    pill: 'İş Hukuku · Doğum',
    sub: 'Doğum izni süresi ve rapor ücreti hesaplama.',
    msg: 'Tarih ve ücret bilgilerinizi girin.',
    resultId: null,
  },
  {
    slug: '7194-sayili-kanun-akaryakit-gider-hesaplama-araci',
    brand: '⛽ 7194 Sayılı Kanun <span class="brand">Akaryakıt Gider</span>',
    pill: 'Vergi · 7194',
    sub: '7194 sayılı kanun kapsamında akaryakıt gider hesaplama.',
    msg: 'KDV dahil tutarı girin.',
    resultId: null,
  },
];

async function main() {
  for (const c of calculators) {
    const { data, error } = await sb
      .from('calculations')
      .select('id, title, custom_html')
      .eq('slug', c.slug)
      .single();
    if (error) {
      console.log('❌', c.slug, error.message);
      continue;
    }

    const redesigned = wrapInDesign(data.custom_html, c);
    const outFile = 'final-' + c.slug + '.html';
    fs.writeFileSync(outFile, redesigned);
    console.log('✅', c.slug, '|', redesigned.length, 'bytes');

    const { error: ue } = await sb
      .from('calculations')
      .update({ custom_html: redesigned, updated_at: new Date().toISOString() })
      .eq('id', data.id);
    console.log(ue ? '   ❌ ' + ue.message : '   ✅ pushed');
  }
  console.log('\n🎉 Done');
}

main().catch(console.error);
