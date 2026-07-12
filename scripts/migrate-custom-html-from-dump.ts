/**
 * Custom HTML Migration Script - Reads from MySQL dump and generates SQL UPDATE statements
 *
 * Usage (generate SQL file):
 *   npx tsx scripts/migrate-custom-html-from-dump.ts --sql
 *
 * Usage (direct Supabase update):
 *   SUPABASE_SERVICE_KEY=your_key npx tsx scripts/migrate-custom-html-from-dump.ts
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://dkhbhrxpkfztkamyiddr.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const GENERATE_SQL = process.argv.includes('--sql');

const DUMP_PATH = path.join(process.cwd(), 'financialcalc.sql');
const SQL_OUTPUT_PATH = path.join(process.cwd(), 'scripts', 'update-custom-html.sql');

// IDs of calculations that should have custom_html
const CUSTOM_HTML_IDS = [
  '00d0e563-ea9c-40dc-a361-f976eab36498',
  '172dd26f-3ab1-4818-9a1b-d2efd9d3e3d1',
  '17d8291b-a515-4634-8fc0-82c19556c8f1',
  '2c1e24b5-e6e7-41bf-808a-84af906753ae',
  '3c11dfb8-378b-40b1-a53e-894ecde3ff33',
  '5f50a68d-a450-4814-ad5c-95a34e3662c2',
  '66e26ac5-411d-4007-9200-2f989b8acc48',
  '7957e60f-3b9e-4522-91e5-55837bade890',
  '948566bd-55e9-4073-878e-f6cf73615760',
  '9f0bd53d-3eb0-4e8e-8e8b-38fcca48dec6',
  'a42a8e9a-88d4-4802-adaa-6135408b9d6a',
  'b7b7e885-a62b-40f4-9572-8b2ecb07fc9a',
  'ca3b9c8c-dbea-47c6-9556-9d49492be51d',
  'e71c6609-d55b-42df-af43-67cb7ff7cd1f',
];

/**
 * Parses a MySQL INSERT row value tuple.
 * Handles escaped quotes (''), single-quoted strings, NULLs, numbers.
 */
function parseRowTuple(rowStr: string): string[] {
  const values: string[] = [];
  let i = 0;
  const len = rowStr.length;

  while (i < len) {
    while (i < len && (rowStr[i] === ' ' || rowStr[i] === ',' || rowStr[i] === '\t')) {
      i++;
    }
    if (i >= len) break;

    if (rowStr[i] === '(') {
      i++;
      continue;
    }
    if (rowStr[i] === ')') {
      i++;
      break;
    }

    if (rowStr[i] === 'N' || rowStr[i] === 'n') {
      if (rowStr.substring(i, i + 4).toUpperCase() === 'NULL') {
        values.push('');
        i += 4;
        continue;
      }
    }

    if (rowStr[i] === "'") {
      i++;
      let value = '';
      while (i < len) {
        if (rowStr[i] === "'" && i + 1 < len && rowStr[i + 1] === "'") {
          value += "'";
          i += 2;
        } else if (rowStr[i] === "'") {
          i++;
          break;
        } else if (rowStr[i] === '\\' && i + 1 < len) {
          const next = rowStr[i + 1];
          if (next === 'n') {
            value += '\n';
            i += 2;
          } else if (next === 'r') {
            value += '\r';
            i += 2;
          } else if (next === 't') {
            value += '\t';
            i += 2;
          } else if (next === '\\') {
            value += '\\';
            i += 2;
          } else if (next === "'") {
            value += "'";
            i += 2;
          } else if (next === '"') {
            value += '"';
            i += 2;
          } else if (next === '0') {
            value += '\0';
            i += 2;
          } else {
            value += rowStr[i];
            i++;
          }
        } else {
          value += rowStr[i];
          i++;
        }
      }
      values.push(value);
      continue;
    }

    let value = '';
    while (
      i < len &&
      rowStr[i] !== ',' &&
      rowStr[i] !== ')' &&
      rowStr[i] !== ' ' &&
      rowStr[i] !== '\t'
    ) {
      value += rowStr[i];
      i++;
    }
    values.push(value);
  }

  return values;
}

/**
 * Extracts calculation id, title, and custom_html from the dump file.
 */
/**
 * Parses all value tuples from a VALUES clause string.
 * Handles multi-row INSERT statements (separated by commas at top level).
 */
function parseAllTuples(valuesStr: string): string[][] {
  const tuples: string[][] = [];
  let i = 0;
  const len = valuesStr.length;

  while (i < len) {
    // Find the start of a tuple (
    while (i < len && valuesStr[i] !== '(') {
      i++;
    }
    if (i >= len) break;

    // Find matching closing ), respecting quoted strings
    let depth = 0;
    const tupleStart = i;
    let tupleEnd = -1;
    let inQuote = false;
    i++; // skip opening (

    while (i < len) {
      if (inQuote) {
        if (valuesStr[i] === "'" && i + 1 < len && valuesStr[i + 1] === "'") {
          i += 2; // escaped quote
        } else if (valuesStr[i] === '\\') {
          i += 2; // escape sequence
        } else if (valuesStr[i] === "'") {
          inQuote = false;
          i++;
        } else {
          i++;
        }
      } else {
        if (valuesStr[i] === "'") {
          inQuote = true;
          i++;
        } else if (valuesStr[i] === '(') {
          depth++;
          i++;
        } else if (valuesStr[i] === ')') {
          if (depth === 0) {
            tupleEnd = i;
            i++;
            break;
          }
          depth--;
          i++;
        } else {
          i++;
        }
      }
    }

    if (tupleEnd !== -1) {
      const tupleStr = valuesStr.substring(tupleStart, tupleEnd + 1);
      const values = parseRowTuple(tupleStr);
      if (values.length > 0) {
        tuples.push(values);
      }
    }
  }

  return tuples;
}

