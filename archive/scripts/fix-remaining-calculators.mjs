import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const SUPA_URL = 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SUPA_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE';

const sb = createClient(SUPA_URL, SUPA_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const BLUR_HANDLER_PATTERN = `(function(){document.querySelectorAll('input[type="number"]').forEach(function(el){el.addEventListener('focus',function(){if(this.value==='0'||this.value===0)this.select()});el.addEventListener('blur',function(){if(this.value===''||this.value===null)this.value='0'})});document.querySelectorAll('input[type="text"]').forEach(function(el){el.addEventListener('focus',function(){if(this.value)this.select()})})})();`;

const FMT_FUNCTIONS = `
  function __parseTR(v) {
    if (!v && v !== 0) return 0;
    var s = String(v).replace(/\\./g, '').replace(',', '.');
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }
  function __fmtTR(v, dec) {
    if (v === null || v === undefined || v === '') return '';
    var n = typeof v === 'number' ? v : parseFloat(String(v).replace(/\\./g, '').replace(',', '.'));
    if (isNaN(n)) return '';
    dec = dec !== undefined ? dec : 2;
    return n.toLocaleString('tr-TR', {minimumFractionDigits: dec, maximumFractionDigits: dec});
  }
`;

const FMT_BLUR_HANDLERS = `
  document.querySelectorAll('input[type=\"text\"][inputmode=\"decimal\"]').forEach(function(el) {
    el.addEventListener('blur', function() {
      if (this.value.trim() !== '') {
        var n = __parseTR(this.value);
        this.value = n.toLocaleString('tr-TR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
      }
    });
    el.addEventListener('focus', function() { this.select(); });
  });
`;

// Helper: change all <input type="number"> to <input type="text" inputmode="decimal">
// Also add inputmode=decimal to any existing <input type="text"> that lacks it
function fixInputTypes(h) {
  h = h.replace(/<input\s+type="number"/gi, '<input type="text" inputmode="decimal"');
  h = h.replace(/<input\s+type='number'/gi, "<input type='text' inputmode='decimal'");
  return h;
}

// Helper: remove value="..." from text inputs (keep radio/checkbox values)
function removeValues(h) {
  return h.replace(/(<input[^>]*?)\s+value="[^"]*"/g, (m, before) => {
    if (/type=["'](radio|checkbox)["']/i.test(before)) return m;
    return before;
  });
}

// Helper: add color:#000 to input styles
function addBlackColor(h) {
  if (!h.includes('color:#000') && !h.includes('color: #000') && !h.includes('color:  #000')) {
    h = h.replace('</style>', 'input { color: #000 !important; }\n</style>');
  }
  return h;
}

// Helper: inject TR format functions before </script>
function injectFormatJS(h, includeHandlers) {
  var js = FMT_FUNCTIONS;
  if (includeHandlers !== false) js += FMT_BLUR_HANDLERS;
  h = h.replace('</script>', js + '\n</script>');
  return h;
}

// Replace all parseFloat(x.value) patterns with TR-safe version
function fixParseFloatCalls(h) {
  // Replace parseFloat(document.getElementById('X').value) and similar
  h = h.replace(
    /parseFloat\(document\.getElementById\(['"]([^'"]+)['"]\)\.value\)/g,
    "__parseTR(document.getElementById('$1').value)",
  );
  h = h.replace(
    /parseInt\(document\.getElementById\(['"]([^'"]+)['"]\)\.value\)/g,
    "Math.floor(__parseTR(document.getElementById('$1').value))",
  );
  h = h.replace(/parseFloat\(([a-zA-Z_$][a-zA-Z0-9_$]*)\.value\)/g, '__parseTR($1.value)');
  return h;
}

// ─── Transform functions ─────────────────────────────────────────

function transformKiraVergisi(h) {
  h = fixInputTypes(h);
  h = removeValues(h);
  h = addBlackColor(h);
  // Specific parseFloat replacements for Kira Vergisi (has .replace(/,/g, '') already)
  h = h.replace(
    /parseFloat\(yillikKiraInput\.value\.replace\([^)]+\)\)/g,
    '__parseTR(yillikKiraInput.value)',
  );
  h = h.replace(
    /parseFloat\(krediFaizInput\.value\.replace\([^)]+\)\)/g,
    '__parseTR(krediFaizInput.value)',
  );
  h = h.replace(
    /parseFloat\(sigortaVergiInput\.value\.replace\([^)]+\)\)/g,
    '__parseTR(sigortaVergiInput.value)',
  );
  h = h.replace(
    /parseFloat\(tadilatInput\.value\.replace\([^)]+\)\)/g,
    '__parseTR(tadilatInput.value)',
  );
  h = injectFormatJS(h);
  return h;
}

function transformBagKur(h) {
  h = fixInputTypes(h);
  h = removeValues(h);
  h = addBlackColor(h);
  h = fixParseFloatCalls(h);
  // Remove the auto-fill of minimum wage value on load
  h = h.replace(/input\.value\s*=\s*ALT_SINIR/g, '');
  h = h.replace(/input\.value\s*=\s*UST_SINIR/g, '');
  h = injectFormatJS(h);
  return h;
}

