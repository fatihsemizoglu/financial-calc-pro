import fs from 'fs';
import fetch from 'node-fetch';

const html = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>İdeal Kilo Hesaplama</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800;900&display=swap" rel="stylesheet"><style>*{margin:0;padding:0;box-sizing:border-box}
html,body{background:transparent!important}
body{font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;background:linear-gradient(180deg,#f8fafc 0%,#ffffff 50%,#f5f3ff 100%)!important;padding:20px 16px 0!important;color:#1e293b;overflow-x:hidden;overflow-y:visible!important;-webkit-font-smoothing:antialiased}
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
.card-title{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.05rem;font-weight:700;margin-bottom:14px;display:flex;align-items:center;gap:10px}
.card-title .ico{width:32px;height:32px;display:inline-flex;align-items:center;justify-content:center;border-radius:10px;background:linear-gradient(135deg,rgba(139,92,246,.15),rgba(217,70,239,.15));font-size:1rem;flex-shrink:0}
.input-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
@media(max-width:600px){.input-grid{grid-template-columns:1fr}}
.input-group{background:rgba(255,255,255,.6);padding:14px 16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.15);transition:all .3s}
.input-group:hover{border-color:rgba(167,139,250,.35)}
.input-group:focus-within{border-color:#8b5cf6;background:#fff;box-shadow:0 0 0 4px rgba(139,92,246,.12)}
label.field{display:flex;align-items:center;gap:8px;margin-bottom:8px;color:#475569;font-size:.85rem;font-weight:600}
label.field .ico{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:linear-gradient(135deg,rgba(139,92,246,.12),rgba(217,70,239,.12));font-size:.95rem;flex-shrink:0}
.input-wrap{position:relative;display:flex;align-items:center}
input,select,textarea{padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#000;font-size:1rem;font-weight:700;transition:all .25s;font-family:inherit;box-shadow:none;outline:none}
input{width:100%}
input:hover{border-color:#c4b5fd;box-shadow:0 2px 8px rgba(139,92,246,.06)}
input:focus,select:focus,textarea:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15);background:#fff}
input::placeholder{color:#94a3b8;font-weight:400}
select{appearance:none;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238b5cf6' stroke-width='2.5'><polyline points='6 9 12 15 18 9'/></svg>")!important;background-repeat:no-repeat!important;background-position:right 14px center!important;padding-right:36px!important}
.unit{position:absolute;right:14px;color:#94a3b8;font-size:.85rem;font-weight:600;pointer-events:none}
.radio-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px;margin-top:4px}
.radio-opt{position:relative}
.radio-opt input[type="radio"]{position:absolute;opacity:0;pointer-events:none}
.radio-opt label{display:flex;align-items:center;justify-content:center;padding:10px 6px;border:1.5px solid rgba(167,139,250,.2);border-radius:10px;text-align:center;cursor:pointer;font-weight:600;font-size:.82rem;color:#475569;background:#fff;transition:all .25s;min-height:40px;line-height:1.2}
.radio-opt input[type="radio"]:checked+label{background:linear-gradient(135deg,rgba(139,92,246,.1),rgba(217,70,239,.08));border-color:#8b5cf6;color:#6d28d9;box-shadow:0 2px 8px rgba(139,92,246,.18);font-weight:700}
.radio-opt label:hover{border-color:rgba(139,92,246,.4)}
.calc-btn{width:100%;padding:16px;background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 50%,#6366f1 100%);background-size:200% 200%;color:#fff;border:none;border-radius:14px;font-size:1.05rem;font-weight:700;cursor:pointer;transition:all .3s;box-shadow:0 10px 28px rgba(139,92,246,.35);display:flex;align-items:center;justify-content:center;gap:10px;letter-spacing:.2px;font-family:inherit;animation:gs 6s ease infinite;margin-bottom:20px}
.calc-btn:hover{transform:translateY(-2px);box-shadow:0 14px 32px rgba(139,92,246,.5)}
.calc-btn:active{transform:translateY(0)}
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
.headline-sub b{color:#1e293b}
.result-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:18px}
@media(max-width:700px){.result-grid{grid-template-columns:repeat(2,1fr)}}
.result-card{background:#fff;padding:16px 14px;border-radius:14px;border:1.5px solid rgba(167,139,250,.12);box-shadow:0 2px 8px rgba(139,92,246,.04);transition:all .3s;text-align:center}
.result-card:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(139,92,246,.1);border-color:rgba(167,139,250,.3)}
.result-card .rlabel{color:#64748b;font-size:.76rem;font-weight:600;margin-bottom:6px;text-transform:uppercase;letter-spacing:.4px}
.result-card .rvalue{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-size:1.3rem;font-weight:800}
.result-card.highlight{background:linear-gradient(135deg,rgba(139,92,246,.08),rgba(217,70,239,.06));border-color:rgba(139,92,246,.4)}
.result-card.highlight .rvalue{background:linear-gradient(135deg,#8b5cf6,#d946ef);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
.result-row{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:#fff;border-radius:12px;border:1.5px solid rgba(167,139,250,.12);margin-bottom:8px;transition:all .25s}
.result-row:hover{border-color:rgba(139,92,246,.3);transform:translateX(3px)}
.result-row .rl{color:#475569;font-weight:600;font-size:.9rem}
.result-row .rv{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-weight:800;font-size:1.05rem}
.result-row.total{background:linear-gradient(135deg,#8b5cf6,#d946ef);border-color:transparent}
.result-row.total .rl,.result-row.total .rv{color:#fff}
.info-box{background:linear-gradient(135deg,rgba(59,130,246,.06),rgba(99,102,241,.04));border:1.5px solid rgba(59,130,246,.2);border-radius:14px;padding:14px 18px;color:#1e40af;font-size:.88rem;line-height:1.5;margin-top:8px}
.tabs{display:flex;background:rgba(255,255,255,.7);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(167,139,250,.18);border-radius:16px;padding:6px;margin-bottom:18px;box-shadow:0 4px 14px rgba(139,92,246,.06);gap:6px;flex-wrap:wrap}
.tab{flex:1;padding:12px 18px;border:none;background:transparent;color:#475569;font-size:.92rem;font-weight:600;border-radius:11px;cursor:pointer;transition:all .25s;text-align:center;font-family:inherit;min-width:140px}
.tab:hover{background:rgba(139,92,246,.06);color:#1e293b}
.tab.active{background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 100%);color:#fff;box-shadow:0 4px 14px rgba(139,92,246,.35)}
.tab-content{display:none;animation:su .3s ease}
.tab-content.active{display:block}
.slider{width:100%;height:8px;-webkit-appearance:none;appearance:none;background:linear-gradient(to right,#8b5cf6 0%,#d946ef 50%,#6366f1 100%)!important;border-radius:4px;outline:none;padding:0!important;border:none!important}
.slider::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;background:#fff;border:3px solid #8b5cf6;border-radius:50%;cursor:pointer;box-shadow:0 4px 10px rgba(139,92,246,.3)}
.slider::-moz-range-thumb{width:24px;height:24px;background:#fff;border:3px solid #8b5cf6;border-radius:50%;cursor:pointer}
table{width:100%;border-collapse:collapse;margin-bottom:16px;background:transparent!important;font-size:.88rem}
th,td{padding:10px 12px;text-align:left;border-bottom:1px solid rgba(167,139,250,.1);color:#1e293b}
th{background:rgba(139,92,246,.05)!important;font-weight:700;color:#1e293b!important;font-size:.76rem!important;text-transform:uppercase;letter-spacing:.4px;border-bottom:2px solid rgba(167,139,250,.2)}
tbody tr:nth-child(even){background:rgba(139,92,246,.02)!important}
tfoot tr,tfoot td{background:linear-gradient(135deg,rgba(139,92,246,.08),rgba(217,70,239,.06))!important;font-weight:700!important;border-top:2px solid #8b5cf6!important}
input[type="range"]{-webkit-appearance:none;appearance:none;background:transparent}
input[type="date"]{color:#475569}
input[type="date"]::-webkit-calendar-picker-indicator{filter:invert(0.4) sepia(1) saturate(5) hue-rotate(220deg);cursor:pointer}
@keyframes su{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:480px){.tab{min-width:100%;font-size:.88rem;padding:10px}.result-card .rvalue{font-size:1.1rem}}

/* === BMI GAUGE === */
.bmi-gauge{position:relative;width:100%;max-width:380px;margin:0 auto 18px;padding:0 10px}
.bmi-arc{position:relative;width:100%;aspect-ratio:2/1.1}
.gauge-bg{position:absolute;inset:0;background:linear-gradient(90deg,#3b82f6 0%,#10b981 30%,#f59e0b 60%,#ef4444 100%);border-radius:200px 200px 0 0;opacity:.25}
.gauge-cover{position:absolute;left:0;right:0;bottom:0;height:50%;background:linear-gradient(180deg,#fff,#f8fafc);border-radius:0 0 200px 200px}
.gauge-pointer{position:absolute;left:50%;bottom:0;width:3px;height:85%;background:linear-gradient(180deg,#8b5cf6,transparent);transform-origin:bottom center;transform:rotate(0deg);transition:transform .8s cubic-bezier(.34,1.56,.64,1);z-index:3}
.gauge-needle{position:absolute;left:50%;top:0;width:0;height:0;border-left:10px solid transparent;border-right:10px solid transparent;border-top:18px solid #1e293b;transform:translateX(-50%);filter:drop-shadow(0 2px 4px rgba(0,0,0,.3))}
.gauge-center{position:absolute;left:50%;bottom:0;width:18px;height:18px;border-radius:50%;background:linear-gradient(135deg,#8b5cf6,#d946ef);transform:translate(-50%,50%);box-shadow:0 2px 8px rgba(139,92,246,.4);z-index:4}
.gauge-value{position:absolute;left:50%;top:38%;transform:translateX(-50%);font-family:'Plus Jakarta Sans',sans-serif;font-weight:900;font-size:2.4rem;background:linear-gradient(135deg,#8b5cf6,#d946ef);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;z-index:5}
.gauge-label{position:absolute;left:50%;top:18%;transform:translateX(-50%);color:#64748b;font-size:.7rem;font-weight:700;text-transform:uppercase;letter-spacing:1.5px;z-index:5}
.gauge-cat{position:absolute;left:50%;bottom:-28px;transform:translateX(-50%);background:white;padding:4px 12px;border-radius:9999px;font-weight:700;font-size:.82rem;border:1.5px solid #e2e8f0;z-index:5;white-space:nowrap}
.gauge-scales{display:flex;justify-content:space-between;padding:0 8px;margin-top:8px;font-size:.72rem;color:#94a3b8;font-weight:600}
.gauge-scales span{flex:1;text-align:center}
/* === Weight range bar === */
.range-bar{margin:30px 0 8px;padding:0}
.range-track{position:relative;height:38px;background:linear-gradient(90deg,#a5b4fc 0%,#86efac 50%,#fde68a 100%);border-radius:12px;display:flex;align-items:center;padding:0 4px}
.range-marker{position:absolute;top:50%;width:18px;height:30px;background:#1e293b;border-radius:6px;transform:translate(-50%,-50%);transition:left .6s;z-index:3;box-shadow:0 2px 8px rgba(0,0,0,.3)}
.range-marker::after{content:'';position:absolute;top:50%;left:50%;width:8px;height:8px;background:#8b5cf6;border-radius:50%;transform:translate(-50%,-50%)}
.range-labels{display:flex;justify-content:space-between;font-size:.75rem;color:#64748b;font-weight:600;margin-top:6px}
/* === Gender pills === */
.gender-pills{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px}
.gp{position:relative}
.gp input{position:absolute;opacity:0;pointer-events:none;width:auto}
.gp label{display:flex;align-items:center;justify-content:center;padding:12px;border:1.5px solid rgba(167,139,250,.2);border-radius:12px;cursor:pointer;font-weight:700;color:#475569;background:#fff;transition:all .25s;font-size:.92rem}
.gp input:checked+label{background:linear-gradient(135deg,#8b5cf6,#d946ef);color:#fff;border-color:transparent;box-shadow:0 4px 14px rgba(139,92,246,.35)}
.gp label:hover{border-color:rgba(139,92,246,.4)}
/* === Stat grid === */
.stat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px}
@media(max-width:600px){.stat-grid{grid-template-columns:1fr}}
.stat-tile{background:#fff;padding:16px;border-radius:14px;border:1.5px solid rgba(167,139,250,.12);text-align:center;transition:all .3s}
.stat-tile:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(139,92,246,.1)}
.stat-tile .stico{font-size:1.6rem;margin-bottom:6px}
.stat-tile .stval{font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:1.15rem;color:#1e293b}
.stat-tile .stlabel{color:#64748b;font-size:.78rem;margin-top:2px}
.stat-tile.success{background:linear-gradient(135deg,rgba(16,185,129,.08),rgba(20,184,166,.04));border-color:rgba(16,185,129,.3)}
.stat-tile.success .stval{color:#047857}
</style></head><body><div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div><div class="dot-grid" aria-hidden="true"></div><div class="container">
<div class="page-header"><div class="pill"><span class="dot"></span><span class="text">Sağlık · VKİ</span></div><h1>⚖️ \u0130deal Kilo <span class="brand">Hesaplama</span></h1><p class="subtitle">Boy, kilo, yaş ve cinsiyetinize göre VKİ analizi ve ideal kilo aralığı.</p></div>

<div class="card">
  <div class="card-title"><span class="ico">👤</span> Cinsiyet</div>
  <div class="gender-pills">
    <div class="gp"><input type="radio" id="g-male" name="gender" value="male" checked><label for="g-male">👨 Erkek</label></div>
    <div class="gp"><input type="radio" id="g-female" name="gender" value="female"><label for="g-female">👩 Kadın</label></div>
  </div>
</div>

<div class="card">
  <div class="card-title"><span class="ico">📏</span> Ölçüleriniz</div>
  <div class="input-grid">
    <div class="input-group"><label class="field" for="boy"><span class="ico">📏</span> Boy (cm)</label><div class="input-wrap"><input type="text" inputmode="decimal" id="boy" placeholder="170" step="1"><span class="unit">cm</span></div></div>
    <div class="input-group"><label class="field" for="kilo"><span class="ico">⚖️</span> Kilo (kg)</label><div class="input-wrap"><input type="text" inputmode="decimal" id="kilo" placeholder="75" step="0.5"><span class="unit">kg</span></div></div>
    <div class="input-group" style="grid-column:1/-1"><label class="field" for="yas"><span class="ico">🎂</span> Yaş</label><div class="input-wrap"><input type="text" inputmode="decimal" id="yas" placeholder="30" step="1"><span class="unit">yaş</span></div></div>
  </div>
</div>

<button class="calc-btn" id="calcBtn" type="button"><span>⚖️</span><span>VKİ Hesapla</span></button>

<div class="empty-state" id="emptyState"><div class="ic">💡</div><p class="t">Ölçülerinizi girin, analiz burada görünsün</p><p class="s">Boy, kilo, yaş ve cinsiyet bilgilerinizi girip hesaplayın.</p></div>

<div class="results hidden" id="results">
  <div class="bmi-gauge">
    <div class="bmi-arc">
      <div class="gauge-bg"></div>
      <div class="gauge-cover"></div>
      <div class="gauge-pointer" id="gPointer"><div class="gauge-needle"></div></div>
      <div class="gauge-value" id="gValue">0</div>
      <div class="gauge-label">VKİ</div>
      <div class="gauge-center"></div>
      <div class="gauge-cat" id="gCat">—</div>
    </div>
    <div class="gauge-scales"><span>Zayıf<br>&lt;18.5</span><span>Normal<br>18.5-24.9</span><span>Fazla<br>25-29.9</span><span>Obez<br>≥30</span></div>
  </div>

  <div class="stat-grid">
    <div class="stat-tile"><div class="stico">📏</div><div class="stval" id="sBoy">—</div><div class="stlabel">Boy</div></div>
    <div class="stat-tile"><div class="stico">⚖️</div><div class="stval" id="sKilo">—</div><div class="stlabel">Mevcut Kilo</div></div>
    <div class="stat-tile success"><div class="stico">🎯</div><div class="stval" id="sIdeal">—</div><div class="stlabel">İdeal Aralık</div></div>
  </div>

  <div class="card" style="padding:18px">
    <div class="card-title" style="margin-bottom:6px"><span class="ico">📊</span> İdeal Kilo Aralığı</div>
    <div class="range-bar">
      <div class="range-track">
        <div class="range-marker" id="rMarker" style="left:0%"></div>
      </div>
      <div class="range-labels"><span id="rMin">—</span><span id="rCurrent">Sen</span><span id="rMax">—</span></div>
    </div>
  </div>

  <div class="result-grid">
    <div class="result-card highlight"><div class="rlabel">🎯 Durumunuz</div><div class="rvalue" id="durum" style="font-size:1rem">—</div></div>
    <div class="result-card"><div class="rlabel">📈 Fark</div><div class="rvalue" id="fark">—</div></div>
  </div>
</div>

<p class="info-box"><strong>💡 Not:</strong> DSÖ standartlarına göre VKİ 18.5-24.9 arası normal kilodur. Sonuçlar bilgilendirme amaçlıdır.</p>
</div>
<script>
(function(){
  function parseTL(v){if(v===null||v===undefined||v==='')return NaN;return parseFloat(String(v).replace(/\\./g,'').replace(',','.'))||NaN;}
  var boyEl = document.getElementById('boy');
  var kiloEl = document.getElementById('kilo');
  var yasEl = document.getElementById('yas');
  var emptyState = document.getElementById('emptyState');
  var results = document.getElementById('results');
  function hesaplaSilent(){
    var boy = parseTL(boyEl.value), kilo = parseTL(kiloEl.value);
    if(!boy || !kilo || boy < 50 || boy > 250 || kilo < 20 || kilo > 300) {
      emptyState.classList.remove('hidden');
      results.classList.add('hidden');
      return;
    }
    emptyState.classList.add('hidden');
    hesaplaCore();
  }
  function hesapla(){
    var boy = parseTL(boyEl.value), kilo = parseTL(kiloEl.value);
    if(!boy || boy < 50 || boy > 250){emptyState.classList.remove('hidden');results.classList.add('hidden');return}
    if(!kilo || kilo < 20 || kilo > 300){emptyState.classList.remove('hidden');results.classList.add('hidden');return}
    emptyState.classList.add('hidden');
    hesaplaCore();
  }
  function hesaplaCore(){
    var boy = parseTL(boyEl.value), kilo = parseTL(kiloEl.value);
    var yas = parseTL(yasEl.value) || 30;
    var bmi = kilo / Math.pow(boy/100, 2);
    var cat='', cls='';
    if(bmi < 18.5){cat='Zayıf';cls='warning'}
    else if(bmi < 25){cat='Normal Kilolu';cls='success'}
    else if(bmi < 30){cat='Fazla Kilolu';cls='warning'}
    else{cat='Obez';cls='danger'}
    var pos = Math.max(-45, Math.min(45, ((bmi-15)/20)*90 - 45));
    document.getElementById('gPointer').style.transform = 'rotate(' + pos + 'deg)';
    document.getElementById('gValue').textContent = bmi.toFixed(1);
    document.getElementById('gCat').textContent = cat + ' (VKİ: ' + bmi.toFixed(1) + ')';
    document.getElementById('gCat').style.background = cls==='success'?'linear-gradient(135deg,#10b981,#14b8a6)':cls==='warning'?'linear-gradient(135deg,#f59e0b,#fb923c)':'linear-gradient(135deg,#ef4444,#f87171)';
    document.getElementById('gCat').style.color = '#fff';
    document.getElementById('gCat').style.borderColor = 'transparent';
    var hM = boy/100;
    var idealMin = 18.5 * hM * hM;
    var idealMax = 24.9 * hM * hM;
    document.getElementById('sBoy').textContent = boy.toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:0}) + ' cm';
    document.getElementById('sKilo').textContent = kilo.toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1}) + ' kg';
    document.getElementById('sIdeal').textContent = idealMin.toFixed(0) + '-' + idealMax.toFixed(0) + ' kg';
    document.getElementById('rMin').textContent = idealMin.toFixed(0) + ' kg';
    document.getElementById('rMax').textContent = idealMax.toFixed(0) + ' kg';
    document.getElementById('rCurrent').textContent = 'Mevcut: ' + kilo.toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1}) + ' kg';
    var minKilo = 30, maxKilo = 150;
    var markerPos = Math.max(2, Math.min(98, ((kilo - minKilo) / (maxKilo - minKilo)) * 100));
    document.getElementById('rMarker').style.left = markerPos + '%';
    var durum='', fark='';
    if(kilo < idealMin){var d=(idealMin-kilo).toFixed(1);durum='⚠️ '+d+' kg eksik';fark=d+' kg ↑'}
    else if(kilo > idealMax){var d=(kilo-idealMax).toFixed(1);durum='⚠️ +'+d+' kg fazla';fark=d+' kg ↓'}
    else{durum='✅ İdeal aralıkta 🎉';fark='0 kg'}
    document.getElementById('durum').textContent = durum;
    document.getElementById('fark').textContent = fark;
    emptyState.classList.add('hidden');
    results.classList.remove('hidden');
    results.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  document.getElementById('calcBtn').addEventListener('click', hesapla);
  document.addEventListener('keypress', function(e){ if(e.key==='Enter' && (e.target.tagName==='INPUT'||e.target.tagName==='SELECT')) hesapla(); });
  [boyEl, kiloEl, yasEl].forEach(function(el){ el.addEventListener('input', hesaplaSilent); });
  document.querySelectorAll('input[inputmode="decimal"]').forEach(function(el){
    el.addEventListener('blur',function(){
      if(!this.value)return;
      var raw=this.value.replace(/\\./g,'').replace(',','.');
      var num=parseFloat(raw);
      if(isNaN(num))return;
      var hasDecimal=this.value.includes(',')||this.value.includes('.');
      if(hasDecimal||this.getAttribute('step')==='0.5'||this.getAttribute('step')==='0.01'||this.getAttribute('step')==='0.001'){
        this.value=num.toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:2});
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
})();
<\/script>
</body></html>`;

fs.writeFileSync('ideal-kilo.html', html);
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
const CALC_ID = '6e4b1b88-ef17-429f-bbf5-970ea461639d';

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
