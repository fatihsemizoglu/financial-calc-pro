// Add source column to feedback table
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '../.env' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const sb = createClient(supabaseUrl, supabaseKey);

async function runMigration() {
  console.log('Running migration: Add source column to feedback table...');
  
  // Check if column exists
  const { data: columns, error: colError } = await sb
    .from('information_schema.columns')
    .select('column_name')
    .eq('table_name', 'feedback')
    .eq('column_name', 'source');
  
  if (colError) {
    console.error('Error checking columns:', colError);
    return;
  }
  
  const hasSourceColumn = columns && columns.length > 0;
  
  if (!hasSourceColumn) {
    // Add the column using raw SQL via RPC if available, or manual method
    console.log('Adding source column...');
    const { error } = await sb.rpc('exec_sql', { 
      sql: `ALTER TABLE feedback ADD COLUMN IF NOT EXISTS source VARCHAR(50)` 
    });
    
    if (error) {
      console.error('Error adding column:', error);
      console.log('You may need to run this SQL manually in Supabase SQL editor:');
      console.log('ALTER TABLE feedback ADD COLUMN IF NOT EXISTS source VARCHAR(50);');
    } else {
      console.log('✅ Source column added successfully');
    }
  } else {
    console.log('✅ Source column already exists');
  }
  
  // Set default source for existing records
  console.log('Setting default source for existing records...');
  const { error: updateError } = await sb
    .from('feedback')
    .update({ source: 'iletisim' })
    .is('source', null);
  
  if (updateError) {
    console.log('Note: Could not update null sources:', updateError.message);
  } else {
    console.log('✅ Default source set for existing records');
  }
  
  console.log('Migration complete!');
}

runMigration().catch(console.error);
