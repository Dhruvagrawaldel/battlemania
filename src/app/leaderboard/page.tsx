import { getLeaderboardData } from './actions'
import { LeaderboardClient } from './leaderboard-client'

export const revalidate = 60 // Revalidate leaderboard data every 60 seconds

export default async function LeaderboardPage() {
    // Execute data fetch sequence server-side natively
    const initialData = await getLeaderboardData()

    return (
        <main className="min-h-screen bg-[#0a0a0f]">
            <LeaderboardClient winners={initialData} />
        </main>
    )
}
