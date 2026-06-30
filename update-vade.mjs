import 'dotenv/config';
import fetch from 'node-fetch';
import fs from 'fs';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE';

const CALC_ID = 'd61675af-155c-49f9-8eed-b9e173282e9d';

const newHtml = `<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
    <title>Vade Hesaplama</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@500;600;700;800;900&display=swap" rel="stylesheet">
    <style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{background:transparent!important}
body{font-family:'Inter',-apple-system,BlinkMacSystemFont,sans-serif;background:linear-gradient(180deg,#f8fafc 0%,#ffffff 50%,#f5f3ff 100%)!important;min-height:100vh;padding:20px 16px!important;color:#1e293b;overflow-x:hidden;overflow-y:visible!important;-webkit-font-smoothing:antialiased}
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
.tabs{display:flex;background:rgba(255,255,255,.7);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(167,139,250,.18);border-radius:16px;padding:6px;margin-bottom:18px;box-shadow:0 4px 14px rgba(139,92,246,.06);gap:6px;flex-wrap:wrap}
.tab{flex:1;padding:12px 18px;border:none;background:transparent;color:#64748b;font-size:.92rem;font-weight:600;border-radius:11px;cursor:pointer;transition:all .25s;text-align:center;font-family:inherit;min-width:140px}
.tab:hover{background:rgba(139,92,246,.06);color:#1e293b}
.tab.active{background:linear-gradient(135deg,#8b5cf6 0%,#d946ef 100%);color:#fff;box-shadow:0 4px 14px rgba(139,92,246,.35)}
.tab-content{display:none;animation:su .3s ease}
.tab-content.active{display:block}
.card{background:rgba(255,255,255,.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(167,139,250,.18);border-radius:20px;padding:22px;box-shadow:0 8px 32px rgba(139,92,246,.08),0 0 0 1px rgba(255,255,255,.5) inset;margin-bottom:20px}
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
input[type="text"],input[type="number"],input[type="date"],select,textarea{width:100%;padding:11px 14px;background:#fff;border:1.5px solid #e2e8f0;border-radius:10px;color:#0f172a;font-size:1rem;font-weight:700;transition:all .25s;font-family:inherit;box-shadow:none;outline:none}
input[type="number"]{-moz-appearance:textfield}
input[type="number"]::-webkit-outer-spin-button,input[type="number"]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}
input:focus,select:focus,textarea:focus{border-color:#8b5cf6;box-shadow:0 0 0 3px rgba(139,92,246,.15);background:#fff}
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
.result-row:hover{border-color:rgba(167,139,250,.3);transform:translateX(3px)}
.result-row .rl{color:#475569;font-weight:600;font-size:.9rem}
.result-row .rv{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#1e293b;font-weight:800;font-size:1.05rem}
.result-row.total{background:linear-gradient(135deg,#8b5cf6,#d946ef);border-color:transparent}
.result-row.total .rl,.result-row.total .rv{color:#fff}
.result-row-diff{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;background:rgba(139,92,246,.04);border-radius:12px;border:1.5px solid rgba(139,92,246,.2);margin-bottom:10px}
.result-row-diff .rl{color:#6d28d9;font-weight:600;font-size:.9rem}
.result-row-diff .rv{font-family:'Plus Jakarta Sans','Inter',sans-serif;color:#6d28d9;font-weight:800;font-size:1.05rem}
.info-box{background:linear-gradient(135deg,rgba(59,130,246,.06),rgba(99,102,241,.04));border:1.5px solid rgba(59,130,246,.2);border-radius:14px;padding:14px 18px;color:#1e40af;font-size:.88rem;line-height:1.5;margin-top:8px}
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
input[placeholder]{color:#94a3b8!important;font-weight:400!important}
@keyframes su{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@media(max-width:480px){.tab{min-width:100%;font-size:.88rem;padding:10px}.result-card .rvalue{font-size:1.1rem}}
    </style>
</head>
<body>
<div class="orbs" aria-hidden="true"><div class="orb orb-1"></div><div class="orb orb-2"></div><div class="orb orb-3"></div><div class="orb orb-4"></div></div>
<div class="dot-grid" aria-hidden="true"></div>
<div class="container">
    <div class="page-header">
        <div class="pill"><span class="dot"></span><span class="text">Finans · Tarih</span></div>
        <h1>Vade Hesaplama</h1>
        <p class="subtitle">İki tarih arası gün hesaplayın veya tarihe vade ekleyin.</p>
    </div>

    <div class="tabs" role="tablist">
        <button class="tab active" data-tab="tab1" role="tab" aria-selected="true">İki Tarih Arası</button>
        <button class="tab" data-tab="tab2" role="tab" aria-selected="false">Tarihe Gün Ekle</button>
    </div>

    <div class="tab-content active" id="tab1">
        <div class="card">
            <div class="card-title"><span class="ico">📅</span> Tarih Aralığı Girin</div>
            <div class="input-grid">
                <div class="input-group"><label class="field" for="baslangic"><span class="ico">🏁</span> Başlangıç Tarihi</label><div class="input-wrap"><input type="date" id="baslangic"></div></div>
                <div class="input-group"><label class="field" for="bitis"><span class="ico">🏁</span> Bitiş Tarihi</label><div class="input-wrap"><input type="date" id="bitis"></div></div>
            </div>
        </div>
        <button class="calc-btn" id="calcBtn" type="button"><span>🧮</span><span>Hesapla</span></button>
        <div class="empty-state" id="emptyState"><div class="ic">💡</div><p class="t">Değerleri girin, sonuçlar burada görünsün</p><p class="s">Hesapla butonuna bastığınızda sonuçlar burada listelenecek.</p></div>
        <div class="results hidden" id="results">
            <div class="headline"><div class="headline-label" id="hlLabel">Toplam Gün</div><div class="headline-value" id="hlValue">0</div><div class="headline-sub" id="hlSub">—</div></div>
            <div class="result-grid">
                <div class="result-card"><div class="rlabel">Yıl</div><div class="rvalue" id="rYil">0</div></div>
                <div class="result-card"><div class="rlabel">Ay</div><div class="rvalue" id="rAy">0</div></div>
                <div class="result-card"><div class="rlabel">Hafta</div><div class="rvalue" id="rHafta">0</div></div>
                <div class="result-card highlight"><div class="rlabel">Gün</div><div class="rvalue" id="rGun">0</div></div>
                <div class="result-card"><div class="rlabel">İş Günü</div><div class="rvalue" id="rIsGunu">0</div></div>
                <div class="result-card"><div class="rlabel">Hafta Sonu</div><div class="rvalue" id="rHaftaSonu">0</div></div>
            </div>
        </div>
        <p class="info-box"><strong>💡 Not:</strong> Hafta sonları (Cumartesi-Pazar) otomatik olarak iş günü sayılmaz.</p>
    </div>

    <div class="tab-content" id="tab2">
        <div class="card">
            <div class="card-title"><span class="ico">➕</span> Tarihe Vade Günü Ekle</div>
            <div class="input-grid">
                <div class="input-group"><label class="field" for="addStart"><span class="ico">📅</span> Başlangıç Tarihi</label><div class="input-wrap"><input type="date" id="addStart"></div></div>
                <div class="input-group"><label class="field" for="addDays"><span class="ico">🔢</span> Eklenecek Gün Sayısı</label><div class="input-wrap"><input type="number" id="addDays" min="1" value="40" placeholder="40"></div></div>
            </div>
        </div>
        <button class="calc-btn" id="addCalcBtn" type="button"><span>📅</span><span>Vade Hesapla</span></button>
        <div class="empty-state" id="addEmpty"><div class="ic">💡</div><p class="t">Tarih ve gün sayısı girin</p><p class="s">Hesapla butonuna bastığınızda takvim günü ve iş günü olarak iki sonuç görünür.</p></div>
        <div class="results hidden" id="addResults">
            <div class="result-grid" style="grid-template-columns:repeat(2,1fr);margin-bottom:16px">
                <div class="result-card highlight">
                    <div class="rlabel">📆 Takvim Günü<br><small style="font-weight:400;text-transform:none;color:#64748b">(Resmi tatil dahil)</small></div>
                    <div class="rvalue" id="addCalendarResult">—</div>
                    <div style="font-size:.78rem;color:#64748b;margin-top:6px" id="addCalendarDate">—</div>
                </div>
                <div class="result-card highlight">
                    <div class="rlabel">💼 İş Günü<br><small style="font-weight:400;text-transform:none;color:#64748b">(Resmi tatil hariç)</small></div>
                    <div class="rvalue" id="addBusinessResult">—</div>
                    <div style="font-size:.78rem;color:#64748b;margin-top:6px" id="addBusinessDate">—</div>
                </div>
            </div>
            <div id="addHolidayInfo" style="display:none">
                <div class="info-box" id="addHolidayBox" style="margin-top:0"></div>
            </div>
        </div>
        <p class="info-box" style="margin-top:12px"><strong>💡 Bilgi:</strong> İş günü hesaplamasında hafta sonları (Cumartesi-Pazar) ve <strong>Türkiye resmi tatilleri</strong> (Yılbaşı, 23 Nisan, 1 Mayıs, 19 Mayıs, 15 Temmuz, 30 Ağustos, 29 Ekim, Ramazan Bayramı, Kurban Bayramı) çıkarılarak hesaplanır.</p>
    </div>
</div>

<script>
(function(){
    // TAB SWITCHING
    document.querySelectorAll('.tab').forEach(function(tab){
        tab.addEventListener('click', function(){
            var id = this.getAttribute('data-tab');
            document.querySelectorAll('.tab').forEach(function(t){t.classList.remove('active');t.setAttribute('aria-selected','false')});
            document.querySelectorAll('.tab-content').forEach(function(c){c.classList.remove('active')});
            this.classList.add('active');
            this.setAttribute('aria-selected','true');
            document.getElementById(id).classList.add('active');
        });
    });

    // HOLIDAY DATA - Türkiye Resmi Tatilleri
    var HOLIDAYS = {
        fixed: [
            { month: 1, day: 1, name: 'Yılbaşı' },
            { month: 4, day: 23, name: 'Ulusal Egemenlik ve Çocuk Bayramı' },
            { month: 5, day: 1, name: 'Emek ve Dayanışma Günü' },
            { month: 5, day: 19, name: 'Atatürk\'ü Anma, Gençlik ve Spor Bayramı' },
            { month: 7, day: 15, name: 'Demokrasi ve Milli Birlik Günü' },
            { month: 8, day: 30, name: 'Zafer Bayramı' },
            { month: 10, day: 29, name: 'Cumhuriyet Bayramı' }
        ],
        religious: {
            2024: {
                ramazan: [{date:'2024-04-10',name:'Ramazan Bayramı 1. Gün'},{date:'2024-04-11',name:'Ramazan Bayramı 2. Gün'},{date:'2024-04-12',name:'Ramazan Bayramı 3. Gün'}],
                kurban: [{date:'2024-06-16',name:'Kurban Bayramı Arefesi'},{date:'2024-06-17',name:'Kurban Bayramı 1. Gün'},{date:'2024-06-18',name:'Kurban Bayramı 2. Gün'},{date:'2024-06-19',name:'Kurban Bayramı 3. Gün'},{date:'2024-06-20',name:'Kurban Bayramı 4. Gün'}]
            },
            2025: {
                ramazan: [{date:'2025-03-30',name:'Ramazan Bayramı 1. Gün'},{date:'2025-03-31',name:'Ramazan Bayramı 2. Gün'},{date:'2025-04-01',name:'Ramazan Bayramı 3. Gün'}],
                kurban: [{date:'2025-06-05',name:'Kurban Bayramı Arefesi'},{date:'2025-06-06',name:'Kurban Bayramı 1. Gün'},{date:'2025-06-07',name:'Kurban Bayramı 2. Gün'},{date:'2025-06-08',name:'Kurban Bayramı 3. Gün'},{date:'2025-06-09',name:'Kurban Bayramı 4. Gün'}]
            },
            2026: {
                ramazan: [{date:'2026-03-20',name:'Ramazan Bayramı 1. Gün'},{date:'2026-03-21',name:'Ramazan Bayramı 2. Gün'},{date:'2026-03-22',name:'Ramazan Bayramı 3. Gün'}],
                kurban: [{date:'2026-05-26',name:'Kurban Bayramı Arefesi'},{date:'2026-05-27',name:'Kurban Bayramı 1. Gün'},{date:'2026-05-28',name:'Kurban Bayramı 2. Gün'},{date:'2026-05-29',name:'Kurban Bayramı 3. Gün'},{date:'2026-05-30',name:'Kurban Bayramı 4. Gün'}]
            },
            2027: {
                ramazan: [{date:'2027-03-09',name:'Ramazan Bayramı 1. Gün'},{date:'2027-03-10',name:'Ramazan Bayramı 2. Gün'},{date:'2027-03-11',name:'Ramazan Bayramı 3. Gün'}],
                kurban: [{date:'2027-05-16',name:'Kurban Bayramı Arefesi'},{date:'2027-05-17',name:'Kurban Bayramı 1. Gün'},{date:'2027-05-18',name:'Kurban Bayramı 2. Gün'},{date:'2027-05-19',name:'Kurban Bayramı 3. Gün'},{date:'2027-05-20',name:'Kurban Bayramı 4. Gün'}]
            }
        }
    };

    function isHoliday(date) {
        var y = date.getFullYear();
        var m = date.getMonth() + 1;
        var d = date.getDate();
        var dow = date.getDay();
        var ymd = y + '-' + String(m).padStart(2,'0') + '-' + String(d).padStart(2,'0');

        if (dow === 0 || dow === 6) return { isHoliday: true, name: dow === 0 ? 'Pazar (Hafta Sonu)' : 'Cumartesi (Hafta Sonu)' };

        for (var i = 0; i < HOLIDAYS.fixed.length; i++) {
            var h = HOLIDAYS.fixed[i];
            if (h.month === m && h.day === d) return { isHoliday: true, name: h.name };
        }

        var yearly = HOLIDAYS.religious[y];
        if (yearly) {
            var all = (yearly.ramazan || []).concat(yearly.kurban || []);
            for (var j = 0; j < all.length; j++) {
                if (all[j].date === ymd) return { isHoliday: true, name: all[j].name };
            }
        }
        return { isHoliday: false, name: '' };
    }

    function formatDate(date) {
        var d = date.getDate();
        var m = date.getMonth() + 1;
        var y = date.getFullYear();
        var days = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
        return String(d).padStart(2,'0') + '.' + String(m).padStart(2,'0') + '.' + y + ' (' + days[date.getDay()] + ')';
    }

    function formatDateShort(date) {
        var d = date.getDate();
        var m = date.getMonth() + 1;
        var y = date.getFullYear();
        return String(d).padStart(2,'0') + '.' + String(m).padStart(2,'0') + '.' + y;
    }

    function addCalendarDays(startDate, n) {
        var d = new Date(startDate);
        d.setDate(d.getDate() + n);
        return d;
    }

    function addBusinessDays(startDate, n) {
        var d = new Date(startDate);
        d.setDate(d.getDate() + 1); // start from next day
        var remaining = n;
        var passedHolidays = [];
        while (remaining > 0) {
            var h = isHoliday(d);
            if (!h.isHoliday) {
                remaining--;
                if (remaining === 0) break;
            } else {
                passedHolidays.push(h.name);
            }
            d.setDate(d.getDate() + 1);
        }
        return { date: d, holidays: passedHolidays };
    }

    function diffBusinessDays(startDate, endDate) {
        var count = 0;
        var d = new Date(startDate);
        d.setDate(d.getDate() + 1);
        while (d <= endDate) {
            if (!isHoliday(d).isHoliday) count++;
            d.setDate(d.getDate() + 1);
        }
        return count;
    }

    // TAB 1: İki Tarih Arası
    var btn = document.getElementById('calcBtn');
    btn.addEventListener('click', function(){
        var b = document.getElementById('baslangic').value;
        var t = document.getElementById('bitis').value;
        if(!b || !t){ alert('Lütfen her iki tarihi de girin!'); return; }
        var start = new Date(b);
        var end = new Date(t);
        if(end < start){ alert('Bitiş tarihi başlangıçtan önce olamaz!'); return; }

        var yil = end.getFullYear() - start.getFullYear();
        var ay = end.getMonth() - start.getMonth();
        var gun = end.getDate() - start.getDate();
        if(gun < 0){ ay--; gun += new Date(end.getFullYear(), end.getMonth(), 0).getDate(); }
        if(ay < 0){ yil--; ay += 12; }

        var toplamGun = Math.round((end - start) / 86400000) + 1;
        var hafta = Math.floor(toplamGun / 7);
        var isGunu = diffBusinessDays(start, end);
        var haftaSonu = toplamGun - isGunu;

        document.getElementById('rYil').textContent = yil;
        document.getElementById('rAy').textContent = ay;
        document.getElementById('rHafta').textContent = hafta;
        document.getElementById('rGun').textContent = toplamGun;
        document.getElementById('rIsGunu').textContent = isGunu;
        document.getElementById('rHaftaSonu').textContent = haftaSonu;
        document.getElementById('hlLabel').textContent = 'Toplam Süre';
        document.getElementById('hlValue').textContent = toplamGun + ' gün';
        document.getElementById('hlSub').innerHTML = '<b>' + yil + '</b> yıl <b>' + ay + '</b> ay <b>' + gun + '</b> gün';

        document.getElementById('emptyState').classList.add('hidden');
        document.getElementById('results').classList.remove('hidden');
    });

    document.addEventListener('keypress', function(e){
        if(e.key === 'Enter' && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) {
            var activeTab = document.querySelector('.tab.active').getAttribute('data-tab');
            if (activeTab === 'tab1') btn.click();
        }
    });

    // TAB 2: Tarihe Gün Ekle
    document.getElementById('addCalcBtn').addEventListener('click', function(){
        var b = document.getElementById('addStart').value;
        var n = parseInt(document.getElementById('addDays').value, 10);

        if(!b){ alert('Lütfen başlangıç tarihi seçin!'); return; }
        if(isNaN(n) || n < 1){ alert('Lütfen geçerli bir gün sayısı girin!'); return; }

        var startDate = new Date(b);

        // Calendar days (simple addition)
        var calResult = addCalendarDays(startDate, n);

        // Business days
        var bizResult = addBusinessDays(startDate, n);
        var bizDate = bizResult.date;
        var passedHolidays = bizResult.holidays;

        document.getElementById('addCalendarResult').textContent = n + ' gün';
        document.getElementById('addCalendarDate').textContent = formatDate(calResult);

        document.getElementById('addBusinessResult').textContent = n + ' iş günü';
        document.getElementById('addBusinessDate').textContent = formatDate(bizDate);

        // Holiday info
        var hInfo = document.getElementById('addHolidayInfo');
        var hBox = document.getElementById('addHolidayBox');
        if (passedHolidays.length > 0) {
            hInfo.style.display = 'block';
            hBox.innerHTML = '<strong>Atlanan tatiller:</strong> ' + passedHolidays.join(', ');
        } else {
            hInfo.style.display = 'none';
        }

        document.getElementById('addEmpty').classList.add('hidden');
        document.getElementById('addResults').classList.remove('hidden');
    });

    // Default dates for Tab 1
    var today = new Date().toISOString().split('T')[0];
    document.getElementById('baslangic').value = today;
    var nm = new Date(); nm.setDate(nm.getDate() + 30);
    document.getElementById('bitis').value = nm.toISOString().split('T')[0];

    // Default dates for Tab 2
    document.getElementById('addStart').value = today;
    document.getElementById('addDays').value = 40;

    // Auto-calculate Tab 1 on load
    btn.click();
})();
</script>
</body>
</html>`;

async function main() {
    console.log('Updating vade-hesaplama...');
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/calculations?id=eq.${CALC_ID}`, {
        method: 'PATCH',
        headers: {
            'apikey': SERVICE_KEY,
            'Authorization': `Bearer ${SERVICE_KEY}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ custom_html: newHtml })
    });

    if (resp.status === 204 || resp.status === 200) {
        console.log('SUCCESS: vade-hesaplama updated!');
    } else {
        const text = await resp.text();
        console.error('Error:', resp.status, text);
    }
}

main().catch(console.error);