function transformDamgaVergisi(h) {
  h = fixInputTypes(h);
  h = removeValues(h);
  h = addBlackColor(h);
  // parseFloat(withDecimal) where withDecimal is already cleaned, but add safe fallback
  h = h.replace(/parseFloat\(withDecimal\)/g, '__parseTR(withDecimal)');
  h = injectFormatJS(h);
  return h;
}

function transformIssizlik(h) {
  h = fixInputTypes(h);
  h = addBlackColor(h);
  h = removeValues(h);
  // parseInt for workedDays should also use TR format
  h = h.replace(
    /parseInt\(document\.getElementById\(['"]workedDays['"]\)\.value\)\s*\|\|\s*0/,
    "Math.floor(__parseTR(document.getElementById('workedDays').value))",
  );
  // Add inputmode=decimal to the existing dailyWage input (already type=text)
  h = h.replace(
    /<input\s+type="text"\s+id="dailyWage"/,
    '<input type="text" inputmode="decimal" id="dailyWage"',
  );
  h = injectFormatJS(h, false); // already has own formatting
  return h;
}

function transformAltmanZScore(h) {
  h = fixInputTypes(h);
  h = removeValues(h);
  h = addBlackColor(h);
  // All inputs are already type="text" - add inputmode=decimal
  h = h.replace(/<input\s+type="text"/g, '<input type="text" inputmode="decimal"');
  // parseFloat(value) and parseFloat(cleaned) - these are already cleaned variables
  // Add __parseTR as a fallback but keep the existing variable logic
  h = injectFormatJS(h);
  return h;
}

function transformYillikIzin(h) {
  // Only date inputs, no changes needed for input types
  h = addBlackColor(h);
  return h;
}

function transformKidemIhbar(h) {
  h = fixInputTypes(h);
  h = removeValues(h);
  h = addBlackColor(h);
  h = h.replace(BLUR_HANDLER_PATTERN, '');
  h = fixParseFloatCalls(h);
  h = injectFormatJS(h);
  return h;
}

function transformDogumIzni(h) {
  h = fixInputTypes(h);
  h = removeValues(h);
  h = addBlackColor(h);
  h = h.replace(BLUR_HANDLER_PATTERN, '');
  h = fixParseFloatCalls(h);
  h = injectFormatJS(h);
  return h;
}

function transform7194Akaryakit(h) {
  h = fixInputTypes(h);
  h = removeValues(h);
  h = addBlackColor(h);
  // Specific parseFloat for this calculator - the kdv-dahil-tutar input
  h = h.replace(
    /parseFloat\(document\.getElementById\(['"]kdv-dahil-tutar['"]\)\.value\)\s*\|\|\s*0/,
    "__parseTR(document.getElementById('kdv-dahil-tutar').value)",
  );
  h = injectFormatJS(h);
  return h;
}

// ─── Calculator list ─────────────────────────────────────────────

const calculators = [
  { slug: '2026-kira-vergisi-robotu', fn: transformKiraVergisi },
  { slug: '2026-damga-vergisi-hesaplama-robotu', fn: transformDamgaVergisi },
  { slug: 'yillik-izin-hesaplama', fn: transformYillikIzin },
  { slug: '2026-bag-kur-primi-hesaplama-robotu', fn: transformBagKur },
  { slug: 'altman-z-score-hesaplama-araci', fn: transformAltmanZScore },
  { slug: 'issizlik-maasi-hesaplama', fn: transformIssizlik },
  { slug: 'kidem-ve-ihbar-tazminati-hesaplama', fn: transformKidemIhbar },
  { slug: 'dogum-izni-hesaplama', fn: transformDogumIzni },
  { slug: '7194-sayili-kanun-akaryakit-gider-hesaplama-araci', fn: transform7194Akaryakit },
];

// ─── Main ────────────────────────────────────────────────────────

async function main() {
  for (const c of calculators) {
    const localFile = 'fetch-' + c.slug + '.html';
    if (!fs.existsSync(localFile)) {
      console.log('⚠️  Missing:', localFile);
      continue;
    }
    const originalHtml = fs.readFileSync(localFile, 'utf8');
    const transformed = c.fn(originalHtml);

    // Save transformed copy locally
    fs.writeFileSync('fixed-' + c.slug + '.html', transformed);
    console.log('✅', c.slug, '| transformed:', transformed.length, 'bytes');

    // Fetch ID and push to DB
    const { data, error } = await sb
      .from('calculations')
      .select('id, title')
      .eq('slug', c.slug)
      .single();
    if (error) {
      console.log('   ❌ fetch error:', error.message);
      continue;
    }
    console.log('   📎', data.title, '(' + data.id + ')');

    const { error: updateError } = await sb
      .from('calculations')
      .update({ custom_html: transformed, updated_at: new Date().toISOString() })
      .eq('id', data.id);
    if (updateError) {
      console.log('   ❌ update error:', updateError.message);
    } else {
      console.log('   ✅ pushed to DB');
    }
  }
  console.log('\n🎉 All 9 calculators updated.');
}

main().catch(console.error);
