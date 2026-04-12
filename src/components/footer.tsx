import Link from 'next/link'

// SVG Social Icons
function InstagramIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.5" cy="6.5" r="0.01" fill="currentColor" strokeWidth="3"/>
    </svg>
  )
}

function YouTubeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
    </svg>
  )
}

function DiscordIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/>
    </svg>
  )
}

export function Footer() {
  return (
    <footer style={{ backgroundColor: '#111111', borderTop: '1px solid #2a2a2a' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '60px 40px 40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '48px', alignItems: 'start' }}>

          {/* Left Column – Brand */}
          <div>
            {/* Logo */}
            <div style={{ marginBottom: '16px' }}>
              <span style={{ fontSize: '22px', fontWeight: '900', color: '#ffffff', letterSpacing: '-0.5px', fontFamily: 'sans-serif' }}>
                Battle
              </span>
              <span style={{
                fontSize: '22px',
                fontWeight: '900',
                color: '#ff6b00',
                fontFamily: 'sans-serif',
                margin: '0 2px',
              }}>
                ✕
              </span>
              <span style={{ fontSize: '22px', fontWeight: '900', color: '#ffffff', letterSpacing: '-0.5px', fontFamily: 'sans-serif' }}>
                Ground
              </span>
            </div>

            {/* Description */}
            <p style={{ color: '#888888', fontSize: '13px', lineHeight: '1.7', marginBottom: '24px', maxWidth: '220px' }}>
              India&apos;s premier esports tournament platform. Compete, win, and claim your victory in popular mobile and PC games.
            </p>

            {/* Social Icons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              {[
                { Icon: InstagramIcon, label: 'Instagram', href: '#' },
                { Icon: YouTubeIcon, label: 'YouTube', href: '#' },
                { Icon: DiscordIcon, label: 'Discord', href: '#' },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '36px',
                    height: '36px',
                    borderRadius: '6px',
                    backgroundColor: '#222222',
                    color: '#aaaaaa',
                    border: '1px solid #333333',
                    textDecoration: 'none',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={e => {
                    const el = e.currentTarget as HTMLAnchorElement
                    el.style.color = '#ff6b00'
                    el.style.borderColor = '#ff6b00'
                    el.style.backgroundColor = '#1a1a1a'
                  }}
                  onMouseLeave={e => {
                    const el = e.currentTarget as HTMLAnchorElement
                    el.style.color = '#aaaaaa'
                    el.style.borderColor = '#333333'
                    el.style.backgroundColor = '#222222'
                  }}
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: '#666666', fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '20px', fontFamily: 'sans-serif' }}>
              Quick Links
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Home', href: '/' },
                { label: 'Tournaments', href: '/tournaments' },
                { label: 'Leaderboard', href: '/leaderboard' },
                { label: 'My Profile', href: '/profile' },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    style={{ color: '#999999', fontSize: '14px', textDecoration: 'none', transition: 'color 0.2s ease' }}
                    onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = '#ffffff')}
                    onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = '#999999')}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Games */}
          <div>
            <h4 style={{ color: '#666666', fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '20px', fontFamily: 'sans-serif' }}>
              Games
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {['PUBG Mobile', 'Free Fire', 'Call of Duty', 'Valorant'].map((game) => (
                <li key={game}>
                  <Link
                    href="#"
                    style={{ color: '#999999', fontSize: '14px', textDecoration: 'none', transition: 'color 0.2s ease' }}
                    onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = '#ffffff')}
                    onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = '#999999')}
                  >
                    {game}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 style={{ color: '#666666', fontSize: '11px', fontWeight: '700', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '20px', fontFamily: 'sans-serif' }}>
              Support
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Contact Us', href: '/contact' },
                { label: 'Terms of Service', href: '/terms' },
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Refund Policy', href: '/refund' },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    style={{ color: '#999999', fontSize: '14px', textDecoration: 'none', transition: 'color 0.2s ease' }}
                    onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = '#ffffff')}
                    onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = '#999999')}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div style={{
          marginTop: '48px',
          paddingTop: '24px',
          borderTop: '1px solid #222222',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <p style={{ color: '#555555', fontSize: '13px', margin: 0 }}>
            © 2025 BattleXGround. All rights reserved.
          </p>
          <p style={{ color: '#555555', fontSize: '13px', margin: 0 }}>
            Made with ❤️ for Indian Gamers
          </p>
        </div>
      </div>
    </footer>
  )
}
