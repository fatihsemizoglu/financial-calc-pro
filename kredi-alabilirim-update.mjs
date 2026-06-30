import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ne Kadar Kredi Alabilirim - Hesaplama</title>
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
label.field{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#475569;font-size:.85rem;font-weight:600}
label.field .ico{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:linear-gradient(135deg,rgba(139,92,246,.12),rgba(217,70,239,.12));font-size:.95rem;flex-shrink:0}
.input-wrap{position:relative;display:flex;align-items:center}
input[type="text"],input[type="number"],select{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:700;transition:all .25s;font-family:inherit;box-shadow:none;outline:none}
select{-moz-appearance:textfield;appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b5cf6' stroke-width='2.5'><polyline points='6 9 12 15 18 9'/></svg>");background-repeat:no-repeat;background-position:right 14px center;padding-right:36px}
input[type="number"]{-moz-appearance:textfield}
input[type="number"]::-webkit-outer-spin-button,input[type="number"]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
input:focus,select:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15);background:#fff}
input::placeholder{color:#94a3b8;font-weight:400}
.select-group{display:flex;gap:4px;flex-direction:column}
@media(min-width:601px){.select-group{flex-direction:row;align-items:center}.select-group select{flex:1}}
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
table{width:100%;border-collapse:collapse;margin-top:12px;font-size:.85rem}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid rgba(167,139,250,.1);color:#1e293b}
th{background:rgba(139,92,246,.05)!important;font-weight:700;color:#1e293b!important;font-size:.74rem!important;text-transform:uppercase;letter-spacing:.4px;border-bottom:2px solid rgba(167,139,250,.2)}
tbody tr:nth-child(even){background:rgba(139,92,246,.02)!important}
tfoot tr,tfoot td{background:linear-gradient(135deg,rgba(139,92,246,.08),rgba(217,70,239,.06))!important;font-weight:700!important;border-top:2px solid #8b5cf6!important}
@keyframes su{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    </style>
</head>
<body>
<div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div>
<div class="dot-grid" aria-hidden="true"></div>
<div class="container">
    <div class="page-header">
        <div class="pill"><span class="dot"></span><span class="text">Finans · Kredi Limiti</span></div>
        <h1><span class="brand">Ne Kadar Kredi</span> Alabilirim?</h1>
        <p class="subtitle">Gelirinize göre maksimum kredi tutarını hesaplayın</p>
    </div>

    <div class="card">
        <div class="card-title"><span class="ico">🏦</span> Gelir ve Kredi Bilgileri</div>
        <form id="creditForm">
            <div class="input-grid">
                <div class="input-group">
                    <label class="field" for="creditType"><span class="ico">📋</span> Kredi Türü</label>
                    <div class="input-wrap">
                        <select id="creditType">
                            <option value="ihtiyac">İhtiyaç Kredisi</option>
                            <option value="konut">Konut Kredisi</option>
                            <option value="tasit">Taşıt Kredisi</option>
                        </select>
                    </div>
                </div>
                <div class="input-group">
                    <label class="field" for="term"><span class="ico">📅</span> Vade (Ay)</label>
                    <div class="input-wrap"><input type="number" id="term" placeholder="12" min="1" max="120"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="monthlyIncome"><span class="ico">💰</span> Aylık Gelir (TL)</label>
                    <div class="input-wrap"><input type="text" id="monthlyIncome" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="spouseIncome"><span class="ico">👤</span> Eşin Aylık Geliri (TL)</label>
                    <div class="input-wrap"><input type="text" id="spouseIncome" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="otherIncome"><span class="ico">🏠</span> Diğer Hane Geliri (TL)</label>
                    <div class="input-wrap"><input type="text" id="otherIncome" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="existingInstallment"><span class="ico">💳</span> Mevcut Kredi Taksidi (TL)</label>
                    <div class="input-wrap"><input type="text" id="existingInstallment" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="interestRate"><span class="ico">📊</span> Aylık Faiz (%)</label>
                    <div class="input-wrap"><input type="text" id="interestRate" placeholder="0,00"></div>
                </div>
            </div>
            <div class="btn-row">
                <button type="button" class="calc-btn" id="calculateBtn"><span>🔍</span> Hesapla</button>
                <button type="button" class="calc-btn-secondary" id="resetBtn">🔄 Sıfırla</button>
            </div>
        </form>
    </div>

    <div class="empty-state" id="emptyState"><div class="ic">💡</div><p class="t">Değerleri girin, sonuçlar burada görünsün</p><p class="s">Gelir ve kredi bilgilerini doldurduktan sonra hesapla butonuna basın. Bankalar genellikle hane gelirinin 1/6'sını maksimum taksit olarak kabul eder.</p></div>

    <div class="results hidden" id="resultBox">
        <div class="headline"><div class="headline-label">Maksimum Kredi Tutarı</div><div class="headline-value" id="resResultAmount">-</div><div class="headline-sub">Aylık Taksit: <span id="resInstallment" style="font-weight:700;color:#8b5cf6">-</span></div></div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Kredi Türü</div><div class="rvalue" id="resCreditType">-</div></div>
            <div class="result-card"><div class="rlabel">Toplam Hane Geliri</div><div class="rvalue" id="resTotalIncome">-</div></div>
            <div class="result-card"><div class="rlabel">Ödenebilir Taksit</div><div class="rvalue" id="resMaxInstallment">-</div></div>
        </div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Vade</div><div class="rvalue" id="resTerm">-</div></div>
            <div class="result-card"><div class="rlabel">Aylık Faiz</div><div class="rvalue" id="resInterestRate">-</div></div>
            <div class="result-card"><div class="rlabel">Geri Ödenecek Toplam</div><div class="rvalue" id="resTotalPayment">-</div></div>
        </div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Toplam Faiz</div><div class="rvalue" id="resTotalInterest">-</div></div>
            <div class="result-card"><div class="rlabel">Toplam KKDF</div><div class="rvalue" id="resTotalKKDF">-</div></div>
            <div class="result-card"><div class="rlabel">Toplam BSMV</div><div class="rvalue" id="resTotalBSMV">-</div></div>
        </div>
        <div class="result-grid">
            <div class="result-card highlight"><div class="rlabel">Aylık Maliyet Oranı</div><div class="rvalue" id="resMonthlyCost">-</div></div>
            <div class="result-card highlight"><div class="rlabel">Yıllık Maliyet Oranı</div><div class="rvalue" id="resAnnualCost">-</div></div>
        </div>
        <button class="calc-btn-secondary" id="toggleTable" style="width:100%;margin-top:0">📅 Ödeme Planını Göster</button>
        <div id="tableContainer" style="display:none;margin-top:12px">
            <table><thead><tr><th>No</th><th>Tarih</th><th>Taksit</th><th>Anapara</th><th>Faiz</th><th>KKDF</th><th>BSMV</th><th>Kalan</th></tr></thead><tbody id="tableBody"></tbody><tfoot><tr><td colspan="2">TOPLAM</td><td id="sumInst">-</td><td id="sumPrinc">-</td><td id="sumInt">-</td><td id="sumKKDF">-</td><td id="sumBSMV">-</td><td>-</td></tr></tfoot></table>
        </div>
    </div>
</div>

<script>
(function(){
    function parseTL(str){if(!str)return 0;return parseFloat(str.replace(/\\./g,'').replace(',','.'))||0;}
    function formatTL(num){if(!num&&num!==0)return'-';return num.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL';}
    function formatPct(v,d){if(v===undefined||v===null)return'-';return '%'+Number(v).toLocaleString('tr-TR',{minimumFractionDigits:d,maximumFractionDigits:d});}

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
    setupCurrencyInput('monthlyIncome');
    setupCurrencyInput('spouseIncome');
    setupCurrencyInput('otherIncome');
    setupCurrencyInput('existingInstallment');
    setupCurrencyInput('interestRate');

    function solveLoan(T,rate,n){
        var r=rate/100,low=0,high=T*n,bestP=0;
        for(var i=0;i<80;i++){
            var mid=(low+high)/2,bal=mid;
            for(var m=0;m<n;m++){
                var intr=Math.round(bal*r*100)/100;
                var kk=Math.round(intr*0.15*100)/100;
                var bs=Math.round(intr*0.15*100)/100;
                var pr=T-intr-kk-bs;
                if(pr<0){bal=Infinity;break;}
                bal=Math.round((bal-pr)*100)/100;
                if(bal<=0)break;
            }
            if(bal>0){high=mid;}else{low=mid;bestP=mid;}
        }
        return Math.round(bestP*100)/100;
    }

    function genTable(P,rate,n,T){
        var r=rate/100,bal=P,rows=[],s={inst:0,princ:0,intr:0,kk:0,bs:0};
        var d=new Date();
        for(var m=1;m<=n;m++){
            var intr=Math.round(bal*r*100)/100;
            var kk=Math.round(intr*0.15*100)/100;
            var bs=Math.round(intr*0.15*100)/100;
            var inst,pr;
            if(m===n||bal<=0.005){pr=bal;inst=Math.round((pr+intr+kk+bs)*100)/100;}
            else{inst=T;pr=Math.round((inst-intr-kk-bs)*100)/100;}
            bal=Math.round((bal-pr)*100)/100;
            if(bal<0)bal=0;
            s.inst+=inst;s.princ+=pr;s.intr+=intr;s.kk+=kk;s.bs+=bs;
            var nd=new Date(d);nd.setMonth(nd.getMonth()+m);
            rows.push({no:m,date:nd.toLocaleDateString('tr-TR'),inst:inst,princ:pr,intr:intr,kk:kk,bs:bs,bal:bal});
        }
        return{rows:rows,s:s};
    }

    document.getElementById('calculateBtn').addEventListener('click',function(){
        var ct=document.getElementById('creditType').value;
        var inc=parseTL(document.getElementById('monthlyIncome').value);
        if(inc<=0){alert('Lütfen geçerli bir aylık gelir giriniz.');return;}
        var sp=parseTL(document.getElementById('spouseIncome').value);
        var ot=parseTL(document.getElementById('otherIncome').value);
        var ex=parseTL(document.getElementById('existingInstallment').value);
        var term=parseInt(document.getElementById('term').value);
        if(!term||term<1||term>120){alert('Vade 1-120 ay arasında olmalıdır.');return;}
        var rate=parseTL(document.getElementById('interestRate').value);
        if(rate<0){alert('Faiz oranı negatif olamaz.');return;}

        var total=inc+sp+ot;
        var maxT=total/6;
        var netT=Math.max(0,maxT-ex);
        var typeNames={ihtiyac:'İhtiyaç',konut:'Konut',tasit:'Taşıt'};

        document.getElementById('resCreditType').textContent=typeNames[ct]||'-';
        document.getElementById('resTotalIncome').textContent=formatTL(total);
        document.getElementById('resMaxInstallment').textContent=formatTL(maxT);
        document.getElementById('resInterestRate').textContent=formatPct(rate,2);
        document.getElementById('resTerm').textContent=term+' ay';

        if(netT<=0.01){
            document.getElementById('resResultAmount').textContent='Yetersiz ödeme gücü';
            document.getElementById('resInstallment').textContent='0 TL';
            document.getElementById('resTotalPayment').textContent='0 TL';
            document.getElementById('resTotalInterest').textContent='0 TL';
            document.getElementById('resTotalKKDF').textContent='0 TL';
            document.getElementById('resTotalBSMV').textContent='0 TL';
            document.getElementById('resMonthlyCost').textContent='-';
            document.getElementById('resAnnualCost').textContent='-';
            document.getElementById('tableContainer').style.display='none';
            document.getElementById('emptyState').classList.add('hidden');
            document.getElementById('resultBox').classList.remove('hidden');
            return;
        }

        var loan=solveLoan(netT,rate,term);
        if(loan<=0){
            document.getElementById('resResultAmount').textContent='Kredi kullanılamaz';
            document.getElementById('resInstallment').textContent='0 TL';
            document.getElementById('resTotalPayment').textContent='0 TL';
            document.getElementById('resTotalInterest').textContent='0 TL';
            document.getElementById('resTotalKKDF').textContent='0 TL';
            document.getElementById('resTotalBSMV').textContent='0 TL';
            document.getElementById('resMonthlyCost').textContent='-';
            document.getElementById('resAnnualCost').textContent='-';
            document.getElementById('tableContainer').style.display='none';
            document.getElementById('emptyState').classList.add('hidden');
            document.getElementById('resultBox').classList.remove('hidden');
            return;
        }

        var tb=genTable(loan,rate,term,netT);
        var mc=rate*1.30;
        var ac=(Math.pow(1+mc/100,12)-1)*100;

        document.getElementById('resResultAmount').textContent=formatTL(loan);
        document.getElementById('resInstallment').textContent=formatTL(netT);
        document.getElementById('resTotalPayment').textContent=formatTL(tb.s.inst);
        document.getElementById('resTotalInterest').textContent=formatTL(tb.s.intr);
        document.getElementById('resTotalKKDF').textContent=formatTL(tb.s.kk);
        document.getElementById('resTotalBSMV').textContent=formatTL(tb.s.bs);
        document.getElementById('resMonthlyCost').textContent=formatPct(mc,4);
        document.getElementById('resAnnualCost').textContent=formatPct(ac,4);

        var tbody=document.getElementById('tableBody');
        tbody.innerHTML=tb.rows.map(function(r){
            return '<tr><td>'+r.no+'</td><td>'+r.date+'</td><td>'+formatTL(r.inst)+'</td><td>'+formatTL(r.princ)+'</td><td>'+formatTL(r.intr)+'</td><td>'+formatTL(r.kk)+'</td><td>'+formatTL(r.bs)+'</td><td>'+formatTL(r.bal)+'</td></tr>';
        }).join('');
        document.getElementById('sumInst').textContent=formatTL(tb.s.inst);
        document.getElementById('sumPrinc').textContent=formatTL(tb.s.princ);
        document.getElementById('sumInt').textContent=formatTL(tb.s.intr);
        document.getElementById('sumKKDF').textContent=formatTL(tb.s.kk);
        document.getElementById('sumBSMV').textContent=formatTL(tb.s.bs);
        document.getElementById('tableContainer').style.display='none';
        document.getElementById('toggleTable').textContent='📅 Ödeme Planını Göster';

        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('resultBox').classList.remove('hidden');
        document.getElementById('resultBox').scrollIntoView({behavior:'smooth',block:'nearest'});
    });

    document.getElementById('toggleTable').addEventListener('click',function(){
        var tc=document.getElementById('tableContainer');
        if(tc.style.display==='none'){tc.style.display='block';this.textContent='📅 Ödeme Planını Gizle';}
        else{tc.style.display='none';this.textContent='📅 Ödeme Planını Göster';}
    });

    document.getElementById('resetBtn').addEventListener('click',function(){
        document.getElementById('creditForm').reset();
        document.getElementById('creditType').value='ihtiyac';
        document.getElementById('emptyState').classList.remove('hidden');
        document.getElementById('resultBox').classList.add('hidden');
        document.getElementById('tableContainer').style.display='none';
        document.getElementById('monthlyIncome').focus();
    });

    document.getElementById('creditForm').addEventListener('keypress',function(e){
        if(e.key==='Enter'){e.preventDefault();document.getElementById('calculateBtn').click();}
    });
})();
<\/script>
</body>
</html>`;

fs.writeFileSync('kredi-alabilirim.html', html);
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
const CALC_ID = 'fbef0dff-cdb4-43b7-a51a-f0185447177c';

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
