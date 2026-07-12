import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kredi Kartı Taksitli Nakit Avans Hesaplama</title>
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
label.field small{font-weight:400;color:#94a3b8;font-size:.78rem}
.input-wrap{position:relative;display:flex;align-items:center}
input[type="text"],input[type="number"]{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:700;transition:all .25s;font-family:inherit;box-shadow:none;outline:none}
input[type="number"]{-moz-appearance:textfield}
input[type="number"]::-webkit-outer-spin-button,input[type="number"]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
input:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15);background:#fff}
input::placeholder{color:#94a3b8;font-weight:400}
input.hidden{display:none}
.rate-selector{display:flex;gap:8px;margin-bottom:10px}
.rate-opt{flex:1;padding:12px;border:1.5px solid rgba(167,139,250,.2);border-radius:12px;background:rgba(255,255,255,.6);text-align:center;font-weight:600;font-size:.88rem;color:#475569;cursor:pointer;transition:all .25s;font-family:inherit}
.rate-opt:hover{border-color:rgba(139,92,246,.4)}
.rate-opt.active{background:linear-gradient(135deg,#8b5cf6,#d946ef);color:#fff;border-color:transparent;box-shadow:0 4px 12px rgba(139,92,246,.25)}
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
.result-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}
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
        <h1><span class="brand">Taksitli Nakit Avans</span> Hesaplama</h1>
        <p class="subtitle">BSMV ve KKDF vergileri dahil toplam maliyet hesaplaması</p>
    </div>

    <div class="card">
        <div class="card-title"><span class="ico">💳</span> Avans Bilgileri</div>
        <form id="calcForm">
            <div class="input-grid">
                <div class="input-group">
                    <label class="field" for="amount"><span class="ico">💰</span> Avans Tutarı</label>
                    <div class="input-wrap"><input type="text" id="amount" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="term"><span class="ico">📅</span> Vade (Ay)</label>
                    <div class="input-wrap"><input type="number" id="term" placeholder="0" min="1" max="12"></div>
                </div>
            </div>
            <div class="input-group full">
                <label class="field"><span class="ico">📊</span> Aylık Faiz Oranı</label>
                <div class="rate-selector">
                    <div class="rate-opt active" data-value="4.25">Güncel %4,25</div>
                    <div class="rate-opt" data-value="custom">Diğer</div>
                </div>
                <div class="input-wrap"><input type="text" id="customRate" placeholder="%0,00" class="hidden"></div>
                <div style="margin-top:10px;padding:10px 14px;background:rgba(139,92,246,.04);border:1px dashed rgba(139,92,246,.25);border-radius:10px;color:#6d28d9;font-size:.85rem;font-weight:600;text-align:center">
                    Efektif Aylık Maliyet: <span id="effectivePreview">%5,5250</span>
                    <small style="display:block;color:#64748b;font-weight:400;margin-top:2px">(Baz faiz + %15 BSMV + %15 KKDF dahil)</small>
                </div>
            </div>
            <div class="btn-row">
                <button type="submit" class="calc-btn"><span>🧮</span><span>Hesapla</span></button>
                <button type="button" class="calc-btn-secondary" id="btnReset">🔄 Sıfırla</button>
            </div>
        </form>
    </div>

    <div class="empty-state" id="emptyState"><div class="ic">💡</div><p class="t">Değerleri girin, sonuçlar burada görünsün</p><p class="s">Avans tutarı ve vadeyi girdikten sonra hesapla butonuna basın.</p></div>

    <div class="results hidden" id="results">
        <div class="headline"><div class="headline-label">Aylık Taksit Tutarı</div><div class="headline-value" id="resMonthlyPayment">-</div><div class="headline-sub">Toplam: <span id="resTotalPayment" style="font-weight:700;color:#8b5cf6">-</span></div></div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Avans Tutarı</div><div class="rvalue" id="resAmount">-</div></div>
            <div class="result-card highlight"><div class="rlabel">Efektif Aylık Maliyet</div><div class="rvalue" id="resEffectiveRate">-</div></div>
            <div class="result-card"><div class="rlabel">Yıllık Maliyet</div><div class="rvalue" id="resAnnualRate">-</div></div>
            <div class="result-card"><div class="rlabel">Taksit Sayısı</div><div class="rvalue" id="resTerm">-</div></div>
        </div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Toplam Faiz</div><div class="rvalue" id="resTotalInterest">-</div></div>
            <div class="result-card"><div class="rlabel">BSMV (%15)</div><div class="rvalue" id="resBsmv">-</div></div>
            <div class="result-card"><div class="rlabel">KKDF (%15)</div><div class="rvalue" id="resKkdf">-</div></div>
            <div class="result-card highlight"><div class="rlabel">Toplam Maliyet</div><div class="rvalue" id="resTotalCost">-</div></div>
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
        <strong>ℹ️ Bilgi:</strong> Hesaplama, vergilerin (BSMV+KKDF) faiz maliyetine dahil edildiği efektif faiz yöntemiyle yapılmıştır. Yıllık maliyet oranı, efektif aylık oranın bileşik faizle yıllık değere dönüştürülmesiyle hesaplanır. Gerçek ödeme tutarları hesap kesim tarihine göre farklılık gösterebilir.
    </div>
</div>

<script>
(function(){
    function formatTL(num){
        if(!num&&num!==0)return'-';
        return num.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL';
    }
    function formatPct(num,dec){
        if(!num&&num!==0)return'-';
        return num.toLocaleString('tr-TR',{minimumFractionDigits:dec||4,maximumFractionDigits:dec||4})+'%';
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
    setupCurrencyInput('amount');
    setupCurrencyInput('customRate');

    var baseRate=4.25;
    var rateOpts=document.querySelectorAll('.rate-opt');
    rateOpts.forEach(function(el){
        el.addEventListener('click',function(){
            rateOpts.forEach(function(o){o.classList.remove('active');});
            this.classList.add('active');
            var val=this.getAttribute('data-value');
            var cust=document.getElementById('customRate');
            if(val==='custom'){
                cust.classList.remove('hidden');
                baseRate=parseTL(cust.value)||0;
            }else{
                cust.classList.add('hidden');
                baseRate=parseFloat(val);
            }
            updatePreview();
        });
    });
    document.getElementById('customRate').addEventListener('input',function(){
        if(this.classList.contains('hidden'))return;
        baseRate=parseTL(this.value)||0;
        updatePreview();
    });
    function updatePreview(){
        var eff=baseRate*1.30;
        document.getElementById('effectivePreview').textContent=eff.toLocaleString('tr-TR',{minimumFractionDigits:4,maximumFractionDigits:4})+'%';
    }

    var form=document.getElementById('calcForm');
    form.addEventListener('submit',function(e){
        e.preventDefault();
        var amount=parseTL(document.getElementById('amount').value);
        var term=parseInt(document.getElementById('term').value);
        if(amount<=0||isNaN(amount)){alert('Geçerli avans tutarı giriniz!');return;}
        if(!term||term<1||term>12||isNaN(term)){alert('Vade 1-12 ay arası olmalıdır!');return;}
        if(baseRate<=0||isNaN(baseRate)){alert('Geçerli faiz oranı giriniz!');return;}
        var effRate=baseRate*1.30;
        var r=effRate/100;
        var annualRate=(Math.pow(1+r,12)-1)*100;
        var mp=amount*r*Math.pow(1+r,term)/(Math.pow(1+r,term)-1);
        var remaining=amount,totalInt=0,totalBsmv=0,totalKkdf=0;
        var rows=[];
        var d=new Date();
        for(var m=1;m<=term;m++){
            var interest=remaining*(baseRate/100);
            var bsmv=interest*0.15;
            var kkdf=interest*0.15;
            var principal=mp-interest-bsmv-kkdf;
            if(m===term){principal=remaining;mp=principal+interest+bsmv+kkdf;}
            remaining-=principal;
            if(remaining<0)remaining=0;
            totalInt+=interest;totalBsmv+=bsmv;totalKkdf+=kkdf;
            var pd=new Date(d);pd.setMonth(pd.getMonth()+m);
            rows.push({no:m,date:pd.toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'}),payment:mp,principal:principal,interest:interest,bsmv:bsmv,kkdf:kkdf,balance:remaining});
        }
        var totalPay=mp*term;
        document.getElementById('resAmount').textContent=formatTL(amount);
        document.getElementById('resEffectiveRate').textContent=formatPct(effRate,4);
        document.getElementById('resAnnualRate').textContent=formatPct(annualRate,4);
        document.getElementById('resTerm').textContent=term+' ay';
        document.getElementById('resMonthlyPayment').textContent=formatTL(mp);
        document.getElementById('resTotalPayment').textContent=formatTL(totalPay);
        document.getElementById('resTotalInterest').textContent=formatTL(totalInt);
        document.getElementById('resBsmv').textContent=formatTL(totalBsmv);
        document.getElementById('resKkdf').textContent=formatTL(totalKkdf);
        document.getElementById('resTotalCost').textContent=formatTL(totalPay);
        var tb=document.getElementById('tableBody');
        tb.innerHTML=rows.map(function(r){
            var f=function(n){return n.toLocaleString('tr-TR',{minimumFractionDigits:2});};
            return '<tr><td>'+r.no+'</td><td>'+r.date+'</td><td>'+f(r.payment)+'</td><td>'+f(r.principal)+'</td><td>'+f(r.interest)+'</td><td>'+f(r.kkdf)+'</td><td>'+f(r.bsmv)+'</td><td>'+f(r.balance)+'</td></tr>';
        }).join('');
        var tf=document.getElementById('tableFoot');
        var ff=function(n){return n.toLocaleString('tr-TR',{minimumFractionDigits:2});};
        tf.innerHTML='<tr><td colspan="2">TOPLAM:</td><td>'+ff(totalPay)+'</td><td>'+ff(amount)+'</td><td>'+ff(totalInt)+'</td><td>'+ff(totalKkdf)+'</td><td>'+ff(totalBsmv)+'</td><td>-</td></tr>';
        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
        document.getElementById('results').scrollIntoView({behavior:'smooth',block:'nearest'});
    });
    document.getElementById('btnReset').addEventListener('click',function(){
        document.getElementById('calcForm').reset();
        document.getElementById('customRate').value='';
        document.getElementById('customRate').classList.add('hidden');
        rateOpts.forEach(function(o){o.classList.remove('active');});
        document.querySelector('.rate-opt[data-value="4.25"]').classList.add('active');
        baseRate=4.25;updatePreview();
        document.getElementById('emptyState').classList.remove('hidden');
        document.getElementById('results').classList.add('hidden');
        document.getElementById('tableContainer').style.display='none';
        document.getElementById('amount').focus();
    });
    document.getElementById('toggleTable').addEventListener('click',function(){
        var c=document.getElementById('tableContainer');
        c.style.display=c.style.display==='none'?'block':'none';
        this.textContent=c.style.display==='none'?'📋 Ödeme Planını Göster':'📋 Ödeme Planını Gizle';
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

fs.writeFileSync('nakit-avans.html', html);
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
const CALC_ID = '2c5f7e94-ef59-4a6e-99c3-0de10ccfff55';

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
