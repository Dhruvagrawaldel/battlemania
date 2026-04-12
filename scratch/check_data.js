const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
    console.log("--- Checking Tournament Registrations ---");
    const { data: regs, error: err1 } = await supabase.from('tournament_registrations').select('*');
    console.log("Registrations:", regs);

    console.log("\n--- Checking Team Members ---");
    const { data: members, error: err2 } = await supabase.from('team_members').select('*');
    console.log("Team Members:", members);

    console.log("\n--- Checking Teams ---");
    const { data: teams, error: err3 } = await supabase.from('teams').select('*');
    console.log("Teams:", teams);
}

check();
