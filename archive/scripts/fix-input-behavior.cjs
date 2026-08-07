const { createClient } = require('@supabase/supabase-js');

const sb = createClient(
  'https://dkhbhrxpkfztkamyiddr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRraGJocnhwa2Z6dGthbXlpZGRyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NjU1MTY3NiwiZXhwIjoyMDgyMTI3Njc2fQ.Zl3uSwURoqV-hjFjVeLIP4JnFPsnFVlF0_ztNKI6ZZE',
);

async function fetchHtml(slug) {
  const { data, error } = await sb
    .from('calculations')
    .select('custom_html')
    .eq('slug', slug)
    .single();
  if (error) throw new Error(`${slug} fetch: ${error.message}`);
  if (!data?.custom_html) throw new Error(`${slug}: no custom_html`);
  return data.custom_html;
}

async function updateHtml(slug, html) {
  const { error } = await sb.from('calculations').update({ custom_html: html }).eq('slug', slug);
  if (error) console.error(`${slug}: FAILED - ${error.message}`);
  else console.log(`${slug}: OK`);
}

// Live formatting helper injected into each calculator
const LIVE_FORMAT_SCRIPT = `
<script>
(function() {
  var inputs = document.querySelectorAll('input[type="text"][inputmode="decimal"], input[type="text"][inputmode="numeric"]');
  for (var i = 0; i < inputs.length; i++) {
    (function(el) {
      el.addEventListener('input', function() {
        var v = this.value.replace(/[^\\d,]/g, '');
        var p = v.split(',');
        if (p.length > 2) p = [p[0], p.slice(1).join('')];
        if (p[0]) {
          var n = parseInt(p[0].replace(/\\./g, ''), 10);
          if (!isNaN(n)) p[0] = n.toLocaleString('tr-TR');
        }
        if (p.length === 2) p[1] = p[1].slice(0, 2);
        var f = p.join(',');
        if (f !== this.value) this.value = f;
      });
    })(inputs[i]);
  }
})();
</script>
`;

// ─────────────────────────────────────────────────────
// GROUP B: kdv, kar, serbest-meslek, kdv-tevkifat, fazla-mesai
// ─────────────────────────────────────────────────────

async function fixGroupB(slug) {
  try {
    let h = await fetchHtml(slug);
    const orig = h;

    // 1. Change blur handler: format on blur but clear if 0
    h = h.replace(
      /(\w+)\.addEventListener\('blur',\s*\(\)\s*=>\s*\{\s*if\s*\(\s*\1\.value\.trim\(\)\s*!==\s*''\s*\)\s*\1\.value\s*=\s*formatTR\(\s*\1\.value\s*\);\s*\}\s*\)/g,
      "$1.addEventListener('blur', function() { if(this.value!=='0'&&this.value!=='0,00'&&this.value.trim()!=='') this.value=formatTR(this.value); else this.value=''; })",
    );

    // 2. Change focus handler: clear if 0 then select
    h = h.replace(
      /(\w+)\.addEventListener\('focus',\s*\(\)\s*=>\s*\1\.select\(\)\s*\)/g,
      "$1.addEventListener('focus', function() { if(this.value==='0'||this.value==='0,00') this.value=''; this.select(); })",
    );

    // 3. Remove auto-calc setTimeout
    h = h.replace(
      /\s*\/\/ Sayfa yüklendiğinde otomatik hesapla.*\n\s*setTimeout\(\(\) => runCalc\(true\),\s*\d+\);/,
      '',
    );

    // 4. Remove placeholder="0" from text/number inputs (not radio/checkbox)
    h = h.replace(
      /(<input\s+(?![^>]*type="(?:radio|checkbox)")[^>]*?)\bplaceholder\s*=\s*"0"\s*([^>]*?>)/g,
      '$1placeholder=""$2',
    );

    // 5. Inject live formatting script (before </body>)
    if (!h.includes('LIVE_FORMAT_INJECTED')) {
      h = h.replace(
        '</body>',
        '<!-- LIVE_FORMAT_INJECTED -->\n' + LIVE_FORMAT_SCRIPT + '\n</body>',
      );
    }

    if (h === orig) {
      console.log(`${slug}: no changes`);
      return;
    }
    await updateHtml(slug, h);
  } catch (e) {
    console.error(`${slug}: ${e.message}`);
  }
}

