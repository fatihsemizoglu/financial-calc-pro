import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tapu Harcı Hesaplama</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800;900&display=swap" rel="stylesheet">
    <style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:transparent!important}
body{font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;background:linear-gradient(180deg,#f8fafc 0%,#ffffff 50%,#f5f3ff 100%)!important;min-height:100vh;padding:20px 16px!important;color:#1e293b;overflow-x:hidden;-webkit-font-smoothing:antialiased}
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
.pill .text{font-size:12px;font-weight:700;color:#6d28d9;text-transform:uppercase;letter-spacing:.6px}
.page-header{text-align:center;margin-bottom:28px;padding:8px 0;position:relative;z-index:2}
.page-header::after{content:'';position:absolute;inset:-20px -40px;z-index:-1;background:linear-gradient(135deg,rgba(139,92,246,.12) 0%,rgba(217,70,239,.08) 50%,rgba(99,102,241,.10) 100%);border-radius:32px;filter:blur(40px);opacity:.9}
h1{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-weight:800;letter-spacing:-.02em;line-height:1.15;margin-bottom:10px;font-size:clamp(1.8rem,4vw,2.6rem);text-shadow:0 2px 20px rgba(139,92,246,.15)!important}
h1 .brand{background:linear-gradient(135deg,#7c3aed 0%,#c026d3 35%,#4f46e5 70%,#7c3aed 100%)!important;background-size:200% 200%!important;-webkit-background-clip:text!important;background-clip:text!important;-webkit-text-fill-color:transparent!important;animation:gradShift 8s ease infinite;filter:drop-shadow(0 4px 12px rgba(139,92,246,.25));font-weight:900!important}
@keyframes gradShift{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.subtitle{color:#64748b;font-size:1rem;max-width:600px;margin:0 auto}
.card{background:rgba(255,255,255,.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(167,139,250,.18);border-radius:20px;padding:22px;box-shadow:0 8px 32px rgba(139,92,246,.08),0 0 0 1px rgba(255,255,255,.5) inset;margin-bottom:20px}
.card-title{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.05rem;font-weight:700;margin-bottom:18px;display:flex;align-items:center;gap:10px;padding-bottom:14px;border-bottom:1.5px solid rgba(167,139,250,.2)}
.card-title .ico{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:linear-gradient(135deg,rgba(139,92,246,.15),rgba(217,70,239,.15));font-size:1rem;flex-shrink:0}
.nav-tabs{background:rgba(255,255,255,.7);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(167,139,250,.18);border-radius:16px;padding:6px;display:flex;gap:6px;margin-bottom:20px;box-shadow:0 4px 14px rgba(139,92,246,.06)}
.nav-tab{background:transparent;color:#475569;border:none;padding:10px 18px;border-radius:10px;font-weight:600;font-size:.88rem;cursor:pointer;transition:all .25s;flex:1;font-family:inherit;text-align:center}
.nav-tab:hover{background:rgba(139,92,246,.06);color:#1e293b}
.nav-tab.active{background:linear-gradient(135deg,#8b5cf6,#d946ef);color:#fff;box-shadow:0 4px 12px rgba(139,92,246,.35)}
.tab-content{display:none}
.tab-content.active{display:block;animation:su .35s cubic-bezier(.16,1,.3,1)}
.input-group{background:rgba(255,255,255,.6);padding:14px 16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.15);transition:all .3s;margin-bottom:14px}
.input-group:hover{border-color:rgba(167,139,250,.35)}
.input-group:focus-within{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.12)}
.input-group.disabled{opacity:.6}
label.field{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#475569;font-size:.85rem;font-weight:600}
label.field .ico{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:linear-gradient(135deg,rgba(139,92,246,.12),rgba(217,70,239,.12));font-size:.95rem;flex-shrink:0}
label.field small{font-weight:400;color:#94a3b8;font-size:.78rem}
.input-wrap{position:relative;display:flex;align-items:center}
input[type="text"]{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:700;transition:all .25s;font-family:inherit;box-shadow:none;outline:none}
input:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15);background:#fff}
input:disabled{background:#f1f5f9;color:#64748b!important;cursor:not-allowed}
input::placeholder{color:#94a3b8;font-weight:400}
.formula{background:rgba(139,92,246,.04);border:1px dashed rgba(139,92,246,.25);border-radius:10px;padding:10px 14px;color:#6d28d9;font-size:.85rem;font-weight:600;text-align:center;margin-top:-4px;margin-bottom:14px}
.btn-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:6px}
.calc-btn{padding:16px;background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);background-size:200% 200%;color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700;cursor:pointer;transition:all .3s;box-shadow:0 10px 28px rgba(139,92,246,.35);display:flex;align-items:center;justify-content:center;gap:10px;letter-spacing:.2px;font-family:inherit;animation:gs 6s ease infinite}
.calc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(139,92,246,.5)}
.calc-btn:active{transform:translateY(0)}
.calc-btn-secondary{padding:16px;background:rgba(255,255,255,.7);color:#475569;border:1.5px solid rgba(167,139,250,.2);border-radius:14px;font-size:1rem;font-weight:600;cursor:pointer;transition:all .25s;font-family:inherit}
.calc-btn-secondary:hover{background:#fff;color:#1e293b;border-color:rgba(139,92,246,.4)}
@keyframes gs{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
.empty-state{text-align:center;padding:40px 20px;background:rgba(255,255,255,.6);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1.5px dashed rgba(167,139,250,.35);border-radius:20px;margin-bottom:20px;animation:su .5s cubic-bezier(.16,1,.3,1)}
.empty-state.hidden{display:none}
.empty-state .ic{font-size:2.4rem;margin-bottom:10px;display:inline-block;animation:bo 2.4s ease-in-out infinite}
@keyframes bo{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
.empty-state .t{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.05rem;font-weight:700;margin-bottom:4px}
.empty-state .s{color:#64748b;font-size:.88rem;max-width:420px;margin:0 auto}
.results.hidden{display:none}
.headline{text-align:center;background:linear-gradient(135deg,rgba(139,92,246,.06) 0%,rgba(217,70,239,.04) 100%);border:1.5px solid rgba(139,92,246,.25);border-radius:20px;padding:24px 20px;margin-bottom:18px;position:relative;overflow:hidden}
.headline::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#8b5cf6,#d946ef,#6366f1)}
.headline-label{color:#64748b;font-size:.78rem;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;margin-bottom:8px}
.headline-value{font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:clamp(2rem,5vw,2.8rem);font-weight:900;background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;line-height:1.05;margin-bottom:6px;letter-spacing:-.02em}
.headline-sub{color:#475569;font-size:.9rem}
.result-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px}
@media(max-width:600px){.result-grid{grid-template-columns:1fr}}
.result-card{background:#fff;padding:14px;border-radius:14px;border:1.5px solid rgba(167,139,250,.12);box-shadow:0 2px 8px rgba(139,92,246,.04);transition:all .3s;text-align:center}
.result-card:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(139,92,246,.1);border-color:rgba(167,139,250,.3)}
.result-card .rlabel{color:#64748b;font-size:.74rem;font-weight:600;margin-bottom:4px;text-transform:uppercase;letter-spacing:.3px}
.result-card .rvalue{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.2rem;font-weight:800}
.result-card.highlight{background:linear-gradient(135deg,rgba(139,92,246,.08),rgba(217,70,239,.06));border-color:rgba(139,92,246,.4)}
.result-card.highlight .rvalue{background:linear-gradient(135deg,#8b5cf6,#d946ef);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.info-box{background:linear-gradient(135deg,rgba(59,130,246,.06),rgba(99,102,241,.04));border:1.5px solid rgba(59,130,246,.2);border-radius:14px;padding:14px 18px;color:#1e40af;font-size:.88rem;line-height:1.5;margin-top:12px}
@keyframes su{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:480px){.result-card .rvalue{font-size:1rem}}
    </style>
</head>
<body>
<div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div>
<div class="dot-grid" aria-hidden="true"></div>
<div class="container">
    <div class="page-header">
        <div class="pill"><span class="dot"></span><span class="text">Emlak · Tapu</span></div>
        <h1><span class="brand">Tapu Harcı</span> Hesaplama</h1>
        <p class="subtitle">Gayrimenkul satışında alıcı ve satıcının ödeyeceği tapu harcını hesaplayın</p>
    </div>

    <div class="card">
        <div class="card-title"><span class="ico">🏠</span> Hesaplama</div>
        <form id="calcForm">
            <div class="nav-tabs" role="tablist">
                <button type="button" class="nav-tab active" data-tab="1" role="tab" aria-selected="true">💰 Satış Değerinden Hesapla</button>
                <button type="button" class="nav-tab" data-tab="2" role="tab" aria-selected="false">🔢 Harç Tutarından Hesapla</button>
            </div>

            <div class="tab-content active" id="tab1">
                <div class="input-group">
                    <label class="field" for="salesValue"><span class="ico">💵</span> Satış Değeri</label>
                    <div class="input-wrap"><input type="text" id="salesValue" placeholder="0,00"></div>
                </div>
                <div class="input-group disabled">
                    <label class="field" for="taxAmount1"><span class="ico">📋</span> Harç Tutarı (Kişi Başı) <small>(otomatik)</small></label>
                    <div class="input-wrap"><input type="text" id="taxAmount1" placeholder="0,00" disabled></div>
                </div>
                <div class="formula">Harç (Kişi Başı) = Satış Değeri × %0,2 (binde 20)</div>
            </div>

            <div class="tab-content" id="tab2">
                <div class="input-group">
                    <label class="field" for="taxAmount2"><span class="ico">📋</span> Harç Tutarı (Kişi Başı)</label>
                    <div class="input-wrap"><input type="text" id="taxAmount2" placeholder="0,00"></div>
                </div>
                <div class="input-group disabled">
                    <label class="field" for="salesValue2"><span class="ico">💵</span> Satış Değeri <small>(otomatik)</small></label>
                    <div class="input-wrap"><input type="text" id="salesValue2" placeholder="0,00" disabled></div>
                </div>
                <div class="formula">Satış Değeri = Harç Tutarı ÷ %0,2</div>
            </div>

            <div class="btn-row">
                <button type="submit" class="calc-btn"><span>🧮</span><span>Hesapla</span></button>
                <button type="button" class="calc-btn-secondary" id="btnReset">🔄 Sıfırla</button>
            </div>
        </form>
    </div>

    <div class="empty-state" id="emptyState"><div class="ic">💡</div><p class="t">Değerleri girin, sonuçlar burada görünsün</p><p class="s">Satış değeri veya harç tutarını girdikten sonra hesapla butonuna basın.</p></div>

    <div class="results hidden" id="results">
        <div class="headline"><div class="headline-label">Toplam Tapu Harcı</div><div class="headline-value" id="resTotalTax">-</div><div class="headline-sub">Kişi Başı: <span id="resPerPerson" style="font-weight:700;color:#8b5cf6">-</span></div></div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Satış Değeri</div><div class="rvalue" id="resSalesValue">-</div></div>
            <div class="result-card"><div class="rlabel">Alıcı Harcı (%0,2)</div><div class="rvalue" id="resBuyerTax">-</div></div>
            <div class="result-card highlight"><div class="rlabel">Satıcı Harcı (%0,2)</div><div class="rvalue" id="resSellerTax">-</div></div>
        </div>
    </div>

    <div class="info-box" style="margin-top:4px">
        <strong>📌 Bilgi:</strong> Tapu harcı, hem alıcı hem de satıcı tarafından ayrı ayrı, beyan edilen satış bedelinin <strong>binde 20'si (%0,2)</strong> oranında ödenir. Toplam harç satış bedelinin <strong>binde 40'ı (%0,4)</strong>'dır. Bu hesaplama yalnızca tapu harcını içerir, döner sermaye bedeli hariçtir.
    </div>
</div>

<script>
(function(){
    function formatTL(num){
        if(!num&&num!==0)return'-';
        return num.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL';
    }
    function parseTL(str){
        if(!str)return 0;
        return parseFloat(str.replace(/\\./g,'').replace(',','.'))||0;
    }
    function setupCurrencyInput(id){
        var el=document.getElementById(id);
        if(!el)return;
        el.addEventListener('input',function(e){
            var val=e.target.value.replace(/[^\\d,]/g,'');
            var parts=val.split(',');
            parts[0]=parts[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,'.');
            if(parts[1])parts[1]=parts[1].substring(0,2);
            e.target.value=parts.join(',');
        });
        el.addEventListener('blur',function(e){
            if(!e.target.value)return;
            if(!e.target.value.includes(','))e.target.value+=',00';
            else{
                var w=e.target.value.split(',')[0];
                var d=e.target.value.split(',')[1];
                e.target.value=w+','+(d+'00').substring(0,2);
            }
        });
    }
    setupCurrencyInput('salesValue');
    setupCurrencyInput('taxAmount2');

    var activeTab=1;
    var tabs=document.querySelectorAll('.nav-tab');
    tabs.forEach(function(btn){
        btn.addEventListener('click',function(){
            var t=parseInt(this.getAttribute('data-tab'));
            tabs.forEach(function(b){b.classList.remove('active');b.setAttribute('aria-selected','false');});
            this.classList.add('active');this.setAttribute('aria-selected','true');
            document.querySelectorAll('.tab-content').forEach(function(c){c.classList.remove('active');});
            document.getElementById('tab'+t).classList.add('active');
            activeTab=t;
            document.getElementById('emptyState').classList.remove('hidden');
            document.getElementById('results').classList.add('hidden');
        });
    });

    var form=document.getElementById('calcForm');
    form.addEventListener('submit',function(e){
        e.preventDefault();
        var salesValue,taxPerPerson;
        if(activeTab===1){
            salesValue=parseTL(document.getElementById('salesValue').value);
            if(salesValue<=0||isNaN(salesValue)){alert('Geçerli satış değeri giriniz!');return;}
            taxPerPerson=salesValue*0.002;
            document.getElementById('taxAmount1').value=formatTL(taxPerPerson).replace(' TL','');
        }else{
            taxPerPerson=parseTL(document.getElementById('taxAmount2').value);
            if(taxPerPerson<=0||isNaN(taxPerPerson)){alert('Geçerli harç tutarı giriniz!');return;}
            salesValue=taxPerPerson/0.002;
            document.getElementById('salesValue2').value=formatTL(salesValue).replace(' TL','');
        }
        var totalTax=taxPerPerson*2;
        document.getElementById('resSalesValue').textContent=formatTL(salesValue);
        document.getElementById('resBuyerTax').textContent=formatTL(taxPerPerson);
        document.getElementById('resSellerTax').textContent=formatTL(taxPerPerson);
        document.getElementById('resTotalTax').textContent=formatTL(totalTax);
        document.getElementById('resPerPerson').textContent=formatTL(taxPerPerson);
        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
        document.getElementById('results').scrollIntoView({behavior:'smooth',block:'nearest'});
    });
    document.getElementById('btnReset').addEventListener('click',function(){
        document.getElementById('calcForm').reset();
        document.getElementById('taxAmount1').value='';
        document.getElementById('salesValue2').value='';
        document.getElementById('emptyState').classList.remove('hidden');
        document.getElementById('results').classList.add('hidden');
        var firstInput=activeTab===1?'salesValue':'taxAmount2';
        document.getElementById(firstInput).focus();
    });
    document.addEventListener('keypress',function(e){
        if(e.key==='Enter'&&e.target.tagName==='INPUT'){
            var btn=form.querySelector('button[type="submit"]');
            if(btn)btn.click();
        }
    });
})();
<\/script>
</body>
</html>`;

fs.writeFileSync('tapu-harci.html', html);
console.log('Written. Length:', html.length);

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
const CALC_ID = 'bc9f1194-7a0d-46b7-a6e4-c1ea8c558f64';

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
