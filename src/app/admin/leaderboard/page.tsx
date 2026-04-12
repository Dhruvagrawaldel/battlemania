import { AdminLayout } from '@/components/admin/admin-layout'
import { createClient } from '@/lib/supabase/server'
import { Trophy } from 'lucide-react'
import LeaderboardManager from './manager'
import { getAdminLeaderboardData } from './actions'

export default async function AdminLeaderboardPage() {
    const supabase = await createClient()

    // Fetch necessary data for selects
    const [results, tournaments, teams] = await Promise.all([
        getAdminLeaderboardData(),
        supabase.from('tournaments').select('id, title').order('created_at', { ascending: false }),
        supabase.from('teams').select('id, name').order('name')
    ])

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg shadow-yellow-500/20">
                        <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tighter">Leaderboard Management</h1>
                        <p className="text-gray-400 text-sm">Assign winners, prize pools and rankings for tournaments</p>
                    </div>
                </div>

                <div className="h-px bg-gradient-to-r from-transparent via-[#2a2a2a] to-transparent" />

                <LeaderboardManager 
                    initialResults={results}
                    tournaments={tournaments.data || []}
                    teams={teams.data || []}
                />
            </div>
        </AdminLayout>
    )
}
