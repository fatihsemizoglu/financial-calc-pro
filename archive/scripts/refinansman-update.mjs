import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Refinansman Hesaplama Aracı</title>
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
select option{color:#1e293b}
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
.result-card .positive{color:#059669}
.result-card .negative{color:#dc2626}
.example-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}
.example-btn{padding:8px 14px;background:rgba(139,92,246,.08);color:#6d28d9;border:1px solid rgba(139,92,246,.2);border-radius:8px;font-size:.82rem;font-weight:600;cursor:pointer;transition:all .2s;font-family:inherit}
.example-btn:hover{background:rgba(139,92,246,.15);border-color:rgba(139,92,246,.35)}
@keyframes su{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    </style>
</head>
<body>
<div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div>
<div class="dot-grid" aria-hidden="true"></div>
<div class="container">
    <div class="page-header">
        <div class="pill"><span class="dot"></span><span class="text">Finans · Yapılandırma</span></div>
        <h1><span class="brand">Kredi Yapılandırma</span> Hesaplama</h1>
        <p class="subtitle">Mevcut kredinizi yeniden yapılandırarak tasarruf potansiyelinizi hesaplayın</p>
    </div>

    <div class="card">
        <div class="card-title"><span class="ico">📋</span> Mevcut Kredi Bilgileri</div>
        <form id="refinanceForm">
            <div class="input-grid">
                <div class="input-group full">
                    <label class="field" for="loanType"><span class="ico">🏦</span> Kredi Türü</label>
                    <div class="input-wrap">
                        <select id="loanType">
                            <option value="">Seçiniz</option>
                            <option value="bireysel">Bireysel İhtiyaç Kredisi</option>
                            <option value="ticari">Ticari (KOBİ) İhtiyaç Kredisi</option>
                            <option value="konut">Konut Kredisi</option>
                            <option value="binek">Binek Taşıt Kredisi</option>
                            <option value="ticari_tasit">Ticari (KOBİ) Taşıt Kredisi</option>
                            <option value="diger">Diğer</option>
                        </select>
                    </div>
                </div>
                <div class="input-group">
                    <label class="field" for="loanAmount"><span class="ico">💰</span> Kredi Tutarı (TL)</label>
                    <div class="input-wrap"><input type="text" id="loanAmount" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="loanTerm"><span class="ico">📅</span> Vade (Ay)</label>
                    <div class="input-wrap"><input type="number" id="loanTerm" placeholder="0" min="1" max="120"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="currentRate"><span class="ico">📊</span> Aylık Faiz (%)</label>
                    <div class="input-wrap"><input type="number" id="currentRate" placeholder="0" min="0.01" step="0.01"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="paidInstallments"><span class="ico">✅</span> Ödenen Taksit</label>
                    <div class="input-wrap"><input type="number" id="paidInstallments" placeholder="0" min="0"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="earlyPayFee"><span class="ico">💸</span> Erken Ödeme Komisyonu (%)</label>
                    <div class="input-wrap"><input type="number" id="earlyPayFee" placeholder="0" min="0" max="2" step="0.01"></div>
                </div>
            </div>
        </form>
    </div>

    <div class="card">
        <div class="card-title"><span class="ico">🔄</span> Yeni Kredi Bilgileri</div>
        <div class="input-grid">
            <div class="input-group">
                <label class="field" for="newTerm"><span class="ico">📅</span> Yeni Vade (Ay)</label>
                <div class="input-wrap"><input type="number" id="newTerm" placeholder="0" min="1" max="120"></div>
            </div>
            <div class="input-group">
                <label class="field" for="newRate"><span class="ico">📊</span> Yeni Aylık Faiz (%)</label>
                <div class="input-wrap"><input type="number" id="newRate" placeholder="0" min="0.01" step="0.01"></div>
            </div>
            <div class="input-group full">
                <label class="field" for="newLoanFees"><span class="ico">🧾</span> Yeni Toplam Masraf (TL)</label>
                <div class="input-wrap"><input type="text" id="newLoanFees" placeholder="0,00"></div>
            </div>
        </div>
        <div class="example-row">
            <button type="button" class="example-btn" data-example="1">📌 Örnek: 50.000 TL • 48 Ay • %1,5</button>
            <button type="button" class="example-btn" data-example="2">📌 Örnek: 100.000 TL • 60 Ay • %1,2</button>
            <button type="button" class="example-btn" data-example="3">📌 Örnek: 200.000 TL • 120 Ay • %0,99</button>
        </div>
        <div class="btn-row">
            <button type="button" class="calc-btn" id="calculate"><span>🔍</span> Hesapla</button>
            <button type="button" class="calc-btn-secondary" id="btnReset">🔄 Sıfırla</button>
        </div>
    </div>

    <div class="empty-state" id="emptyState"><div class="ic">💡</div><p class="t">Değerleri girin, sonuçlar burada görünsün</p><p class="s">Kredi bilgilerini doldurduktan sonra hesapla butonuna basın.</p></div>

    <div class="results hidden" id="results">
        <div class="headline"><div class="headline-label">Tasarruf / Ek Maliyet</div><div class="headline-value" id="resSavings">-</div><div class="headline-sub">Yeni Aylık Taksit: <span id="resNewMonthly" style="font-weight:700;color:#8b5cf6">-</span></div></div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Kalan Anapara</div><div class="rvalue" id="resRemainingPrincipal">-</div></div>
            <div class="result-card"><div class="rlabel">Erken Ödeme Komisyonu</div><div class="rvalue" id="resEarlyPay">-</div></div>
            <div class="result-card"><div class="rlabel">Yeni Kredi Tutarı</div><div class="rvalue" id="resNewLoanAmount">-</div></div>
        </div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Kalan Toplam Ödeme (Mevcut)</div><div class="rvalue" id="resCurrentTotal">-</div></div>
            <div class="result-card highlight"><div class="rlabel">Toplam Ödeme (Yeni)</div><div class="rvalue" id="resNewTotal">-</div></div>
            <div class="result-card"><div class="rlabel">Yeni Aylık Taksit</div><div class="rvalue" id="resNewMonthlyPayment">-</div></div>
        </div>
    </div>
</div>

<script>
(function(){
    var examples={
        1:{la:50000,lt:48,cr:1.5,pi:12,ef:1,nt:36,nr:1.2,lf:2500},
        2:{la:100000,lt:60,cr:1.2,pi:24,ef:1,nt:48,nr:0.99,lf:4000},
        3:{la:200000,lt:120,cr:0.99,pi:36,ef:0.5,nt:96,nr:0.85,lf:7500}
    };
    function parseTL(str){if(!str)return 0;return parseFloat(str.replace(/\\./g,'').replace(',','.'))||0;}
    function formatTL(num){if(!num&&num!==0)return'-';return num.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL';}
    function formatSavings(num){
        if(!num&&num!==0)return'-';
        var abs=Math.abs(num).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
        return num>0?'+'+abs+' TL (Tasarruf)':num<0?'-'+abs+' TL (Ek Maliyet)':formatTL(0);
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
            else{var w=e.target.value.split(',')[0],d=e.target.value.split(',')[1];e.target.value=w+','+(d+'00').substring(0,2);}
        });
    }
    setupCurrencyInput('loanAmount');
    setupCurrencyInput('newLoanFees');

    var form=document.getElementById('refinanceForm');
    var loanType=document.getElementById('loanType');
    var loanAmount=document.getElementById('loanAmount');
    var loanTerm=document.getElementById('loanTerm');
    var currentRate=document.getElementById('currentRate');
    var paidInstallments=document.getElementById('paidInstallments');
    var earlyPayFee=document.getElementById('earlyPayFee');
    var newTerm=document.getElementById('newTerm');
    var newRate=document.getElementById('newRate');
    var newLoanFees=document.getElementById('newLoanFees');

    function calcMP(p,r,m){
        if(!r||r===0)return p/m;
        var mr=r/100;
        return p*(mr*Math.pow(1+mr,m))/(Math.pow(1+mr,m)-1);
    }
    function calcRemaining(p,r,t,paid){
        if(paid>=t)return 0;
        var mr=r/100,mp=calcMP(p,r,t),rm=t-paid;
        return mp*(1-Math.pow(1+mr,-rm))/mr;
    }

    document.getElementById('calculate').addEventListener('click',function(){
        var la=parseTL(loanAmount.value);
        var lt=parseInt(loanTerm.value);
        var cr=parseFloat(currentRate.value);
        var pi=parseInt(paidInstallments.value);
        var ef=parseFloat(earlyPayFee.value);
        var nt=parseInt(newTerm.value);
        var nr=parseFloat(newRate.value);
        var nlf=parseTL(newLoanFees.value);
        if(!la||!lt||!cr||isNaN(pi)||isNaN(ef)||!nt||!nr||isNaN(nlf)){alert('Lütfen tüm zorunlu alanları doldurunuz.');return;}
        if(ef>2){alert('Erken ödeme komisyonu en fazla %2 olabilir.');return;}
        if(pi>lt){alert('Ödenen taksit sayısı toplam vadeden fazla olamaz.');return;}

        var rp=calcRemaining(la,cr,lt,pi);
        var efa=rp*(ef/100);
        var nla=rp+efa+nlf;
        var cmp=calcMP(la,cr,lt);
        var crt=cmp*(lt-pi);
        var nmp=calcMP(nla,nr,nt);
        var ntp=nmp*nt;
        var savings=crt-ntp;

        document.getElementById('resRemainingPrincipal').textContent=formatTL(rp);
        document.getElementById('resEarlyPay').textContent=formatTL(efa);
        document.getElementById('resNewLoanAmount').textContent=formatTL(nla);
        document.getElementById('resCurrentTotal').textContent=formatTL(crt);
        document.getElementById('resNewTotal').textContent=formatTL(ntp);
        document.getElementById('resNewMonthlyPayment').textContent=formatTL(nmp);

        var svEl=document.getElementById('resSavings');
        svEl.textContent=formatSavings(savings);
        if(savings>0){svEl.style.background='linear-gradient(135deg,#059669,#10b981)';svEl.style.webkitBackgroundClip='text';svEl.style.webkitTextFillColor='transparent';}
        else if(savings<0){svEl.style.background='linear-gradient(135deg,#dc2626,#ef4444)';svEl.style.webkitBackgroundClip='text';svEl.style.webkitTextFillColor='transparent';}
        else{svEl.style.background='';svEl.style.webkitBackgroundClip='';svEl.style.webkitTextFillColor='';}

        document.getElementById('resNewMonthly').textContent=nmp?formatTL(nmp):'-';
        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
        document.getElementById('results').scrollIntoView({behavior:'smooth',block:'nearest'});
    });

    document.getElementById('btnReset').addEventListener('click',function(){
        form.reset();
        document.getElementById('emptyState').classList.remove('hidden');
        document.getElementById('results').classList.add('hidden');
        loanAmount.focus();
    });

    document.querySelectorAll('.example-btn').forEach(function(btn){
        btn.addEventListener('click',function(){
            var ex=examples[this.getAttribute('data-example')];
            if(!ex)return;
            loanType.value='bireysel';
            loanAmount.value=ex.la.toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:0})+',00';
            loanTerm.value=ex.lt;
            currentRate.value=ex.cr;
            paidInstallments.value=ex.pi;
            earlyPayFee.value=ex.ef;
            newTerm.value=ex.nt;
            newRate.value=ex.nr;
            newLoanFees.value=ex.lf.toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:0})+',00';
        });
    });

    form.addEventListener('keypress',function(e){
        if(e.key==='Enter'){
            e.preventDefault();
            document.getElementById('calculate').click();
        }
    });
})();
<\/script>
</body>
</html>`;

fs.writeFileSync('refinansman.html', html);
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
const CALC_ID = 'ac656a30-a0a7-4e36-8591-d98e14a852a4';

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
