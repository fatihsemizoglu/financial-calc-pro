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
<html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Altman Z-Score | Finansal Sıkıntı & İflas Riski Analiz Aracı</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800;900&family=JetBrains+Mono:wght@500;600;700&display=swap" rel="stylesheet"><style>
${korporatCSS}
.zscore-display{background:linear-gradient(135deg,#0f2a54,#1e3a5f);color:#fff;padding:16px 20px;text-align:center;border-radius:4px;margin-bottom:8px}
.zscore-display .label{font-size:.72rem;text-transform:uppercase;letter-spacing:2px;opacity:.7;font-weight:600}
.zscore-display .value{font-family:'JetBrains Mono',monospace;font-size:2.4rem;font-weight:900;margin:4px 0}
.zscore-display .risk-tag{display:inline-block;padding:4px 14px;border-radius:3px;font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:1px}
.comment-box{background:#f8fafc;border:1px solid #cbd5e1;border-radius:4px;padding:12px 16px;margin:8px 0;font-size:.85rem;line-height:1.6;color:#475569}
.comment-box strong{color:#0f2a54}
.ratio-grid{width:100%;border-collapse:collapse;font-size:.82rem}
.ratio-grid th{background:linear-gradient(180deg,#0f2a54,#1e3a5f);color:#fff;padding:8px 10px;text-align:left;font-size:.72rem;text-transform:uppercase;letter-spacing:1px;font-weight:700}
.ratio-grid th:last-child,.ratio-grid td:last-child{text-align:right}
.ratio-grid td{padding:7px 10px;border-bottom:1px dotted #cbd5e1;color:#475569}
.ratio-grid tr:last-child td{border-bottom:none}
.ratio-grid td.val{font-family:'JetBrains Mono',monospace;font-weight:600;color:#0f172a;text-align:right}
.ratio-grid td.contr{font-family:'JetBrains Mono',monospace;font-weight:700;color:#14532d;text-align:right}
.ratio-grid tr.control-row{background:linear-gradient(90deg,rgba(20,83,45,.06),rgba(20,83,45,.12),rgba(20,83,45,.06));font-weight:700;border-top:2px solid #14532d}
.ratio-grid tr.control-row td{color:#14532d;font-weight:700}
.formula-info{padding:10px 16px;font-size:.8rem;color:#475569;line-height:1.7;background:#fff;border:1px solid #cbd5e1;border-top:none;border-radius:0 0 4px 4px}
.formula-info strong{color:#0f2a54}
.input-hint{font-size:.7rem;color:#94a3b8;margin-top:3px;display:block}
.extra-note{font-size:.75rem;color:#64748b;border-top:1px solid #e2e8f0;padding-top:10px;margin-top:10px}
.btn-row-small{display:flex;gap:8px;margin:0 0 12px}
.btn-row-small .btn-corp{margin-top:0;padding:10px;font-size:.82rem}
@media print{body{background:#fff!important}.page-header{display:none!important}.warning{display:none!important}#emptyState{display:none!important}.info-box{display:none!important}.no-print{display:none!important}}
input,select{color:#000!important}
</style></head>`;

  const body = `<body>
<div class="page-header">
  <div class="pill"><span class="dot"></span><span class="text">FİNANS · ANALİZ</span></div>
  <h1>Altman <span class="brand">Z-Score</span></h1>
  <p>Finansal sıkıntı ve iflas riski analizi — Otomatik yorumlar & oran tablosu.</p>
</div>

<div class="card">
  <div class="card-head"><h2>📁 Finansal Veriler</h2><span class="badge">8 GİRDİ</span></div>
  <div class="card-body">
    <div class="form-grid">
      <div class="form-field">
        <label for="currentAssets"><span class="ico">🏦</span> Dönen Varlıklar</label>
        <div class="input-wrap"><input type="text" inputmode="decimal" id="currentAssets" placeholder="0,00"><span class="unit">₺</span></div>
        <span class="input-hint">Nakit, stoklar, alacaklar</span>
      </div>
      <div class="form-field">
        <label for="currentLiabilities"><span class="ico">📆</span> Kısa Vadeli Yükümlülükler</label>
        <div class="input-wrap"><input type="text" inputmode="decimal" id="currentLiabilities" placeholder="0,00"><span class="unit">₺</span></div>
      </div>
      <div class="form-field">
        <label for="retainedEarnings"><span class="ico">📈</span> Dağıtılmamış Karlar</label>
        <div class="input-wrap"><input type="text" inputmode="decimal" id="retainedEarnings" placeholder="0,00"><span class="unit">₺</span></div>
        <span class="input-hint">Negatif değer girilebilir (birikmiş zarar)</span>
      </div>
      <div class="form-field">
        <label for="ebit"><span class="ico">⚙️</span> FVÖK (Faiz ve Vergi Öncesi Kar)</label>
        <div class="input-wrap"><input type="text" inputmode="decimal" id="ebit" placeholder="0,00"><span class="unit">₺</span></div>
      </div>
      <div class="form-field">
        <label for="totalAssets"><span class="ico">📦</span> Toplam Aktifler</label>
        <div class="input-wrap"><input type="text" inputmode="decimal" id="totalAssets" placeholder="0,00"><span class="unit">₺</span></div>
      </div>
      <div class="form-field">
        <label for="marketEquity"><span class="ico">📊</span> Piyasa Değeri (Özsermaye)</label>
        <div class="input-wrap"><input type="text" inputmode="decimal" id="marketEquity" placeholder="0,00"><span class="unit">₺</span></div>
        <span class="input-hint">Özel şirketlerde özsermaye defter değeri</span>
      </div>
      <div class="form-field">
        <label for="totalLiabilities"><span class="ico">🧾</span> Toplam Borçlar</label>
        <div class="input-wrap"><input type="text" inputmode="decimal" id="totalLiabilities" placeholder="0,00"><span class="unit">₺</span></div>
      </div>
      <div class="form-field">
        <label for="netSales"><span class="ico">💸</span> Net Satışlar</label>
        <div class="input-wrap"><input type="text" inputmode="decimal" id="netSales" placeholder="0,00"><span class="unit">₺</span></div>
      </div>
    </div>
    <div style="display:flex;gap:10px">
      <button class="btn-corp green" id="hesapla-btn" type="button" style="flex:1">
        <span>🔍</span> HESAPLA & YORUMLA
      </button>
      <button class="btn-corp" id="reset-btn" type="button" style="flex:0.5;background:linear-gradient(180deg,#475569 0%,#334155 100%);box-shadow:0 4px 0 #1e293b">
        <span>🔄</span> Temizle
      </button>
    </div>
    <div class="btn-row-small">
      <button class="btn-corp" id="example-btn" type="button" style="flex:1;padding:8px;font-size:.8rem;background:linear-gradient(180deg,#1e3a5f 0%,#0f2a54 100%);box-shadow:0 3px 0 #091a30">
        <span>📋</span> Örnek Veri Doldur
      </button>
    </div>
    <div class="warning" id="warning" style="margin-top:10px"><span>⚠️</span><span id="warnText">Lütfen tüm alanları doldurun.</span></div>
  </div>
</div>

<div class="empty-state" id="emptyState">
  <div class="ic">📊</div>
  <p class="t">Hesaplama Bekleniyor</p>
  <p class="s">Finansal verileri girip "HESAPLA & YORUMLA" butonuna basın.</p>
</div>

<div class="results hidden" id="results-section">
  <div class="result-head">
    <h2>Altman Z-Skor Raporu</h2>
    <p>Finansal Sıkıntı / İflas Riski Analizi</p>
  </div>

  <div class="result-section">
    <div class="zscore-display">
      <div class="label">ALTMAN Z-SKORU</div>
      <div class="value" id="zscoreDisplay">—</div>
      <div><span class="risk-tag" id="riskBadge" style="background:#94a3b8;color:#fff">Bekleniyor</span></div>
    </div>
    <div class="comment-box" id="commentBox">
      <span id="commentText">📌 Finansal verileri girdikten sonra "Hesapla" butonuna basınız.</span>
    </div>
  </div>

  <div class="result-section">
    <h3><span class="num">1</span> Oran Tablosu</h3>
    <table class="ratio-grid">
      <thead><tr><th>Oran</th><th>Değer</th><th>Katsayı</th><th>Katkı</th></tr></thead>
      <tbody>
        <tr><td>X1 (Çalışma Sermayesi / Aktif)</td><td class="val" id="x1Val">—</td><td>1.2</td><td class="contr" id="cont1">—</td></tr>
        <tr><td>X2 (Dağıtılmamış Karlar / Aktif)</td><td class="val" id="x2Val">—</td><td>1.4</td><td class="contr" id="cont2">—</td></tr>
        <tr><td>X3 (FVÖK / Aktif)</td><td class="val" id="x3Val">—</td><td>3.3</td><td class="contr" id="cont3">—</td></tr>
        <tr><td>X4 (Piyasa Değeri / Toplam Borç)</td><td class="val" id="x4Val">—</td><td>0.6</td><td class="contr" id="cont4">—</td></tr>
        <tr><td>X5 (Net Satışlar / Aktif)</td><td class="val" id="x5Val">—</td><td>1.0</td><td class="contr" id="cont5">—</td></tr>
        <tr class="control-row"><td><strong>Z-SKOR</strong></td><td class="val" id="zScoreRow" colspan="3" style="text-align:right"><strong>—</strong></td></tr>
      </tbody>
    </table>
    <div class="formula-info">
      <strong>Formül:</strong> Z = 1.2·X1 + 1.4·X2 + 3.3·X3 + 0.6·X4 + 1.0·X5 &nbsp;|&nbsp;
      <strong>Sınırlar:</strong> &gt;2.99 güvenli · 1.81-2.99 gri · &lt;1.81 yüksek risk
    </div>
  </div>

  <div class="result-section">
    <h3><span class="num">2</span> Detaylı Oran Analizi</h3>
    <div class="comment-box" id="detailBox" style="margin:0;border-radius:0;border-top:none">
      <span id="detailText">Oran analizi burada görünecek.</span>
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
  <strong>📌 Not:</strong> Altman Z-Score (1968) modeli, kamuya açık imalat şirketleri için geliştirilmiştir. Hizmet sektörü ve özel şirketlerde farklı modeller (Z', Z'') kullanılabilir. Bu araç bilgilendirme amaçlıdır, yatırım kararlarında tek dayanak olarak kullanmayınız.
</div>

<div class="info-box" style="margin-top:6px">
  <strong>⚖️ Yasal Uyarı:</strong> Bu hesaplama aracı finansal analiz amaçlıdır. Kesin kararlar için profesyonel danışmanlık almanız önerilir. Hesaplamalar tamamen yerel olarak yapılmaktadır.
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
function fmtTL(n) {
  if (isNaN(n)) return '—';
  return n.toLocaleString('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
}

var inputs = ['currentAssets','currentLiabilities','retainedEarnings','ebit','totalAssets','marketEquity','totalLiabilities','netSales'];

function hesapla() {
  var vals = {};
  var allFilled = true;
  inputs.forEach(function(id) {
    var el = document.getElementById(id);
    var v = __parseTR(el.value);
    vals[id] = v;
    if (v === 0 && el.value.trim() === '') allFilled = false;
  });

  var warn = document.getElementById('warning');
  if (!allFilled || vals['totalAssets'] <= 0 || vals['totalLiabilities'] <= 0) {
    warn.style.display = 'flex';
    var msg = 'Lütfen tüm alanları doldurun.';
    if (vals['totalAssets'] <= 0) msg = 'Toplam Aktifler sıfır veya negatif olamaz.';
    else if (vals['totalLiabilities'] <= 0) msg = 'Toplam Borçlar sıfır veya negatif olamaz.';
    document.getElementById('warnText').textContent = msg;
    return;
  }
  warn.style.display = 'none';

  var ca = vals['currentAssets'];
  var cl = vals['currentLiabilities'];
  var re = vals['retainedEarnings'];
  var eb = vals['ebit'];
  var ta = vals['totalAssets'];
  var me = vals['marketEquity'];
  var tl = vals['totalLiabilities'];
  var ns = vals['netSales'];

  var wc = ca - cl;
  var X1 = wc / ta;
  var X2 = re / ta;
  var X3 = eb / ta;
  var X4 = me / tl;
  var X5 = ns / ta;
  var Z = 1.2 * X1 + 1.4 * X2 + 3.3 * X3 + 0.6 * X4 + 1.0 * X5;

  document.getElementById('x1Val').textContent = fmtNum(X1);
  document.getElementById('x2Val').textContent = fmtNum(X2);
  document.getElementById('x3Val').textContent = fmtNum(X3);
  document.getElementById('x4Val').textContent = fmtNum(X4);
  document.getElementById('x5Val').textContent = fmtNum(X5);
  document.getElementById('cont1').textContent = fmtNum(1.2 * X1);
  document.getElementById('cont2').textContent = fmtNum(1.4 * X2);
  document.getElementById('cont3').textContent = fmtNum(3.3 * X3);
  document.getElementById('cont4').textContent = fmtNum(0.6 * X4);
  document.getElementById('cont5').textContent = fmtNum(1.0 * X5);

  var zStr = Z.toFixed(4);
  document.getElementById('zscoreDisplay').textContent = zStr;
  document.getElementById('zScoreRow').innerHTML = '<strong>' + zStr + '</strong>';
  document.getElementById('zScoreRow').colSpan = '3';

  var riskText, riskColor, mainComment;
  if (Z > 2.99) {
    riskText = '✅ GÜVENLİ BÖLGE (Düşük Risk)';
    riskColor = '#14532d';
    mainComment = 'Şirket finansal olarak güçlü görünüyor. İflas riski çok düşük. "Güvenli Bölge" içerisinde.';
  } else if (Z >= 1.81) {
    riskText = '⚠️ GRİ BÖLGE (Orta Risk)';
    riskColor = '#b45309';
    mainComment = 'Şirket gri bölgede yer alıyor. Finansal sıkıntı riski orta seviyede. Mali tablolar yakından izlenmeli.';
  } else {
    riskText = '🔴 SIKINTILI BÖLGE (Yüksek Risk)';
    riskColor = '#991b1b';
    mainComment = 'Yüksek iflas riski! Finansal yapı ciddi sıkıntılar içeriyor. Acil sermaye yapılandırması gerekli.';
  }

  var badge = document.getElementById('riskBadge');
  badge.textContent = riskText;
  badge.style.background = riskColor;
  badge.style.color = '#fff';

  document.getElementById('commentText').textContent = mainComment;

  var detail = '';
  if (X1 < 0) detail += '⚠️ X1 negatif: Çalışma sermayesi açığı var, likidite riski mevcut. ';
  else if (X1 < 0.1) detail += '🔎 X1 düşük: Çalışma sermayesi zayıf. ';
  if (X2 < 0) detail += '📉 X2 negatif: Geçmiş yıl zararları birikmiş, özsermaye erozyonu olabilir. ';
  else if (X2 < 0.05) detail += '📌 Dağıtılmamış karlar aktif içinde düşük. ';
  if (X3 < 0) detail += '🔥 FVÖK negatif: Faaliyet zararı var. ';
  else if (X3 < 0.05) detail += '⚙️ Varlık karlılığı (FVÖK/Aktif) düşük. ';
  if (X4 < 0.5) detail += '🏦 Piyasa değeri/borç oranı çok düşük. ';
  else if (X4 > 2) detail += '💪 Borçlara göre piyasa değeri yüksek. ';
  if (X5 < 0.6) detail += '📊 Varlık devir hızı düşük, varlıklar verimsiz. ';
  else if (X5 > 1.5) detail += '🚀 Varlık kullanım etkinliği yüksek. ';
  if (detail === '') detail = '✅ Oranlar genel olarak dengeli.';

  document.getElementById('detailText').innerHTML = '<strong>📌 Detaylı Analiz:</strong> ' + detail + '<br><br><strong>🎯 Z-Skor:</strong> ' + zStr + ' — Sınırlar: >2.99 güvenli, 1.81-2.99 gri, <1.81 yüksek risk.';

  document.getElementById('emptyState').classList.add('hidden');
  document.getElementById('results-section').classList.remove('hidden');
}

function fmtNum(n) {
  if (isNaN(n) || n === null) return '—';
  return n.toFixed(4);
}

document.getElementById('hesapla-btn').addEventListener('click', hesapla);

document.getElementById('reset-btn').addEventListener('click', function() {
  inputs.forEach(function(id) { document.getElementById(id).value = ''; });
  document.getElementById('warning').style.display = 'none';
  document.getElementById('emptyState').classList.remove('hidden');
  document.getElementById('results-section').classList.add('hidden');
});

document.getElementById('example-btn').addEventListener('click', function() {
  document.getElementById('currentAssets').value = '5.200.000,00';
  document.getElementById('currentLiabilities').value = '2.800.000,00';
  document.getElementById('retainedEarnings').value = '1.450.000,00';
  document.getElementById('ebit').value = '1.250.000,00';
  document.getElementById('totalAssets').value = '9.800.000,00';
  document.getElementById('marketEquity').value = '7.200.000,00';
  document.getElementById('totalLiabilities').value = '4.600.000,00';
  document.getElementById('netSales').value = '18.400.000,00';
  hesapla();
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
    .eq('slug', 'altman-z-score-hesaplama-araci');
  if (upd.error) console.error('Update error:', upd.error);
  else console.log('Altman Z-Score page redesigned with kurumsal template');
})();