// ─────────────────────────────────────────────────────
// kar-hesaplama specific: remove input->calc listener
// ─────────────────────────────────────────────────────

async function fixKar() {
  try {
    let h = await fetchHtml('kar-hesaplama');
    const orig = h;

    // Remove the input→calc listener that triggers live calculation
    h = h.replace(
      /;\s*document\.querySelectorAll\('input'\)\.forEach\(el => el\.addEventListener\('input', \(\) => calc\(\)\)\);/,
      ';',
    );

    // Also apply Group B fixes
    const blurs =
      /(\w+)\.addEventListener\('blur',\s*\(\)\s*=>\s*\{\s*if\s*\(\s*\1\.value\.trim\(\)\s*!==\s*''\s*\)\s*\1\.value\s*=\s*formatTR\(\s*\1\.value\s*\);\s*\}\s*\)/g;
    // But kar uses a forEach with 'el' variable, not named vars for blur/focus
    // So the generic GroupB pattern won't match for kar's blur/focus
    // Let me handle kar's specific pattern

    // For kar, the blur/focus are set up in a forEach:
    // ['alis-fiyati','kar-orani',...].forEach(id => { const el = ...; el.addEventListener('blur', ...); el.addEventListener('focus', ...); })
    // The 'el' var is different from the named ones in other calculators

    // Actually, the generic regex should still match for kar because it uses 'el' as the variable name
    // But 'el' is a very common substring... let me check
    // The regex: (\w+)\.addEventListener\('blur', ...
    // For kar: el.addEventListener('blur', () => { if (el.value.trim() !== '') el.value = formatTR(el.value); });
    // This should match

    // But for focus: el.addEventListener('focus', () => el.select());
    // Same pattern

    // The issue is the generic regex matched 'el' but 'el' might match other things too.
    // Actually since the pattern is very specific (addEventListener('blur...), it should be fine.

    // Apply Group B transformations
    h = h.replace(
      blurs,
      "$1.addEventListener('blur', function() { if(this.value!=='0'&&this.value!=='0,00'&&this.value.trim()!=='') this.value=formatTR(this.value); else this.value=''; })",
    );

    h = h.replace(
      /(\w+)\.addEventListener\('focus',\s*\(\)\s*=>\s*\1\.select\(\)\s*\)/g,
      "$1.addEventListener('focus', function() { if(this.value==='0'||this.value==='0,00') this.value=''; this.select(); })",
    );

    h = h.replace(
      /\s*\/\/ Sayfa yüklendiğinde otomatik hesapla.*\n\s*setTimeout\(\(\) => runCalc\(true\),\s*\d+\);/,
      '',
    );

    h = h.replace(
      /(<input\s+(?![^>]*type="(?:radio|checkbox)")[^>]*?)\bplaceholder\s*=\s*"0"\s*([^>]*?>)/g,
      '$1placeholder=""$2',
    );

    if (!h.includes('LIVE_FORMAT_INJECTED')) {
      h = h.replace(
        '</body>',
        '<!-- LIVE_FORMAT_INJECTED -->\n' + LIVE_FORMAT_SCRIPT + '\n</body>',
      );
    }

    if (h !== orig) await updateHtml('kar-hesaplama', h);
    else console.log('kar-hesaplama: no changes');
  } catch (e) {
    console.error('kar-hesaplama:', e.message);
  }
}

// ─────────────────────────────────────────────────────
// kira-vergisi-robotu: remove auto-input calc, add button-only
// ─────────────────────────────────────────────────────

