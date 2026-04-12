import { AdminLayout } from '@/components/admin/admin-layout'
import { UserManagement } from '@/components/admin/user-management'
import { getAllUsersWithStats } from '@/lib/admin-user-actions'

export const dynamic = 'force-dynamic'

export default async function AdminUsersPage() {
    const users = await getAllUsersWithStats()

    return (
        <AdminLayout>
            <UserManagement initialUsers={users} />
        </AdminLayout>
    )
}
