'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listAds, toggleAd, deleteAd, getModules, Ad } from '@/lib/api';

export default function AdsPage() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [modules, setModules] = useState<string[]>([]);
  const [filterModule, setFilterModule] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'paused'>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [adsRes, modRes] = await Promise.all([
        listAds({ module: filterModule || undefined }),
        getModules(),
      ]);
      setAds(adsRes.data);
      setModules(modRes.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filterModule]);

  const filtered = ads.filter(ad => {
    const matchStatus = filterStatus === 'all' || (filterStatus === 'active' ? ad.isActive : !ad.isActive);
    const matchSearch = !search || ad.name.toLowerCase().includes(search.toLowerCase())
        || ad.location.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleToggle = async (id: number) => {
    await toggleAd(id);
    load();
  };
  const handleDelete = async (id: number) => {
    if (confirm('Delete this ad permanently?')) { await deleteAd(id); load(); }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, margin: 0 }}>All Ads</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0', fontSize: 13 }}>
            {filtered.length} ads · changes are live instantly
          </p>
        </div>
        <Link href="/ads/new" className="btn-primary">＋ New Ad</Link>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <input className="input-field" placeholder="Search by name or location…"
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 280 }} />
        <select className="input-field" value={filterModule} onChange={e => setFilterModule(e.target.value)}
          style={{ maxWidth: 200 }}>
          <option value="">All Modules</option>
          {modules.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <div style={{ display: 'flex', gap: 4, background: 'var(--bg-secondary)', borderRadius: 8, padding: 4, border: '1px solid var(--border)' }}>
          {(['all', 'active', 'paused'] as const).map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} style={{
              padding: '6px 14px', borderRadius: 6, fontSize: 12, fontWeight: 500, border: 'none', cursor: 'pointer',
              background: filterStatus === s ? 'var(--accent)' : 'transparent',
              color: filterStatus === s ? 'white' : 'var(--text-secondary)',
              transition: 'all 0.15s',
            }}>{s.charAt(0).toUpperCase() + s.slice(1)}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading ads…</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>No ads found</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Status', 'Name', 'Module', 'Location', 'Platform', 'Priority', 'Rules', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11,
                    fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(ad => (
                <tr key={ad.id} className="table-row" style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <span className={ad.isActive ? 'badge-active' : 'badge-paused'}>
                      {ad.isActive ? '● Active' : '○ Paused'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 500, fontSize: 13 }}>
                    {ad.name}
                    {ad.imageUrl && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ad.imageUrl}</div>}
                  </td>
                  <td style={{ padding: '12px 16px' }}><span className="badge-module">{ad.module}</span></td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{ad.location}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)' }}>{ad.platform || 'ALL'}</td>
                  <td style={{ padding: '12px 16px', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>{ad.priority ?? 100}</td>
                  <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                    <span className="badge-rule">{ad.targetingRules?.length ?? 0} rules</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link href={`/ads/${ad.id}`} className="btn-ghost">Edit</Link>
                      <button onClick={() => handleToggle(ad.id)} className="btn-ghost">
                        {ad.isActive ? 'Pause' : 'Activate'}
                      </button>
                      <button onClick={() => handleDelete(ad.id)} className="btn-danger">Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
