import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kredi Hesaplama Aracı - 2026 Güncel</title>
    <script src="https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/jspdf-autotable@3.5.31/dist/jspdf.plugin.autotable.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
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
.loan-selector{display:flex;gap:8px;margin-bottom:20px}
.loan-opt{flex:1;padding:12px;border:1.5px solid rgba(167,139,250,.2);border-radius:12px;background:rgba(255,255,255,.6);text-align:center;font-weight:600;font-size:.85rem;color:#475569;cursor:pointer;transition:all .25s;font-family:inherit}
.loan-opt:hover{border-color:rgba(139,92,246,.4)}
.loan-opt.active{background:linear-gradient(135deg,#8b5cf6,#d946ef);color:#fff;border-color:transparent;box-shadow:0 4px 12px rgba(139,92,246,.25)}
.input-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:14px}
@media(max-width:600px){.input-grid{grid-template-columns:1fr}}
.input-group{background:rgba(255,255,255,.6);padding:14px 16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.15);transition:all .3s}
.input-group:hover{border-color:rgba(167,139,250,.35)}
.input-group:focus-within{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.12)}
.input-group.full{grid-column:1/-1}
label.field{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#475569;font-size:.85rem;font-weight:600}
label.field .ico{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:linear-gradient(135deg,rgba(139,92,246,.12),rgba(217,70,239,.12));font-size:.95rem;flex-shrink:0}
.input-wrap{position:relative;display:flex;align-items:center}
input[type="text"],input[type="number"]{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:700;transition:all .25s;font-family:inherit;box-shadow:none;outline:none}
input[type="number"]{-moz-appearance:textfield}
input[type="number"]::-webkit-outer-spin-button,input[type="number"]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
input:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15);background:#fff}
input::placeholder{color:#94a3b8;font-weight:400}
.tax-info{background:rgba(139,92,246,.04);border:1px dashed rgba(139,92,246,.25);border-radius:10px;padding:10px 14px;color:#6d28d9;font-size:.82rem;font-weight:600;margin-bottom:14px;line-height:1.5}
.tax-info small{font-weight:400;color:#64748b}
.sub-card{padding:14px 16px;background:rgba(255,255,255,.6);border:1.5px solid rgba(167,139,250,.15);border-radius:14px;margin-bottom:14px}
.sub-card-title{font-size:.85rem;font-weight:700;color:#1e293b;margin-bottom:12px;display:flex;align-items:center;gap:8px}
.btn-row{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:6px}
.calc-btn{padding:16px;background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);background-size:200% 200%;color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700;cursor:pointer;transition:all .3s;box-shadow:0 10px 28px rgba(139,92,246,.35);display:flex;align-items:center;justify-content:center;gap:10px;letter-spacing:.2px;font-family:inherit;animation:gs 6s ease infinite}
.calc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(139,92,246,.5)}
.calc-btn:active{transform:translateY(0)}
.calc-btn-secondary{padding:16px;background:rgba(255,255,255,.7);color:#475569;border:1.5px solid rgba(167,139,250,.2);border-radius:14px;font-size:1rem;font-weight:600;cursor:pointer;transition:all .25s;font-family:inherit}
.calc-btn-secondary:hover{background:#fff;color:#1e293b;border-color:rgba(139,92,246,.4)}
.export-row{display:flex;gap:10px;margin-top:12px}
.export-btn{flex:1;padding:12px;background:rgba(255,255,255,.7);color:#475569;border:1.5px solid rgba(167,139,250,.2);border-radius:12px;font-size:.85rem;font-weight:600;cursor:pointer;transition:all .25s;font-family:inherit;text-align:center}
.export-btn:hover{background:#fff;color:#1e293b;border-color:rgba(139,92,246,.4)}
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
.bank-row{display:flex;gap:8px;margin-bottom:8px}
.bank-row input{flex:1;padding:10px 12px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:.9rem;font-weight:600;font-family:inherit;outline:none}
.bank-row input:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15)}
.bank-row .del-btn{width:36px;height:36px;border:none;border-radius:10px;background:rgba(239,68,68,.1);color:#dc2626;font-size:1rem;cursor:pointer;transition:all .2s;flex-shrink:0}
.bank-row .del-btn:hover{background:rgba(239,68,68,.2)}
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
        <div class="pill"><span class="dot"></span><span class="text">Finans · Kredi</span></div>
        <h1><span class="brand">Gelişmiş Kredi</span> Hesaplama (2026)</h1>
        <p class="subtitle">İhtiyaç, taşıt, konut ve ticari krediler için detaylı hesaplama</p>
    </div>

    <div class="card">
        <div class="card-title"><span class="ico">🏦</span> Kredi Bilgileri</div>
        <form id="loanForm">
            <div class="loan-selector">
                <div class="loan-opt active" data-type="ihtiyac">İhtiyaç</div>
                <div class="loan-opt" data-type="tasit">Taşıt</div>
                <div class="loan-opt" data-type="konut">Konut</div>
                <div class="loan-opt" data-type="ticari">Ticari</div>
            </div>
            <div class="tax-info" id="taxInfo"></div>

            <div class="input-grid">
                <div class="input-group full">
                    <label class="field" for="amount"><span class="ico">💰</span> Kredi Tutarı</label>
                    <div class="input-wrap"><input type="text" id="amount" placeholder="0,00"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="rate"><span class="ico">📊</span> Aylık Faiz (%)</label>
                    <div class="input-wrap"><input type="number" id="rate" placeholder="0" min="0.01" step="0.01"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="months"><span class="ico">📅</span> Vade (Ay)</label>
                    <div class="input-wrap"><input type="number" id="months" placeholder="0" min="1" max="120" step="1"></div>
                </div>
            </div>

            <div class="sub-card">
                <div class="sub-card-title">📋 Ek Maliyetler</div>
                <div class="input-grid">
                    <div class="input-group">
                        <label class="field" for="dosyaUcreti">Dosya Masrafı</label>
                        <div class="input-wrap"><input type="number" id="dosyaUcreti" placeholder="0" min="0" step="1"></div>
                    </div>
                    <div class="input-group">
                        <label class="field" for="hayatUcreti">Hayat Sigortası</label>
                        <div class="input-wrap"><input type="number" id="hayatUcreti" placeholder="0" min="0" step="1"></div>
                    </div>
                    <div class="input-group">
                        <label class="field" for="daskUcreti">DASK</label>
                        <div class="input-wrap"><input type="number" id="daskUcreti" placeholder="0" min="0" step="1"></div>
                    </div>
                </div>
            </div>

            <div class="btn-row">
                <button type="submit" class="calc-btn"><span>🧮</span><span>Hesapla</span></button>
                <button type="button" class="calc-btn-secondary" id="btnReset">🔄 Sıfırla</button>
            </div>
        </form>
    </div>

    <div class="empty-state" id="emptyState"><div class="ic">💡</div><p class="t">Değerleri girin, sonuçlar burada görünsün</p><p class="s">Kredi tutarı, faiz oranı ve vadeyi girdikten sonra hesapla butonuna basın.</p></div>

    <div class="results hidden" id="results">
        <div class="headline"><div class="headline-label">Aylık Taksit</div><div class="headline-value" id="resMonthlyPayment">-</div><div class="headline-sub">Toplam Maliyet: <span id="resTotalCost" style="font-weight:700;color:#8b5cf6">-</span></div></div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">Kredi Tutarı</div><div class="rvalue" id="resAmount">-</div></div>
            <div class="result-card"><div class="rlabel">Toplam Ödeme</div><div class="rvalue" id="resTotalPayment">-</div></div>
            <div class="result-card"><div class="rlabel">Toplam Faiz</div><div class="rvalue" id="resTotalInterest">-</div></div>
            <div class="result-card"><div class="rlabel">Vade</div><div class="rvalue" id="resTerm">-</div></div>
        </div>
        <div class="result-grid">
            <div class="result-card"><div class="rlabel">KKDF</div><div class="rvalue" id="resKKDF">-</div></div>
            <div class="result-card"><div class="rlabel">BSMV</div><div class="rvalue" id="resBSMV">-</div></div>
            <div class="result-card highlight"><div class="rlabel">Dosya Masrafı</div><div class="rvalue" id="resDosya">-</div></div>
            <div class="result-card highlight"><div class="rlabel">Sigorta+DASK</div><div class="rvalue" id="resInsurance">-</div></div>
        </div>

        <div class="sub-card" id="earlySection">
            <div class="sub-card-title">🎯 Erken Ödeme Simülasyonu</div>
            <div class="input-grid">
                <div class="input-group">
                    <label class="field" for="earlyMonth">Kaçıncı Ay?</label>
                    <div class="input-wrap"><input type="number" id="earlyMonth" placeholder="0" min="1"></div>
                </div>
                <div class="input-group">
                    <label class="field" for="earlyAmount">Tutar (₺)</label>
                    <div class="input-wrap"><input type="number" id="earlyAmount" placeholder="0" min="1000" step="1000"></div>
                </div>
            </div>
            <button type="button" class="calc-btn-secondary" id="btnEarlyPay" style="width:100%">Erken Ödemeyi Hesapla</button>
            <div id="earlyResult" style="display:none;margin-top:12px">
                <div class="result-grid">
                    <div class="result-card highlight"><div class="rlabel">Tasarruf</div><div class="rvalue" id="resSaved">-</div></div>
                    <div class="result-card"><div class="rlabel">Yeni Bitiş</div><div class="rvalue" id="resNewEnd">-</div></div>
                    <div class="result-card"><div class="rlabel">Kalan Vade</div><div class="rvalue" id="resRemMonths">-</div></div>
                </div>
            </div>
        </div>

        <div class="export-row">
            <button type="button" class="export-btn" id="btnPDF">📄 PDF</button>
            <button type="button" class="export-btn" id="btnExcel">📊 Excel</button>
            <button type="button" class="export-btn" id="btnCSV">📋 CSV</button>
        </div>

        <button class="calc-btn-secondary" id="toggleTable" style="width:100%;margin-top:12px">📅 Ödeme Planını Göster</button>
        <div id="tableContainer" style="display:none;margin-top:12px">
            <table><thead><tr><th>Ay</th><th>Taksit</th><th>Anapara</th><th>Faiz</th><th>KKDF</th><th>BSMV</th><th>Kalan</th></tr></thead><tbody id="tableBody"></tbody></table>
        </div>

        <button class="calc-btn-secondary" id="toggleBank" style="width:100%;margin-top:12px">🏦 Banka Karşılaştırması</button>
        <div id="bankSection" style="display:none;margin-top:12px">
            <div id="bankInputs"></div>
            <button type="button" class="calc-btn-secondary" id="addBank" style="width:100%;margin-bottom:8px">+ Banka Ekle</button>
            <button type="button" class="calc-btn" id="btnBankComp" style="width:100%">Karşılaştır</button>
            <div id="bankResult" style="margin-top:12px"></div>
        </div>
    </div>

    <div class="info-box" style="margin-top:4px">
        <strong>⚠️ Bilgi:</strong> Hesaplama banka yöntemi ile yapılır. 2026 vergileri: İhtiyaç/Taşıt: %15 KKDF+%15 BSMV | Konut: Muaf | Ticari: %0 KKDF+%5 BSMV. Faiz+vergiler taksitten düşülür, kalan anaparadan kesilir.
    </div>
</div>

<script>
(function(){
    var taxRules={ihtiyac:{kkdf:15,bsmv:15,label:'İhtiyaç'},tasit:{kkdf:15,bsmv:15,label:'Taşıt'},konut:{kkdf:0,bsmv:0,label:'Konut'},ticari:{kkdf:0,bsmv:5,label:'Ticari'}};
    var current={},activeType='ihtiyac';

    function formatTL(num){if(!num&&num!==0)return'-';return num.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2})+' TL';}
    function fixTurkish(s){return s.replace(/İ/g,'I').replace(/ı/g,'i').replace(/ş/g,'s').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ö/g,'o').replace(/ç/g,'c').replace(/Ş/g,'S').replace(/Ğ/g,'G').replace(/Ü/g,'U').replace(/Ö/g,'O').replace(/Ç/g,'C');}
    function parseTL(str){if(!str)return 0;return parseFloat(str.replace(/\\./g,'').replace(',','.'))||0;}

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
    setupCurrencyInput('amount');

    var loanOpts=document.querySelectorAll('.loan-opt');
    loanOpts.forEach(function(el){
        el.addEventListener('click',function(){
            loanOpts.forEach(function(o){o.classList.remove('active');});
            this.classList.add('active');
            activeType=this.getAttribute('data-type');
            updateTaxInfo();
        });
    });
    function updateTaxInfo(){
        var r=taxRules[activeType];
        document.getElementById('taxInfo').innerHTML='<strong>Uygulanan Vergiler ('+r.label+'):</strong><br>KKDF: %'+r.kkdf+' | BSMV: %'+r.bsmv+' (Faiz üzerinden)'+(activeType==='konut'?'<br><small>📌 Konut kredileri vergiden muaftır.</small>':'');
    }
    updateTaxInfo();

    var form=document.getElementById('loanForm');
    form.addEventListener('submit',function(e){
        e.preventDefault();
        var amount=parseTL(document.getElementById('amount').value);
        var rate=parseFloat(document.getElementById('rate').value);
        var months=parseInt(document.getElementById('months').value);
        var dUc=parseFloat(document.getElementById('dosyaUcreti').value)||0;
        var hUc=parseFloat(document.getElementById('hayatUcreti').value)||0;
        var daUc=parseFloat(document.getElementById('daskUcreti').value)||0;
        if(amount<=0||isNaN(amount)){alert('Geçerli kredi tutarı giriniz!');return;}
        if(isNaN(rate)||rate<=0){alert('Geçerli faiz oranı giriniz!');return;}
        if(isNaN(months)||months<=0){alert('Geçerli vade giriniz!');return;}
        var r=taxRules[activeType];
        var nr=rate/100;
        var er=nr;
        if(activeType!=='konut')er=nr*(1+r.kkdf/100+r.bsmv/100);
        var mp=(amount*er*Math.pow(1+er,months))/(Math.pow(1+er,months)-1);
        var ti=0,tk=0,tb=0,rem=amount,sched=[];
        for(var i=1;i<=months;i++){
            var ip=rem*nr,kk=ip*r.kkdf/100,bs=ip*r.bsmv/100;
            var pp=mp-ip-kk-bs;
            if(i===months){pp=rem;rem=0;}else rem-=pp;
            if(rem<0.01)rem=0;
            ti+=ip;tk+=kk;tb+=bs;
            sched.push({m:i,p:mp,pr:pp,in:ip,kk:kk,bs:bs,rm:rem});
        }
        var tp=mp*months,tc=tp+dUc+hUc+daUc;
        current={amount,rate,months,dUc,hUc,daUc,mp,tp,ti,tk,tb,tc,sched,type:activeType,r};
        document.getElementById('resAmount').textContent=formatTL(amount);
        document.getElementById('resTotalPayment').textContent=formatTL(tp);
        document.getElementById('resTotalInterest').textContent=formatTL(ti);
        document.getElementById('resTerm').textContent=months+' ay';
        document.getElementById('resMonthlyPayment').textContent=formatTL(mp);
        document.getElementById('resTotalCost').textContent=formatTL(tc);
        document.getElementById('resKKDF').textContent=formatTL(tk);
        document.getElementById('resBSMV').textContent=formatTL(tb);
        document.getElementById('resDosya').textContent=formatTL(dUc);
        document.getElementById('resInsurance').textContent=formatTL(hUc+daUc);
        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
        document.getElementById('results').scrollIntoView({behavior:'smooth',block:'nearest'});
    });

    document.getElementById('btnReset').addEventListener('click',function(){
        document.getElementById('loanForm').reset();
        document.getElementById('emptyState').classList.remove('hidden');
        document.getElementById('results').classList.add('hidden');
        document.getElementById('tableContainer').style.display='none';
        document.getElementById('bankSection').style.display='none';
        document.getElementById('earlyResult').style.display='none';
        document.getElementById('amount').focus();
    });

    document.getElementById('btnEarlyPay').addEventListener('click',function(){
        var em=parseInt(document.getElementById('earlyMonth').value);
        var ea=parseFloat(document.getElementById('earlyAmount').value);
        if(!em||!ea||em<=0||ea<=0){alert('Geçerli değer giriniz!');return;}
        if(em>=current.months){alert('Erken ödeme ayı vadeden küçük olmalıdır!');return;}
        var c=current,nr=c.rate/100,rem=c.amount,to=0,tn=0,month=0,eaApplied=false;
        while(rem>0.01&&month<c.months*2){
            month++;
            var ip=rem*nr,kk=ip*c.r.kkdf/100,bs=ip*c.r.bsmv/100;
            var pp=c.mp-ip-kk-bs;
            if(!eaApplied&&month>=em){
                if(rem<=ea){rem=0;eaApplied=true;break;}
                else{rem-=ea;eaApplied=true;}
            }
            if(month<=c.months)to+=ip;
            if(eaApplied||month>c.months)tn+=ip;
            if(month===c.months&&!eaApplied){pp=rem;rem=0;}else rem-=pp;
            if(rem<0.01)rem=0;
        }
        var si=to-tn,st=si*(c.r.kkdf+c.r.bsmv)/100;
        document.getElementById('resSaved').textContent=formatTL(si+st);
        document.getElementById('resNewEnd').textContent=month+' ay';
        document.getElementById('resRemMonths').textContent=Math.max(0,c.months-month)+' ay erken';
        document.getElementById('earlyResult').style.display='block';
    });

    document.getElementById('toggleTable').addEventListener('click',function(){
        var c=document.getElementById('tableContainer');
        if(c.style.display==='none'){
            var tb=document.getElementById('tableBody');
            tb.innerHTML=current.sched.map(function(r){
                return '<tr><td>'+r.m+'</td><td>'+formatTL(r.p)+'</td><td>'+formatTL(r.pr)+'</td><td>'+formatTL(r.in)+'</td><td>'+formatTL(r.kk)+'</td><td>'+formatTL(r.bs)+'</td><td>'+formatTL(r.rm)+'</td></tr>';
            }).join('');
            c.style.display='block';this.textContent='📅 Ödeme Planını Gizle';
        }else{c.style.display='none';this.textContent='📅 Ödeme Planını Göster';}
    });

    document.getElementById('toggleBank').addEventListener('click',function(){
        var bs=document.getElementById('bankSection');
        if(bs.style.display==='none'){
            bs.style.display='block';this.textContent='🏦 Banka Karşılaştırmasını Gizle';
            if(!document.getElementById('bankInputs').children.length){addBankRow('Banka A',2.50);addBankRow('Banka B',3.00);addBankRow('Banka C',3.25);}
        }else{bs.style.display='none';this.textContent='🏦 Banka Karşılaştırması';}
    });

    function addBankRow(name,rate){
        var c=document.getElementById('bankInputs');
        var r=document.createElement('div');r.className='bank-row';
        r.innerHTML='<input type="text" placeholder="Banka Adı" class="bn" value="'+(name||'')+'"><input type="number" placeholder="Faiz %" class="br" value="'+(rate||'')+'" step="0.01" min="0.01"><button type="button" class="del-btn">✕</button>';
        r.querySelector('.del-btn').addEventListener('click',function(){r.remove();});
        c.appendChild(r);
    }
    document.getElementById('addBank').addEventListener('click',function(){addBankRow('',0);});

    document.getElementById('btnBankComp').addEventListener('click',function(){
        var rows=document.querySelectorAll('#bankInputs .bank-row'),banks=[];
        rows.forEach(function(r){
            var n=r.querySelector('.bn').value.trim(),rt=parseFloat(r.querySelector('.br').value);
            if(n&&rt>0)banks.push({n,rt});
        });
        if(!banks.length){alert('En az bir banka ekleyin!');return;}
        var c=current;
        var cerr=c.rate/100;if(c.type!=='konut')cerr=cerr*(1+c.r.kkdf/100+c.r.bsmv/100);
        var bcost=(c.amount*cerr*Math.pow(1+cerr,c.months))/(Math.pow(1+cerr,c.months)-1)*c.months;
        var bestCost=Infinity,bestBank='';
        var html='<table><thead><tr><th>Banka</th><th>Aylık Faiz</th><th>Taksit</th><th>Top. Faiz</th><th>Top. Maliyet</th><th>Fark</th></tr></thead><tbody>';
        banks.forEach(function(b){
            var mr=b.rt/100;if(c.type!=='konut')mr=mr*(1+c.r.kkdf/100+c.r.bsmv/100);
            var mp=(c.amount*mr*Math.pow(1+mr,c.months))/(Math.pow(1+mr,c.months)-1);
            var tp=mp*c.months,ti=tp-c.amount,tc=tp;
            if(tc<bestCost){bestCost=tc;bestBank=b.n;}
            var diff=tc-bcost,cls=diff<0?'style="color:#059669;font-weight:600"':diff>0?'style="color:#dc2626"':'',txt=diff<0?formatTL(Math.abs(diff))+' ucuz':diff>0?formatTL(diff)+' pahalı':'Aynı';
            html+='<tr'+(b.n===bestBank?' style="background:rgba(139,92,246,.08)"':'')+'><td>'+b.n+'</td><td>%'+b.rt.toFixed(2)+'</td><td>'+formatTL(mp)+'</td><td>'+formatTL(ti)+'</td><td>'+formatTL(tc)+'</td><td '+cls+'>'+txt+'</td></tr>';
        });
        html+='</tbody></table>';
        document.getElementById('bankResult').innerHTML=html;
    });

    document.getElementById('btnPDF').addEventListener('click',function(){
        try{
            if(!window.jspdf||!window.jspdf.jsPDF){alert('PDF kütüphanesi yüklenemedi!');return;}
            var {jsPDF}=window.jspdf,doc=new jsPDF(),c=current;
            doc.setFontSize(16);doc.setTextColor(0,86,179);doc.text(fixTurkish('Kredi Raporu ('+fixTurkish(c.r.label)+')'),14,20);
            doc.setFontSize(10);doc.setTextColor(100,100,100);doc.text(fixTurkish('Tarih: '+new Date().toLocaleDateString('tr-TR')),14,28);
            doc.autoTable({startY:35,head:[[fixTurkish('Kalem'),fixTurkish('Tutar / Oran')]],body:[[fixTurkish('Kredi Tutari'),formatTL(c.amount)],[fixTurkish('Aylik Faiz'),'%'+c.rate.toFixed(2)],[fixTurkish('Vade'),c.months+' ay'],[fixTurkish('Aylik Taksit'),formatTL(c.mp)],[fixTurkish('Toplam Odeme'),formatTL(c.tp)],[fixTurkish('Toplam Faiz'),formatTL(c.ti)],[fixTurkish('KKDF'),formatTL(c.tk)],[fixTurkish('BSMV'),formatTL(c.tb)],[fixTurkish('Dosya Masrafi'),formatTL(c.dUc)],[fixTurkish('Sigorta+DASK'),formatTL(c.hUc+c.daUc)],[fixTurkish('TOPLAM MALIYET'),formatTL(c.tc)]],theme:'striped',headStyles:{fillColor:[0,86,179]},margin:{left:14,right:14}});
            doc.autoTable({startY:doc.lastAutoTable.finalY+10,head:[[fixTurkish('Ay'),fixTurkish('Taksit'),fixTurkish('Ana Para'),fixTurkish('Faiz'),fixTurkish('KKDF'),fixTurkish('BSMV'),fixTurkish('Kalan')]],body:c.sched.map(function(r){return[r.m,formatTL(r.p),formatTL(r.pr),formatTL(r.in),formatTL(r.kk),formatTL(r.bs),formatTL(r.rm)];}),theme:'grid',headStyles:{fillColor:[0,86,179],fontSize:9},bodyStyles:{fontSize:8},margin:{left:14,right:14}});
            doc.save('kredi-raporu-'+Date.now()+'.pdf');
        }catch(e){alert('PDF hatasi: '+e.message);}
    });
    document.getElementById('btnExcel').addEventListener('click',function(){
        try{
            if(typeof XLSX==='undefined'){alert('Excel kütüphanesi yüklenemedi!');return;}
            var c=current,wb=XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['Kredi Raporu'],['Tur',fixTurkish(c.r.label)],['Tutar',formatTL(c.amount)],['Faiz','%'+c.rate],['Vade',c.months+' ay'],['Aylik Taksit',formatTL(c.mp)],['Toplam Odeme',formatTL(c.tp)],['Toplam Faiz',formatTL(c.ti)],['KKDF',formatTL(c.tk)],['BSMV',formatTL(c.tb)],['Dosya',formatTL(c.dUc)],['Sigorta+DASK',formatTL(c.hUc+c.daUc)],['TOPLAM MALIYET',formatTL(c.tc)]]),'Ozet');
            XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(c.sched.map(function(r){return{Ay:r.m,Taksit:r.p,'Ana Para':r.pr,Faiz:r.in,KKDF:r.kk,BSMV:r.bs,'Kalan':r.rm};})),'Odeme Plani');
            XLSX.writeFile(wb,'kredi-hesaplama.xlsx');
        }catch(e){alert('Excel hatasi: '+e.message);}
    });
    document.getElementById('btnCSV').addEventListener('click',function(){
        try{
            var c=current;
            var csv='--- KREDI RAPORU ---\\n';
            csv+=fixTurkish(c.r.label)+','+formatTL(c.amount)+'\\n';
            csv+='Aylik Faiz,%'+c.rate.toFixed(2)+'\\n';
            csv+='Vade,'+c.months+' ay\\n';
            csv+='Aylik Taksit,'+formatTL(c.mp)+'\\n';
            csv+='Toplam Odeme,'+formatTL(c.tp)+'\\n';
            csv+='Toplam Faiz,'+formatTL(c.ti)+'\\n';
            csv+='KKDF,'+formatTL(c.tk)+'\\n';
            csv+='BSMV,'+formatTL(c.tb)+'\\n';
            csv+='Dosya Masrafi,'+formatTL(c.dUc)+'\\n';
            csv+='Sigorta+DASK,'+formatTL(c.hUc+c.daUc)+'\\n';
            csv+='TOPLAM MALIYET,'+formatTL(c.tc)+'\\n';
            csv+='\\n--- ODEME PLANI ---\\n';
            csv+='Ay,Taksit,Ana Para,Faiz,KKDF,BSMV,Kalan Borc\\n';
            c.sched.forEach(function(r){csv+=r.m+','+r.p.toFixed(2)+','+r.pr.toFixed(2)+','+r.in.toFixed(2)+','+r.kk.toFixed(2)+','+r.bs.toFixed(2)+','+r.rm.toFixed(2)+'\\n';});
            var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));a.download='kredi-raporu.csv';a.click();
        }catch(e){alert('CSV hatasi: '+e.message);}
    });

    document.addEventListener('keypress',function(e){
        if(e.key==='Enter'&&e.target.tagName==='INPUT'){
            var btn=document.querySelector('button[type="submit"]');
            if(btn)btn.click();
        }
    });
})();
<\/script>
</body>
</html>`;

fs.writeFileSync('kredi-araci.html', html);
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
const CALC_ID = 'b976cf00-712a-4944-ac10-76f0251467d6';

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
