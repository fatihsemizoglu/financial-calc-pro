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
<html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Yıllık İzin Hakkı Hesaplama Robotu</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800;900&family=JetBrains+Mono:wght@500;600;700&display=swap" rel="stylesheet"><style>
${korporatCSS}
.input-hint{display:block;font-size:.72rem;color:#94a3b8;margin-top:4px}
.form-field input{color:#000!important}
.result-days{text-align:center;padding:20px}
.result-days .label{font-size:.75rem;text-transform:uppercase;letter-spacing:2px;color:#94a3b8;font-weight:600}
.result-days .days{font-family:'Plus Jakarta Sans',sans-serif;font-size:3.2rem;font-weight:900;color:#0f2a54;line-height:1.1;margin:4px 0}
.result-days .days small{font-size:1rem;font-weight:700;color:#64748b}
.result-days .detail{font-size:.82rem;color:#475569;margin-top:8px}
.result-days .detail strong{color:#0f2a54}
@media print{body{background:#fff!important}.page-header{display:none!important}.warning{display:none!important}#emptyState{display:none!important}.info-box{display:none!important}.no-print{display:none!important}}
</style></head>`;

  const body = `<body>
<div class="page-header">
  <div class="pill"><span class="dot"></span><span class="text">İŞ KANUNU · 4857</span></div>
  <h1>Yıllık İzin Hakkı <span class="brand">Hesaplama</span></h1>
  <p>İşe giriş tarihinize ve yaşınıza göre hak ettiğiniz yasal yıllık izin gün sayısını hesaplayın.</p>
</div>

<div class="card">
  <div class="card-head"><h2>📋 İzin Bilgileri</h2><span class="badge">2026</span></div>
  <div class="card-body">
    <div class="form-grid" style="grid-template-columns:1fr">
      <div class="form-field">
        <label for="isGirisTarihi"><span class="ico">📅</span> İşe Giriş Tarihi</label>
        <input type="date" id="isGirisTarihi" required>
        <span class="input-hint">İşe başlama tarihiniz</span>
      </div>
      <div class="form-field">
        <label for="hesaplamaTarihi"><span class="ico">📆</span> Hesaplama Tarihi</label>
        <input type="date" id="hesaplamaTarihi">
        <span class="input-hint">Boş bırakırsanız bugün kabul edilir</span>
      </div>
      <div class="form-field">
        <label for="dogumTarihi"><span class="ico">🎂</span> Doğum Tarihiniz</label>
        <input type="date" id="dogumTarihi" required>
        <span class="input-hint">18 yaş altı ve 50 yaş üstü için ek haklar</span>
      </div>
    </div>
    <button class="btn-corp green" id="hesapla-btn" type="button">
      <span>🔍</span> HESAPLA
    </button>
    <div class="warning" id="warning" style="margin-top:12px"><span>⚠️</span><span id="warnText">Lütfen tüm zorunlu alanları doldurun.</span></div>
  </div>
</div>

<div class="empty-state" id="emptyState">
  <div class="ic">📅</div>
  <p class="t">Hesaplama Bekleniyor</p>
  <p class="s">İşe giriş ve doğum tarihinizi girip "HESAPLA" butonuna basın.</p>
</div>

<div class="results hidden" id="results-section">
  <div class="result-head">
    <h2>Yıllık İzin Raporu</h2>
    <p>4857 Sayılı İş Kanunu · 2026</p>
  </div>

  <div class="result-section" style="border-bottom:1.5px dashed #cbd5e1">
    <div class="result-days">
      <div class="label">Hak Edilen Yıllık İzin</div>
      <div class="days"><span id="izinGunu">0</span> <small>GÜN</small></div>
      <div class="detail">📌 Kıdem Süreniz: <strong id="kıdemYıl">-</strong></div>
    </div>
  </div>

  <div class="result-section">
    <h3><span class="num">1</span> İzin Detayları</h3>
    <table class="result-table">
      <tr><td class="lbl">Hak Edilen İzin Günü</td><td class="val net" id="izinGunuDetail">0 gün</td></tr>
      <tr><td class="lbl">Bir Sonraki Hak Ediş</td><td class="val" id="sonrakiHak">-</td></tr>
      <tr><td class="lbl">Özel Durum</td><td class="val" id="ekBilgi">-</td></tr>
    </table>
  </div>

  <div style="text-align:center;margin:10px 0 4px">
    <button class="btn-corp no-print" id="printBtn" type="button" style="display:inline-flex;width:auto;padding:10px 28px;font-size:0.9rem">
      <span>🖨️</span> Yazdır (PDF)
    </button>
  </div>
</div>

<div class="info-box" style="margin-top:10px">
  <strong>📌 Bilgilendirme:</strong> Hesaplanan gün sayıları "İş Günü" değil, <strong>"Takvim Günü"</strong>dür. İzin kullanırken denk gelen Pazar günleri ve Resmi Tatiller izin süresinden düşülmez, izne eklenir. Kesin bilgi için iş hukuku uzmanına danışınız.
</div>

<div class="info-box" style="margin-top:6px">
  <strong>⚖️ Yasal Dayanak:</strong> 4857 Sayılı İş Kanunu — 1-5 yıl arası: 14 gün, 5-15 yıl arası: 20 gün, 15+ yıl: 26 gün. 18 yaş altı ve 50 yaş üstü çalışanlara en az 20 gün.
</div>

<script>
function hesapla() {
  var warn = document.getElementById('warning');
  var isGiris = document.getElementById('isGirisTarihi').value;
  var hesaplamaInput = document.getElementById('hesaplamaTarihi').value;
  var dogum = document.getElementById('dogumTarihi').value;

  if (!isGiris || !dogum) {
    warn.style.display = 'flex';
    document.getElementById('warnText').textContent = 'Lütfen İşe Giriş Tarihi ve Doğum Tarihi alanlarını doldurun.';
    return;
  }

  var hesaplama = hesaplamaInput || new Date().toISOString().split('T')[0];
  var isGirisDate = new Date(isGiris);
  var hesaplamaDate = new Date(hesaplama);
  var dogumDate = new Date(dogum);

  if (isNaN(isGirisDate.getTime()) || isNaN(hesaplamaDate.getTime()) || isNaN(dogumDate.getTime())) {
    warn.style.display = 'flex';
    document.getElementById('warnText').textContent = 'Geçerli bir tarih giriniz.';
    return;
  }

  if (isGirisDate > hesaplamaDate) {
    warn.style.display = 'flex';
    document.getElementById('warnText').textContent = 'İşe giriş tarihi, hesaplama tarihinden ileri olamaz.';
    return;
  }
  if (dogumDate > hesaplamaDate) {
    warn.style.display = 'flex';
    document.getElementById('warnText').textContent = 'Doğum tarihi, hesaplama tarihinden ileri olamaz.';
    return;
  }

  warn.style.display = 'none';

  var kıdemYıl = hesaplamaDate.getFullYear() - isGirisDate.getFullYear();
  var m1 = hesaplamaDate.getMonth(), m2 = isGirisDate.getMonth();
  if (m1 < m2 || (m1 === m2 && hesaplamaDate.getDate() < isGirisDate.getDate())) kıdemYıl--;
  if (kıdemYıl < 0) kıdemYıl = 0;

  var yas = hesaplamaDate.getFullYear() - dogumDate.getFullYear();
  var m3 = hesaplamaDate.getMonth(), m4 = dogumDate.getMonth();
  if (m3 < m4 || (m3 === m4 && hesaplamaDate.getDate() < dogumDate.getDate())) yas--;
  if (yas < 0) yas = 0;

  var izinGun = 0;
  var ekBilgi = '';

  if (kıdemYıl >= 1 && kıdemYıl <= 5) izinGun = 14;
  else if (kıdemYıl > 5 && kıdemYıl < 15) izinGun = 20;
  else if (kıdemYıl >= 15) izinGun = 26;
  else izinGun = 0;

  if (yas < 18 || yas > 50) {
    if (izinGun < 20) { izinGun = 20; ekBilgi = '18 yaş altı / 50 yaş üstü → en az 20 gün.'; }
    else ekBilgi = '18 yaş altı / 50 yaş üstü statüsü.';
  } else {
    if (kıdemYıl < 1) ekBilgi = 'Henüz 1 yıl dolmadı, izin hakkı yok.';
    else ekBilgi = 'Standart kıdem yılına göre hesaplandı.';
  }

  var sonrakiTarih = new Date(isGirisDate);
  sonrakiTarih.setFullYear(isGirisDate.getFullYear() + kıdemYıl + 1);
  var sonrakiStr = sonrakiTarih.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });

  document.getElementById('izinGunu').textContent = izinGun;
  document.getElementById('kıdemYıl').textContent = kıdemYıl + ' yıl';
  document.getElementById('izinGunuDetail').textContent = izinGun + ' gün';
  document.getElementById('sonrakiHak').textContent = kıdemYıl < 1 ? '1 yıl dolduğunda' : sonrakiStr;
  document.getElementById('ekBilgi').textContent = ekBilgi;

  document.getElementById('emptyState').classList.add('hidden');
  document.getElementById('results-section').classList.remove('hidden');
}

document.getElementById('hesapla-btn').addEventListener('click', hesapla);

document.querySelectorAll('input').forEach(function(el) {
  el.addEventListener('keypress', function(e) { if (e.key === 'Enter') hesapla(); });
});

document.getElementById('hesaplaTarihi').addEventListener('change', function() {
  var val = this.value;
  if (val) {
    document.getElementById('isGirisTarihi').max = val;
    document.getElementById('dogumTarihi').max = val;
  }
});

// Bugünü varsayılan hesaplama tarihi
(function() {
  var t = new Date();
  var yyyy = t.getFullYear();
  var mm = String(t.getMonth() + 1).padStart(2, '0');
  var dd = String(t.getDate()).padStart(2, '0');
  var bugun = yyyy + '-' + mm + '-' + dd;
  if (!document.getElementById('hesaplamaTarihi').value) {
    document.getElementById('hesaplamaTarihi').value = bugun;
  }
  document.getElementById('isGirisTarihi').max = bugun;
  document.getElementById('dogumTarihi').max = bugun;
})();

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
    .eq('slug', 'yillik-izin-hesaplama');
  if (upd.error) console.error('Update error:', upd.error);
  else console.log('Yillik izin page redesigned with kurumsal template');
})();
