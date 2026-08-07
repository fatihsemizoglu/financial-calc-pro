import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kredi Kartı Asgari Ödeme Hesaplama</title>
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
.input-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
@media(max-width:600px){.input-grid{grid-template-columns:1fr}}
.input-group{background:rgba(255,255,255,.6);padding:14px 16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.15);transition:all .3s}
.input-group:hover{border-color:rgba(167,139,250,.35)}
.input-group:focus-within{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.12)}
label.field{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#475569;font-size:.85rem;font-weight:600}
label.field .ico{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:linear-gradient(135deg,rgba(139,92,246,.12),rgba(217,70,239,.12));font-size:.95rem;flex-shrink:0}
label.field small{font-weight:400;color:#94a3b8;font-size:.78rem}
.input-wrap{position:relative;display:flex;align-items:center}
input[type="text"]{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:700;transition:all .25s;font-family:inherit;box-shadow:none;outline:none}
input:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15);background:#fff}
input::placeholder{color:#94a3b8;font-weight:400}
.btn-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:16px}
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
.result-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}
@media(max-width:700px){.result-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:400px){.result-grid{grid-template-columns:1fr}}
.result-card{background:#fff;padding:14px;border-radius:14px;border:1.5px solid rgba(167,139,250,.12);box-shadow:0 2px 8px rgba(139,92,246,.04);transition:all .3s;text-align:center}
.result-card:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(139,92,246,.1);border-color:rgba(167,139,250,.3)}
.result-card .rlabel{color:#64748b;font-size:.74rem;font-weight:600;margin-bottom:4px;text-transform:uppercase;letter-spacing:.3px}
.result-card .rvalue{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.2rem;font-weight:800}
.result-card.highlight{background:linear-gradient(135deg,rgba(139,92,246,.08),rgba(217,70,239,.06));border-color:rgba(139,92,246,.4)}
.result-card.highlight .rvalue{background:linear-gradient(135deg,#8b5cf6,#d946ef);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.msg-box{padding:14px 18px;border-radius:14px;font-size:.9rem;font-weight:600;line-height:1.5;margin-top:12px}
.msg-box.success{background:linear-gradient(135deg,rgba(5,150,105,.08),rgba(16,185,129,.06));border:1.5px solid rgba(5,150,105,.25);color:#065f46}
.msg-box.warning{background:linear-gradient(135deg,rgba(245,158,11,.08),rgba(251,191,36,.06));border:1.5px solid rgba(245,158,11,.25);color:#92400e}
.info-box{background:linear-gradient(135deg,rgba(59,130,246,.06),rgba(99,102,241,.04));border:1.5px solid rgba(59,130,246,.2);border-radius:14px;padding:14px 18px;color:#1e40af;font-size:.88rem;line-height:1.5;margin-top:12px}
.info-box strong{color:#1e40af}
@keyframes su{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:480px){.result-card .rvalue{font-size:1rem}}
    </style>
</head>
<body>
<div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div>
<div class="dot-grid" aria-hidden="true"></div>
<div class="container">
    <div class="page-header">
        <div class="pill"><span class="dot"></span><span class="text">Finans · Kart</span></div>
        <h1><span class="brand">Asgari Ödeme</span> Hesaplama</h1>
        <p class="subtitle">26.09.2024 BDDK kararına göre kredi kartı asgari ödeme tutarını hesaplayın</p>
    </div>

    <div class="card">
        <div class="card-title"><span class="ico">💳</span> Kart Bilgileri</div>
        <form id="calcForm">
            <div class="input-grid">
                <div class="input-group">
                    <label class="field" for="limit"><span class="ico">📋</span> Kart Limiti</label>
                    <div class="input-wrap"><input type="text" id="limit" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="debt"><span class="ico">💰</span> Dönem Borcu</label>
                    <div class="input-wrap"><input type="text" id="debt" placeholder="0,00"></div>
                </div>
            </div>
            <div class="input-group" style="margin-top:14px">
                <label class="field" for="payment"><span class="ico">💵</span> Yapılacak Ödeme <small>(opsiyonel)</small></label>
                <div class="input-wrap"><input type="text" id="payment" placeholder="0,00"></div>
            </div>
            <div class="btn-row">
                <button type="submit" class="calc-btn"><span>🧮</span><span>Hesapla</span></button>
                <button type="button" class="calc-btn-secondary" id="btnReset">🔄 Sıfırla</button>
            </div>
        </form>
    </div>

    <div class="empty-state" id="emptyState"><div class="ic">💡</div><p class="t">Değerleri girin, sonuçlar burada görünsün</p><p class="s">Kart limiti ve dönem borcunu girdikten sonra hesapla butonuna basın.</p></div>

    <div class="results hidden" id="results">
        <div class="headline"><div class="headline-label">Asgari Ödeme Tutarı</div><div class="headline-value" id="resMinPayment">-</div><div class="headline-sub">Kalan: <span id="resRemaining" style="font-weight:700;color:#8b5cf6">-</span></div></div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Kart Limiti</div><div class="rvalue" id="resLimit">-</div></div>
            <div class="result-card"><div class="rlabel">Dönem Borcu</div><div class="rvalue" id="resDebt">-</div></div>
            <div class="result-card"><div class="rlabel">Asgari Oran</div><div class="rvalue" id="resRate">-</div></div>
            <div class="result-card highlight"><div class="rlabel">Sonraki Dönem Borç</div><div class="rvalue" id="resTotalDebt">-</div></div>
        </div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Faiz Türü</div><div class="rvalue" id="resInterestType">-</div></div>
            <div class="result-card"><div class="rlabel">Faiz Oranı</div><div class="rvalue" id="resInterestRate">-</div></div>
            <div class="result-card"><div class="rlabel">Faiz Tutarı</div><div class="rvalue" id="resInterestAmount">-</div></div>
            <div class="result-card"><div class="rlabel">Yapılan Ödeme</div><div class="rvalue" id="resPayment">-</div></div>
        </div>
        <div id="messageBox"></div>
    </div>

    <div class="info-box" style="margin-top:4px">
        <strong>📋 Hesaplama Kuralları:</strong><br>
        • Kart limiti ≤ 50.000 TL ise asgari ödeme oranı <strong>%20</strong><br>
        • Kart limiti > 50.000 TL ise asgari ödeme oranı <strong>%40</strong><br>
        • Asgari veya üzeri ödemede: <strong>Akdi Faiz %3,75</strong><br>
        • Asgari altı ödemede: <strong>Gecikme Faizi %4,05</strong>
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
    setupCurrencyInput('limit');
    setupCurrencyInput('debt');
    setupCurrencyInput('payment');

    var form=document.getElementById('calcForm');
    form.addEventListener('submit',function(e){
        e.preventDefault();
        var limit=parseTL(document.getElementById('limit').value);
        var debt=parseTL(document.getElementById('debt').value);
        var payment=parseTL(document.getElementById('payment').value);
        if(debt<=0||isNaN(debt)){alert('Geçerli dönem borcu giriniz!');return;}
        var minRate=limit<=50000?0.20:0.40;
        var minPayment=debt*minRate;
        var akdi=0.0375,gecikme=0.0405;
        var remaining=Math.max(0,debt-payment);
        var intType,intRate,intAmt,msg,msgCls;
        if(payment>=minPayment-0.01){
            intType='Akdi Faiz';
            intRate='%3,75';
            intAmt=remaining>0?remaining*akdi:0;
            msgCls='success';
            msg=payment>=debt-0.01
                ? 'Tebrikler! Borcunuzu tamamen ödediniz. Faiz uygulanmayacakt&#305;r.'
                : 'Asgari ödeme tutar&#305;n&#305; kar&#351;&#305;lad&#305;n&#305;z. Kalan borca akdi faiz uygulanacakt&#305;r.';
        }else{
            intType='Gecikme Faizi';
            intRate='%4,05';
            intAmt=remaining>0?remaining*gecikme:0;
            msgCls='warning';
            msg='Asgari ödeme tutar&#305;n&#305;n alt&#305;nda ödeme yapt&#305;n&#305;z. Gecikme faizi uygulanacakt&#305;r ve kredi notunuz olumsuz etkilenebilir.';
        }
        var totalDebt=remaining+intAmt;
        document.getElementById('resLimit').textContent=formatTL(limit);
        document.getElementById('resDebt').textContent=formatTL(debt);
        document.getElementById('resRate').textContent=(minRate*100)+'%';
        document.getElementById('resMinPayment').textContent=formatTL(minPayment);
        document.getElementById('resPayment').textContent=formatTL(payment);
        document.getElementById('resRemaining').textContent=formatTL(remaining);
        document.getElementById('resInterestType').textContent=intType;
        document.getElementById('resInterestRate').textContent=intRate;
        document.getElementById('resInterestAmount').textContent=formatTL(intAmt);
        document.getElementById('resTotalDebt').textContent=formatTL(totalDebt);
        var mb=document.getElementById('messageBox');
        mb.innerHTML='<div class="msg-box '+msgCls+'">'+msg+'</div>';
        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
        document.getElementById('results').scrollIntoView({behavior:'smooth',block:'nearest'});
    });
    document.getElementById('btnReset').addEventListener('click',function(){
        document.getElementById('calcForm').reset();
        document.getElementById('emptyState').classList.remove('hidden');
        document.getElementById('results').classList.add('hidden');
        document.getElementById('messageBox').innerHTML='';
        document.getElementById('limit').focus();
    });
    document.addEventListener('keypress',function(e){
        if(e.key==='Enter'&&(e.target.tagName==='INPUT')){
            var btn=form.querySelector('button[type="submit"]');
            if(btn)btn.click();
        }
    });
})();
<\/script>
</body>
</html>`;

fs.writeFileSync('kredi-karti-asgari.html', html);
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
const CALC_ID = '932855f6-e1f1-4635-86cc-8efc1f0b1aec';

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
