import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Yakıt Maliyet Karşılaştırma Hesaplama 2026</title>
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{background:transparent!important}
body{font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:linear-gradient(180deg,#f8fafc 0%,#ffffff 100%)!important;padding:16px!important;color:#0f172a;line-height:1.5;-webkit-font-smoothing:antialiased}
.container{max-width:960px;margin:0 auto}
h1{font-size:22px;font-weight:800;margin-bottom:6px;color:#0f172a}
.subtitle{font-size:14px;color:#64748b;margin-bottom:18px}
.section{background:white;border:1px solid #e2e8f0;border-radius:14px;padding:18px;margin-bottom:14px;box-shadow:0 1px 2px rgba(0,0,0,0.04)}
.section-title{font-size:15px;font-weight:700;color:#0f172a;margin-bottom:14px;display:flex;align-items:center;gap:8px}
.section-title::before{content:"";width:4px;height:16px;background:linear-gradient(180deg,#3b82f6,#8b5cf6);border-radius:2px}
.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
@media(max-width:600px){.grid-2,.grid-3{grid-template-columns:1fr}}
.field{display:flex;flex-direction:column;gap:4px}
.field label{font-size:12px;font-weight:600;color:#475569}
.field-hint{font-size:11px;color:#94a3b8;margin-top:2px}
.input{width:100%;padding:9px 12px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px;background:white;transition:all 0.15s;font-family:inherit}
.input:focus{outline:none;border-color:#3b82f6;box-shadow:0 0 0 3px rgba(59,130,246,0.15)}
.input-suffix{position:relative}
.input-suffix input{padding-right:46px}
.input-suffix::after{content:attr(data-suffix);position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:12px;color:#64748b;font-weight:600;pointer-events:none}
.calc-btn{width:100%;padding:14px 20px;background:linear-gradient(135deg,#3b82f6 0%,#8b5cf6 100%);color:white;border:none;border-radius:10px;font-size:15px;font-weight:700;cursor:pointer;transition:all 0.2s;margin-top:6px;box-shadow:0 4px 12px rgba(59,130,246,0.25)}
.calc-btn:hover{transform:translateY(-1px);box-shadow:0 6px 16px rgba(59,130,246,0.35)}
.calc-btn:active{transform:translateY(0)}
.compare-grid{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:10px;align-items:end;margin-top:8px}
@media(max-width:600px){.compare-grid{grid-template-columns:1fr 1fr;gap:8px}}
.compare-grid .vs{text-align:center;font-weight:800;color:#64748b;font-size:14px;padding:9px 4px;background:#f1f5f9;border-radius:8px}
.results{background:linear-gradient(135deg,#eff6ff 0%,#f5f3ff 100%);border:1px solid #c7d2fe;border-radius:14px;padding:20px;margin-top:14px}
.result-empty{text-align:center;padding:30px 16px;color:#94a3b8}
.result-empty-icon{font-size:32px;margin-bottom:6px}
.result-empty-text{font-size:14px;font-weight:500}
.ranking-title{font-size:16px;font-weight:800;color:#0f172a;margin-bottom:14px;display:flex;align-items:center;gap:8px}
.ranking-list{display:flex;flex-direction:column;gap:8px}
.rank-item{display:grid;grid-template-columns:32px 1fr auto;align-items:center;gap:10px;padding:12px 14px;background:white;border:1px solid #e2e8f0;border-radius:10px;transition:all 0.2s}
.rank-item:hover{border-color:#cbd5e1;box-shadow:0 2px 6px rgba(0,0,0,0.05)}
.rank-num{width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;color:white}
.rank-num-1{background:linear-gradient(135deg,#10b981,#059669)}
.rank-num-2{background:linear-gradient(135deg,#3b82f6,#2563eb)}
.rank-num-3{background:linear-gradient(135deg,#8b5cf6,#7c3aed)}
.rank-num-4{background:linear-gradient(135deg,#f59e0b,#d97706)}
.rank-num-5{background:linear-gradient(135deg,#ef4444,#dc2626)}
.rank-num-6{background:linear-gradient(135deg,#64748b,#475569)}
.rank-info{display:flex;flex-direction:column;min-width:0}
.rank-name{font-size:14px;font-weight:700;color:#0f172a}
.rank-diff{font-size:11px;color:#64748b;margin-top:2px}
.rank-cost{text-align:right}
.rank-cost-value{font-size:16px;font-weight:800;color:#0f172a;line-height:1.1}
.rank-cost-unit{font-size:11px;color:#94a3b8;margin-top:2px}
.summary-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}
@media(max-width:600px){.summary-grid{grid-template-columns:1fr}}
.summary-card{background:white;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px}
.summary-label{font-size:11px;color:#64748b;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px}
.summary-value{font-size:18px;font-weight:800;color:#0f172a;line-height:1.1}
.summary-detail{font-size:11px;color:#94a3b8;margin-top:4px}
.savings-banner{background:linear-gradient(135deg,#10b981 0%,#059669 100%);color:white;border-radius:12px;padding:16px 18px;margin-top:14px;display:flex;align-items:center;gap:14px}
.savings-icon{font-size:30px;flex-shrink:0}
.savings-content{flex:1;min-width:0}
.savings-title{font-size:13px;font-weight:600;opacity:0.95}
.savings-value{font-size:18px;font-weight:800;margin-top:2px}
.bar-track{height:6px;background:#e2e8f0;border-radius:3px;overflow:hidden;margin-top:8px}
.bar-fill{height:100%;border-radius:3px;transition:width 0.5s ease}
.note{background:#fef3c7;border:1px solid #fde68a;border-radius:8px;padding:10px 12px;font-size:12px;color:#78350f;margin-top:12px;display:flex;gap:8px;align-items:flex-start}
.note-icon{flex-shrink:0;font-size:14px}
.hidden{display:none!important}
</style>
</head>
<body>
<div class="container">
  <h1>⛽ Yakıt Maliyet Karşılaştırma 2026</h1>
  <p class="subtitle">Benzin, dizel ve elektrikli araç (Ev AC, İstasyon AC/DC/HPC) 100 km maliyetlerini karşılaştırın.</p>

  <div class="section">
    <div class="section-title">Birim Fiyatlar & Kayıp Oranları</div>
    <div class="grid-2">
      <div class="field">
        <label>Benzin Fiyatı</label>
        <div class="input-suffix" data-suffix="₺/L">
          <input type="number" id="benzinFiyat" class="input" step="0.01" min="0" placeholder="51,20">
        </div>
      </div>
      <div class="field">
        <label>Dizel Fiyatı</label>
        <div class="input-suffix" data-suffix="₺/L">
          <input type="number" id="dizelFiyat" class="input" step="0.01" min="0" placeholder="51,20">
        </div>
      </div>
      <div class="field">
        <label>Ev AC Şarj</label>
        <div class="input-suffix" data-suffix="₺/kWh">
          <input type="number" id="evAcFiyat" class="input" step="0.01" min="0" placeholder="3,50">
        </div>
      </div>
      <div class="field">
        <label>İstasyon AC</label>
        <div class="input-suffix" data-suffix="₺/kWh">
          <input type="number" id="istasyonAcFiyat" class="input" step="0.01" min="0" placeholder="5,50">
        </div>
      </div>
      <div class="field">
        <label>İstasyon DC</label>
        <div class="input-suffix" data-suffix="₺/kWh">
          <input type="number" id="istasyonDcFiyat" class="input" step="0.01" min="0" placeholder="9,50">
        </div>
      </div>
      <div class="field">
        <label>İstasyon HPC</label>
        <div class="input-suffix" data-suffix="₺/kWh">
          <input type="number" id="istasyonHpcFiyat" class="input" step="0.01" min="0" placeholder="14,50">
        </div>
      </div>
    </div>
    <div style="margin-top:14px;padding-top:14px;border-top:1px dashed #e2e8f0">
      <div style="font-size:12px;font-weight:600;color:#475569;margin-bottom:8px">Şarj Kayıp Oranları (şarj verimliliği)</div>
      <div class="grid-3">
        <div class="field">
          <label>Ev AC Kayıp</label>
          <div class="input-suffix" data-suffix="%">
            <input type="number" id="evAcKayip" class="input" step="0.5" min="0" max="50" placeholder="10">
          </div>
        </div>
        <div class="field">
          <label>İst. AC Kayıp</label>
          <div class="input-suffix" data-suffix="%">
            <input type="number" id="istasyonAcKayip" class="input" step="0.5" min="0" max="50" placeholder="10">
          </div>
        </div>
        <div class="field">
          <label>İst. DC Kayıp</label>
          <div class="input-suffix" data-suffix="%">
            <input type="number" id="istasyonDcKayip" class="input" step="0.5" min="0" max="50" placeholder="5">
          </div>
        </div>
        <div class="field">
          <label>İst. HPC Kayıp</label>
          <div class="input-suffix" data-suffix="%">
            <input type="number" id="istasyonHpcKayip" class="input" step="0.5" min="0" max="50" placeholder="5">
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Mesafe & Tüketim</div>
    <div class="grid-3">
      <div class="field">
        <label>Mesafe</label>
        <div class="input-suffix" data-suffix="km">
          <input type="number" id="mesafe" class="input" step="1" min="1" placeholder="100">
        </div>
      </div>
      <div class="field">
        <label>Benzin Tüketimi</label>
        <div class="input-suffix" data-suffix="L/100km">
          <input type="number" id="benzinTuketim" class="input" step="0.1" min="0" placeholder="7,0">
        </div>
      </div>
      <div class="field">
        <label>Dizel Tüketimi</label>
        <div class="input-suffix" data-suffix="L/100km">
          <input type="number" id="dizelTuketim" class="input" step="0.1" min="0" placeholder="5,5">
        </div>
      </div>
      <div class="field">
        <label>Elektrik Tüketimi</label>
        <div class="input-suffix" data-suffix="kWh/100km">
          <input type="number" id="elektrikTuketim" class="input" step="0.1" min="0" placeholder="18,0">
        </div>
      </div>
    </div>
    <div style="margin-top:14px;padding-top:14px;border-top:1px dashed #e2e8f0">
      <div style="font-size:12px;font-weight:600;color:#475569;margin-bottom:8px">Servis / Bakım Maliyeti <span style="color:#94a3b8;font-weight:500">(100 km başına, opsiyonel)</span></div>
      <div class="grid-3">
        <div class="field">
          <label>Benzin Servis</label>
          <div class="input-suffix" data-suffix="₺">
            <input type="number" id="benzinServis" class="input" step="0.01" min="0" placeholder="0">
          </div>
        </div>
        <div class="field">
          <label>Dizel Servis</label>
          <div class="input-suffix" data-suffix="₺">
            <input type="number" id="dizelServis" class="input" step="0.01" min="0" placeholder="0">
          </div>
        </div>
        <div class="field">
          <label>Elektrik Servis</label>
          <div class="input-suffix" data-suffix="₺">
            <input type="number" id="elektrikServis" class="input" step="0.01" min="0" placeholder="0">
          </div>
        </div>
      </div>
    </div>

    <button type="button" class="calc-btn" id="calcBtn">🧮 Hesapla ve Karşılaştır</button>
  </div>

  <div id="results" class="results hidden">
    <div class="summary-grid">
      <div class="summary-card">
        <div class="summary-label">En Ucuz</div>
        <div class="summary-value" id="enUcuz">-</div>
        <div class="summary-detail" id="enUcuzDetay">-</div>
      </div>
      <div class="summary-card">
        <div class="summary-label">En Pahalı</div>
        <div class="summary-value" id="enPahali">-</div>
        <div class="summary-detail" id="enPahaliDetay">-</div>
      </div>
    </div>

    <div class="savings-banner">
      <div class="savings-icon">💰</div>
      <div class="savings-content">
        <div class="savings-title" id="savingsTitle">-</div>
        <div class="savings-value" id="savingsValue">-</div>
      </div>
    </div>

    <div style="margin-top:18px">
      <div class="ranking-title">📊 Maliyet Sıralaması <span style="font-size:12px;font-weight:500;color:#94a3b8" id="rankingMesafe">100 km için</span></div>
      <div class="ranking-list" id="rankingList"></div>
    </div>

    <div class="note">
      <span class="note-icon">💡</span>
      <span>Kayıp oranları şarj verimliliği kaybını gösterir. Ev şarjı genellikle en ekonomiktir, ancak uzun yolda istasyon DC/HPC gerekebilir.</span>
    </div>
  </div>

  <div id="emptyState" class="result-empty">
    <div class="result-empty-icon">⛽</div>
    <div class="result-empty-text">Hesaplamak için yukarıdaki değerleri girin ve "Hesapla" butonuna tıklayın.</div>
  </div>
</div>

<script>
(function(){
  function val(id){var el=document.getElementById(id);var n=parseFloat(el.value);return isNaN(n)?0:n}
  function fmt(n){return n.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})}

  function hesapla(){
    var mesafe=val('mesafe');
    var bf=val('benzinFiyat'), df=val('dizelFiyat');
    var evAc=val('evAcFiyat'), isAc=val('istasyonAcFiyat'), isDc=val('istasyonDcFiyat'), isHpc=val('istasyonHpcFiyat');
    var evAcK=val('evAcKayip')/100, isAcK=val('istasyonAcKayip')/100, isDcK=val('istasyonDcKayip')/100, isHpcK=val('istasyonHpcKayip')/100;
    var bt=val('benzinTuketim'), dt=val('dizelTuketim'), et=val('elektrikTuketim');
    var bs=val('benzinServis'), ds=val('dizelServis'), es=val('elektrikServis');

    var benzin=bt*bf+bs;
    var dizel=dt*df+ds;
    var evAcMaliyet=et*evAc/(1-evAcK)+es;
    var isAcMaliyet=et*isAc/(1-isAcK)+es;
    var isDcMaliyet=et*isDc/(1-isDcK)+es;
    var isHpcMaliyet=et*isHpc/(1-isHpcK)+es;

    var oran=mesafe/100;
    var options=[
      {id:'benzin',name:'Benzin',maliyet:benzin*oran,km:benzin},
      {id:'dizel',name:'Dizel',maliyet:dizel*oran,km:dizel},
      {id:'evAc',name:'Ev AC Şarj',maliyet:evAcMaliyet*oran,km:evAcMaliyet},
      {id:'isAc',name:'İstasyon AC',maliyet:isAcMaliyet*oran,km:isAcMaliyet},
      {id:'isDc',name:'İstasyon DC',maliyet:isDcMaliyet*oran,km:isDcMaliyet},
      {id:'isHpc',name:'İstasyon HPC',maliyet:isHpcMaliyet*oran,km:isHpcMaliyet}
    ];

    options.sort(function(a,b){return a.maliyet-b.maliyet});
    var enUcuz=options[0];
    var enPahali=options[options.length-1];
    var fark=enPahali.maliyet-enUcuz.maliyet;
    var tasarrufYuzde=enPahali.maliyet>0?((fark/enPahali.maliyet)*100):0;

    document.getElementById('enUcuz').textContent=fmt(enUcuz.maliyet)+' ₺';
    document.getElementById('enUcuzDetay').textContent=enUcuz.name+' • '+fmt(enUcuz.km)+' ₺/km';
    document.getElementById('enPahali').textContent=fmt(enPahali.maliyet)+' ₺';
    document.getElementById('enPahaliDetay').textContent=enPahali.name+' • '+fmt(enPahali.km)+' ₺/km';

    document.getElementById('savingsTitle').textContent=mesafe+' km için '+enUcuz.name+' seçeneği, '+enPahali.name+' göre';
    document.getElementById('savingsValue').textContent=fmt(fark)+' ₺ (%'+tasarrufYuzde.toFixed(1)+') daha ucuz';

    var maxMaliyet=Math.max.apply(Math,options.map(function(o){return o.maliyet}));
    var list=document.getElementById('rankingList');
    list.innerHTML='';
    for(var i=0;i<options.length;i++){
      var o=options[i];
      var diff=o.maliyet-enUcuz.maliyet;
      var barWidth=maxMaliyet>0?(o.maliyet/maxMaliyet*100):0;
      var numClass='rank-num-'+Math.min(i+1,6);
      var row=document.createElement('div');
      row.className='rank-item';
      row.innerHTML=
        '<div class="rank-num '+numClass+'">'+(i+1)+'</div>'+
        '<div class="rank-info">'+
          '<div class="rank-name">'+o.name+'</div>'+
          '<div class="rank-diff">'+(diff>0.01?('+'+fmt(diff)+' ₺'):'En ucuz')+' • '+fmt(o.km)+' ₺/km</div>'+
          '<div class="bar-track"><div class="bar-fill" style="width:'+barWidth+'%;background:linear-gradient(90deg,#3b82f6,#8b5cf6)"></div></div>'+
        '</div>'+
        '<div class="rank-cost">'+
          '<div class="rank-cost-value">'+fmt(o.maliyet)+' ₺</div>'+
          '<div class="rank-cost-unit">'+mesafe+' km</div>'+
        '</div>';
      list.appendChild(row);
    }

    document.getElementById('rankingMesafe').textContent=mesafe+' km için sıralanmış toplam maliyet';
    document.getElementById('emptyState').classList.add('hidden');
    document.getElementById('results').classList.remove('hidden');
  }

  document.getElementById('calcBtn').addEventListener('click',hesapla);
  document.addEventListener('keypress',function(e){if(e.key==='Enter')hesapla()});
})();
</script>
</body>
</html>`;

fs.writeFileSync('yakit-karsilastirma.html', html);
console.log('Written. Length:', html.length);

// Deploy
const envContent = fs.readFileSync('.env.local', 'utf8');
const envLines = envContent.split('\n');
const env = {};
for (const line of envLines) {
  const idx = line.indexOf('=');
  if (idx > 0) {
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    env[key] = val;
  }
}
function getEnv(key, fallback) {
  const val = env[key] || fallback;
  return val.replace(/^["']|["']$/g, '');
}
const SUPABASE_URL = getEnv('SUPABASE_URL');
const SERVICE_KEY = getEnv('SUPABASE_SERVICE_ROLE_KEY') || getEnv('SUPABASE_ANON_KEY');
const CALC_ID = '2ef98057-97b7-48e2-b7b1-00011148d987';

const resp = await fetch(`${SUPABASE_URL}/rest/v1/calculations?id=eq.${CALC_ID}`, {
  method: 'PATCH',
  headers: {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    'Content-Type': 'application/json',
    Prefer: 'return=minimal',
  },
  body: JSON.stringify({ custom_html: html }),
});
console.log('Deploy Status:', resp.status);
