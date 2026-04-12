import { AdminLayout } from '@/components/admin/admin-layout'
import { RegistrationList } from '@/components/admin/registration-list'
import { createClient } from '@/lib/supabase/server'
import { ClipboardList, Users, Trophy } from 'lucide-react'
import type { RegistrationData } from '@/components/admin/registration-card'

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────

/**
 * Normalise player_uids regardless of storage format.
 * The column may be a JSON array, a comma/newline string, or null.
 */
function normalisePlayerUids(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean)
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean)
  }
  return []
}

// ─────────────────────────────────────────────
// Server-side data fetch  (no FK constraints required)
// Actual columns: tournament_id, team_id, leader_name, leader_uid,
//                 player_uids, status, registered_at
// ─────────────────────────────────────────────

async function fetchRegistrations(): Promise<RegistrationData[]> {
  const supabase = await createClient()

  // ── Step 1: flat fetch — only columns that actually exist ──────────────
  const { data: rows, error } = await supabase
    .from('tournament_registrations')
    .select('tournament_id, team_id, leader_name, leader_uid, player_uids, status, registered_at')
    .order('registered_at', { ascending: false })

  if (error) {
    console.error('[Admin] tournament_registrations fetch failed:', error.message)
    return []
  }
  if (!rows || rows.length === 0) return []

  // ── Step 2: collect unique IDs ─────────────────────────────────────────
  const teamIds       = [...new Set(rows.map((r: any) => r.team_id).filter(Boolean))]
  const tournamentIds = [...new Set(rows.map((r: any) => r.tournament_id).filter(Boolean))]

  // ── Step 3: fetch teams + tournaments in parallel ──────────────────────
  const [teamsRes, tournamentsRes] = await Promise.all([
    teamIds.length > 0
      ? supabase.from('teams').select('id, name, captain_id').in('id', teamIds)
      : Promise.resolve({ data: [], error: null }),
    tournamentIds.length > 0
      ? supabase.from('tournaments').select('id, title').in('id', tournamentIds)
      : Promise.resolve({ data: [], error: null }),
  ])

  if (teamsRes.error) console.error('[Admin] teams fetch failed:', teamsRes.error.message)
  if (tournamentsRes.error) console.error('[Admin] tournaments fetch failed:', tournamentsRes.error.message)

  // ── Step 4: fetch profiles for team captains ───────────────────────────
  const captainIds = [
    ...new Set((teamsRes.data ?? []).map((t: any) => t.captain_id).filter(Boolean)),
  ]
  const profilesRes = captainIds.length > 0
    ? await supabase.from('profiles').select('id, username').in('id', captainIds)
    : { data: [], error: null }

  if (profilesRes.error) console.error('[Admin] profiles fetch failed:', profilesRes.error.message)

  // ── Step 5: build O(1) lookup Maps ────────────────────────────────────
  const teamMap = new Map<string, { name: string; captain_id: string }>(
    (teamsRes.data ?? []).map((t: any) => [t.id, { name: t.name ?? '', captain_id: t.captain_id ?? '' }])
  )
  const tournamentMap = new Map<string, string>(
    (tournamentsRes.data ?? []).map((t: any) => [t.id, t.title ?? ''])
  )
  const profileMap = new Map<string, string>(
    (profilesRes.data ?? []).map((p: any) => [p.id, p.username ?? ''])
  )

  // ── Step 6: merge and return clean RegistrationData[] ─────────────────
  return rows.map((row: any) => {
    const team = teamMap.get(row.team_id)
    const captainUsername = team ? (profileMap.get(team.captain_id) ?? null) : null

    return {
      team_id:         row.team_id as string,
      tournament_id:   row.tournament_id as string,
      leader_name:     row.leader_name as string | null,
      leader_uid:      row.leader_uid as string | null,
      player_uids:     normalisePlayerUids(row.player_uids),
      status:          row.status as string | null,
      registered_at:   row.registered_at as string,
      team_name:       team?.name ?? null,
      tournament_name: tournamentMap.get(row.tournament_id) ?? null,
      registered_by:   captainUsername,
    } satisfies RegistrationData
  })
}

// ─────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────

export const dynamic = 'force-dynamic'

export default async function RegistrationsPage() {
  const registrations = await fetchRegistrations()

  // Derive unique tournament names for the filter dropdown
  const tournaments = Array.from(
    new Set(
      registrations
        .map((r) => r.tournament_name)
        .filter((n): n is string => Boolean(n))
    )
  ).sort()

  // Summary stats
  const totalTeams       = registrations.length
  const totalPlayers     = registrations.reduce(
    (acc, r) => acc + r.player_uids.length + (r.leader_uid ? 1 : 0),
    0
  )
  const totalTournaments = tournaments.length

  return (
    <AdminLayout>
      <div className="space-y-8">

        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-white mb-1 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center shadow-lg shadow-[#ff5722]/20">
                <ClipboardList className="w-5 h-5 text-white" />
              </div>
              Tournament Registrations
            </h1>
            <p className="text-gray-400 text-sm">
              All team registrations across active tournaments
            </p>
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#1a1a1a] border border-[#2a2a2a] text-xs text-gray-400 font-bold self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            Live Data
          </div>
        </div>

        {/* ── Summary Stats ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: 'Total Registrations',
              value: totalTeams,
              icon: ClipboardList,
              color: 'from-[#ff5722] to-[#ff6b3d]',
              glow: 'shadow-[#ff5722]/20',
            },
            {
              label: 'Total Players Registered',
              value: totalPlayers,
              icon: Users,
              color: 'from-blue-500 to-blue-600',
              glow: 'shadow-blue-500/20',
            },
            {
              label: 'Active Tournaments',
              value: totalTournaments,
              icon: Trophy,
              color: 'from-amber-500 to-amber-600',
              glow: 'shadow-amber-500/20',
            },
          ].map((stat) => {
            const Icon = stat.icon
            return (
              <div
                key={stat.label}
                className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-5 hover:border-[#ff5722]/40 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg ${stat.glow}`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>
                <p className="text-3xl font-black text-white mb-1">{stat.value}</p>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                  {stat.label}
                </p>
              </div>
            )
          })}
        </div>

        {/* ── Divider ── */}
        <div className="h-px bg-gradient-to-r from-transparent via-[#2a2a2a] to-transparent" />

        {/* ── Registration List (Client Component) ── */}
        <RegistrationList registrations={registrations} tournaments={tournaments} />
      </div>
    </AdminLayout>
  )
}
