import { AdminLayout } from '@/components/admin/admin-layout'
import { TopPlayers } from '@/components/admin/top-players'
import { getTopPlayers, getPlayerStats } from '@/lib/admin-player-actions'
import { Trophy } from 'lucide-react'

export const revalidate = 60

export default async function TopPlayersPage() {
    const [topPlayers, playerStats] = await Promise.all([
        getTopPlayers(50, 'balance'),
        getPlayerStats(),
    ])

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Page Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg shadow-yellow-500/20">
                            <Trophy className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-white">Top Players</h1>
                            <p className="text-gray-400 text-sm mt-0.5">
                                Leaderboard ranked by wallet balance, activity & match performance
                            </p>
                        </div>
                    </div>

                    {/* Live indicator */}
                    <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-xl">
                        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                        <span className="text-sm font-bold text-green-400">Live Data</span>
                    </div>
                </div>

                {/* Top Players Component */}
                <TopPlayers initialPlayers={topPlayers} stats={playerStats} />
            </div>
        </AdminLayout>
    )
}
