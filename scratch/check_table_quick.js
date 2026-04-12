const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = "https://hvxoyetovozzgxiyxddu.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2eG95ZXRvdm96emd4aXl4ZGR1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDQxMDkxOCwiZXhwIjoyMDg1OTg2OTE4fQ.Gox_-xCErPnKJ-O2Hq8SwfTuZ0UDNqa9EGUGvEgyvNw";

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log("--- Checking Tables ---");
    const { data: res, error: err } = await supabase.from('match_results').select('count').limit(1);
    
    if (err) {
        console.log("Table 'match_results' does not exist or error:", err.message);
    } else {
        console.log("Table 'match_results' exists.");
    }
}

check();
