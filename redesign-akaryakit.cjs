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
<html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>7194 Say\u0131l\u0131 Kanun Akaryak\u0131t Gider Hesaplama Arac\u0131</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800;900&family=JetBrains+Mono:wght@500;600;700&display=swap" rel="stylesheet"><style>
${korporatCSS}
.result-section table td.lbl{width:auto}
.result-section table td.val{min-width:140px}
.summary-table{margin-top:14px}
.summary-table table{width:100%;border-collapse:collapse;font-size:.85rem}
.summary-table th,.summary-table td{padding:8px 12px;text-align:right;border-bottom:1px dotted #cbd5e1}
.summary-table th:first-child,.summary-table td:first-child{text-align:left}
.summary-table th{background:linear-gradient(180deg,#0f2a54,#1e3a5f);color:#fff;font-size:.72rem;text-transform:uppercase;letter-spacing:1px;font-weight:700}
.summary-table tr:nth-child(even){background:rgba(15,42,84,.03)}
.summary-table tr.control-row{background:linear-gradient(90deg,rgba(20,83,45,.06),rgba(20,83,45,.12),rgba(20,83,45,.06));font-weight:700;border-top:2px solid #14532d}
.summary-table tr.control-row td{color:#14532d}
.summary-table .amount{font-family:'JetBrains Mono','Inter',monospace;font-weight:600}
.calc-steps{padding:14px 18px;font-size:.85rem;color:#475569;line-height:1.8}
.calc-steps strong{color:#0f2a54}
.calc-steps .formula{color:#94a3b8;font-size:.8rem}
.legal-info{background:#f8fafc;border:1px solid #cbd5e1;border-radius:6px;padding:12px 16px;margin-top:12px;color:#1e3a5f;font-size:.85rem;line-height:1.5}
.legal-info strong{color:#0f2a54}
@media print{body{background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}.card,.result-section{break-inside:avoid}.page-header{display:none}.warning{display:none!important}#emptyState{display:none!important}.info-box{display:none!important}.card{box-shadow:none;border:1px solid #ccc}}
input { color: #000 !important; }
</style></head>`;

  const body = `<body>
<div class="page-header">
  <div class="pill"><span class="dot"></span><span class="text">VERG\u0130 \u00b7 7194</span></div>
  <h1>\u26fd Akaryak\u0131t <span class="brand">Gider Hesaplama</span></h1>
  <p>7194 say\u0131l\u0131 Kanun kapsam\u0131nda binek ara\u00e7 akaryak\u0131t giderlerinin vergisel hesaplamas\u0131.</p>
</div>

<div class="card">
  <div class="card-head"><h2>\u26fd Akaryak\u0131t Gideri</h2><span class="badge">%70 KKE</span></div>
  <div class="card-body">
    <div class="form-grid" style="grid-template-columns:1fr">
      <div class="form-field">
        <label for="kdv-dahil-tutar"><span class="ico">\ud83d\udcb5</span> KDV Dahil Akaryak\u0131t Gideri (TL)</label>
        <div class="input-wrap"><input type="text" inputmode="decimal" id="kdv-dahil-tutar" placeholder="0"><span class="unit">\u20ba</span></div>
      </div>
    </div>
    <div style="display:flex;gap:10px">
      <button class="btn-corp green" id="hesapla-btn" type="button" style="flex:1">
        <span>\ud83d\udcca</span> Hesapla
      </button>
      <button class="btn-corp" id="reset-btn" type="button" style="flex:0.4;background:linear-gradient(180deg,#475569 0%,#334155 100%);box-shadow:0 4px 0 #1e293b">
        <span>\ud83d\udd04</span> Temizle
      </button>
    </div>
    <div class="warning" id="warning" style="margin-top:10px"><span>\u26a0\ufe0f</span><span id="warnText">L\u00fctfen ge\u00e7erli bir tutar giriniz.</span></div>
  </div>
</div>

<div class="empty-state" id="emptyState">
  <div class="ic">\ud83d\udcca</div>
  <p class="t">Hesaplama Bekleniyor</p>
  <p class="s">Akaryak\u0131t gider tutar\u0131n\u0131 girip "Hesapla" butonuna bas\u0131n.</p>
</div>

<div class="results hidden" id="results-section">
  <div class="result-head">
    <h2>Akaryak\u0131t Gider Raporu</h2>
    <p>7194 Say\u0131l\u0131 Kanun \u00b7 Binek Ara\u00e7 Gider K\u0131s\u0131tlamas\u0131</p>
    <div class="hl-value" id="hlValue">0 \u20ba</div>
  </div>

  <div class="result-section">
    <h3><span class="num">1</span> Gider Da\u011f\u0131l\u0131m\u0131</h3>
    <table class="result-table">
      <tr><td class="lbl">Net Akaryak\u0131t Gideri (KDV Hari\u00e7)</td><td class="val" id="net-tutar">0,00 \u20ba</td></tr>
      <tr><td class="lbl">Gider Yaz\u0131labilir Tutar (%70 KKE)</td><td class="val gross" id="gider-yazilabilir">0,00 \u20ba</td></tr>
      <tr><td class="lbl">KKEG (Kanunen Kabul Edilmeyen Gider - %30)</td><td class="val deduction" id="kkeg-tutar">0,00 \u20ba</td></tr>
    </table>
  </div>

  <div class="result-section">
    <h3><span class="num">2</span> KDV K\u0131r\u0131l\u0131m\u0131</h3>
    <table class="result-table">
      <tr><td class="lbl">KDV Dahil Toplam Gider</td><td class="val" id="tablo-toplam-toplam">0,00 \u20ba</td></tr>
      <tr><td class="lbl">Matrah (KDV Hari\u00e7)</td><td class="val" id="tablo-toplam-matrah">0,00 \u20ba</td></tr>
      <tr><td class="lbl">KDV Tutar\u0131 (%20)</td><td class="val" id="tablo-toplam-kdv">0,00 \u20ba</td></tr>
    </table>
  </div>

  <div class="result-section">
    <h3><span class="num">3</span> \u00d6zet Tablo</h3>
    <div class="summary-table">
      <table>
        <thead><tr><th>A\u00e7\u0131klama</th><th>Matrah</th><th>KDV %20</th><th>Toplam</th></tr></thead>
        <tbody>
          <tr><td>KDV Dahil Toplam Gider</td><td class="amount" id="tablo-toplam-matrah2">0,00 \u20ba</td><td class="amount" id="tablo-toplam-kdv2">0,00 \u20ba</td><td class="amount" id="tablo-toplam-toplam2">0,00 \u20ba</td></tr>
          <tr><td>Gider Yaz\u0131labilir (KKE - %70)</td><td class="amount" id="tablo-yazilabilir-matrah">0,00 \u20ba</td><td class="amount" id="tablo-yazilabilir-kdv">0,00 \u20ba</td><td class="amount" id="tablo-yazilabilir-toplam">0,00 \u20ba</td></tr>
          <tr><td>KKEG (%30)</td><td class="amount" id="tablo-kkeg-matrah">0,00 \u20ba</td><td class="amount" id="tablo-kkeg-kdv">0,00 \u20ba</td><td class="amount" id="tablo-kkeg-toplam">0,00 \u20ba</td></tr>
          <tr class="control-row"><td><strong>KONTROL TOPLAMI</strong></td><td class="amount" id="tablo-kontrol-matrah"><strong>0,00 \u20ba</strong></td><td class="amount" id="tablo-kontrol-kdv"><strong>0,00 \u20ba</strong></td><td class="amount" id="tablo-kontrol-toplam"><strong>0,00 \u20ba</strong></td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="result-section">
    <h3><span class="num">4</span> Muhasebe Yevmiye Kayd\u0131</h3>
    <div class="summary-table">
      <table>
        <thead><tr><th>Hesap Kodu</th><th>Hesap Ad\u0131</th><th>Bor\u00e7</th><th>Alacak</th></tr></thead>
        <tbody>
          <tr><td><strong>770</strong></td><td>Genel Y\u00f6netim Giderleri</td><td class="amount" id="yevmiye-770-borc">0,00 \u20ba</td><td class="amount">-</td></tr>
          <tr><td><strong>191</strong></td><td>\u0130ndirilecek KDV</td><td class="amount" id="yevmiye-191-borc">0,00 \u20ba</td><td class="amount">-</td></tr>
          <tr><td><strong>689</strong></td><td>KKEG (Kanunen Kabul Edilmeyen Gider)</td><td class="amount" id="yevmiye-689-borc">0,00 \u20ba</td><td class="amount">-</td></tr>
          <tr><td><strong>329</strong></td><td>Di\u011fer Ticari Bor\u00e7lar</td><td class="amount">-</td><td class="amount" id="yevmiye-329-alacak">0,00 \u20ba</td></tr>
          <tr class="control-row"><td colspan="2"><strong>TOPLAM</strong></td><td class="amount" id="yevmiye-toplam-borc"><strong>0,00 \u20ba</strong></td><td class="amount" id="yevmiye-toplam-alacak"><strong>0,00 \u20ba</strong></td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="calc-steps">
    <strong>\ud83d\udd0d Hesaplama Ad\u0131mlar\u0131:</strong><br>
    1. Net Tutar = KDV Dahil Tutar \u00f7 1,20 <span class="formula">(KDV %20 d\u00fc\u015f\u00fcl\u00fcr)</span><br>
    2. Gider Yaz\u0131labilir = Net Tutar \u00d7 0,70 <span class="formula">(%70 gider yaz\u0131labilir)</span><br>
    3. KKEG = Net Tutar \u00d7 0,30 <span class="formula">(%30 kanunen kabul edilmeyen gider)</span>
  </div>

  <div style="text-align:center;margin:8px 0 4px">
    <button class="btn-corp no-print" id="printBtn" type="button" style="display:inline-flex;width:auto;padding:10px 28px;font-size:0.9rem">
      <span>\ud83d\udda8\ufe0f</span> Yazd\u0131r (PDF)
    </button>
  </div>

  <div class="signature">
    <div class="sig-block"><div class="sig-line"></div><div class="sig-name">Haz\u0131rlayan</div><div class="sig-title">Yetkili</div></div>
    <div class="sig-block"><div class="sig-line"></div><div class="sig-name">Onaylayan</div><div class="sig-title">Muhasebe</div></div>
  </div>
</div>

<div class="info-box" style="margin-top:10px">
  <strong>\u2696\ufe0f Yasal Dayanak:</strong> 7194 Say\u0131l\u0131 Kanun \u2014 Binek ara\u00e7lara ili\u015fkin akaryak\u0131t giderlerinin %70'i gider yaz\u0131labilir (KKE), %30'u ise kanunen kabul edilmeyen gider (KKEG) olarak 689 hesab\u0131nda izlenir.
</div>

<script>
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

  document.querySelectorAll('input[type="text"][inputmode="decimal"]').forEach(function(el) {
    el.addEventListener('blur', function() {
      if (this.value.trim() !== '') {
        var n = __parseTR(this.value);
        this.value = n.toLocaleString('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
      }
    });
    el.addEventListener('focus', function() { this.select(); });
  });

  function fmtTL(n) {
    if (isNaN(n)) return '\u2014';
    return new Intl.NumberFormat('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(n) + ' \u20ba';
  }

  function hesapla() {
    var val = __parseTR(document.getElementById('kdv-dahil-tutar').value);
    var warn = document.getElementById('warning');
    if (val <= 0) { warn.style.display = 'flex'; return; }
    warn.style.display = 'none';

    var net = val / 1.20;
    var kdv = val - net;
    var gider = net * 0.70;
    var kkeg = net * 0.30;
    var giderKdv = gider * 0.20;
    var kkegKdv = kkeg * 0.20;
    var giderToplam = gider + giderKdv;
    var kkegToplam = kkeg + kkegKdv;

    document.getElementById('hlValue').textContent = fmtTL(net);
    document.getElementById('net-tutar').textContent = fmtTL(net);
    document.getElementById('gider-yazilabilir').textContent = fmtTL(gider);
    document.getElementById('kkeg-tutar').textContent = fmtTL(kkeg);

    document.getElementById('tablo-toplam-matrah').textContent = fmtTL(net);
    document.getElementById('tablo-toplam-kdv').textContent = fmtTL(kdv);
    document.getElementById('tablo-toplam-toplam').textContent = fmtTL(val);

    document.getElementById('tablo-toplam-matrah2').textContent = fmtTL(net);
    document.getElementById('tablo-toplam-kdv2').textContent = fmtTL(kdv);
    document.getElementById('tablo-toplam-toplam2').textContent = fmtTL(val);

    document.getElementById('tablo-yazilabilir-matrah').textContent = fmtTL(gider);
    document.getElementById('tablo-yazilabilir-kdv').textContent = fmtTL(giderKdv);
    document.getElementById('tablo-yazilabilir-toplam').textContent = fmtTL(giderToplam);

    document.getElementById('tablo-kkeg-matrah').textContent = fmtTL(kkeg);
    document.getElementById('tablo-kkeg-kdv').textContent = fmtTL(kkegKdv);
    document.getElementById('tablo-kkeg-toplam').textContent = fmtTL(kkegToplam);

    var kMatrah = gider + kkeg;
    var kKdv = giderKdv + kkegKdv;
    var kToplam = giderToplam + kkegToplam;
    document.getElementById('tablo-kontrol-matrah').innerHTML = '<strong>' + fmtTL(kMatrah) + '</strong>';
    document.getElementById('tablo-kontrol-kdv').innerHTML = '<strong>' + fmtTL(kKdv) + '</strong>';
    document.getElementById('tablo-kontrol-toplam').innerHTML = '<strong>' + fmtTL(kToplam) + '</strong>';

    document.getElementById('yevmiye-770-borc').textContent = fmtTL(gider);
    document.getElementById('yevmiye-191-borc').textContent = fmtTL(giderKdv);
    document.getElementById('yevmiye-689-borc').textContent = fmtTL(kkegToplam);
    document.getElementById('yevmiye-329-alacak').textContent = fmtTL(val);
    var tBorc = gider + giderKdv + kkegToplam;
    document.getElementById('yevmiye-toplam-borc').innerHTML = '<strong>' + fmtTL(tBorc) + '</strong>';
    document.getElementById('yevmiye-toplam-alacak').innerHTML = '<strong>' + fmtTL(val) + '</strong>';

    document.getElementById('emptyState').classList.add('hidden');
    document.getElementById('results-section').classList.remove('hidden');
  }

  document.getElementById('hesapla-btn').addEventListener('click', hesapla);
  document.getElementById('reset-btn').addEventListener('click', function() {
    document.getElementById('kdv-dahil-tutar').value = '';
    document.getElementById('warning').style.display = 'none';
    document.getElementById('emptyState').classList.remove('hidden');
    document.getElementById('results-section').classList.add('hidden');
  });
  document.getElementById('kdv-dahil-tutar').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') hesapla();
  });

  document.getElementById('printBtn').addEventListener('click', function() {
    var r = document.getElementById('results-section');
    if (!r || r.classList.contains('hidden')) { alert('L\u00fctfen \u00f6nce hesaplama yap\u0131n.'); return; }
    parent.postMessage({ type: 'print' }, '*');
  });
<\/script>
</body>
<\/html>`;

  const upd = await sb
    .from('calculations')
    .update({ custom_html: head + body })
    .eq('slug', '7194-sayili-kanun-akaryakit-gider-hesaplama-araci');
  if (upd.error) console.error('Update error:', upd.error);
  else console.log('Akaryakit page redesigned with kurumsal template');
})();
