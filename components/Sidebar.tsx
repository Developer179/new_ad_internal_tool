'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const nav = [
  { href: '/',              icon: '⬡', label: 'Dashboard' },
  { href: '/ads',           icon: '◈', label: 'All Ads' },
  { href: '/ads/new',       icon: '＋', label: 'New Ad' },
  { href: '/rule-types',    icon: '⚙', label: 'Rule Types' },
  { href: '/config-flags',  icon: '⚑', label: 'Config Flags' },
  { href: '/preview',       icon: '◉', label: 'Preview' },
];

export default function Sidebar() {
  const path = usePathname();

  return (
    <aside style={{
      width: 240, position: 'fixed', top: 0, left: 0, bottom: 0,
      background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', zIndex: 50,
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 3, color: 'var(--text-muted)', marginBottom: 6 }}>
          UNIVEST
        </div>
        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
          Ad Engine
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
          Product Admin Panel
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '16px 12px', flex: 1 }}>
        {nav.map(({ href, icon, label }) => {
          const active = path === href || (href !== '/' && path.startsWith(href));
          return (
            <Link key={href} href={href} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
              borderRadius: 8, marginBottom: 2, textDecoration: 'none', fontSize: 13.5,
              fontWeight: active ? 600 : 400,
              color: active ? 'var(--accent)' : 'var(--text-secondary)',
              background: active ? 'var(--accent-glow)' : 'transparent',
              border: active ? '1px solid rgba(59,130,246,0.2)' : '1px solid transparent',
              transition: 'all 0.15s',
            }}>
              <span style={{ fontSize: 16 }}>{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text-muted)' }}>
        Changes apply instantly — no deployment needed
      </div>
    </aside>
  );
}
