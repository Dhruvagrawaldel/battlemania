'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, Users, Crown, Calendar, Trophy, User, Hash } from 'lucide-react'

// Matches actual tournament_registrations schema + enriched data from fetch
export interface RegistrationData {
  // composite key: team_id + tournament_id (no id column in table)
  team_id: string
  tournament_id: string
  leader_name: string | null
  leader_uid: string | null
  player_uids: string[]     // normalised from player_uids column
  status: string | null
  registered_at: string
  // enriched via separate queries
  team_name: string | null
  tournament_name: string | null
  registered_by: string | null  // profile username of team captain
}

const MEMBERS_PREVIEW = 4

export function RegistrationCard({ reg }: { reg: RegistrationData }) {
  const [expanded, setExpanded] = useState(false)

  const playerUids = reg.player_uids ?? []
  const visibleUids = expanded ? playerUids : playerUids.slice(0, MEMBERS_PREVIEW)
  const hiddenCount = playerUids.length - MEMBERS_PREVIEW

  const formattedDate = new Date(reg.registered_at).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const statusStyle =
    reg.status === 'confirmed'
      ? 'bg-green-500/15 text-green-400 border-green-500/30'
      : reg.status === 'rejected'
      ? 'bg-red-500/15 text-red-400 border-red-500/30'
      : 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30' // pending / null

  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden hover:border-[#ff5722]/40 transition-all duration-200 group">
      {/* Card Header */}
      <div className="p-5 pb-4">

        {/* Top row: tournament badge + date */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ff5722]/15 border border-[#ff5722]/30 text-[#ff5722] text-xs font-bold tracking-wide truncate max-w-[60%]">
            <Trophy className="w-3 h-3 shrink-0" />
            {reg.tournament_name ?? 'Unknown Tournament'}
          </span>
          <span className="flex items-center gap-1 text-[10px] text-gray-500 shrink-0 mt-0.5">
            <Calendar className="w-3 h-3" />
            {formattedDate}
          </span>
        </div>

        {/* Team Name */}
        <h3 className="text-lg font-black text-white mb-3 group-hover:text-[#ff5722] transition-colors leading-tight">
          {reg.team_name ?? 'Unknown Team'}
        </h3>

        {/* Status badge */}
        {reg.status && (
          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-[10px] font-black uppercase tracking-widest mb-3 ${statusStyle}`}>
            {reg.status}
          </div>
        )}

        {/* Team Leader */}
        <div className="flex items-center gap-2 mb-4 px-3 py-2.5 rounded-lg bg-[#ff5722]/8 border border-[#ff5722]/20">
          <Crown className="w-4 h-4 text-[#ff5722] shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] text-[#ff5722] font-bold uppercase tracking-widest leading-none mb-0.5">
              Team Leader
            </p>
            <p className="text-sm font-bold text-white truncate">
              {reg.leader_name ?? '—'}
              {reg.leader_uid && (
                <span className="ml-2 text-xs font-mono text-gray-500">
                  #{reg.leader_uid}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Player UIDs */}
        {playerUids.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-3.5 h-3.5 text-gray-500" />
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                Player UIDs ({playerUids.length})
              </p>
            </div>
            <div className="space-y-1.5">
              {visibleUids.map((uid, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#111] border border-[#2a2a2a]"
                >
                  <Hash className="w-3 h-3 text-gray-600 shrink-0" />
                  <span className="text-sm font-mono text-gray-300 truncate">{uid}</span>
                </div>
              ))}
            </div>

            {playerUids.length > MEMBERS_PREVIEW && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="mt-2 flex items-center gap-1.5 text-xs font-bold text-[#ff5722] hover:text-[#ff6b3d] transition-colors w-full justify-center py-1.5 rounded-lg hover:bg-[#ff5722]/5"
              >
                {expanded ? (
                  <><ChevronUp className="w-3.5 h-3.5" /> Show less</>
                ) : (
                  <><ChevronDown className="w-3.5 h-3.5" /> +{hiddenCount} more players</>
                )}
              </button>
            )}
          </div>
        )}

        {/* Registered By (captain) */}
        <div className="flex items-center gap-2 pt-3 border-t border-[#2a2a2a]">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center shrink-0">
            <User className="w-3 h-3 text-white" />
          </div>
          <div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-none mb-0.5">
              Registered By
            </p>
            <p className="text-xs font-bold text-gray-300">
              {reg.registered_by ?? 'Unknown User'}
            </p>
          </div>
        </div>
      </div>

      {/* Future-ready action bar */}
      <div className="px-5 py-3 bg-[#111]/60 border-t border-[#2a2a2a] flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest font-mono">
          Team {reg.team_id.slice(0, 8)}…
        </span>
        <div className="flex items-center gap-2">
          <button
            disabled
            title="Coming soon"
            className="px-3 py-1 rounded-md text-[11px] font-bold bg-green-500/10 text-green-500/40 border border-green-500/15 cursor-not-allowed"
          >
            Approve
          </button>
          <button
            disabled
            title="Coming soon"
            className="px-3 py-1 rounded-md text-[11px] font-bold bg-red-500/10 text-red-500/40 border border-red-500/15 cursor-not-allowed"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  )
}
