'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listAds, listRuleTypes, listConfigFlags } from '@/lib/api';

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, active: 0, paused: 0, ruleTypes: 0, flags: 0 });

  useEffect(() => {
    Promise.all([listAds(), listRuleTypes(), listConfigFlags()]).then(([ads, rules, flags]) => {
      const active = ads.data.filter(a => a.isActive).length;
      setStats({ total: ads.data.length, active, paused: ads.data.length - active, ruleTypes: rules.data.length, flags: flags.data.length });
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'Total Ads', value: stats.total, icon: '◈', color: '#3b82f6', href: '/ads' },
    { label: 'Active (Live)', value: stats.active, icon: '●', color: '#10b981', href: '/ads?status=active' },
    { label: 'Paused', value: stats.paused, icon: '○', color: '#f59e0b', href: '/ads?status=paused' },
    { label: 'Rule Types', value: stats.ruleTypes, icon: '⚙', color: '#8b5cf6', href: '/rule-types' },
    { label: 'Config Flags', value: stats.flags, icon: '⚑', color: '#06b6d4', href: '/config-flags' },
  ];

  const quickLinks = [
    { href: '/ads/new', icon: '＋', label: 'Create New Ad', desc: 'Add a new ad slot with targeting rules' },
    { href: '/rule-types', icon: '⚙', label: 'Manage Rule Types', desc: 'Add custom targeting conditions (no code)' },
    { href: '/preview', icon: '◉', label: 'Preview Ads', desc: 'Simulate what ads a user would see' },
    { href: '/config-flags', icon: '⚑', label: 'Config Flags', desc: 'Manage global feature flags and carousel config' },
  ];

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0, background: 'linear-gradient(135deg, #f1f5f9, #94a3b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Ad Engine Dashboard
        </h1>
        <p style={{ color: 'var(--text-muted)', margin: '6px 0 0', fontSize: 14 }}>
          All ad logic is now database-driven. Changes here go live instantly — no deployment needed.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 32 }}>
        {cards.map(({ label, value, icon, color, href }) => (
          <Link key={label} href={href} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ cursor: 'pointer', transition: 'all 0.2s', position: 'relative', overflow: 'hidden' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = color)}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
              <div style={{ fontSize: 24, marginBottom: 8 }}><span style={{ color }}>{icon}</span></div>
              <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{label}</div>
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 2, background: color, opacity: 0.4 }} />
            </div>
          </Link>
        ))}
      </div>

      {/* Quick links */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 2, color: 'var(--text-muted)', marginBottom: 14 }}>QUICK ACTIONS</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          {quickLinks.map(({ href, icon, label, desc }) => (
            <Link key={href} href={href} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'var(--bg-hover)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)'; }}>
                <div style={{ fontSize: 22, marginBottom: 10 }}>{icon}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>{desc}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Info banner */}
      <div style={{ marginTop: 32, background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.08))', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 12, padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <div style={{ fontSize: 20 }}>⚡</div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>Zero-deployment ad management</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7 }}>
            All targeting rules, assets, and conditions are evaluated at runtime from the database.
            Create a new ad, add targeting rules, and it&apos;s live immediately.
            The mobile app and website receive the exact same response structure — no frontend changes needed.
          </div>
        </div>
      </div>
    </div>
  );
}
