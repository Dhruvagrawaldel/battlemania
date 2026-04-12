import { createTeam } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function CreateTeamPage() {
    return (
        <div className="max-w-2xl mx-auto py-12">
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Create Team</h1>
                    <p className="text-gray-400">Assemble your squad.</p>
                </div>

                <form action={async (formData) => {
                    'use server'
                    await createTeam(formData)
                }} className="space-y-8 rounded-xl border border-border bg-card p-6">
                    <div className="space-y-2">
                        <Label htmlFor="name">Team Name</Label>
                        <Input id="name" name="name" required placeholder="e.g. Shadow Strikers" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="logo_url">Logo URL (Optional)</Label>
                        <Input id="logo_url" name="logo_url" placeholder="https://..." />
                    </div>

                    <div className="pt-4">
                        <Button type="submit" className="w-full">Create Team</Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
