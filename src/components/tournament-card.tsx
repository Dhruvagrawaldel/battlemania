import Link from 'next/link'
import { Tournament } from '@/lib/types'
import { cn } from '@/lib/utils'

export function TournamentCard({ tournament }: { tournament: Tournament }) {
    const statusColors = {
        draft: 'text-blue-400 border-blue-400/50 bg-blue-400/10',
        upcoming: 'text-yellow-400 border-yellow-400/50 bg-yellow-400/10',
        ongoing: 'text-green-400 border-green-400/50 bg-green-400/10',
        completed: 'text-gray-400 border-gray-400/50 bg-gray-400/10',
    }

    return (
        <Link
            href={`/tournaments/${tournament.id}`}
            className="group relative block rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-[0_0_30px_-5px_var(--primary)]"
        >
            <div className="flex items-start justify-between">
                <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                    {tournament.title}
                </h3>
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium border", statusColors[tournament.status])}>
                    {tournament.status.toUpperCase()}
                </span>
            </div>

            <p className="mt-2 text-sm text-gray-400 line-clamp-2">
                {tournament.description || "No description provided."}
            </p>

            <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                    <span className="font-semibold text-gray-300">Format:</span> {tournament.format}
                </div>
                <div className="flex items-center gap-1">
                    <span className="font-semibold text-gray-300">Starts:</span> {new Date(tournament.start_time).toLocaleDateString()}
                </div>
            </div>
        </Link>
    )
}
