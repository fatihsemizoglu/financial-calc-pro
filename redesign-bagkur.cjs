const { createClient } = require('@supabase/supabase-js');

const sb = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
  { auth: { autoRefreshToken: false, persistSession: false } },
);

(async () => {
  const ref = await sb
    .from('calculations')
    .select('custom_html')
    .eq('slug', 'kidem-ve-ihbar-tazminati-hesaplama')
    .single();
  const k = ref.data.custom_html;
  const styleMatch = k.match(/<style>([\s\S]*?)<\/style>/);
  const korporatCSS = styleMatch[1];

  const head = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>2026 Bağ-Kur Primi Hesaplama Robotu</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800;900&family=JetBrains+Mono:wght@500;600;700&display=swap" rel="stylesheet"><style>
${korporatCSS}
.quick-row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.quick-btn{padding:7px 16px;background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:4px;cursor:pointer;font-family:'Inter',sans-serif;font-size:.78rem;font-weight:600;color:#0f172a;transition:all .15s}
.quick-btn:hover{background:#0f2a54;border-color:#0f2a54;color:#fff}
.check-row{display:flex;align-items:center;gap:8px;margin-top:14px;padding-top:12px;border-top:1px solid #e2e8f0}
.check-row input[type="checkbox"]{width:16px;height:16px;accent-color:#14532d;cursor:pointer}
.check-row label{font-size:.82rem;font-weight:600;color:#1e3a5f;cursor:pointer}
.check-row small{font-size:.75rem;color:#94a3b8;font-weight:400}
.input-hint{display:block;font-size:.72rem;color:#94a3b8;margin-top:3px}
@media print{body{background:#fff!important}.page-header{display:none!important}.warning{display:none!important}#emptyState{display:none!important}.info-box{display:none!important}.no-print{display:none!important}}
input,select{color:#000!important}
</style></head>`;

  const body = `<body>
<div class="page-header">
  <div class="pill"><span class="dot"></span><span class="text">SGK · 4B</span></div>
  <h1>Bağ-Kur Primi <span class="brand">Hesaplama</span></h1>
  <p>2026 yılı güncel verileriyle 4B (Bağ-Kur) kapsamındaki esnaf ve şirket ortakları için prim hesaplaması.</p>
</div>

<div class="card">
  <div class="card-head"><h2>⚙️ Parametreler</h2><span class="badge">2026</span></div>
  <div class="card-body">
    <div class="form-grid" style="grid-template-columns:1fr">
      <div class="form-field">
        <label for="primeEsasKazanc"><span class="ico">💰</span> Prime Esas Kazanç (Beyan Edilen)</label>
        <div class="input-wrap"><input type="text" inputmode="decimal" id="primeEsasKazanc" placeholder="0,00"><span class="unit">₺</span></div>
        <span class="input-hint">Aylık beyan ettiğiniz kazanç tutarı</span>
      </div>
    </div>
    <div class="quick-row">
      <button class="quick-btn" id="btnMin">⬇ Alt Sınır (33.306,68 ₺)</button>
      <button class="quick-btn" id="btnMax">⬆ Üst Sınır (249.800,10 ₺)</button>
    </div>
    <div class="check-row">
      <input type="checkbox" id="hazineCheck" checked>
      <label for="hazineCheck">🏛️ 5 Puanlık Hazine İndirimini Uygula <small>(Beyan edilen kazancın %5'i)</small></label>
    </div>
    <div style="display:flex;gap:10px;margin-top:14px">
      <button class="btn-corp green" id="hesapla-btn" type="button" style="flex:1">
        <span>🧮</span> Hesapla
      </button>
      <button class="btn-corp" id="reset-btn" type="button" style="flex:0.4;background:linear-gradient(180deg,#475569 0%,#334155 100%);box-shadow:0 4px 0 #1e293b">
        <span>🔄</span> Temizle
      </button>
    </div>
    <div class="warning" id="warning" style="margin-top:10px"><span>⚠️</span><span id="warnText">Lütfen geçerli bir kazanç tutarı girin.</span></div>
  </div>
</div>

<div class="empty-state" id="emptyState">
  <div class="ic">💰</div>
  <p class="t">Hesaplama Bekleniyor</p>
  <p class="s">Kazanç tutarını girip "Hesapla" butonuna basın.</p>
</div>

<div class="results hidden" id="results-section">
  <div class="result-head">
    <h2>Bağ-Kur Prim Raporu</h2>
    <p>2026 Yılı Güncel Oranlar</p>
    <div class="hl-value" id="hlOdenecek">0,00 ₺</div>
  </div>

  <div class="result-section">
    <h3><span class="num">1</span> Prim Hesaplama</h3>
    <table class="result-table">
      <tr><td class="lbl">Beyan Edilen Kazanç</td><td class="val" id="r-kazanc">0,00 ₺</td></tr>
      <tr><td class="lbl">Aylık Prim Oranı</td><td class="val" id="r-oran">%34,5</td></tr>
      <tr><td class="lbl">Brüt Aylık Prim</td><td class="val" id="r-brut">0,00 ₺</td></tr>
    </table>
  </div>

  <div class="result-section">
    <h3><span class="num">2</span> Hazine İndirimi</h3>
    <table class="result-table">
      <tr><td class="lbl">5 Puanlık Hazine İndirimi</td><td class="val deduction" id="r-indirim">0,00 ₺</td></tr>
      <tr class="net-row"><td class="lbl">Ödenecek Tutar</td><td class="val net" id="r-odenecek">0,00 ₺</td></tr>
    </table>
  </div>

  <div class="result-section">
    <h3><span class="num">3</span> En Az Ödenmesi Gereken Prim</h3>
    <table class="result-table">
      <tr class="grand-row"><td class="lbl">Alt Sınır Bazlı (33.306,68 ₺)</td><td class="val" id="r-enaz">0,00 ₺</td></tr>
    </table>
  </div>

  <div style="text-align:center;margin:10px 0 4px">
    <button class="btn-corp no-print" id="printBtn" type="button" style="display:inline-flex;width:auto;padding:10px 28px;font-size:0.9rem">
      <span>🖨️</span> Yazdır (PDF)
    </button>
  </div>
</div>

<div class="info-box" style="margin-top:10px">
  <strong>💡 Not:</strong> Hesaplamalar 2026 yılı güncel oranlarına göre yapılmıştır. 5 Puanlık Hazine indirimi, sigortalının primini düzenli ödemesi durumunda uygulanır. Kesin tutarlar için mali müşavirinize danışınız.
</div>

<script>
var ALT_SINIR = 33306.68;
var UST_SINIR = 249800.10;
var PRIM_ORAN = 0.345;
var HAZINE_INDIRIM_ORAN = 0.05;

function __parseTR(v) {
  if (!v && v !== 0) return 0;
  var s = String(v).replace(/\\./g, '').replace(',', '.');
  var n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}
function __fmtTR(v, dec) {
  if (v === null || v === undefined || v === '') return '';
  var n = typeof v === 'number' ? v : parseFloat(String(v).replace(/\\./g, '').replace(',', '.'));
  if (isNaN(n)) return '';
  dec = dec !== undefined ? dec : 2;
  return n.toLocaleString('tr-TR', {minimumFractionDigits: dec, maximumFractionDigits: dec});
}
function fmtTL(n) {
  if (isNaN(n)) return '—';
  return n.toLocaleString('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' ₺';
}

function hesapla() {
  var kazanc = __parseTR(document.getElementById('primeEsasKazanc').value);
  var warn = document.getElementById('warning');
  if (kazanc <= 0) {
    warn.style.display = 'flex';
    document.getElementById('warnText').textContent = 'Lütfen geçerli bir kazanç tutarı girin.';
    return;
  }
  warn.style.display = 'none';

  var hazineAktif = document.getElementById('hazineCheck').checked;
  var brutPrim = kazanc * PRIM_ORAN;
  var hazineIndirimi = hazineAktif ? kazanc * HAZINE_INDIRIM_ORAN : 0;
  var odenecekTutar = brutPrim - hazineIndirimi;

  var enAzBrut = ALT_SINIR * PRIM_ORAN;
  var enAzIndirim = hazineAktif ? ALT_SINIR * HAZINE_INDIRIM_ORAN : 0;
  var enAzOdenecek = enAzBrut - enAzIndirim;

  document.getElementById('hlOdenecek').textContent = fmtTL(odenecekTutar);
  document.getElementById('r-kazanc').textContent = fmtTL(kazanc);
  document.getElementById('r-oran').textContent = '%34,5';
  document.getElementById('r-brut').textContent = fmtTL(brutPrim);

  if (hazineAktif) {
    document.getElementById('r-indirim').textContent = '- ' + fmtTL(hazineIndirimi);
  } else {
    document.getElementById('r-indirim').textContent = 'Uygulanmadı';
    document.getElementById('r-indirim').style.color = '#94a3b8';
  }
  document.getElementById('r-odenecek').textContent = fmtTL(odenecekTutar);
  document.getElementById('r-enaz').textContent = fmtTL(enAzOdenecek) + (hazineAktif ? ' (Hazine İndirimli)' : ' (İndirimsiz)');

  document.getElementById('emptyState').classList.add('hidden');
  document.getElementById('results-section').classList.remove('hidden');
}

document.getElementById('hesapla-btn').addEventListener('click', hesapla);

document.getElementById('btnMin').addEventListener('click', function() {
  document.getElementById('primeEsasKazanc').value = '33.306,68';
  hesapla();
});

document.getElementById('btnMax').addEventListener('click', function() {
  document.getElementById('primeEsasKazanc').value = '249.800,10';
  hesapla();
});

document.getElementById('reset-btn').addEventListener('click', function() {
  document.getElementById('primeEsasKazanc').value = '';
  document.getElementById('warning').style.display = 'none';
  document.getElementById('emptyState').classList.remove('hidden');
  document.getElementById('results-section').classList.add('hidden');
  document.getElementById('primeEsasKazanc').focus();
});

document.getElementById('hazineCheck').addEventListener('change', function() {
  var r = document.getElementById('results-section');
  if (!r.classList.contains('hidden')) hesapla();
});

document.querySelectorAll('input[type="text"][inputmode="decimal"]').forEach(function(el) {
  el.addEventListener('blur', function() {
    if (this.value.trim() !== '') {
      var n = __parseTR(this.value);
      this.value = n.toLocaleString('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    }
  });
  el.addEventListener('focus', function() { this.select(); });
  el.addEventListener('keypress', function(e) { if (e.key === 'Enter') hesapla(); });
});

document.getElementById('printBtn').addEventListener('click', function() {
  var r = document.getElementById('results-section');
  if (!r || r.classList.contains('hidden')) { alert('Lütfen önce hesaplama yapın.'); return; }
  parent.postMessage({ type: 'print' }, '*');
});
<\/script>
</body>
<\/html>`;

  const upd = await sb
    .from('calculations')
    .update({ custom_html: head + body })
    .eq('slug', '2026-bag-kur-primi-hesaplama-robotu');
  if (upd.error) console.error('Update error:', upd.error);
  else console.log('Bag-Kur page redesigned with kurumsal template');
})();
