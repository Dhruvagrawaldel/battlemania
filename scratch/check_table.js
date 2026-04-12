const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log("--- Checking Tables ---");
    const { data, error } = await supabase.rpc('get_tables'); // Custom RPC? No.
    // Let's just try to query match_results
    const { data: res, error: err } = await supabase.from('match_results').select('count').limit(1);
    
    if (err) {
        console.log("Table 'match_results' does not exist or error:", err.message);
    } else {
        console.log("Table 'match_results' exists.");
    }
}

check();
