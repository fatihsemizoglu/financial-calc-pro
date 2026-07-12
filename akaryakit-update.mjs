import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Akaryakıt İstasyonu Kar/Zarar Hesaplama</title>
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
.container{position:relative;z-index:1;max-width:1100px;margin:0 auto}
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
.tab-bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:28px;background:rgba(255,255,255,.45);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);border-radius:20px;padding:6px;border:1px solid rgba(167,139,250,.1);box-shadow:0 4px 20px rgba(0,0,0,.03)}
.tab-btn{position:relative;padding:12px 20px;background:transparent;color:#64748b;border:none;border-radius:14px;font-size:.8rem;font-weight:700;cursor:pointer;transition:all .35s;font-family:inherit;white-space:nowrap;letter-spacing:.15px;display:inline-flex;align-items:center;gap:8px;flex:1;justify-content:center;min-width:0}
.tab-btn .tab-ico{font-size:1.05rem;flex-shrink:0}
.tab-btn:hover{background:rgba(139,92,246,.07);color:#4f46e5}
.tab-btn.active{background:#fff;color:#4f46e5;box-shadow:0 4px 16px rgba(139,92,246,.15),0 1px 3px rgba(0,0,0,.04);font-weight:800}
.tab-btn.active::after{content:'';position:absolute;bottom:-2px;left:50%;transform:translateX(-50%);width:20px;height:3px;background:linear-gradient(90deg,#8b5cf6,#d946ef);border-radius:3px}
.tab-page{display:none;animation:fadeIn .4s cubic-bezier(.16,1,.3,1)}
.tab-page.active{display:block}
@keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
table{width:100%;border-collapse:collapse;margin-bottom:12px;border-radius:16px;overflow:hidden}
th,td{padding:13px 14px;text-align:left;border-bottom:1px solid rgba(167,139,250,.07);font-size:.88rem;vertical-align:middle}
th{font-size:.72rem;font-weight:800;color:#6d28d9;text-transform:uppercase;letter-spacing:.6px;background:rgba(139,92,246,.04)}
tbody tr{transition:background .2s}
tbody tr:hover{background:rgba(139,92,246,.035)}
tbody tr:last-child td{border-bottom:none}
tfoot{background:rgba(139,92,246,.04)}
tfoot td{font-weight:800;color:#1e293b;border-top:2px solid rgba(139,92,246,.12);font-size:.92rem}
input,select{padding:10px 12px;background:#fff;border:2px solid #e2e8f0;border-radius:10px;color:#000;font-size:.92rem;font-weight:700;transition:all .25s;font-family:inherit;outline:none;max-width:100%;box-shadow:0 1px 2px rgba(0,0,0,.02)}
input{width:130px}
input:hover{border-color:#c4b5fd;box-shadow:0 2px 8px rgba(139,92,246,.06)}
input:focus{border-color:#8b5cf6;box-shadow:0 0 0 4px rgba(139,92,246,.12),0 2px 8px rgba(139,92,246,.08);background:#fff;transform:translateY(-1px)}
input::placeholder{color:#b0b8c8;font-weight:500;font-size:.85rem}
select{width:100%;appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='11' height='11' viewBox='0 0 24 24' fill='none' stroke='%238b5cf6' stroke-width='2.5'><polyline points='6 9 12 15 18 9'/></svg>");background-repeat:no-repeat;background-position:right 12px center;padding-right:32px}
.readonly-cell{font-weight:700;color:#1e293b;font-size:.88rem}
.sub-section{background:rgba(139,92,246,.025);border-radius:14px;padding:20px;margin-bottom:16px;border:1px solid rgba(167,139,250,.06)}
.sub-section h4{font-size:.82rem;font-weight:700;color:#6d28d9;margin-bottom:16px;padding-bottom:10px;border-bottom:1px solid rgba(167,139,250,.1);display:flex;align-items:center;gap:8px}
.expense-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
@media(max-width:600px){.expense-grid{grid-template-columns:1fr}}
.exp-group{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;background:rgba(255,255,255,.55);border-radius:10px;border:1px solid rgba(167,139,250,.08);transition:all .25s}
.exp-group:hover{border-color:rgba(167,139,250,.18);background:rgba(255,255,255,.7)}
.exp-group label{font-size:.8rem;font-weight:600;color:#475569;min-width:110px;flex-shrink:0}
.exp-group input{width:auto;flex:1;min-width:80px}
.exp-group .readonly-display{font-weight:700;color:#1e293b;font-size:.88rem}
@media(max-width:700px){.exp-group{flex-direction:column;align-items:stretch}.exp-group label{min-width:auto}}
.summary-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:14px}
@media(max-width:700px){.summary-grid{grid-template-columns:1fr}}
.summary-card{background:#fff;padding:16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.1);box-shadow:0 2px 8px rgba(139,92,246,.04);transition:all .3s}
.summary-card:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(139,92,246,.1);border-color:rgba(167,139,250,.25)}
.summary-card h4{font-size:.8rem;font-weight:700;color:#475569;margin-bottom:12px;padding-bottom:8px;border-bottom:1.5px solid rgba(139,92,246,.1);display:flex;justify-content:space-between;align-items:center}
.summary-card h4 .total{font-size:.95rem;font-weight:800;background:linear-gradient(135deg,#059669,#10b981);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.summary-card .item{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(167,139,250,.05);font-size:.82rem}
.summary-card .item:last-child{border-bottom:none}
.summary-card .item .lbl{color:#64748b}
.summary-card .item .val{font-weight:700;color:#1e293b}
.summary-card .item .val.positive{color:#059669}
.summary-card .item .val.negative{color:#dc2626}
.result-hero{text-align:center;padding:24px 20px;background:linear-gradient(135deg,rgba(139,92,246,.06) 0%,rgba(217,70,239,.04) 100%);border:1.5px solid rgba(139,92,246,.25);border-radius:20px;position:relative;overflow:hidden;margin-bottom:18px}
.result-hero::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,#8b5cf6,#d946ef,#6366f1)}
.result-hero h3{color:#64748b;font-size:.78rem;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;margin-bottom:10px}
.result-hero .hero-val{font-family:'Plus Jakarta Sans','Inter',sans-serif;font-size:clamp(1.8rem,4vw,2.4rem);font-weight:900;line-height:1.05;margin-bottom:4px}
.result-hero .hero-val.profit{background:linear-gradient(135deg,#059669,#10b981);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.result-hero .hero-val.loss{background:linear-gradient(135deg,#dc2626,#ef4444);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.result-hero .hero-sub{color:#475569;font-size:.85rem}
.dynamic-row{display:flex;align-items:center;gap:10px;padding:10px 14px;background:rgba(255,255,255,.55);border-radius:10px;border:1px solid rgba(167,139,250,.08);margin-bottom:8px;flex-wrap:wrap;transition:all .25s}
.dynamic-row:hover{border-color:rgba(167,139,250,.18);background:rgba(255,255,255,.7)}
.dynamic-row input{flex:1;min-width:90px;width:auto}
.btn{padding:7px 14px;border:none;border-radius:8px;cursor:pointer;font-size:.82rem;font-weight:600;transition:all .2s;font-family:inherit;display:inline-flex;align-items:center;gap:6px}
.btn-primary{background:linear-gradient(135deg,rgba(139,92,246,.12),rgba(217,70,239,.12));color:#7c3aed}
.btn-primary:hover{background:linear-gradient(135deg,rgba(139,92,246,.2),rgba(217,70,239,.2))}
.btn-danger{background:rgba(220,38,38,.1);color:#dc2626}
.btn-danger:hover{background:rgba(220,38,38,.18)}
.btn-sm{padding:5px 10px;font-size:.78rem}
.btn-row-inline{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
.info-box{padding:14px 16px;background:rgba(139,92,246,.04);border-radius:12px;border-left:4px solid #8b5cf6;font-size:.8rem;color:#475569;margin-top:12px}
.negative{color:#dc2626!important}
.positive{color:#059669!important}
hr{margin:16px 0;border:none;border-top:1px solid rgba(167,139,250,.1)}
    </style>
</head>
<body>
<div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div>
<div class="dot-grid" aria-hidden="true"></div>
<div class="container">
    <div class="page-header">
        <div class="pill"><span class="dot"></span><span class="text">Akaryakıt · Kar/Zarar</span></div>
        <h1><span class="brand">Akaryakıt İstasyonu</span> Kar/Zarar Hesaplama</h1>
        <p class="subtitle">Ticari analiz ve finansal planlama aracı</p>
    </div>

    <div class="tab-bar" role="tablist">
        <button class="tab-btn active" data-page="ticari-anlasma" role="tab" aria-selected="true"><span class="tab-ico">⚖️</span> Ticari Anlaşma</button>
        <button class="tab-btn" data-page="satislar" role="tab" aria-selected="false"><span class="tab-ico">📊</span> Satışlar</button>
        <button class="tab-btn" data-page="faaliyet-gideri" role="tab" aria-selected="false"><span class="tab-ico">📉</span> Faaliyet Giderleri</button>
        <button class="tab-btn" data-page="faaliyet-disi" role="tab" aria-selected="false"><span class="tab-ico">🔄</span> Faaliyet Dışı</button>
        <button class="tab-btn" data-page="net-kar" role="tab" aria-selected="false"><span class="tab-ico">📈</span> Net Kar/Zarar</button>
    </div>

    <!-- TAB 1: Ticari Anlaşma -->
    <div id="ticari-anlasma" class="tab-page active" role="tabpanel">
        <div class="card">
            <div class="card-title"><span class="ico">⛽</span> Tüpraş Alış ve Pompa Satış Fiyatları</div>
            <table>
                <thead><tr><th>Ürün</th><th>Tüpraş Alış (TL)</th><th>Pompa Satış (TL)</th><th>Fark (TL)</th><th>Kar Marjı (%)</th></tr></thead>
                <tbody>
                    <tr><td>K.Benzin</td><td><input type="text" inputmode="decimal" id="tupras-kbenzin" step="0.01" oninput="debouncedRecalculate()" placeholder="0,00"></td><td><input type="text" inputmode="decimal" id="pompa-kbenzin" step="0.01" oninput="debouncedRecalculate()" placeholder="0,00"></td><td id="diff-kbenzin" class="readonly-cell">-</td><td id="margin-kbenzin" class="readonly-cell">-</td></tr>
                    <tr><td>Motorin</td><td><input type="text" inputmode="decimal" id="tupras-motorin" step="0.01" oninput="debouncedRecalculate()" placeholder="0,00"></td><td><input type="text" inputmode="decimal" id="pompa-motorin" step="0.01" oninput="debouncedRecalculate()" placeholder="0,00"></td><td id="diff-motorin" class="readonly-cell">-</td><td id="margin-motorin" class="readonly-cell">-</td></tr>
                    <tr><td>LPG</td><td><input type="text" inputmode="decimal" id="tupras-lpg" step="0.01" oninput="debouncedRecalculate()" placeholder="0,00"></td><td><input type="text" inputmode="decimal" id="pompa-lpg" step="0.01" oninput="debouncedRecalculate()" placeholder="0,00"></td><td id="diff-lpg" class="readonly-cell">-</td><td id="margin-lpg" class="readonly-cell">-</td></tr>
                </tbody>
            </table>
        </div>

        <div class="card">
            <div class="card-title"><span class="ico">📋</span> Bayi Ticari Anlaşması (%)</div>
            <table>
                <thead><tr><th>Ürün</th><th>Anlaşma Oranı (%)</th><th>İstasyon Alış (TL)</th></tr></thead>
                <tbody>
                    <tr><td>K.Benzin</td><td><input type="text" inputmode="decimal" id="anlasma-kbenzin" step="0.01" oninput="debouncedRecalculate()" placeholder="0"></td><td id="station-kbenzin" class="readonly-cell">-</td></tr>
                    <tr><td>Motorin</td><td><input type="text" inputmode="decimal" id="anlasma-motorin" step="0.01" oninput="debouncedRecalculate()" placeholder="0"></td><td id="station-motorin" class="readonly-cell">-</td></tr>
                    <tr><td>LPG</td><td><input type="text" inputmode="decimal" id="anlasma-lpg" step="0.01" oninput="debouncedRecalculate()" placeholder="0"></td><td id="station-lpg" class="readonly-cell">-</td></tr>
                </tbody>
            </table>
        </div>

        <div class="card">
            <div class="card-title"><span class="ico">🏪</span> İstasyon Satış Fiyatları</div>
            <table>
                <thead><tr><th>Ürün</th><th>Satış Fiyatı (TL)</th><th>İstasyon Kar (TL)</th><th>Kar Marjı (%)</th></tr></thead>
                <tbody>
                    <tr><td>K.Benzin</td><td><input type="text" inputmode="decimal" id="station-sales-kbenzin" step="0.01" oninput="debouncedRecalculate()" placeholder="0,00"></td><td id="station-profit-kbenzin" class="readonly-cell">-</td><td id="station-margin-kbenzin" class="readonly-cell">-</td></tr>
                    <tr><td>Motorin</td><td><input type="text" inputmode="decimal" id="station-sales-motorin" step="0.01" oninput="debouncedRecalculate()" placeholder="0,00"></td><td id="station-profit-motorin" class="readonly-cell">-</td><td id="station-margin-motorin" class="readonly-cell">-</td></tr>
                    <tr><td>LPG</td><td><input type="text" inputmode="decimal" id="station-sales-lpg" step="0.01" oninput="debouncedRecalculate()" placeholder="0,00"></td><td id="station-profit-lpg" class="readonly-cell">-</td><td id="station-margin-lpg" class="readonly-cell">-</td></tr>
                </tbody>
            </table>
        </div>
    </div>

    <!-- TAB 2: Satışlar -->
    <div id="satislar" class="tab-page" role="tabpanel">
        <div class="card">
            <div class="card-title"><span class="ico">⛽</span> Pompa Satışları</div>
            <table>
                <thead><tr><th>Ürün</th><th>Günlük Satış (L)</th><th>Aylık Satış (L)</th><th>Aylık Ciro (TL)</th><th>Aylık Kar (TL)</th></tr></thead>
                <tbody>
                    <tr><td>K.Benzin</td><td><input type="text" inputmode="decimal" id="daily-pump-kbenzin" step="1" min="0" oninput="debouncedRecalculate()" placeholder="0"></td><td id="monthly-pump-kbenzin" class="readonly-cell">-</td><td id="revenue-pump-kbenzin" class="readonly-cell">-</td><td id="profit-pump-kbenzin" class="readonly-cell">-</td></tr>
                    <tr><td>Motorin</td><td><input type="text" inputmode="decimal" id="daily-pump-motorin" step="1" min="0" oninput="debouncedRecalculate()" placeholder="0"></td><td id="monthly-pump-motorin" class="readonly-cell">-</td><td id="revenue-pump-motorin" class="readonly-cell">-</td><td id="profit-pump-motorin" class="readonly-cell">-</td></tr>
                    <tr><td>LPG</td><td><input type="text" inputmode="decimal" id="daily-pump-lpg" step="1" min="0" oninput="debouncedRecalculate()" placeholder="0"></td><td id="monthly-pump-lpg" class="readonly-cell">-</td><td id="revenue-pump-lpg" class="readonly-cell">-</td><td id="profit-pump-lpg" class="readonly-cell">-</td></tr>
                </tbody>
                <tfoot><tr><td>Toplam</td><td id="total-daily-pump" class="readonly-cell">-</td><td id="total-monthly-pump" class="readonly-cell">-</td><td id="total-revenue-pump" class="readonly-cell">-</td><td id="total-profit-pump" class="readonly-cell">-</td></tr></tfoot>
            </table>
        </div>

        <div class="card">
            <div class="card-title"><span class="ico">🚛</span> Taşıt Tanıma Satışları</div>
            <table>
                <thead><tr><th>Ürün</th><th>Günlük Satış (L)</th><th>Aylık Satış (L)</th><th>Aylık Ciro (TL)</th><th>Aylık Kar (TL)</th></tr></thead>
                <tbody>
                    <tr><td>K.Benzin</td><td><input type="text" inputmode="decimal" id="daily-vehicle-kbenzin" step="1" min="0" oninput="debouncedRecalculate()" placeholder="0"></td><td id="monthly-vehicle-kbenzin" class="readonly-cell">-</td><td id="revenue-vehicle-kbenzin" class="readonly-cell">-</td><td id="profit-vehicle-kbenzin" class="readonly-cell">-</td></tr>
                    <tr><td>Motorin</td><td><input type="text" inputmode="decimal" id="daily-vehicle-motorin" step="1" min="0" oninput="debouncedRecalculate()" placeholder="0"></td><td id="monthly-vehicle-motorin" class="readonly-cell">-</td><td id="revenue-vehicle-motorin" class="readonly-cell">-</td><td id="profit-vehicle-motorin" class="readonly-cell">-</td></tr>
                </tbody>
                <tfoot><tr><td>Toplam</td><td id="total-daily-vehicle" class="readonly-cell">-</td><td id="total-monthly-vehicle" class="readonly-cell">-</td><td id="total-revenue-vehicle" class="readonly-cell">-</td><td id="total-profit-vehicle" class="readonly-cell">-</td></tr></tfoot>
            </table>
        </div>

        <div class="card">
            <div class="card-title"><span class="ico">🏪</span> Market Satışları</div>
            <table>
                <thead><tr><th>Ürün</th><th>Günlük Ciro (TL)</th><th>Aylık Ciro (TL)</th><th>Kar Marjı (%)</th><th>Aylık Kar (TL)</th></tr></thead>
                <tbody>
                    <tr><td>Market</td><td><input type="text" inputmode="decimal" id="daily-market" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></td><td id="monthly-market" class="readonly-cell">-</td><td><input type="text" inputmode="decimal" id="margin-market" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0"></td><td id="profit-market" class="readonly-cell">-</td></tr>
                    <tr><td>Tekel</td><td><input type="text" inputmode="decimal" id="daily-tekel" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></td><td id="monthly-tekel" class="readonly-cell">-</td><td><input type="text" inputmode="decimal" id="margin-tekel" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0"></td><td id="profit-tekel" class="readonly-cell">-</td></tr>
                    <tr><td>Madeni Yağ</td><td><input type="text" inputmode="decimal" id="daily-madeni" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></td><td id="monthly-madeni" class="readonly-cell">-</td><td><input type="text" inputmode="decimal" id="margin-madeni" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0"></td><td id="profit-madeni" class="readonly-cell">-</td></tr>
                    <tr><td>Yıkama</td><td><input type="text" inputmode="decimal" id="daily-yikama" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></td><td id="monthly-yikama" class="readonly-cell">-</td><td><input type="text" inputmode="decimal" id="margin-yikama" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0"></td><td id="profit-yikama" class="readonly-cell">-</td></tr>
                </tbody>
                <tfoot><tr><td>Toplam</td><td id="total-daily-market" class="readonly-cell">-</td><td id="total-monthly-market" class="readonly-cell">-</td><td>-</td><td id="total-profit-market" class="readonly-cell">-</td></tr></tfoot>
            </table>
        </div>

        <div class="card">
            <div class="card-title"><span class="ico">📊</span> Aylık Faaliyet Karı</div>
            <div class="summary-grid">
                <div class="summary-card">
                    <h4>Akaryakıt Karı <span id="total-fuel-profit-header" class="total">-</span></h4>
                    <div class="item"><span class="lbl">K.Benzin</span><span id="summary-profit-kbenzin-final" class="val">-</span></div>
                    <div class="item"><span class="lbl">Motorin</span><span id="summary-profit-motorin-final" class="val">-</span></div>
                    <div class="item"><span class="lbl">LPG</span><span id="summary-profit-lpg-final" class="val">-</span></div>
                </div>
                <div class="summary-card">
                    <h4>Market Karı <span id="total-market-profit-header" class="total">-</span></h4>
                    <div class="item"><span class="lbl">Market</span><span id="summary-profit-market-final" class="val">-</span></div>
                    <div class="item"><span class="lbl">Tekel</span><span id="summary-profit-tekel-final" class="val">-</span></div>
                    <div class="item"><span class="lbl">Madeni Yağ</span><span id="summary-profit-madeni-final" class="val">-</span></div>
                    <div class="item"><span class="lbl">Yıkama</span><span id="summary-profit-yikama-final" class="val">-</span></div>
                </div>
            </div>
            <div class="result-hero">
                <h3>Toplam Faaliyet Karı</h3>
                <div class="hero-val profit" id="total-operation-profit">-</div>
            </div>
        </div>
    </div>

    <!-- TAB 3: Faaliyet Giderleri -->
    <div id="faaliyet-gideri" class="tab-page" role="tabpanel">
        <div class="card">
            <div class="card-title"><span class="ico">👥</span> Personel Giderleri <span id="total-personnel-cost" style="margin-left:auto;font-size:.9rem;color:#dc2626">-</span></div>
            <div class="sub-section">
                <h4>👤 Çalışan Sayısı</h4>
                <div class="expense-grid">
                    <div class="exp-group"><label>Pompa Personeli:</label><input type="text" inputmode="decimal" id="count-pompa" step="1" min="0" oninput="debouncedRecalculate()" placeholder="0"></div>
                    <div class="exp-group"><label>Market Personeli:</label><input type="text" inputmode="decimal" id="count-market" step="1" min="0" oninput="debouncedRecalculate()" placeholder="0"></div>
                    <div class="exp-group"><label>Yıkama Personeli:</label><input type="text" inputmode="decimal" id="count-yikama" step="1" min="0" oninput="debouncedRecalculate()" placeholder="0"></div>
                    <div class="exp-group"><label>İdari Personel:</label><input type="text" inputmode="decimal" id="count-idari" step="1" min="0" oninput="debouncedRecalculate()" placeholder="0"></div>
                </div>
                <div class="exp-group" style="margin-top:12px"><label>Toplam:</label><span id="total-personnel-count" class="readonly-display">0 Kişi</span></div>
            </div>
            <div class="sub-section">
                <h4>💰 Kişi Başı Aylık Giderler</h4>
                <div class="expense-grid">
                    <div class="exp-group"><label>Net Ücret:</label><input type="text" inputmode="decimal" id="unit-net-salary" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></div>
                    <div class="exp-group"><label>SGK İşveren:</label><input type="text" inputmode="decimal" id="unit-sgk" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></div>
                    <div class="exp-group"><label>Yemek:</label><input type="text" inputmode="decimal" id="unit-meal" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></div>
                    <div class="exp-group"><label>Yol:</label><input type="text" inputmode="decimal" id="unit-transport-cost" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></div>
                </div>
            </div>
        </div>

        <div class="card">
            <div class="card-title"><span class="ico">⚡</span> Elektrik Gideri <span id="total-electricity-cost" style="margin-left:auto;font-size:.9rem;color:#dc2626">-</span></div>
            <div class="exp-group"><label>Lt Başı Elektrik (TL):</label><input type="text" inputmode="decimal" id="electricity-per-liter" step="0.001" min="0" oninput="debouncedRecalculate()" placeholder="0,000"></div>
            <div class="exp-group" style="margin-top:8px"><label>Toplam Akaryakıt Satışı:</label><span id="total-fuel-liters-display" class="readonly-display">0 Litre</span></div>
        </div>

        <div class="card">
            <div class="card-title"><span class="ico">🚚</span> Nakliye Gideri <span id="total-transport-cost" style="margin-left:auto;font-size:.9rem;color:#dc2626">-</span></div>
            <div class="exp-group"><label>Sefer Başı Maliyet (TL):</label><input type="text" inputmode="decimal" id="transport-unit-cost" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></div>
            <div class="exp-group"><label>Toplam Akaryakıt (L):</label><span id="total-fuel-delivery-liters-display" class="readonly-display">0 Litre</span></div>
            <div class="exp-group"><label>Hesaplanan Sefer:</label><span id="delivery-trips-display" class="readonly-display">0</span></div>
        </div>

        <div class="card">
            <div class="card-title"><span class="ico">💳</span> Banka/POS Gideri <span id="total-pos-cost" style="margin-left:auto;font-size:.9rem;color:#dc2626">-</span></div>
            <div class="exp-group"><label>Kredi Kartı Oranı (%):</label><input type="text" inputmode="decimal" id="credit-card-ratio" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0"></div>
            <div class="exp-group"><label>POS Komisyon (%):</label><input type="text" inputmode="decimal" id="pos-commission" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0"></div>
            <div class="exp-group" style="margin-top:8px"><label>KK ile Ciro:</label><span id="total-credit-card-revenue-display" class="readonly-display">0,00 TL</span></div>
        </div>

        <div class="card">
            <div class="card-title">
                <span class="ico">📄</span> Diğer Giderler
                <button class="btn btn-primary btn-sm" onclick="addOtherExpense()" style="margin-left:auto">+ Ekle</button>
            </div>
            <div id="other-expenses-container">
                <div class="exp-group"><label>Su:</label><input type="text" inputmode="decimal" id="water-cost" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></div>
                <div class="exp-group"><label>Bakım/Servis:</label><input type="text" inputmode="decimal" id="maintenance-cost" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></div>
                <div class="exp-group"><label>Kira:</label><input type="text" inputmode="decimal" id="rent-cost" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></div>
                <div class="exp-group"><label>Finans:</label><input type="text" inputmode="decimal" id="finance-cost" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"></div>
            </div>
            <div class="exp-group" style="margin-top:12px"><label>Toplam Diğer:</label><span id="total-other-costs" class="readonly-display" style="font-weight:700;color:#dc2626">0,00 TL</span></div>
        </div>

        <div class="result-hero" style="border-color:rgba(220,38,38,.25)">
            <h3>Toplam Faaliyet Gideri</h3>
            <div class="hero-val loss" id="total-expenses">-</div>
        </div>
    </div>

    <!-- TAB 4: Faaliyet Dışı -->
    <div id="faaliyet-disi" class="tab-page" role="tabpanel">
        <div class="card">
            <div class="card-title"><span class="ico">🔄</span> Faaliyet Dışı Gelir ve Gider</div>
            <div class="sub-section">
                <h4>📈 Faaliyet Dışı Gelirler <button class="btn btn-primary btn-sm" onclick="addNonOperatingIncome()" style="margin-left:auto">+ Gelir Ekle (Max 5)</button></h4>
                <div id="non-operating-income-container"></div>
            </div>
            <div class="sub-section">
                <h4>📉 Faaliyet Dışı Giderler <button class="btn btn-primary btn-sm" onclick="addNonOperatingExpense()" style="margin-left:auto">+ Gider Ekle (Max 5)</button></h4>
                <div id="non-operating-expense-container"></div>
            </div>
            <div class="result-hero" style="margin-top:12px">
                <h3>Net Faaliyet Dışı Sonuç</h3>
                <div class="hero-val profit" id="non-operating-net">-</div>
            </div>
            <div class="info-box">Örnek Kalemler:<br>• Gelir: Faiz, kira, kur farkı karı, temettü<br>• Gider: Faiz, kur farkı zararı, ceza, bağış</div>
        </div>
    </div>

    <!-- TAB 5: Net Kar/Zarar -->
    <div id="net-kar" class="tab-page" role="tabpanel">
        <div class="card">
            <div class="card-title"><span class="ico">📊</span> Net Kar/Zarar</div>
            <div class="summary-grid">
                <div class="summary-card">
                    <h4>Gelirler <span id="nk-total-profit" class="total" style="background:linear-gradient(135deg,#059669,#10b981);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent">-</span></h4>
                    <div style="font-size:.78rem;font-weight:700;color:#6d28d9;margin:8px 0 4px;display:flex;justify-content:space-between"><span>Akaryakıt</span><span id="nk-subtotal-fuel" style="color:#059669">-</span></div>
                    <div class="item"><span class="lbl">K.Benzin</span><span id="nk-profit-kbenzin" class="val positive">-</span></div>
                    <div class="item"><span class="lbl">Motorin</span><span id="nk-profit-motorin" class="val positive">-</span></div>
                    <div class="item"><span class="lbl">LPG</span><span id="nk-profit-lpg" class="val positive">-</span></div>
                    <div style="font-size:.78rem;font-weight:700;color:#6d28d9;margin:8px 0 4px;display:flex;justify-content:space-between"><span>Market</span><span id="nk-subtotal-market" style="color:#059669">-</span></div>
                    <div class="item"><span class="lbl">Market</span><span id="nk-profit-market" class="val positive">-</span></div>
                    <div class="item"><span class="lbl">Tekel</span><span id="nk-profit-tekel" class="val positive">-</span></div>
                    <div class="item"><span class="lbl">Madeni Yağ</span><span id="nk-profit-madeni" class="val positive">-</span></div>
                    <div class="item"><span class="lbl">Yıkama</span><span id="nk-profit-yikama" class="val positive">-</span></div>
                    <div style="font-size:.78rem;font-weight:700;color:#0891b2;margin:8px 0 4px;display:flex;justify-content:space-between"><span>Faaliyet Dışı Gelirler</span><span id="nk-subtotal-nonop-income" style="color:#059669">-</span></div>
                    <div id="nk-nonop-income-list"></div>
                </div>
                <div class="summary-card">
                    <h4>Giderler <span id="nk-total-expense" class="total" style="background:linear-gradient(135deg,#dc2626,#ef4444);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent">-</span></h4>
                    <div class="item"><span class="lbl">Personel</span><span id="nk-expense-personnel" class="val negative">-</span></div>
                    <div class="item"><span class="lbl">Elektrik</span><span id="nk-expense-electricity" class="val negative">-</span></div>
                    <div class="item"><span class="lbl">Nakliye</span><span id="nk-expense-transport" class="val negative">-</span></div>
                    <div class="item"><span class="lbl">POS</span><span id="nk-expense-pos" class="val negative">-</span></div>
                    <div class="item"><span class="lbl">Diğer</span><span id="nk-expense-other" class="val negative">-</span></div>
                    <div style="font-size:.78rem;font-weight:700;color:#dc2626;margin:8px 0 4px;display:flex;justify-content:space-between"><span>Faaliyet Dışı Giderler</span><span id="nk-subtotal-nonop-expense" style="color:#dc2626">-</span></div>
                    <div id="nk-nonop-expense-list"></div>
                </div>
            </div>
            <div class="result-hero">
                <h3>Net Kar / Zarar</h3>
                <div class="hero-val profit" id="net-profit-loss">-</div>
            </div>
        </div>
    </div>
</div>

<script>
(function(){
var data={fuel:{kbenzin:{tupras:0,pump:0,agreement:0,station:0,stationSales:0},motorin:{tupras:0,pump:0,agreement:0,station:0,stationSales:0},lpg:{tupras:0,pump:0,agreement:0,station:0,stationSales:0}},sales:{pump:{kbenzin:{daily:0,monthly:0,profit:0,revenue:0},motorin:{daily:0,monthly:0,profit:0,revenue:0},lpg:{daily:0,monthly:0,profit:0,revenue:0}},vehicle:{kbenzin:{daily:0,monthly:0,profit:0,revenue:0},motorin:{daily:0,monthly:0,profit:0,revenue:0}},market:{market:{daily:0,monthly:0,margin:0,profit:0},tekel:{daily:0,monthly:0,margin:0,profit:0},madeni:{daily:0,monthly:0,margin:0,profit:0},yikama:{daily:0,monthly:0,margin:0,profit:0}}},expenses:{personnel:{counts:{pompa:0,market:0,yikama:0,idari:0},unit:{salary:0,sgk:0,meal:0,transport:0},total:0},electricity:{perLiter:0,total:0},transport:{unitCost:0,total:0},pos:{ccRatio:0,commission:0,total:0},other:{water:0,maintenance:0,rent:0,finance:0,dynamic:[],total:0}},nonOperating:{incomes:[],expenses:[],net:0},results:{operationProfit:0,totalExpenses:0,nonOpNet:0,netProfit:0}};
var counters={other:0,nonOpIncome:0,nonOpExpense:0};
var recalculateTimeout=null;

function fmt(num,integer){
    if(num===null||num===undefined||isNaN(num))return integer?'0':'0,00';
    return num.toLocaleString('tr-TR',integer?{minimumFractionDigits:0,maximumFractionDigits:0}:{minimumFractionDigits:2,maximumFractionDigits:2});
}
function safeNum(v){if(v===null||v===undefined||v==='')return 0;var s=String(v).replace(/\\./g,'').replace(',','.');var n=parseFloat(s);return isNaN(n)?0:n;}
function val(id){var el=document.getElementById(id);return el?safeNum(el.value):0;}
function fmtInput(num){if(num===null||num===undefined||isNaN(num))return'';return num.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});}
function fmtInputInt(num){if(num===null||num===undefined||isNaN(num))return'';return num.toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:0});}
function txt(id,t){var el=document.getElementById(id);if(el)el.textContent=t;}

function debouncedRecalculate(){
    if(recalculateTimeout)clearTimeout(recalculateTimeout);
    recalculateTimeout=setTimeout(recalculate,100);
}

document.querySelectorAll('.tab-btn').forEach(function(tab){
    tab.addEventListener('click',function(){
        document.querySelectorAll('.tab-page').forEach(function(p){p.classList.remove('active');});
        document.querySelectorAll('.tab-btn').forEach(function(t){t.classList.remove('active');t.setAttribute('aria-selected','false');});
        var page=document.getElementById(this.dataset.page);
        if(page){page.classList.add('active');}
        this.classList.add('active');this.setAttribute('aria-selected','true');
        if(window.innerWidth<768&&page)page.scrollIntoView({behavior:'smooth',block:'start'});
        if(this.dataset.page==='net-kar')renderNetProfit();
    });
});

function addOtherExpense(){
    counters.other++;
    var container=document.getElementById('other-expenses-container');
    var id='dyn-other-'+counters.other;
    var div=document.createElement('div');
    div.className='exp-group';
    div.innerHTML='<label>Diğer '+counters.other+':</label><input type="text" inputmode="decimal" id="'+id+'" class="dynamic-expense" step="0.01" min="0" oninput="debouncedRecalculate()" placeholder="0,00"><button class="btn btn-danger btn-sm" onclick="this.parentElement.remove();debouncedRecalculate()">×</button>';
    container.appendChild(div);
    debouncedRecalculate();
}

function addNonOperatingIncome(){
    if(data.nonOperating.incomes.length>=5){alert('Maksimum 5 gelir kalemi ekleyebilirsiniz.');return;}
    counters.nonOpIncome++;
    var container=document.getElementById('non-operating-income-container');
    var div=document.createElement('div');
    div.className='dynamic-row';
    div.dataset.id=counters.nonOpIncome;
    div.dataset.type='income';
    div.innerHTML='<input type="text" id="noi-name-'+counters.nonOpIncome+'" placeholder="Ad" oninput="syncNonOperating()"><input type="text" inputmode="decimal" id="noi-amount-'+counters.nonOpIncome+'" step="0.01" min="0" placeholder="TL" oninput="syncNonOperating()"><button class="btn btn-danger btn-sm" onclick="removeNonOp(this)">×</button>';
    container.appendChild(div);
    data.nonOperating.incomes.push({id:counters.nonOpIncome,name:'',amount:0});
    debouncedRecalculate();
}

function addNonOperatingExpense(){
    if(data.nonOperating.expenses.length>=5){alert('Maksimum 5 gider kalemi ekleyebilirsiniz.');return;}
    counters.nonOpExpense++;
    var container=document.getElementById('non-operating-expense-container');
    var div=document.createElement('div');
    div.className='dynamic-row';
    div.dataset.id=counters.nonOpExpense;
    div.dataset.type='expense';
    div.innerHTML='<input type="text" id="noe-name-'+counters.nonOpExpense+'" placeholder="Ad" oninput="syncNonOperating()"><input type="text" inputmode="decimal" id="noe-amount-'+counters.nonOpExpense+'" step="0.01" min="0" placeholder="TL" oninput="syncNonOperating()"><button class="btn btn-danger btn-sm" onclick="removeNonOp(this)">×</button>';
    container.appendChild(div);
    data.nonOperating.expenses.push({id:counters.nonOpExpense,name:'',amount:0});
    debouncedRecalculate();
}

function removeNonOp(btn){
    var row=btn.parentElement;
    var type=row.dataset.type;
    var id=parseInt(row.dataset.id);
    if(type==='income')data.nonOperating.incomes=data.nonOperating.incomes.filter(function(i){return i.id!==id;});
    else data.nonOperating.expenses=data.nonOperating.expenses.filter(function(e){return e.id!==id;});
    row.remove();
    debouncedRecalculate();
}

function syncNonOperating(){
    data.nonOperating.incomes.forEach(function(item){
        var nameEl=document.getElementById('noi-name-'+item.id);
        var amountEl=document.getElementById('noi-amount-'+item.id);
        item.name=nameEl?nameEl.value||('Gelir '+item.id):'Gelir '+item.id;
        item.amount=safeNum(amountEl?amountEl.value:0);
    });
    data.nonOperating.expenses.forEach(function(item){
        var nameEl=document.getElementById('noe-name-'+item.id);
        var amountEl=document.getElementById('noe-amount-'+item.id);
        item.name=nameEl?nameEl.value||('Gider '+item.id):'Gider '+item.id;
        item.amount=safeNum(amountEl?amountEl.value:0);
    });
    var net=data.nonOperating.incomes.reduce(function(s,i){return s+i.amount;},0)-data.nonOperating.expenses.reduce(function(s,e){return s+e.amount;},0);
    data.nonOperating.net=net;
    var el=document.getElementById('non-operating-net');
    if(el){el.textContent=fmt(net)+' TL';el.className='hero-val '+(net>=0?'profit':'loss');}
}

function recalculate(){
    ['kbenzin','motorin','lpg'].forEach(function(p){
        data.fuel[p].tupras=val('tupras-'+p);
        data.fuel[p].pump=val('pompa-'+p);
        data.fuel[p].agreement=val('anlasma-'+p);
        data.fuel[p].stationSales=val('station-sales-'+p)||data.fuel[p].pump;
        var diff=data.fuel[p].pump-data.fuel[p].tupras;
        data.fuel[p].station=data.fuel[p].tupras+(diff*(100-data.fuel[p].agreement)/100);
        txt('station-'+p,fmt(data.fuel[p].station)+' TL');
        txt('diff-'+p,fmt(data.fuel[p].pump-data.fuel[p].tupras)+' TL');
        txt('margin-'+p,fmt(data.fuel[p].tupras?((data.fuel[p].pump-data.fuel[p].tupras)/data.fuel[p].tupras*100):0)+'%');
        var profitTL=data.fuel[p].stationSales-data.fuel[p].station;
        txt('station-profit-'+p,fmt(profitTL)+' TL');
        txt('station-margin-'+p,fmt(data.fuel[p].station?(profitTL/data.fuel[p].station*100):0)+'%');
    });

    ['kbenzin','motorin','lpg'].forEach(function(p){
        data.sales.pump[p].daily=val('daily-pump-'+p);
        data.sales.pump[p].monthly=data.sales.pump[p].daily*30;
        txt('monthly-pump-'+p,fmt(data.sales.pump[p].monthly,true));
        var profitPerLiter=data.fuel[p].stationSales-data.fuel[p].station;
        data.sales.pump[p].profit=profitPerLiter*data.sales.pump[p].monthly;
        data.sales.pump[p].revenue=data.fuel[p].stationSales*data.sales.pump[p].monthly;
        txt('profit-pump-'+p,fmt(data.sales.pump[p].profit)+' TL');
        txt('revenue-pump-'+p,fmt(data.sales.pump[p].revenue)+' TL');
    });

    ['kbenzin','motorin'].forEach(function(p){
        data.sales.vehicle[p].daily=val('daily-vehicle-'+p);
        data.sales.vehicle[p].monthly=data.sales.vehicle[p].daily*30;
        txt('monthly-vehicle-'+p,fmt(data.sales.vehicle[p].monthly,true));
        var profitPerLiter=(data.fuel[p].pump-data.fuel[p].tupras)*0.5;
        data.sales.vehicle[p].profit=profitPerLiter*data.sales.vehicle[p].monthly;
        data.sales.vehicle[p].revenue=data.fuel[p].pump*data.sales.vehicle[p].monthly;
        txt('profit-vehicle-'+p,fmt(data.sales.vehicle[p].profit)+' TL');
        txt('revenue-vehicle-'+p,fmt(data.sales.vehicle[p].revenue)+' TL');
    });

    var pumpTotalDaily=0,pumpTotalMonthly=0,pumpTotalRevenue=0,pumpTotalProfit=0;
    ['kbenzin','motorin','lpg'].forEach(function(p){
        pumpTotalDaily+=data.sales.pump[p].daily;
        pumpTotalMonthly+=data.sales.pump[p].monthly;
        pumpTotalRevenue+=data.sales.pump[p].revenue;
        pumpTotalProfit+=data.sales.pump[p].profit;
    });
    txt('total-daily-pump',fmt(pumpTotalDaily,true));
    txt('total-monthly-pump',fmt(pumpTotalMonthly,true));
    txt('total-revenue-pump',fmt(pumpTotalRevenue)+' TL');
    txt('total-profit-pump',fmt(pumpTotalProfit)+' TL');

    var vehicleTotalDaily=0,vehicleTotalMonthly=0,vehicleTotalRevenue=0,vehicleTotalProfit=0;
    ['kbenzin','motorin'].forEach(function(p){
        vehicleTotalDaily+=data.sales.vehicle[p].daily;
        vehicleTotalMonthly+=data.sales.vehicle[p].monthly;
        vehicleTotalRevenue+=data.sales.vehicle[p].revenue;
        vehicleTotalProfit+=data.sales.vehicle[p].profit;
    });
    txt('total-daily-vehicle',fmt(vehicleTotalDaily,true));
    txt('total-monthly-vehicle',fmt(vehicleTotalMonthly,true));
    txt('total-revenue-vehicle',fmt(vehicleTotalRevenue)+' TL');
    txt('total-profit-vehicle',fmt(vehicleTotalProfit)+' TL');

    var marketTotalDaily=0,marketTotalMonthly=0,marketTotalProfit=0;
    ['market','tekel','madeni','yikama'].forEach(function(t){
        data.sales.market[t].daily=val('daily-'+t);
        data.sales.market[t].monthly=data.sales.market[t].daily*30;
        data.sales.market[t].margin=val('margin-'+t);
        txt('monthly-'+t,fmt(data.sales.market[t].monthly)+' TL');
        data.sales.market[t].profit=data.sales.market[t].monthly*(data.sales.market[t].margin/100);
        txt('profit-'+t,fmt(data.sales.market[t].profit)+' TL');
        marketTotalDaily+=data.sales.market[t].daily;
        marketTotalMonthly+=data.sales.market[t].monthly;
        marketTotalProfit+=data.sales.market[t].profit;
    });
    txt('total-daily-market',fmt(marketTotalDaily)+' TL');
    txt('total-monthly-market',fmt(marketTotalMonthly)+' TL');
    txt('total-profit-market',fmt(marketTotalProfit)+' TL');

    var fuelProfits={kbenzin:data.sales.pump.kbenzin.profit+(data.sales.vehicle.kbenzin?.profit||0),motorin:data.sales.pump.motorin.profit+(data.sales.vehicle.motorin?.profit||0),lpg:data.sales.pump.lpg.profit};
    txt('summary-profit-kbenzin-final',fmt(fuelProfits.kbenzin)+' TL');
    txt('summary-profit-motorin-final',fmt(fuelProfits.motorin)+' TL');
    txt('summary-profit-lpg-final',fmt(fuelProfits.lpg)+' TL');
    txt('summary-profit-market-final',fmt(data.sales.market.market.profit)+' TL');
    txt('summary-profit-tekel-final',fmt(data.sales.market.tekel.profit)+' TL');
    txt('summary-profit-madeni-final',fmt(data.sales.market.madeni.profit)+' TL');
    txt('summary-profit-yikama-final',fmt(data.sales.market.yikama.profit)+' TL');
    var totalFuelProfit=Object.values(fuelProfits).reduce(function(a,b){return a+b;},0);
    txt('total-fuel-profit-header',fmt(totalFuelProfit)+' TL');
    txt('total-market-profit-header',fmt(marketTotalProfit)+' TL');
    var operationProfit=totalFuelProfit+marketTotalProfit;
    txt('total-operation-profit',fmt(operationProfit)+' TL');
    data.results.operationProfit=operationProfit;

    var counts={pompa:val('count-pompa'),market:val('count-market'),yikama:val('count-yikama'),idari:val('count-idari')};
    var totalStaff=Object.values(counts).reduce(function(a,b){return a+b;},0);
    txt('total-personnel-count',totalStaff+' Ki\u015fi');
    var unitCost=val('unit-net-salary')+val('unit-sgk')+val('unit-meal')+val('unit-transport-cost');
    var personnelCost=totalStaff*unitCost;
    data.expenses.personnel.total=personnelCost;
    txt('total-personnel-cost',fmt(personnelCost)+' TL');

    var totalLiters=0;
    ['kbenzin','motorin','lpg'].forEach(function(p){totalLiters+=data.sales.pump[p].monthly;});
    ['kbenzin','motorin'].forEach(function(p){totalLiters+=(data.sales.vehicle[p]?.monthly||0);});
    var electricityCost=val('electricity-per-liter')*totalLiters;
    data.expenses.electricity.total=electricityCost;
    txt('total-fuel-liters-display',fmt(totalLiters,true)+' Litre');
    txt('total-electricity-cost',fmt(electricityCost)+' TL');

    var deliveryLiters=data.sales.pump.kbenzin.monthly+data.sales.pump.motorin.monthly;
    var trips=deliveryLiters>0?Math.ceil(deliveryLiters/24600):0;
    var transportCost=trips*val('transport-unit-cost');
    data.expenses.transport.total=transportCost;
    txt('total-fuel-delivery-liters-display',fmt(deliveryLiters,true)+' Litre');
    txt('delivery-trips-display',''+trips);
    txt('total-transport-cost',fmt(transportCost)+' TL');

    var fuelRevenue=0;
    ['kbenzin','motorin','lpg'].forEach(function(p){fuelRevenue+=data.fuel[p].stationSales*data.sales.pump[p].monthly;});
    ['kbenzin','motorin'].forEach(function(p){fuelRevenue+=data.fuel[p].pump*(data.sales.vehicle[p]?.monthly||0);});
    var marketRevenue=0;
    ['market','tekel','madeni','yikama'].forEach(function(t){marketRevenue+=data.sales.market[t].monthly;});
    var totalRevenue=fuelRevenue+marketRevenue;
    var ccRevenue=totalRevenue*(val('credit-card-ratio')/100);
    var posCost=ccRevenue*(val('pos-commission')/100);
    data.expenses.pos.total=posCost;
    txt('total-credit-card-revenue-display',fmt(ccRevenue)+' TL');
    txt('total-pos-cost',fmt(posCost)+' TL');

    var baseOther=val('water-cost')+val('maintenance-cost')+val('rent-cost')+val('finance-cost');
    var dynamicOther=0;
    document.querySelectorAll('#other-expenses-container input.dynamic-expense').forEach(function(el){dynamicOther+=safeNum(el.value);});
    var totalOther=baseOther+dynamicOther;
    data.expenses.other.total=totalOther;
    txt('total-other-costs',fmt(totalOther)+' TL');

    var totalExpenses=personnelCost+electricityCost+transportCost+posCost+totalOther;
    txt('total-expenses',fmt(totalExpenses)+' TL');
    data.results.totalExpenses=totalExpenses;

    syncNonOperating();
    data.results.nonOpNet=data.nonOperating.net;

    var netProfit=operationProfit+data.nonOperating.net-totalExpenses;
    txt('net-profit-loss',fmt(netProfit)+' TL');
    var netEl=document.getElementById('net-profit-loss');
    if(netEl){netEl.className='hero-val '+(netProfit>=0?'profit':'loss');}
    data.results.netProfit=netProfit;

    var nkPage=document.getElementById('net-kar');
    if(nkPage&&nkPage.classList.contains('active'))renderNetProfit();
}

function renderNetProfit(){
    var kbenzinProfit=data.sales.pump.kbenzin.profit+(data.sales.vehicle.kbenzin?.profit||0);
    var motorinProfit=data.sales.pump.motorin.profit+(data.sales.vehicle.motorin?.profit||0);
    var lpgProfit=data.sales.pump.lpg.profit;
    txt('nk-profit-kbenzin',fmt(kbenzinProfit)+' TL');
    txt('nk-profit-motorin',fmt(motorinProfit)+' TL');
    txt('nk-profit-lpg',fmt(lpgProfit)+' TL');
    txt('nk-profit-market',fmt(data.sales.market.market.profit)+' TL');
    txt('nk-profit-tekel',fmt(data.sales.market.tekel.profit)+' TL');
    txt('nk-profit-madeni',fmt(data.sales.market.madeni.profit)+' TL');
    txt('nk-profit-yikama',fmt(data.sales.market.yikama.profit)+' TL');

    var incomeList=document.getElementById('nk-nonop-income-list');
    if(incomeList){
        incomeList.innerHTML='';
        data.nonOperating.incomes.forEach(function(item){
            if(item.amount>0){
                var d=document.createElement('div');d.className='item';
                d.innerHTML='<span class="lbl">'+(item.name||'Gelir')+'</span><span class="val positive">'+fmt(item.amount)+' TL</span>';
                incomeList.appendChild(d);
            }
        });
    }
    txt('nk-subtotal-nonop-income',fmt(data.nonOperating.incomes.reduce(function(s,i){return s+i.amount;},0))+' TL');

    var expenseList=document.getElementById('nk-nonop-expense-list');
    if(expenseList){
        expenseList.innerHTML='';
        data.nonOperating.expenses.forEach(function(item){
            if(item.amount>0){
                var d=document.createElement('div');d.className='item';
                d.innerHTML='<span class="lbl">'+(item.name||'Gider')+'</span><span class="val negative">'+fmt(item.amount)+' TL</span>';
                expenseList.appendChild(d);
            }
        });
    }
    txt('nk-subtotal-nonop-expense',fmt(data.nonOperating.expenses.reduce(function(s,e){return s+e.amount;},0))+' TL');

    var fuelProfit=kbenzinProfit+motorinProfit+lpgProfit;
    var marketProfit=0;
    ['market','tekel','madeni','yikama'].forEach(function(t){marketProfit+=data.sales.market[t].profit;});
    txt('nk-total-profit',fmt(data.results.operationProfit||0)+' TL');
    txt('nk-subtotal-fuel',fmt(fuelProfit)+' TL');
    txt('nk-subtotal-market',fmt(marketProfit)+' TL');
    var cts=val('count-pompa')+val('count-market')+val('count-yikama')+val('count-idari');
    var uc=val('unit-net-salary')+val('unit-sgk')+val('unit-meal')+val('unit-transport-cost');
    txt('nk-expense-personnel',fmt(cts*uc)+' TL');
    var ecEl=document.getElementById('total-electricity-cost');
    txt('nk-expense-electricity',ecEl?ecEl.textContent:'0,00 TL');
    var tcEl=document.getElementById('total-transport-cost');
    txt('nk-expense-transport',tcEl?tcEl.textContent:'0,00 TL');
    var pcEl=document.getElementById('total-pos-cost');
    txt('nk-expense-pos',pcEl?pcEl.textContent:'0,00 TL');
    var ocEl=document.getElementById('total-other-costs');
    txt('nk-expense-other',ocEl?ocEl.textContent:'0,00 TL');
    var teEl=document.getElementById('total-expenses');
    txt('nk-total-expense',teEl?teEl.textContent:'0,00 TL');
}

window.addEventListener('DOMContentLoaded',function(){
    recalculate();
    var firstTab=document.querySelector('.tab-btn');
    if(firstTab)firstTab.setAttribute('aria-selected','true');
    document.querySelectorAll('input[inputmode="decimal"]').forEach(function(el){
        el.addEventListener('blur',function(){
            if(!this.value)return;
            var raw=this.value.replace(/\\./g,'').replace(',','.');
            var num=parseFloat(raw);
            if(isNaN(num))return;
            var hasDecimal=this.value.includes(',')||this.value.includes('.');
            if(hasDecimal||this.getAttribute('step')==='0.01'||this.getAttribute('step')==='0.001'){
                this.value=num.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
            }else{
                this.value=num.toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:0});
            }
        });
        el.addEventListener('focus',function(){
            var raw=this.value.replace(/\\./g,'').replace(',','.');
            var num=parseFloat(raw);
            if(!isNaN(num))this.value=num;
        });
    });
});
window.debouncedRecalculate=debouncedRecalculate;
window.addOtherExpense=addOtherExpense;
window.addNonOperatingIncome=addNonOperatingIncome;
window.addNonOperatingExpense=addNonOperatingExpense;
window.removeNonOp=removeNonOp;
window.syncNonOperating=syncNonOperating;
})();
<\/script>
</body>
</html>`;

fs.writeFileSync('akaryakit.html', html);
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
const CALC_ID = '6aaf25d8-1b0d-40fc-923c-c0a8abb18691';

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
