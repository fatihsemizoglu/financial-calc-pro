import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kredi Kartı Gecikme Faizi Hesaplama</title>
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
.input-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
@media(max-width:600px){.input-grid{grid-template-columns:1fr}}
.input-group{background:rgba(255,255,255,.6);padding:14px 16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.15);transition:all .3s}
.input-group:hover{border-color:rgba(167,139,250,.35)}
.input-group:focus-within{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.12)}
.input-group.full{grid-column:1/-1}
.input-group.triple{grid-column:1/-1}
@media(min-width:601px){.input-group.triple .triple-inner{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}}
label.field{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#475569;font-size:.85rem;font-weight:600}
label.field .ico{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:linear-gradient(135deg,rgba(139,92,246,.12),rgba(217,70,239,.12));font-size:.95rem;flex-shrink:0}
.input-wrap{position:relative;display:flex;align-items:center}
input[type="text"],input[type="number"],select{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:700;transition:all .25s;font-family:inherit;box-shadow:none;outline:none}
select{-moz-appearance:textfield;appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b5cf6' stroke-width='2.5'><polyline points='6 9 12 15 18 9'/></svg>");background-repeat:no-repeat;background-position:right 14px center;padding-right:36px}
input[type="number"]{-moz-appearance:textfield}
input[type="number"]::-webkit-outer-spin-button,input[type="number"]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
input:focus,select:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15);background:#fff}
input::placeholder{color:#94a3b8;font-weight:400}
.radio-group{display:flex;gap:16px;padding:6px 0}
.radio-group label{display:flex;align-items:center;gap:6px;color:#1e293b;font-weight:600;font-size:.9rem;cursor:pointer}
.radio-group input[type="radio"]{accent-color:#8b5cf6;width:18px;height:18px;cursor:pointer}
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
@media(max-width:700px){.result-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:400px){.result-grid{grid-template-columns:1fr}}
.result-card{background:#fff;padding:14px;border-radius:14px;border:1.5px solid rgba(167,139,250,.12);box-shadow:0 2px 8px rgba(139,92,246,.04);transition:all .3s;text-align:center}
.result-card:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(139,92,246,.1);border-color:rgba(167,139,250,.3)}
.result-card .rlabel{color:#64748b;font-size:.74rem;font-weight:600;margin-bottom:4px;text-transform:uppercase;letter-spacing:.3px}
.result-card .rvalue{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.15rem;font-weight:800}
.result-card.highlight{background:linear-gradient(135deg,rgba(139,92,246,.08),rgba(217,70,239,.06));border-color:rgba(139,92,246,.4)}
.result-card.highlight .rvalue{background:linear-gradient(135deg,#8b5cf6,#d946ef);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.tax-info{background:rgba(139,92,246,.04);border:1px dashed rgba(139,92,246,.25);border-radius:10px;padding:10px 14px;color:#6d28d9;font-size:.82rem;font-weight:600;margin-bottom:14px;line-height:1.5}
@keyframes su{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    </style>
</head>
<body>
<div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div>
<div class="dot-grid" aria-hidden="true"></div>
<div class="container">
    <div class="page-header">
        <div class="pill"><span class="dot"></span><span class="text">Kredi Kartı · Gecikme</span></div>
        <h1><span class="brand">Kredi Kartı Gecikme</span> Faizi Hesaplama</h1>
        <p class="subtitle">BSMV %15 + KKDF %15</p>
    </div>

    <div class="card">
        <div class="card-title"><span class="ico">💳</span> Gecikme Faizi Bilgileri</div>
        <form id="calcForm">
            <div class="input-grid">
                <div class="input-group">
                    <label class="field" for="contractRate"><span class="ico">📊</span> Akdi Faiz (Aylık %)</label>
                    <div class="input-wrap"><input type="number" id="contractRate" placeholder="0" min="0" step="0.01"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="lateRate"><span class="ico">⚠️</span> Gecikme Faizi (Aylık %)</label>
                    <div class="input-wrap"><input type="number" id="lateRate" placeholder="0" min="0" step="0.01"></div>
                </div>
                <div class="input-group full">
                    <label class="field"><span class="ico">🧮</span> Asgari Ödeme Yöntemi</label>
                    <div class="radio-group">
                        <label><input type="radio" name="minCalc" value="ratio" checked> Oran ile</label>
                        <label><input type="radio" name="minCalc" value="amount"> Tutar ile</label>
                    </div>
                </div>
                <div class="input-group" id="ratioGroup">
                    <label class="field" for="minRatio"><span class="ico">📐</span> Asgari Ödeme Oranı (%)</label>
                    <div class="input-wrap">
                        <select id="minRatio">
                            <option value="25">%25</option>
                            <option value="27">%27</option>
                            <option value="30" selected>%30</option>
                            <option value="35">%35</option>
                            <option value="40">%40</option>
                            <option value="custom">Diğer...</option>
                        </select>
                    </div>
                    <input type="number" id="minRatioCustom" placeholder="Örn: 28" min="0" max="100" step="0.1" style="display:none;margin-top:8px">
                </div>
                <div class="input-group" id="amountGroup" style="display:none">
                    <label class="field" for="minAmount"><span class="ico">💰</span> Asgari Ödeme Tutarı (TL)</label>
                    <div class="input-wrap"><input type="text" id="minAmount" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="periodDebt"><span class="ico">💳</span> Dönem Borcu (TL)</label>
                    <div class="input-wrap"><input type="text" id="periodDebt" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="paidAmount"><span class="ico">💸</span> Ödenecek Tutar (TL)</label>
                    <div class="input-wrap"><input type="text" id="paidAmount" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="delayDays"><span class="ico">📅</span> Gecikme Süresi (Gün)</label>
                    <div class="input-wrap"><input type="number" id="delayDays" placeholder="0" min="1" max="30"></div>
                </div>
            </div>
            <div class="btn-row">
                <button type="button" class="calc-btn" id="calculate"><span>🔍</span> Hesapla</button>
                <button type="button" class="calc-btn-secondary" id="btnReset">🔄 Sıfırla</button>
            </div>
        </form>
    </div>

    <div class="empty-state" id="emptyState"><div class="ic">💡</div><p class="t">Değerleri girin, sonuçlar burada görünsün</p><p class="s">Gecikme faizi bilgilerini doldurduktan sonra hesapla butonuna basın.</p></div>

    <div class="results hidden" id="results">
        <div class="headline"><div class="headline-label">Toplam Gecikme Maliyeti</div><div class="headline-value" id="resTotalCost">-</div><div class="headline-sub">Kalan Borç: <span id="resRemaining" style="font-weight:700;color:#8b5cf6">-</span></div></div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Asgari Ödeme</div><div class="rvalue" id="resMinPayment">-</div></div>
            <div class="result-card"><div class="rlabel">Ödenmeyen Asgari</div><div class="rvalue" id="resUnpaidMin">-</div></div>
            <div class="result-card"><div class="rlabel">Akdi Faiz</div><div class="rvalue" id="resContractInterest">-</div></div>
        </div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Gecikme Faizi</div><div class="rvalue" id="resLateInterest">-</div></div>
            <div class="result-card"><div class="rlabel">Toplam Faiz</div><div class="rvalue" id="resTotalInterest">-</div></div>
            <div class="result-card highlight"><div class="rlabel">Toplam Vergi (BSMV+KKDF)</div><div class="rvalue" id="resTax">-</div></div>
        </div>
    </div>
</div>

<script>
(function(){
    var BSMV=0.15,KKDF=0.15,TV=BSMV+KKDF;

    function parseTL(str){if(!str)return 0;return parseFloat(str.replace(/\\./g,'').replace(',','.'))||0;}
    function formatTL(num){if(!num&&num!==0)return'-';return num.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL';}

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
            else{var w=e.target.value.split(',')[0],d=e.target.value.split(',')[1];e.target.value=w+','+(d+'00').substring(0,2);}
        });
    }
    setupCurrencyInput('periodDebt');
    setupCurrencyInput('paidAmount');
    setupCurrencyInput('minAmount');

    document.querySelectorAll('input[name="minCalc"]').forEach(function(r){
        r.addEventListener('change',function(){
            document.getElementById('ratioGroup').style.display=this.value==='ratio'?'block':'none';
            document.getElementById('amountGroup').style.display=this.value==='amount'?'block':'none';
        });
    });

    document.getElementById('minRatio').addEventListener('change',function(){
        var ci=document.getElementById('minRatioCustom');
        ci.style.display=this.value==='custom'?'block':'none';
        if(this.value!=='custom')ci.value='';
    });

    document.getElementById('calculate').addEventListener('click',function(){
        var cr=parseFloat(document.getElementById('contractRate').value)||0;
        var lr=parseFloat(document.getElementById('lateRate').value)||0;
        var pd=parseTL(document.getElementById('periodDebt').value);
        var pa=parseTL(document.getElementById('paidAmount').value);
        var dd=Math.min(30,Math.max(1,parseFloat(document.getElementById('delayDays').value)||1));

        if(pd<=0){alert('Lütfen geçerli bir dönem borcu giriniz.');return;}
        if(pa<0||pa>pd+1e5){alert('Ödeyeceğiniz tutar geçerli bir aralıkta olmalıdır.');return;}

        var mp=0;
        if(document.querySelector('input[name="minCalc"]:checked').value==='ratio'){
            var rt=parseFloat(document.getElementById('minRatio').value);
            if(document.getElementById('minRatio').value==='custom')rt=parseFloat(document.getElementById('minRatioCustom').value)||30;
            mp=pd*(rt/100);
        }else{
            mp=parseTL(document.getElementById('minAmount').value);
            if(mp<10)mp=10;
        }

        var um=Math.max(0,mp-pa);
        var ra=pd-pa;
        var cb=Math.max(0,ra-Math.max(0,mp-pa));
        var ci=cb*(cr/100)*(dd/30);
        var li=um*(lr/100)*(dd/30);
        var ti=ci+li;
        var tax=ti*TV;
        var tc=ti+tax;
        var rd=pd+tc-pa;

        document.getElementById('resMinPayment').textContent=formatTL(mp);
        document.getElementById('resUnpaidMin').textContent=formatTL(um);
        document.getElementById('resContractInterest').textContent=formatTL(ci);
        document.getElementById('resLateInterest').textContent=formatTL(li);
        document.getElementById('resTotalInterest').textContent=formatTL(ti);
        document.getElementById('resTax').textContent=formatTL(tax);
        document.getElementById('resTotalCost').textContent=formatTL(tc);
        document.getElementById('resRemaining').textContent=formatTL(Math.max(0,rd));

        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
        document.getElementById('results').scrollIntoView({behavior:'smooth',block:'nearest'});
    });

    document.getElementById('btnReset').addEventListener('click',function(){
        document.getElementById('calcForm').reset();
        document.querySelector('input[name="minCalc"][value="ratio"]').checked=true;
        document.getElementById('ratioGroup').style.display='block';
        document.getElementById('amountGroup').style.display='none';
        document.getElementById('minRatioCustom').style.display='none';
        document.getElementById('emptyState').classList.remove('hidden');
        document.getElementById('results').classList.add('hidden');
        document.getElementById('contractRate').focus();
    });

    document.getElementById('calcForm').addEventListener('keypress',function(e){
        if(e.key==='Enter'){e.preventDefault();document.getElementById('calculate').click();}
    });
})();
<\/script>
</body>
</html>`;

fs.writeFileSync('gecikme.html', html);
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
const CALC_ID = '5f10d563-1fd9-45ff-b00f-bd0dd14c1124';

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
