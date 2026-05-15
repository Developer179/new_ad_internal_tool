'use client';
import { useEffect, useState } from 'react';
import { listConfigFlags, createConfigFlag, updateConfigFlag, ConfigFlag } from '@/lib/api';

const BLANK: Partial<ConfigFlag> = {
  flagKey: '', showCarousel: false, expanded: false,
  autoscrollDuration: 0, isActive: true,
};

export default function ConfigFlagsPage() {
  const [flags, setFlags] = useState<ConfigFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<ConfigFlag> | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try { const r = await listConfigFlags(); setFlags(r.data); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing?.flagKey) { alert('Flag Key is required'); return; }
    setSaving(true);
    try {
      if (flags.find(f => f.flagKey === editing.flagKey) && editing.id) {
        await updateConfigFlag(editing.flagKey, editing);
      } else {
        await createConfigFlag(editing);
      }
      setEditing(null); setShowForm(false); load();
    } finally { setSaving(false); }
  };

  const filtered = flags.filter(f =>
    !search || f.flagKey.toLowerCase().includes(search.toLowerCase()) ||
    (f.header ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, margin: 0 }}>Config Flags</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0', fontSize: 13 }}>
            Replaces <code style={{ fontSize: 11, color: 'var(--accent)' }}>explore_carousel_config</code> — all carousel / feature flags in one place
          </p>
        </div>
        <button onClick={() => { setEditing({ ...BLANK }); setShowForm(true); }} className="btn-primary">＋ New Flag</button>
      </div>

      <div style={{ marginBottom: 16 }}>
        <input className="input-field" placeholder="Search by key or header…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
      </div>

      {showForm && editing && (
        <div className="card" style={{ marginBottom: 24, border: '1px solid var(--accent)', borderRadius: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>{editing.id ? 'Edit' : 'New'} Config Flag</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            <div>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>FLAG KEY *</label>
              <input className="input-field" value={editing.flagKey ?? ''} placeholder="e.g. NAV_BAR_AD" onChange={e => setEditing({ ...editing, flagKey: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>HEADER</label>
              <input className="input-field" value={editing.header ?? ''} onChange={e => setEditing({ ...editing, header: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>SUB HEADER</label>
              <input className="input-field" value={editing.subHeader ?? ''} onChange={e => setEditing({ ...editing, subHeader: e.target.value })} />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>ICON URL</label>
              <input className="input-field" value={editing.iconUrl ?? ''} onChange={e => setEditing({ ...editing, iconUrl: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>BACKGROUND COLOR</label>
              <input className="input-field" value={editing.backgroundColor ?? ''} placeholder="#FFFFFF" onChange={e => setEditing({ ...editing, backgroundColor: e.target.value })} />
            </div>
            <div>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>SHOW CAROUSEL</label>
              <select className="input-field" value={editing.showCarousel ? 'true' : 'false'} onChange={e => setEditing({ ...editing, showCarousel: e.target.value === 'true' })}>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>AUTOSCROLL DURATION (ms)</label>
              <input type="number" className="input-field" value={editing.autoscrollDuration ?? 0} onChange={e => setEditing({ ...editing, autoscrollDuration: Number(e.target.value) })} />
            </div>
            <div>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>ACTIVE</label>
              <select className="input-field" value={editing.isActive ? 'true' : 'false'} onChange={e => setEditing({ ...editing, isActive: e.target.value === 'true' })}>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
            {/* Params */}
            {[1,2,3,4,5].map(n => (
              <div key={n}>
                <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>PARAM{n}</label>
                <input className="input-field" value={(editing as any)[`param${n}`] ?? ''} onChange={e => setEditing({ ...editing, [`param${n}`]: e.target.value })} />
              </div>
            ))}
            <div>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>NOTES</label>
              <input className="input-field" value={editing.notes ?? ''} onChange={e => setEditing({ ...editing, notes: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button onClick={save} disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save Flag'}</button>
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="btn-ghost">Cancel</button>
          </div>
        </div>
      )}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>Loading…</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>No config flags found</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Flag Key','Header','Show Carousel','Active','Actions'].map(h => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)' }}>{h.toUpperCase()}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(flag => (
                <tr key={flag.flagKey} className="table-row" style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 16px', fontFamily: 'monospace', fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>{flag.flagKey}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13 }}>
                    {flag.header || <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    {flag.subHeader && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{flag.subHeader}</div>}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span className={flag.showCarousel ? 'badge-active' : 'badge-paused'}>{flag.showCarousel ? 'Yes' : 'No'}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span className={flag.isActive ? 'badge-active' : 'badge-paused'}>{flag.isActive ? 'Active' : 'Off'}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button onClick={() => { setEditing({ ...flag }); setShowForm(true); }} className="btn-ghost">Edit</button>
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
