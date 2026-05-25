import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getCurrentProfile } from '@/lib/auth'

const BUCKET_NAME = 'tournament-images'

export async function POST(request: Request) {
    try {
        // 1. Verify Admin Auth
        const profile = await getCurrentProfile()
        if (!profile || profile.role !== 'admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // 2. Parse form data
        const formData = await request.formData()
        const file = formData.get('file') as File | null

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
        }

        // 3. Initialize Supabase Admin Client
        // We use the service role key to ensure we can create buckets and bypass RLS if needed
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        // 4. Ensure bucket exists and is public
        const { data: buckets } = await supabase.storage.listBuckets()
        const bucketExists = buckets?.some((b) => b.name === BUCKET_NAME)

        if (!bucketExists) {
            const { error: createError } = await supabase.storage.createBucket(BUCKET_NAME, {
                public: true,
                allowedMimeTypes: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
                fileSizeLimit: 5242880 // 5MB
            })
            if (createError) {
                console.error('Failed to create bucket:', createError)
                return NextResponse.json({ error: 'Failed to initialize storage' }, { status: 500 })
            }
        }

        // 5. Upload file
        const fileExt = file.name.split('.').pop()
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`
        const arrayBuffer = await file.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)

        const { error: uploadError, data } = await supabase.storage
            .from(BUCKET_NAME)
            .upload(fileName, buffer, {
                contentType: file.type,
                upsert: false
            })

        if (uploadError) {
            console.error('Upload error:', uploadError)
            return NextResponse.json({ error: uploadError.message }, { status: 500 })
        }

        // 6. Get public URL
        const { data: publicUrlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName)

        return NextResponse.json({ url: publicUrlData.publicUrl })
    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
    }
}
