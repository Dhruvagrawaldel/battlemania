'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ContactPage() {
    const [submitted, setSubmitted] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        // Simulate form submission
        setSubmitted(true)
        setTimeout(() => setSubmitted(false), 3000)
    }

    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-background to-secondary/20 p-8 sm:p-12 border border-primary/20">
                <div className="relative z-10 space-y-4">
                    <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl neon-text-white">
                        Contact <span className="text-primary">Us</span>
                    </h1>
                    <p className="text-lg text-gray-300 leading-relaxed">
                        Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
                    </p>
                </div>
            </section>

            <div className="grid md:grid-cols-2 gap-8">
                <section className="rounded-xl border border-border bg-card/50 p-6 backdrop-blur space-y-6">
                    <h2 className="text-2xl font-bold text-primary">Get in Touch</h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                type="text"
                                placeholder="Your name"
                                required
                                className="bg-background/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="your.email@example.com"
                                required
                                className="bg-background/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="subject">Subject</Label>
                            <Input
                                id="subject"
                                type="text"
                                placeholder="What's this about?"
                                required
                                className="bg-background/50"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="message">Message</Label>
                            <textarea
                                id="message"
                                rows={5}
                                placeholder="Your message..."
                                required
                                className="w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                            />
                        </div>

                        {submitted && (
                            <div className="p-3 rounded bg-green-500/10 border border-green-500/50 text-green-400 text-sm">
                                Thank you! We'll get back to you soon.
                            </div>
                        )}

                        <Button type="submit" className="w-full">
                            Send Message
                        </Button>
                    </form>
                </section>

                <section className="space-y-6">
                    <div className="rounded-xl border border-border bg-card/50 p-6 backdrop-blur">
                        <h2 className="text-2xl font-bold text-primary mb-4">Contact Information</h2>
                        <div className="space-y-4 text-gray-300">
                            <div>
                                <h3 className="font-semibold text-white mb-1">Email</h3>
                                <a href="mailto:support@battlemania.com" className="text-primary hover:underline">
                                    support@battlemania.com
                                </a>
                            </div>
                            <div>
                                <h3 className="font-semibold text-white mb-1">Discord</h3>
                                <a href="#" className="text-primary hover:underline">
                                    Join our community server
                                </a>
                            </div>
                            <div>
                                <h3 className="font-semibold text-white mb-1">Social Media</h3>
                                <div className="flex gap-3 mt-2">
                                    <a href="#" className="text-primary hover:text-primary/80">Twitter</a>
                                    <span className="text-gray-600">•</span>
                                    <a href="#" className="text-primary hover:text-primary/80">Instagram</a>
                                    <span className="text-gray-600">•</span>
                                    <a href="#" className="text-primary hover:text-primary/80">YouTube</a>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-border bg-card/50 p-6 backdrop-blur">
                        <h2 className="text-2xl font-bold text-primary mb-4">FAQ</h2>
                        <div className="space-y-3 text-sm text-gray-300">
                            <div>
                                <h3 className="font-semibold text-white mb-1">How do I register for a tournament?</h3>
                                <p>Browse active tournaments and click "Register" on the tournament page.</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-white mb-1">What payment methods do you accept?</h3>
                                <p>We accept all major payment methods through our secure payment gateway.</p>
                            </div>
                            <div>
                                <h3 className="font-semibold text-white mb-1">How are prizes distributed?</h3>
                                <p>Prizes are distributed automatically to winners within 24-48 hours after tournament completion.</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    )
}
