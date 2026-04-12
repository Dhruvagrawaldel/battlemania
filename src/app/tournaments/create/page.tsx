import { createTournament } from '@/lib/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { requireAdmin } from '@/lib/auth'

export default async function CreateTournamentPage() {
    await requireAdmin()
    return (
        <div className="max-w-2xl mx-auto py-12">
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Create Tournament</h1>
                    <p className="text-gray-400">Set up a new competitive event.</p>
                </div>

                <form action={async (formData) => {
                    'use server'
                    await createTournament(formData)
                }} className="space-y-8 rounded-xl border border-border bg-card p-6">
                    <div className="space-y-2">
                        <Label htmlFor="title">Tournament Title</Label>
                        <Input id="title" name="title" required placeholder="e.g. Spring Championship 2026" />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description (Optional)</Label>
                        <Input id="description" name="description" placeholder="Brief details about the event" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="start_time">Start Time</Label>
                            <Input id="start_time" name="start_time" type="datetime-local" required className="block" />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="max_teams">Max Teams</Label>
                            <select
                                id="max_teams"
                                name="max_teams"
                                defaultValue="8"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            >
                                <option value="4">4 Teams</option>
                                <option value="8">8 Teams</option>
                                <option value="16">16 Teams</option>
                                <option value="32">32 Teams</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="format">Format</Label>
                        <select
                            id="format"
                            name="format"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        >
                            <option value="knockout">Single Elimination (Knockout)</option>
                            <option value="round-robin">Round Robin</option>
                        </select>
                    </div>

                    <div className="pt-4">
                        <Button type="submit" className="w-full">Create Tournament</Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
