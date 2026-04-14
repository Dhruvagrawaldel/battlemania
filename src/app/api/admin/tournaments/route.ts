'use server'

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth'

export async function POST(request: Request) {
    try {
        const profile = await getCurrentProfile()
        if (!profile) {
            return NextResponse.json({ error: 'Unauthorized - Please login' }, { status: 401 })
        }

        const supabase = await createClient()
        const body = await request.json()

        const {
            title,
            image_url,
            game,
            team_type,
            max_teams,
            prize_pool,
            entry_fee,
            solo_fee,
            squad_fee,
            start_time,
            status
        } = body

        // Map 'draft' to 'upcoming' for database compatibility
        const dbStatus = status === 'draft' ? 'upcoming' : status

        const { data, error } = await supabase
            .from('tournaments')
            .insert({
                title,
                image_url,
                game,
                team_type,
                max_teams,
                prize_pool,
                entry_fee,
                solo_fee,
                squad_fee,
                start_time: start_time || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                status: dbStatus
            })
            .select()
            .single()

        if (error) {
            return NextResponse.json({ error: error.message }, { status: 400 })
        }

        return NextResponse.json(data)
    } catch (err: any) {
        return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
    }
}