function extractCustomHtmlFromDump(): Map<string, { title: string; customHtml: string }> {
  console.log('Reading MySQL dump file...');
  const content = fs.readFileSync(DUMP_PATH, 'utf-8');
  const lines = content.split('\n');

  const results = new Map<string, { title: string; customHtml: string }>();

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // Look for INSERT INTO `calculations` ... VALUES
    if (!line.startsWith('INSERT INTO `calculations`')) {
      i++;
      continue;
    }

    const valuesIdx = line.indexOf('VALUES');
    if (valuesIdx === -1) {
      i++;
      continue;
    }

    // Collect all lines until we find the closing ;
    let fullStatement = line.substring(valuesIdx + 6);
    while (!fullStatement.trim().endsWith(';')) {
      i++;
      if (i >= lines.length) break;
      fullStatement += '\n' + lines[i];
    }

    // Parse all tuples from the VALUES clause
    const tuples = parseAllTuples(fullStatement);

    for (const values of tuples) {
      const id = values[0];
      const title = values[3];
      const customHtml = values[15];

      if (CUSTOM_HTML_IDS.includes(id) && customHtml) {
        console.log(`  Found: ${title} (${id}) - ${customHtml.length} chars`);
        results.set(id, { title, customHtml });
      }
    }

    i++;
  }

  return results;
}

/**
 * Escapes a string for PostgreSQL single-quoted literal.
 * Replaces ' with '' and \ with \\.
 */
function escapeForPg(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "''");
}

/**
 * Generates SQL UPDATE statements and writes to file.
 */
function generateSqlFile(data: Map<string, { title: string; customHtml: string }>): void {
  const lines: string[] = [];
  lines.push('-- ============================================================');
  lines.push('-- Custom HTML Migration SQL for Supabase');
  lines.push(`-- Generated: ${new Date().toISOString()}`);
  lines.push('-- Run this in Supabase SQL Editor');
  lines.push('-- ============================================================\n');

  for (const [id, { title, customHtml }] of data) {
    const escapedHtml = escapeForPg(customHtml);
    lines.push(`-- ${title}`);
    lines.push(
      `UPDATE calculations SET custom_html = '${escapedHtml}', calculation_type = 'custom_html' WHERE id = '${id}';\n`,
    );
  }

  lines.push('-- Verify results');
  lines.push(
    "SELECT id, title, calculation_type, LENGTH(custom_html) as html_length FROM calculations WHERE calculation_type = 'custom_html' ORDER BY title;",
  );

  const sql = lines.join('\n');
  fs.writeFileSync(SQL_OUTPUT_PATH, sql, 'utf-8');
  console.log(`\nSQL file written to: ${SQL_OUTPUT_PATH}`);
  console.log(`Total size: ${(sql.length / 1024).toFixed(1)} KB`);
}

/**
 * Updates Supabase directly via the client library.
 */
async function updateSupabase(
  data: Map<string, { title: string; customHtml: string }>,
): Promise<void> {
  if (!SUPABASE_SERVICE_KEY) {
    console.error('SUPABASE_SERVICE_KEY environment variable is required for direct update!');
    console.error('Use --sql flag to generate SQL file instead.');
    process.exit(1);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { error: testError } = await supabase.from('calculations').select('id').limit(1);
  if (testError) {
    console.error('Supabase connection failed:', testError.message);
    process.exit(1);
  }
  console.log('Supabase connection successful\n');

  let successCount = 0;
  let errorCount = 0;

  for (const [id, { title, customHtml }] of data) {
    console.log(`Updating: ${title}...`);

    const { error } = await supabase
      .from('calculations')
      .update({
        custom_html: customHtml,
        calculation_type: 'custom_html',
      })
      .eq('id', id);

    if (error) {
      console.error(`  FAILED: ${error.message}`);
      errorCount++;
    } else {
      console.log(`  OK (${customHtml.length} chars)`);
      successCount++;
    }
  }

  console.log(`\nResults: ${successCount} succeeded, ${errorCount} failed`);
}

async function main() {
  console.log('Custom HTML Migration from MySQL Dump');
  console.log('======================================\n');

  const data = extractCustomHtmlFromDump();
  console.log(`\nExtracted ${data.size} custom_html entries from dump\n`);

  if (data.size === 0) {
    console.error('No custom_html entries found. Check dump file path.');
    process.exit(1);
  }

  for (const id of CUSTOM_HTML_IDS) {
    if (!data.has(id)) {
      console.log(`  WARNING: Not found in dump: ${id}`);
    }
  }

  if (GENERATE_SQL) {
    generateSqlFile(data);
  } else {
    await updateSupabase(data);
  }

  console.log('\n======================================');
  console.log('Done');
  console.log('======================================');
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
