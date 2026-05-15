'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createAd, Ad } from '@/lib/api';

const PLATFORMS = ['ALL', 'IOS', 'ANDROID', 'WEB'];
const AD_TYPES = ['INTERNAL', 'CUSTOM_WIDGET', 'NATIVE_BOTTOMSHEET', 'ADMOB'];

const BLANK: Partial<Ad> = {
  name: '', module: '', location: '', adType: 'INTERNAL',
  imageUrl: '', action: '', url: '', text: '',
  padding: 0, height: 0, dismissible: true, refreshAd: false,
  priority: 100, isActive: true, platform: 'ALL',
  lottieLoopCount: 10, lottieInLoop: true, notes: '',
};

export default function NewAdPage() {
  const router = useRouter();
  const [ad, setAd] = useState<Partial<Ad>>(BLANK);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (!ad.name || !ad.module || !ad.location) {
      setError('Name, Module, and Location are required.'); return;
    }
    setSaving(true); setError('');
    try {
      const created = await createAd(ad);
      router.push(`/ads/${created.data.id}`);
    } catch (e: any) {
      setError(e.message ?? 'Failed to create ad');
    } finally { setSaving(false); }
  };

  const set = (k: keyof Ad, v: any) => setAd(prev => ({ ...prev, [k]: v }));

  return (
    <div style={{ maxWidth: 860 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <button onClick={() => router.push('/ads')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13, marginBottom: 8, padding: 0 }}>← Back to Ads</button>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>Create New Ad</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0', fontSize: 12 }}>Goes live instantly after saving.</p>
        </div>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? 'Creating…' : '✓ Create Ad'}
        </button>
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '10px 14px', color: '#f87171', fontSize: 13, marginBottom: 20 }}>
          {error}
        </div>
      )}

      <div className="card">
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: 2, color: 'var(--text-muted)', marginBottom: 20 }}>AD DETAILS</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>NAME <span style={{ color: '#f87171' }}>*</span></label>
            <input className="input-field" placeholder="e.g. Nav Bar - Buy Pro (Paid, No FnO)" value={ad.name ?? ''} onChange={e => set('name', e.target.value)} />
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>MODULE <span style={{ color: '#f87171' }}>*</span></label>
            <input className="input-field" placeholder="e.g. CONFIG_AD, EXPLORE, TRADECARD" value={ad.module ?? ''} onChange={e => set('module', e.target.value)} />
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>LOCATION <span style={{ color: '#f87171' }}>*</span></label>
            <input className="input-field" placeholder="e.g. NAV_BAR_AD, TRADE_ACTIVE" value={ad.location ?? ''} onChange={e => set('location', e.target.value)} />
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>AD TYPE</label>
            <select className="input-field" value={ad.adType ?? 'INTERNAL'} onChange={e => set('adType', e.target.value)}>
              {AD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>ACTION</label>
            <input className="input-field" placeholder="e.g. PRO, PRO_SUPER, WEBVIEW, BROWSER" value={ad.action ?? ''} onChange={e => set('action', e.target.value)} />
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>IMAGE URL</label>
            <input className="input-field" placeholder="https://storage.googleapis.com/…" value={ad.imageUrl ?? ''} onChange={e => set('imageUrl', e.target.value)} />
            {ad.imageUrl && (
              <img src={ad.imageUrl} alt="" style={{ height: 60, borderRadius: 6, marginTop: 8, border: '1px solid var(--border)' }}
                onError={e => (e.currentTarget.style.display = 'none')} />
            )}
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>URL / DEEPLINK</label>
            <input className="input-field" placeholder="e.g. brokerage-plans, broker-entry, or full URL" value={ad.url ?? ''} onChange={e => set('url', e.target.value)} />
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>PLATFORM</label>
            <select className="input-field" value={ad.platform ?? 'ALL'} onChange={e => set('platform', e.target.value)}>
              {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>PRIORITY (lower = shown first)</label>
            <input type="number" className="input-field" value={ad.priority ?? 100} onChange={e => set('priority', Number(e.target.value))} />
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>HEIGHT</label>
            <input type="number" className="input-field" value={ad.height ?? 0} onChange={e => set('height', Number(e.target.value))} />
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>PADDING</label>
            <input type="number" className="input-field" value={ad.padding ?? 0} onChange={e => set('padding', Number(e.target.value))} />
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>STATUS</label>
            <select className="input-field" value={ad.isActive ? 'true' : 'false'} onChange={e => set('isActive', e.target.value === 'true')}>
              <option value="true">Active (live immediately)</option>
              <option value="false">Paused (save as draft)</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>DISMISSIBLE</label>
            <select className="input-field" value={ad.dismissible ? 'true' : 'false'} onChange={e => set('dismissible', e.target.value === 'true')}>
              <option value="true">Yes</option>
              <option value="false">No</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>START DATE (optional)</label>
            <input type="datetime-local" className="input-field" value={ad.startDate ?? ''} onChange={e => set('startDate', e.target.value)} />
          </div>

          <div>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>END DATE (optional)</label>
            <input type="datetime-local" className="input-field" value={ad.endDate ?? ''} onChange={e => set('endDate', e.target.value)} />
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>NOTES (internal, not shown to users)</label>
            <textarea className="input-field" rows={2} placeholder="Internal notes for the product team…" value={ad.notes ?? ''} onChange={e => set('notes', e.target.value)} />
          </div>
        </div>

        <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--border)', background: 'var(--bg-secondary)', borderRadius: 8, padding: '16px', marginInline: -20 }}>
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>ℹ After saving, go to the ad&apos;s edit page to add <strong style={{ color: 'var(--text-secondary)' }}>targeting rules</strong> (who sees this ad).</div>
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>No rules = shown to all users for this module/location.</div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ padding: '12px 28px', fontSize: 14 }}>
          {saving ? 'Creating…' : '✓ Create Ad'}
        </button>
      </div>
    </div>
  );
}