async function fixKira() {
  try {
    let h = await fetchHtml('2026-kira-vergisi-robotu');
    const orig = h;

    // Remove the input→hesapla listeners (auto-calc on input)
    h = h.replace(
      /for\s*\(.*?inp\s+of\s+inputs\)\s*\{\s*inp\.addEventListener\('input',\s*hesapla\);\s*\}/,
      '',
    );

    // Remove the initial hesapla() call at the end of init
    // It's: \n        hesapla();\n    })();
    h = h.replace(/\n\s+hesapla\(\);\s*\n\s+\}\)\(\);\s*\n/, '\n    })();\n');

    // Also remove the keypress/Enter handler if it calls hesapla directly
    // Change the recalc button to call hesapla on click (it should already)
    if (!h.includes('recalcBtn')) {
      // no recalc button, nothing to do
    }

    // Add focus handler to clear 0 on click for decimal inputs
    // These inputs have format via __parseTR and __fmtTR but no proper focus handler

    // Inject live format + focus script
    const kiraFix = `
<script>
(function() {
  var els = document.querySelectorAll('#yillikKira, #krediFaiz, #sigortaVergi, #tadilat');
  for (var i = 0; i < els.length; i++) {
    (function(el) {
      el.addEventListener('focus', function() {
        var v = this.value.replace(/[^\\d,]/g, '').replace(/\\./g, '').replace(',', '.');
        var n = parseFloat(v);
        if (n === 0 || isNaN(n)) this.value = '';
        this.select();
      });
      el.addEventListener('input', function() {
        var v = this.value.replace(/[^\\d,]/g, '');
        var p = v.split(',');
        if (p.length > 2) p = [p[0], p.slice(1).join('')];
        if (p[0]) {
          var n = parseInt(p[0].replace(/\\./g, ''), 10);
          if (!isNaN(n)) p[0] = n.toLocaleString('tr-TR');
        }
        if (p.length === 2) p[1] = p[1].slice(0, 2);
        var f = p.join(',');
        if (f !== this.value) this.value = f;
      });
    })(els[i]);
  }
})();
</script>
`;
    h = h.replace('</body>', kiraFix + '\n</body>');

    if (h !== orig) await updateHtml('2026-kira-vergisi-robotu', h);
    else console.log('2026-kira-vergisi-robotu: no changes');
  } catch (e) {
    console.error('2026-kira-vergisi-robotu:', e.message);
  }
}

// ─────────────────────────────────────────────────────
// damga-vergisi-robotu: remove default 0, fix placeholder
// ─────────────────────────────────────────────────────

async function fixDamga() {
  try {
    let h = await fetchHtml('2026-damga-vergisi-hesaplama-robotu');
    const orig = h;

    // Remove the default value assignment: tutarInput.value = formatTutar('0');
    h = h.replace(/tutarInput\.value\s*=\s*formatTutar\('0'\);/, '');

    // Remove placeholder="0" from text inputs
    h = h.replace(
      /(<input\s+(?![^>]*type="(?:radio|checkbox)")[^>]*?)\bplaceholder\s*=\s*"0"\s*([^>]*?>)/g,
      '$1placeholder=""$2',
    );

    // Change focus handler to clear 0, add input handler
    // The damga has: tutarInput.addEventListener('blur', function() { ... formatTutar ... });
    // But no input handler for live formatting
    // The existing focus handler: tutarInput.addEventListener('blur', ...) - different from Group B pattern

    // Inject live formatting script
    const damgaFix = `
<script>
(function() {
  var el = document.getElementById('tutarInput');
  if (el) {
    el.addEventListener('focus', function() {
      if (this.value === '0' || this.value === '0,00') this.value = '';
      this.select();
    });
    el.addEventListener('input', function() {
      var v = this.value.replace(/[^\\d,]/g, '');
      var p = v.split(',');
      if (p.length > 2) p = [p[0], p.slice(1).join('')];
      if (p[0]) {
        var n = parseInt(p[0].replace(/\\./g, ''), 10);
        if (!isNaN(n)) p[0] = n.toLocaleString('tr-TR');
      }
      if (p.length === 2) p[1] = p[1].slice(0, 2);
      var f = p.join(',');
      if (f !== this.value) this.value = f;
    });
  }
})();
</script>
`;
    h = h.replace('</body>', damgaFix + '\n</body>');

    if (h !== orig) await updateHtml('2026-damga-vergisi-hesaplama-robotu', h);
    else console.log('2026-damga-vergisi-hesaplama-robotu: no changes');
  } catch (e) {
    console.error('2026-damga-vergisi-hesaplama-robotu:', e.message);
  }
}

// ─────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────

async function main() {
  // Group B - standard fix
  await fixGroupB('kdv-hesaplama');
  await fixGroupB('serbest-meslek-makbuzu-hesaplama');
  await fixGroupB('kdv-tevkifat-hesaplama');
  await fixGroupB('fazla-mesai-hesaplama');

  // kar-hesaplama - special (has input→calc listener)
  await fixKar();

  // Group C
  await fixKira();
  await fixDamga();

  console.log('\nDone');
}

main().catch(console.error);
