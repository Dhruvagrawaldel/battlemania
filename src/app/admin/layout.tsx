import { ReactNode } from 'react'
import { requireAdmin } from '@/lib/auth'

interface AdminLayoutRootProps {
    children: ReactNode
}

export default async function AdminLayoutRoot({ children }: AdminLayoutRootProps) {
    // This will redirect to /login or / if the user is not an admin
    await requireAdmin()

    return <>{children}</>
}
