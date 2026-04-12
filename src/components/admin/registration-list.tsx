'use client'

import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal, ClipboardList } from 'lucide-react'
import { RegistrationCard, type RegistrationData } from './registration-card'

interface RegistrationListProps {
  registrations: RegistrationData[]
  tournaments: string[] // unique tournament names for filter dropdown
}

export function RegistrationList({ registrations, tournaments }: RegistrationListProps) {
  const [search, setSearch] = useState('')
  const [tournamentFilter, setTournamentFilter] = useState('All')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return registrations.filter((r) => {
      const matchesTournament =
        tournamentFilter === 'All' || r.tournament_name === tournamentFilter

      if (!q) return matchesTournament

      const haystack = [
        r.team_name,
        r.leader_name,
        r.leader_uid,
        r.registered_by,
        ...(r.player_uids ?? []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return matchesTournament && haystack.includes(q)
    })
  }, [registrations, search, tournamentFilter])

  return (
    <div className="space-y-6">
      {/* Search + Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by team, leader name, or player UID…"
            className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-[#ff5722]/60 focus:ring-1 focus:ring-[#ff5722]/20 transition-all"
          />
        </div>

        {/* Tournament Filter */}
        <div className="relative sm:w-64">
          <SlidersHorizontal className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          <select
            value={tournamentFilter}
            onChange={(e) => setTournamentFilter(e.target.value)}
            className="w-full appearance-none bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl pl-10 pr-8 py-3 text-sm text-white focus:outline-none focus:border-[#ff5722]/60 focus:ring-1 focus:ring-[#ff5722]/20 transition-all cursor-pointer"
          >
            <option value="All">All Tournaments</option>
            {tournaments.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Result Count */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
          Showing{' '}
          <span className="text-[#ff5722]">{filtered.length}</span>{' '}
          of {registrations.length} registrations
        </p>
        {(search || tournamentFilter !== 'All') && (
          <button
            onClick={() => { setSearch(''); setTournamentFilter('All') }}
            className="text-xs font-bold text-gray-500 hover:text-white transition-colors underline underline-offset-2"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#1a1a1a] border border-[#2a2a2a] flex items-center justify-center">
            <ClipboardList className="w-8 h-8 text-gray-600" />
          </div>
          <div>
            <p className="text-white font-black text-lg mb-1">No registrations found</p>
            <p className="text-gray-500 text-sm">
              {search || tournamentFilter !== 'All'
                ? 'Try adjusting your search or filter.'
                : 'No teams have registered yet.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((reg) => (
            // Use composite key since no id column exists
            <RegistrationCard key={`${reg.team_id}_${reg.tournament_id}`} reg={reg} />
          ))}
        </div>
      )}
    </div>
  )
}
