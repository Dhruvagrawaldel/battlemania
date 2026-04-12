'use client'

export default function AboutPage() {
    return (
        <div className="space-y-8 max-w-4xl mx-auto">
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 via-background to-secondary/20 p-8 sm:p-12 border border-primary/20">
                <div className="relative z-10 space-y-4">
                    <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl neon-text-white">
                        About <span className="text-primary">Battle Mania</span>
                    </h1>
                    <p className="text-lg text-gray-300 leading-relaxed">
                        Welcome to the ultimate grassroots esports platform where passion meets competition.
                    </p>
                </div>
            </section>

            <section className="space-y-6">
                <div className="rounded-xl border border-border bg-card/50 p-6 backdrop-blur">
                    <h2 className="text-2xl font-bold text-primary mb-4">Our Mission</h2>
                    <p className="text-gray-300 leading-relaxed">
                        We're dedicated to creating a platform where gamers of all skill levels can compete,
                        connect, and showcase their talents. Our mission is to make esports accessible to everyone,
                        from casual players to aspiring professionals.
                    </p>
                </div>

                <div className="rounded-xl border border-border bg-card/50 p-6 backdrop-blur">
                    <h2 className="text-2xl font-bold text-primary mb-4">What We Offer</h2>
                    <ul className="space-y-3 text-gray-300">
                        <li className="flex items-start gap-3">
                            <span className="text-primary mt-1">▸</span>
                            <span>Competitive tournaments across multiple gaming titles</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="text-primary mt-1">▸</span>
                            <span>Team management and player recruitment tools</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="text-primary mt-1">▸</span>
                            <span>Real-time leaderboards and performance tracking</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="text-primary mt-1">▸</span>
                            <span>Secure payment processing for entry fees and prize pools</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <span className="text-primary mt-1">▸</span>
                            <span>Community-driven platform with fair play standards</span>
                        </li>
                    </ul>
                </div>

                <div className="rounded-xl border border-border bg-card/50 p-6 backdrop-blur">
                    <h2 className="text-2xl font-bold text-primary mb-4">Our Vision</h2>
                    <p className="text-gray-300 leading-relaxed">
                        To become the leading platform for grassroots esports, fostering a vibrant community
                        where talent is recognized, competition is fierce but fair, and every player has the
                        opportunity to rise through the ranks and achieve their gaming dreams.
                    </p>
                </div>
            </section>
        </div>
    )
}
