'use server'

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentProfile } from '@/lib/auth'

export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const profile = await getCurrentProfile()
    if (!profile) {
        return NextResponse.json({ error: 'Unauthorized - Please login' }, { status: 401 })
    }

    const { id } = await params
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

    // Only update start_time if provided
    const updateData: any = {
        title,
        image_url,
        game,
        team_type,
        max_teams,
        prize_pool,
        entry_fee,
        solo_fee,
        squad_fee,
        status: status === 'draft' ? 'upcoming' : status
    }
    if (start_time) {
        updateData.start_time = start_time
    }

    const { data, error } = await supabase
        .from('tournaments')
        .update(updateData)
        .eq('id', id)
        .select()
        .single()

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(data)
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const profile = await getCurrentProfile()
    if (!profile) {
        return NextResponse.json({ error: 'Unauthorized - Please login' }, { status: 401 })
    }

    const { id } = await params
    const supabase = await createClient()

    const { error } = await supabase
        .from('tournaments')
        .delete()
        .eq('id', id)

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true })
}
