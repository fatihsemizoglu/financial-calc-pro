import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kredi Yıllık Maliyet Oranı Hesaplama</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800;900&display=swap" rel="stylesheet">
    <style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:transparent!important}
body{font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;background:linear-gradient(180deg,#f8fafc 0%,#ffffff 50%,#f5f3ff 100%)!important;padding:20px 16px 0!important;color:#1e293b;overflow-x:hidden;-webkit-font-smoothing:antialiased}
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
.card{background:rgba(255,255,255,.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(167,139,250,.18);border-radius:20px;padding:22px;box-shadow:0 8px 32px rgba(139,92,246,.08),0 0 0 1px rgba(255,255,255,.5) inset;margin-bottom:16px}
.card:last-child{margin-bottom:0}
.card > :last-child{margin-bottom:0}
.card-title{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.05rem;font-weight:700;margin-bottom:18px;display:flex;align-items:center;gap:10px;padding-bottom:14px;border-bottom:1.5px solid rgba(167,139,250,.2)}
.card-title .ico{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:linear-gradient(135deg,rgba(139,92,246,.15),rgba(217,70,239,.15));font-size:1rem;flex-shrink:0}
.input-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.input-grid-3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
@media(max-width:600px){.input-grid,.input-grid-3{grid-template-columns:1fr}}
.input-group{background:rgba(255,255,255,.6);padding:14px 16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.15);transition:all .3s;margin-bottom:0}
.input-group:hover{border-color:rgba(167,139,250,.35)}
.input-group:focus-within{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.12)}
label.field{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#475569;font-size:.85rem;font-weight:600}
label.field .ico{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:linear-gradient(135deg,rgba(139,92,246,.12),rgba(217,70,239,.12));font-size:.95rem;flex-shrink:0}
.input-wrap{position:relative;display:flex;align-items:center}
input,select,textarea{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:700;transition:all .25s;font-family:inherit;box-shadow:none;outline:none}
input:hover{border-color:#c4b5fd;box-shadow:0 2px 8px rgba(139,92,246,.06)}
input:focus,select:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15);background:#fff}
input::placeholder{color:#94a3b8;font-weight:400}
select{appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b5cf6' stroke-width='2.5'><polyline points='6 9 12 15 18 9'/></svg>")!important;background-repeat:no-repeat!important;background-position:right 14px center!important;padding-right:36px!important}
input[type="date"]::-webkit-calendar-picker-indicator{filter:invert(0.4) sepia(1) saturate(5) hue-rotate(220deg);cursor:pointer}
.calc-btn{width:100%;padding:16px;background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);background-size:200% 200%;color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700;cursor:pointer;transition:all .3s;box-shadow:0 10px 28px rgba(139,92,246,.35);display:flex;align-items:center;justify-content:center;gap:10px;letter-spacing:.2px;font-family:inherit;animation:gs 6s ease infinite;margin-top:4px}
.calc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(139,92,246,.5)}
.calc-btn:active{transform:translateY(0)}
.calc-btn-secondary{width:100%;padding:12px;background:rgba(255,255,255,.7);color:#475569;border:1.5px solid rgba(167,139,250,.2);border-radius:12px;font-size:.92rem;font-weight:600;cursor:pointer;transition:all .25s;font-family:inherit;margin-top:8px}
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
.result-card{background:#fff;padding:16px 14px;border-radius:14px;border:1.5px solid rgba(167,139,250,.12);box-shadow:0 2px 8px rgba(139,92,246,.04);transition:all .3s;text-align:center}
.result-card:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(139,92,246,.1);border-color:rgba(167,139,250,.3)}
.result-card .rlabel{color:#64748b;font-size:.76rem;font-weight:600;margin-bottom:6px;text-transform:uppercase;letter-spacing:.4px}
.result-card .rvalue{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.3rem;font-weight:800}
.result-card.highlight{background:linear-gradient(135deg,rgba(139,92,246,.08),rgba(217,70,239,.06));border-color:rgba(139,92,246,.4)}
.result-card.highlight .rvalue{background:linear-gradient(135deg,#8b5cf6,#d946ef);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
table{width:100%;border-collapse:collapse;margin-top:12px;font-size:.85rem}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid rgba(167,139,250,.1);color:#1e293b}
th{background:rgba(139,92,246,.05)!important;font-weight:700;color:#1e293b!important;font-size:.74rem!important;text-transform:uppercase;letter-spacing:.4px;border-bottom:2px solid rgba(167,139,250,.2)}
tbody tr:nth-child(even){background:rgba(139,92,246,.02)!important}
tfoot tr,tfoot td{background:linear-gradient(135deg,rgba(139,92,246,.08),rgba(217,70,239,.06))!important;font-weight:700!important;border-top:2px solid #8b5cf6!important}
.info-box{background:linear-gradient(135deg,rgba(59,130,246,.06),rgba(99,102,241,.04));border:1.5px solid rgba(59,130,246,.2);border-radius:14px;padding:14px 18px;color:#1e40af;font-size:.88rem;line-height:1.5;margin-top:12px}
@keyframes su{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:480px){.result-card .rvalue{font-size:1.1rem}}
    </style>
</head>
<body>
<div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div>
<div class="dot-grid" aria-hidden="true"></div>
<div class="container">
    <div class="page-header">
        <div class="pill"><span class="dot"></span><span class="text">Finans · Kredi</span></div>
        <h1><span class="brand">Kredi Yıllık Maliyet Oranı</span> Hesaplama</h1>
        <p class="subtitle">KKDF + BSMV vergileri dahil efektif maliyet hesabı</p>
    </div>

    <div class="card">
        <div class="card-title"><span class="ico">💰</span> Kredi Bilgileri</div>
        <form id="ymaForm">
            <div class="input-grid" style="margin-bottom:14px">
                <div class="input-group">
                    <label class="field" for="krediTur"><span class="ico">🏷️</span> Kredi Türü</label>
                    <div class="input-wrap"><select id="krediTur" required><option value="">Seçiniz</option><option value="bireysel">Bireysel İhtiyaç Kredisi</option><option value="ticari">Ticari İhtiyaç Kredisi</option><option value="konut">Konut Kredisi</option><option value="tasit">Taşıt Kredisi</option></select></div>
                </div>
                <div class="input-group">
                    <label class="field" for="krediTutar"><span class="ico">💵</span> Kredi Tutarı</label>
                    <div class="input-wrap"><input type="text" id="krediTutar" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="vade"><span class="ico">📅</span> Vade (Ay)</label>
                    <div class="input-wrap"><input type="text" inputmode="decimal" id="vade" placeholder="0"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="faizOrani"><span class="ico">📊</span> Aylık Faiz (%)</label>
                    <div class="input-wrap"><input type="text" inputmode="decimal" id="faizOrani" placeholder="0,00"></div>
                </div>
            </div>

            <div class="input-grid-3" style="margin-bottom:6px">
                <div class="input-group">
                    <label class="field" for="kkdfRate"><span class="ico">📋</span> KKDF Oranı (%)</label>
                    <div class="input-wrap"><input type="text" inputmode="decimal" id="kkdfRate" placeholder="15"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="bsmvRate"><span class="ico">📋</span> BSMV Oranı (%)</label>
                    <div class="input-wrap"><input type="text" inputmode="decimal" id="bsmvRate" placeholder="15"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="masrafTutar"><span class="ico">➕</span> Diğer Masraf</label>
                    <div class="input-wrap"><input type="text" id="masrafTutar" placeholder="0,00"></div>
                </div>
            </div>

            <button type="submit" class="calc-btn"><span>🧮</span><span>Hesapla</span></button>
            <button type="button" class="calc-btn-secondary" id="btnReset">🔄 Sıfırla</button>
        </form>
    </div>

    <div class="empty-state" id="emptyState"><div class="ic">💡</div><p class="t">Değerleri girin, sonuçlar burada görünsün</p><p class="s">Kredi bilgilerini doldurduktan sonra sonuçlar hesaplanır.</p></div>

    <div class="results hidden" id="results">
        <div class="headline"><div class="headline-label">Yıllık Maliyet Oranı (YMO)</div><div class="headline-value" id="ymoYillik">%</div><div class="headline-sub">Aylık: <span id="ymoAylik" style="font-weight:700;color:#8b5cf6"></span></div></div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Aylık Taksit</div><div class="rvalue" id="aylikTaksit">-</div></div>
            <div class="result-card"><div class="rlabel">Toplam Geri Ödeme</div><div class="rvalue" id="toplamGeriOdeme">-</div></div>
            <div class="result-card"><div class="rlabel">Toplam Faiz</div><div class="rvalue" id="toplamFaiz">-</div></div>
            <div class="result-card highlight"><div class="rlabel">Toplam Vergi</div><div class="rvalue" id="toplamVergi">-</div></div>
        </div>

        <button class="calc-btn-secondary" id="toggleTable">📋 Ödeme Planını Göster</button>
        <div id="tableContainer" style="display:none;margin-top:12px">
            <table>
                <thead><tr><th>No</th><th>Tarih</th><th>Taksit</th><th>Anapara</th><th>Faiz</th><th>KKDF</th><th>BSMV</th><th>Kalan</th></tr></thead>
                <tbody id="tableBody"></tbody>
                <tfoot id="tableFoot"></tfoot>
            </table>
        </div>
    </div>

    <div class="info-box" style="margin-top:4px">
        <strong>ℹ️ Açıklama:</strong> YMO, kredi faizi + KKDF + BSMV + diğer masrafların dahil edildiği <strong>efektif yıllık maliyet oranıdır</strong>. Hesaplama IRR (İç Verim Oranı) yöntemiyle yapılır.
    </div>
</div>

<script>
(function(){
    function parseTR(v){if(!v&&v!==0)return 0;return parseFloat(String(v).replace(/\\./g,'').replace(',','.'))||0;}
    function formatTRCurrency(num) {
        if (!num && num !== 0) return '-';
        return Math.abs(num).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL';
    }
    function formatTRPercent(num,decimals){
        return num.toLocaleString('tr-TR',{minimumFractionDigits:decimals||4,maximumFractionDigits:decimals||4})+'%';
    }
    function addMonthsToDate(date,months){
        var d=new Date(date);
        d.setMonth(d.getMonth()+months);
        return d.toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'});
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
    function setupPercentInput(id){
        var el=document.getElementById(id);
        if(!el)return;
        el.addEventListener('blur',function(){
            if(!this.value)return;
            var raw=this.value.replace(/\\./g,'').replace(',','.');
            var num=parseFloat(raw);
            if(isNaN(num))return;
            this.value=num.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
        });
        el.addEventListener('focus',function(){
            var raw=this.value.replace(/\\./g,'').replace(',','.');
            var num=parseFloat(raw);
            if(!isNaN(num))this.value=num;
        });
    }
    function calculatePaymentWithTaxes(principal,monthlyRate,months,kkdfRate,bsmvRate,tolerance){
        tolerance=tolerance||0.01;
        var low=principal/months;
        var high=principal*monthlyRate*(1+kkdfRate+bsmvRate)*1.5+principal/months;
        for(var iter=0;iter<200;iter++){
            var payment=(low+high)/2;
            var balance=principal;
            for(var t=0;t<months;t++){
                var interest=balance*monthlyRate;
                var taxes=interest*(kkdfRate+bsmvRate);
                var principalPortion=payment-interest-taxes;
                balance-=principalPortion;
                if(balance<0.01)break;
            }
            if(Math.abs(balance)<tolerance)return payment;
            if(balance>0)low=payment;
            else high=payment;
        }
        return (low+high)/2;
    }
    function generateAmortization(principal,monthlyRate,months,payment,kkdfRate,bsmvRate){
        var schedule=[];
        var balance=principal;
        var totalPrincipal=0,totalInterest=0,totalKKDF=0,totalBSMV=0;
        var date=new Date();
        for(var t=1;t<=months;t++){
            var interest=balance*monthlyRate;
            var kkdf=interest*kkdfRate;
            var bsmv=interest*bsmvRate;
            var principalPortion=payment-interest-kkdf-bsmv;
            if(t===months){
                principalPortion=balance;
                payment=principalPortion+interest+kkdf+bsmv;
            }
            balance-=principalPortion;
            if(balance<0)balance=0;
            totalPrincipal+=principalPortion;
            totalInterest+=interest;
            totalKKDF+=kkdf;
            totalBSMV+=bsmv;
            schedule.push({no:t,date:addMonthsToDate(date,t),payment:payment,principal:principalPortion,interest:interest,kkdf:kkdf,bsmv:bsmv,balance:balance});
        }
        return {schedule:schedule,totals:{totalPrincipal:totalPrincipal,totalInterest:totalInterest,totalKKDF:totalKKDF,totalBSMV:totalBSMV,totalPayment:payment*months}};
    }
    function calculateYMO(loanAmount,payment,months,upfrontFee,maxIter){
        upfrontFee=upfrontFee||0;
        maxIter=maxIter||100;
        var netAmount=loanAmount-upfrontFee;
        var r=0.05;
        for(var iter=0;iter<maxIter;iter++){
            var pv=0,dpv=0;
            for(var t=1;t<=months;t++){
                var factor=Math.pow(1+r,-t);
                pv+=payment*factor;
                dpv-=payment*t*factor/(1+r);
            }
            var f=pv-netAmount;
            if(Math.abs(f)<1e-8)return r;
            r=r-f/dpv;
            if(r<0)r=0.001;
            if(r>1)r=0.99;
        }
        return r;
    }
    var form=document.getElementById('ymaForm');
    document.querySelectorAll('input[inputmode="decimal"]').forEach(function(el){
        el.addEventListener('blur',function(){
            if(!this.value)return;
            var raw=this.value.replace(/\\./g,'').replace(',','.');
            var num=parseFloat(raw);
            if(isNaN(num))return;
            this.value=num.toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:0});
        });
        el.addEventListener('focus',function(){
            var raw=this.value.replace(/\\./g,'').replace(',','.');
            var num=parseFloat(raw);
            if(!isNaN(num))this.value=num;
        });
    });
    form.addEventListener('submit',function(e){
        e.preventDefault();
        var principal=parseTR(document.getElementById('krediTutar').value);
        var months=parseInt(parseTR(document.getElementById('vade').value));
        var monthlyRate=parseTR(document.getElementById('faizOrani').value)/100;
        var kkdfRate=parseTR(document.getElementById('kkdfRate').value)/100;
        var bsmvRate=parseTR(document.getElementById('bsmvRate').value)/100;
        var upfrontFee=parseTR(document.getElementById('masrafTutar').value);
        if(principal<=0||isNaN(principal)){alert('Geçerli kredi tutarı giriniz!');return;}
        if(months<1||months>480||isNaN(months)){alert('Vade 1-480 ay arası olmalıdır!');return;}
        if(monthlyRate<=0||monthlyRate>1||isNaN(monthlyRate)){alert('Geçerli faiz oranı giriniz!');return;}
        var payment=calculatePaymentWithTaxes(principal,monthlyRate,months,kkdfRate,bsmvRate);
        var result=generateAmortization(principal,monthlyRate,months,payment,kkdfRate,bsmvRate);
        var schedule=result.schedule;
        var totals=result.totals;
        var ymoMonthly=calculateYMO(principal,payment,months,upfrontFee);
        var ymoAnnual=(Math.pow(1+ymoMonthly,12)-1)*100;
        document.getElementById('aylikTaksit').textContent=formatTRCurrency(payment);
        document.getElementById('toplamGeriOdeme').textContent=formatTRCurrency(totals.totalPayment);
        document.getElementById('toplamFaiz').textContent=formatTRCurrency(totals.totalInterest);
        document.getElementById('toplamVergi').textContent=formatTRCurrency(totals.totalKKDF+totals.totalBSMV);
        document.getElementById('ymoAylik').textContent=formatTRPercent(ymoMonthly*100,4);
        document.getElementById('ymoYillik').textContent=formatTRPercent(ymoAnnual,4);
        var tbody=document.getElementById('tableBody');
        tbody.innerHTML=schedule.map(function(row){
            var f=function(n){return n.toLocaleString('tr-TR',{minimumFractionDigits:2});};
            return '<tr><td>'+row.no+'</td><td>'+row.date+'</td><td>'+f(row.payment)+'</td><td>'+f(row.principal)+'</td><td>'+f(row.interest)+'</td><td>'+f(row.kkdf)+'</td><td>'+f(row.bsmv)+'</td><td>'+f(row.balance)+'</td></tr>';
        }).join('');
        var tfoot=document.getElementById('tableFoot');
        var ff=function(n){return n.toLocaleString('tr-TR',{minimumFractionDigits:2});};
        tfoot.innerHTML='<tr><td colspan="2">TOPLAM:</td><td>'+ff(totals.totalPayment)+'</td><td>'+ff(totals.totalPrincipal)+'</td><td>'+ff(totals.totalInterest)+'</td><td>'+ff(totals.totalKKDF)+'</td><td>'+ff(totals.totalBSMV)+'</td><td>-</td></tr>';
        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
        document.getElementById('results').scrollIntoView({behavior:'smooth',block:'nearest'});
    });
    document.getElementById('btnReset').addEventListener('click',function(){
        document.getElementById('ymaForm').reset();
        document.getElementById('kkdfRate').value='15';
        document.getElementById('bsmvRate').value='15';
        document.getElementById('emptyState').classList.remove('hidden');
        document.getElementById('results').classList.add('hidden');
        document.getElementById('tableContainer').style.display='none';
        document.getElementById('krediTutar').focus();
    });
    document.getElementById('toggleTable').addEventListener('click',function(){
        var c=document.getElementById('tableContainer');
        c.style.display=c.style.display==='none'?'block':'none';
        this.textContent=c.style.display==='none'?'📋 Ödeme Planını Göster':'📋 Ödeme Planını Gizle';
    });
    document.getElementById('krediTur').addEventListener('change',function(e){
        var kkdf=document.getElementById('kkdfRate');
        var bsmv=document.getElementById('bsmvRate');
        if(e.target.value==='bireysel'){kkdf.value='15';bsmv.value='15';}
        else if(e.target.value==='ticari'){kkdf.value='0';bsmv.value='5';}
        else if(e.target.value==='konut'){kkdf.value='0';bsmv.value='5';}
        else{kkdf.value='15';bsmv.value='15';}
    });
    document.addEventListener('keypress',function(e){
        if(e.key==='Enter'&&(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')){
            var btn=form.querySelector('button[type="submit"]');
            if(btn)btn.click();
        }
    });
    setupCurrencyInput('krediTutar');
    setupCurrencyInput('masrafTutar');
    setupPercentInput('faizOrani');
    setupPercentInput('kkdfRate');
    setupPercentInput('bsmvRate');
    document.getElementById('kkdfRate').value='15';
    document.getElementById('bsmvRate').value='15';
})();
<\/script>
</body>
</html>`;

fs.writeFileSync('kredi-yillik-maliyet.html', html);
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
const CALC_ID = 'af060417-f7d3-45c6-be5b-99e115e4cdd7';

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
