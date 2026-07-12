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
<html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>İşsizlik Maaşı Hesaplama 2026 | Güncel Hesaplayıcı</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800;900&family=JetBrains+Mono:wght@500;600;700&display=swap" rel="stylesheet"><style>
${korporatCSS}
.form-hint{display:block;margin-top:4px;font-size:.72rem;color:#94a3b8;line-height:1.3}
.example-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px}
@media(max-width:600px){.example-grid{grid-template-columns:repeat(2,1fr)}}
.example-btn{padding:8px 6px;background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:4px;cursor:pointer;font-family:'Inter',sans-serif;font-size:.78rem;font-weight:600;color:#0f172a;transition:all .15s;text-align:center;line-height:1.3}
.example-btn:hover{background:#0f2a54;border-color:#0f2a54;color:#fff}
.min-wage-badge{background:linear-gradient(135deg,#14532d,#0d3d22);color:#fff;padding:3px 10px;border-radius:3px;font-size:.7rem;font-weight:700;display:inline-block;letter-spacing:.5px}
.result-highlight{background:linear-gradient(180deg,#14532d,#0d3d22);color:#fff;padding:14px 20px;text-align:center;margin:0;border-bottom:2px solid #0a1f3d}
.result-highlight h3{font-family:'Plus Jakarta Sans',sans-serif;font-size:.95rem;font-weight:700;margin-bottom:4px;letter-spacing:1px}
.result-highlight .amount{font-size:2rem;font-weight:900;font-family:'JetBrains Mono','Inter',monospace;margin-bottom:2px}
.result-highlight small{font-size:.7rem;opacity:.8;font-weight:400}
.duration-info{font-size:.8rem;color:rgba(255,255,255,.85)}
.result-section{padding:0;margin-bottom:5px}
.result-section:last-of-type{margin-bottom:0}
.result-details{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#e2e8f0;border:1px solid #cbd5e1;border-top:none}
@media(max-width:500px){.result-details{grid-template-columns:1fr}}
.result-item{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;background:#fff}
.result-item:nth-child(even){background:#f8fafc}
.result-item.highlight{background:linear-gradient(90deg,rgba(15,42,84,.04),rgba(15,42,84,.08),rgba(15,42,84,.04))}
.result-item.total{background:linear-gradient(180deg,#0f2a54,#1e3a5f);color:#fff;grid-column:1/-1}
.result-label{font-size:.82rem;font-weight:600;color:#475569;display:flex;align-items:center;gap:6px}
.result-item.total .result-label{color:#fff}
.result-value{font-family:'JetBrains Mono','Inter',monospace;font-weight:700;color:#0f172a;font-size:.88rem;text-align:right}
.result-item.total .result-value{color:#fff;font-size:1rem}
.input-group{position:relative;display:flex;align-items:center}
.input-group .tl-symbol,.input-group .input-icon{position:absolute;left:12px;color:#0f2a54;font-weight:700;font-size:.85rem;pointer-events:none}
.form-field input{padding-left:32px!important}
input,select{color:#000!important}
.btn-row{display:flex;gap:10px;margin-top:16px}
.btn-row .btn-corp{margin-top:0}
@media print{body{background:#fff!important}.page-header,.example-grid,.min-wage-badge{display:none!important}.warning{display:none!important}.info-box{display:none!important}#emptyState{display:none!important}.no-print{display:none!important}}
</style></head>`;

  const body = `<body>
<div class="page-header">
  <div class="pill"><span class="dot"></span><span class="text">İŞKUR · 2026</span></div>
  <h1>İşsizlik Maaşı <span class="brand">Hesaplama</span></h1>
  <p>Son 4 yıldaki prim gün sayınıza ve brüt ücretinize göre işsizlik ödeneğinizi detaylı olarak hesaplayın.</p>
  <div style="margin-top:8px"><span class="min-wage-badge">2026 Brüt Asgari Ücret: 28.075 TL</span></div>
</div>

<div class="card">
  <div class="card-head"><h2>📋 Hesaplama Bilgileri</h2><span class="badge">2026</span></div>
  <div class="card-body">
    <div class="form-grid">
      <div class="form-field">
        <label for="dailyWage"><span class="ico">💰</span> Son 4 Ay Brüt Ücret Ortalaması (TL)</label>
        <div class="input-group"><span class="tl-symbol">₺</span><input type="text" inputmode="decimal" id="dailyWage" placeholder="Örn: 20.000"></div>
        <span class="form-hint">Son dört aylık brüt ücretlerinizin ortalaması</span>
      </div>
      <div class="form-field">
        <label for="workedDays"><span class="ico">📅</span> Son 4 Yılda Prim Ödenen Gün Sayısı</label>
        <div class="input-group"><span class="tl-symbol">📆</span><input type="text" inputmode="decimal" id="workedDays" placeholder="Örn: 900"></div>
        <span class="form-hint">En az 600 gün prim ödenmiş olmalıdır</span>
      </div>
    </div>
    <div class="form-field" style="margin-top:12px">
      <label for="insurancePeriod"><span class="ico">⏳</span> Sigortalılık Süresi</label>
      <select id="insurancePeriod"><option value="4">4 yıldan az</option><option value="8" selected>4-8 yıl arası</option><option value="12">8-12 yıl arası</option><option value="15">12-15 yıl arası</option><option value="20">15 yıldan fazla</option></select>
    </div>
    <div class="btn-row">
      <button class="btn-corp green" id="hesapla-btn" type="button" style="flex:1">
        <span>📊</span> İşsizlik Maaşını Hesapla
      </button>
      <button class="btn-corp" id="reset-btn" type="button" style="flex:0.4;background:linear-gradient(180deg,#475569 0%,#334155 100%);box-shadow:0 4px 0 #1e293b">
        <span>🔄</span> Temizle
      </button>
    </div>
    <div class="warning" id="warning" style="margin-top:10px"><span>⚠️</span><span id="warnText">Lütfen geçerli bir değer giriniz.</span></div>
    <div class="example-grid">
      <button class="example-btn" data-ex="1">Asgari Ücret<br><strong>28.075 TL</strong></button>
      <button class="example-btn" data-ex="2">50.000 TL<br><strong>900 gün</strong></button>
      <button class="example-btn" data-ex="3">75.000 TL<br><strong>1.080 gün</strong></button>
      <button class="example-btn" data-ex="4">100.000 TL<br><strong>1.200 gün</strong></button>
    </div>
  </div>
</div>

<div class="empty-state" id="emptyState">
  <div class="ic">📊</div>
  <p class="t">Hesaplama Bekleniyor</p>
  <p class="s">Brüt ücret ve prim gün sayısını girip "İşsizlik Maaşını Hesapla" butonuna basın.</p>
</div>

<div class="results hidden" id="results-section">
  <div class="result-head">
    <h2>İşsizlik Ödeneği Raporu</h2>
    <p>2026 Yılı Güncel Verileri ile</p>
    <div class="hl-value" id="netAmountMain">0 TL</div>
    <div class="duration-info" id="benefitDuration">8 ay boyunca alınacak</div>
  </div>

  <div class="result-section">
    <div class="result-highlight">
      <h3>NET AYLIK İŞSİZLİK MAAŞI <small>(2026)</small></h3>
      <div class="amount" id="netAmountMain2">0 TL</div>
      <div class="duration-info" id="benefitDuration2">8 ay boyunca alınacak</div>
    </div>
  </div>

  <div class="result-section">
    <h3><span class="num">1</span> Ödenek Bilgileri</h3>
    <table class="result-table">
      <tr><td class="lbl">Ödenek Süresi</td><td class="val" id="benefitPeriod">8 ay</td></tr>
      <tr><td class="lbl">Günlük Brüt Ödenek</td><td class="val" id="dailyBenefit">0,00 TL</td></tr>
      <tr><td class="lbl">Aylık Brüt Maaş</td><td class="val" id="monthlyGross">0,00 TL</td></tr>
    </table>
  </div>

  <div class="result-section">
    <h3><span class="num">2</span> Kesinti ve Net Tutar</h3>
    <table class="result-table">
      <tr><td class="lbl">Damga Vergisi (%0,759)</td><td class="val deduction" id="stampTax">0,00 TL</td></tr>
      <tr class="net-row"><td class="lbl">Aylık Net Maaş</td><td class="val net" id="monthlyNet">0,00 TL</td></tr>
    </table>
  </div>

  <div class="result-section">
    <h3><span class="num">3</span> Toplam Ödeme</h3>
    <table class="result-table">
      <tr class="grand-row"><td class="lbl">Toplam Net Maaş (Tüm Dönem)</td><td class="val" id="totalNet">0,00 TL</td></tr>
    </table>
  </div>

  <div class="result-section" style="border-bottom:1.5px dashed #cbd5e1">
    <h3><span class="num">4</span> Prim Gününe Göre Süre Tablosu</h3>
    <div style="padding:12px 20px;font-size:.82rem;color:#475569;line-height:1.8">
      <strong style="color:#0f2a54">600-899 gün:</strong> 6 ay (180 gün) ödenek<br>
      <strong style="color:#0f2a54">900-1.079 gün:</strong> 8 ay (240 gün) ödenek<br>
      <strong style="color:#0f2a54">1.080+ gün:</strong> 10 ay (300 gün) ödenek
    </div>
  </div>

  <div style="text-align:center;margin:10px 0 4px">
    <button class="btn-corp no-print" id="printBtn" type="button" style="display:inline-flex;width:auto;padding:10px 28px;font-size:0.9rem">
      <span>🖨️</span> Yazdır (PDF)
    </button>
  </div>

  <div class="signature">
    <div class="sig-block"><div class="sig-line"></div><div class="sig-name">Hazırlayan</div><div class="sig-title">Yetkili</div></div>
    <div class="sig-block"><div class="sig-line"></div><div class="sig-name">Onaylayan</div><div class="sig-title">Muhasebe</div></div>
  </div>
</div>

<div class="info-box" style="margin-top:10px">
  <strong>📌 Önemli Not:</strong> Bu hesaplama aracı sadece bilgilendirme amaçlıdır. 2026 yılı brüt asgari ücret <strong>28.075 TL</strong> olarak baz alınmıştır. İşsizlik maaşı hesaplamaları İŞKUR tarafından belirlenen sınırlar dahilinde yapılmaktadır. Kesin bilgi için İŞKUR'a başvurunuz.
</div>

<div class="info-box" style="margin-top:6px">
  <strong>⚖️ Yasal Dayanak:</strong> İşsizlik Sigortası Kanunu — Son 4 aylık brüt ücret ortalamasının %40'ı oranında hesaplanır. Taban: brüt <strong>11.230 TL</strong>, Tavan: brüt <strong>22.460 TL</strong>. Damga vergisi oranı binde 7,59'dur (%0,759).
</div>

<script>
const CURRENT_YEAR = "2026";
const MIN_WAGE_2026 = 28075.00;
const MIN_BENEFIT = 11230.00;
const MAX_BENEFIT = 22460.00;
const MIN_DAYS = 600;
const STAMP_TAX_RATE = 0.00759;
const BENEFIT_DURATIONS = { LOW: { days: 180, months: 6, label: "6 ay" }, MID: { days: 240, months: 8, label: "8 ay" }, HIGH: { days: 300, months: 10, label: "10 ay" } };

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
  return n.toLocaleString('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) + ' TL';
}

function hesapla() {
  var wageStr = document.getElementById('dailyWage').value;
  var daysStr = document.getElementById('workedDays').value;
  var dailyWage = __parseTR(wageStr);
  var workedDays = Math.floor(__parseTR(daysStr));
  var warn = document.getElementById('warning');
  if (dailyWage <= 0 || workedDays <= 0) {
    warn.style.display = 'flex'; document.getElementById('warnText').textContent = 'Lütfen geçerli bir değer giriniz.'; return;
  }
  if (workedDays < MIN_DAYS) {
    warn.style.display = 'flex'; document.getElementById('warnText').textContent = 'İşsizlik ödeneği için en az ' + MIN_DAYS + ' gün prim gerekli.'; return;
  }
  warn.style.display = 'none';

  var grossBenefit = dailyWage * 0.4;
  if (grossBenefit < MIN_BENEFIT) grossBenefit = MIN_BENEFIT;
  else if (grossBenefit > MAX_BENEFIT) grossBenefit = MAX_BENEFIT;

  var dailyGrossBenefit = grossBenefit / 30;
  var stampTax = grossBenefit * STAMP_TAX_RATE;
  var netBenefit = grossBenefit - stampTax;

  var benefitDuration;
  if (workedDays >= 600 && workedDays <= 899) benefitDuration = BENEFIT_DURATIONS.LOW;
  else if (workedDays >= 900 && workedDays <= 1079) benefitDuration = BENEFIT_DURATIONS.MID;
  else if (workedDays >= 1080) benefitDuration = BENEFIT_DURATIONS.HIGH;

  var totalNetBenefit = netBenefit * benefitDuration.months;

  document.getElementById('emptyState').classList.add('hidden');
  document.getElementById('results-section').classList.remove('hidden');

  var nm = fmtTL(netBenefit);
  document.getElementById('netAmountMain').textContent = nm;
  document.getElementById('netAmountMain2').textContent = nm;
  var durText = benefitDuration.months + ' ay boyunca alınacak';
  document.getElementById('benefitDuration').textContent = durText;
  document.getElementById('benefitDuration2').textContent = durText;
  document.getElementById('benefitPeriod').textContent = benefitDuration.label;
  document.getElementById('dailyBenefit').textContent = fmtTL(dailyGrossBenefit);
  document.getElementById('monthlyGross').textContent = fmtTL(grossBenefit);
  document.getElementById('stampTax').textContent = fmtTL(stampTax);
  document.getElementById('monthlyNet').textContent = fmtTL(netBenefit);
  document.getElementById('totalNet').textContent = fmtTL(totalNetBenefit);
}

document.getElementById('hesapla-btn').addEventListener('click', hesapla);
document.getElementById('reset-btn').addEventListener('click', function() {
  document.getElementById('dailyWage').value = '';
  document.getElementById('workedDays').value = '';
  document.getElementById('warning').style.display = 'none';
  document.getElementById('emptyState').classList.remove('hidden');
  document.getElementById('results-section').classList.add('hidden');
  document.getElementById('dailyWage').focus();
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

document.querySelectorAll('.example-btn').forEach(function(btn) {
  btn.addEventListener('click', function() {
    var ex = parseInt(this.getAttribute('data-ex'));
    var examples = [
      { wage: MIN_WAGE_2026, days: 900 },
      { wage: 50000, days: 900 },
      { wage: 75000, days: 1080 },
      { wage: 100000, days: 1200 }
    ];
    var e = examples[ex - 1];
    document.getElementById('dailyWage').value = e.wage.toLocaleString('tr-TR', {minimumFractionDigits: 0, maximumFractionDigits: 0});
    document.getElementById('workedDays').value = e.days;
    hesapla();
  });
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
    .eq('slug', 'issizlik-maasi-hesaplama');
  if (upd.error) console.error('Update error:', upd.error);
  else console.log('Issizlik maasi page redesigned with kurumsal template');
})();
