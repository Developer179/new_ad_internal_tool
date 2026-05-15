'use client';
import { useEffect, useState } from 'react';
import { listAds, previewAds, AdPreview, UserCtx } from '@/lib/api';

const DEFAULT_CTX: Partial<UserCtx> = {
  subscriptionStatus: 'FREE', isPaidUser: false, isCashTrade: false, isFnoTrade: false,
  isKycDone: false, appVersion: 750, platform: 'ANDROID', daysSinceJoin: 10,
  daysSincePayment: 0, isBrokerageCohortUser: false, isBrokeragePlanActive: false,
  isInCohort: false, isGuestUser: false, mfKycComplete: false, isMfTraded: false,
  isCommodityUser: false, isDematClosed: false, hasDematClientId: false,
  panEverSubmitted: false,
};

const PLANS = ['FREE','PRO','PRO_PLUS','PRO_SUPER','PRO_EDGE','TRIAL_PRO_SUPER','PLANS_EXPIRED'];
const PLATFORMS = ['IOS','ANDROID','WEB'];

export default function PreviewPage() {
  const [ctx, setCtx] = useState<Partial<UserCtx>>(DEFAULT_CTX);
  const [module, setModule] = useState('EXPLORE');
  const [location, setLocation] = useState('');
  const [modules, setModules] = useState<string[]>([]);
  const [results, setResults] = useState<AdPreview[] | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    listAds().then(r => {
      const mods = [...new Set(r.data.map(a => a.module))].sort();
      setModules(mods);
    });
  }, []);

  const run = async () => {
    setLoading(true);
    try { const r = await previewAds(ctx, module, location || undefined); setResults(r.data); }
    finally { setLoading(false); }
  };

  const toggle = (k: keyof UserCtx) => setCtx(c => ({ ...c, [k]: !c[k as keyof typeof c] }));

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, margin: 0 }}>Preview Mode</h1>
        <p style={{ color: 'var(--text-muted)', margin: '4px 0 0', fontSize: 13 }}>
          Simulate what ads a specific user type would see — no code needed
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 24 }}>
        {/* Controls */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 14 }}>MODULE / LOCATION</div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>MODULE</label>
              <select className="input-field" value={module} onChange={e => setModule(e.target.value)}>
                {modules.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>LOCATION (optional)</label>
              <input className="input-field" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. NAV_BAR_AD" />
            </div>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 14 }}>USER STATE</div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>SUBSCRIPTION</label>
              <select className="input-field" value={ctx.subscriptionStatus ?? 'FREE'}
                onChange={e => setCtx({ ...ctx, subscriptionStatus: e.target.value, isPaidUser: !['FREE','PLANS_EXPIRED'].includes(e.target.value) })}>
                {PLANS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>PLATFORM</label>
              <select className="input-field" value={ctx.platform ?? 'ANDROID'} onChange={e => setCtx({ ...ctx, platform: e.target.value })}>
                {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>APP VERSION</label>
              <input type="number" className="input-field" value={ctx.appVersion ?? 750}
                onChange={e => setCtx({ ...ctx, appVersion: Number(e.target.value) })} />
            </div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, display: 'block', marginBottom: 4 }}>DAYS SINCE JOIN</label>
              <input type="number" className="input-field" value={ctx.daysSinceJoin ?? 0}
                onChange={e => setCtx({ ...ctx, daysSinceJoin: Number(e.target.value) })} />
            </div>
            {/* Boolean toggles */}
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1, color: 'var(--text-muted)', marginBottom: 10, marginTop: 4 }}>USER FLAGS</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {([
                ['isCashTrade', 'Cash Trade'],['isFnoTrade', 'F&O Trade'],
                ['isKycDone', 'KYC Done'],['isBrokerageCohortUser', 'Brokerage Cohort'],
                ['isBrokeragePlanActive', 'Brokerage Active'],['isInCohort', 'Loyalty Cohort'],
                ['isMfTraded', 'MF Traded'],['mfKycComplete', 'MF KYC Done'],
                ['isCommodityUser', 'Commodity'],['isGuestUser', 'Guest'],
              ] as [keyof UserCtx, string][]).map(([k, label]) => (
                <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: ctx[k] ? 'var(--accent)' : 'var(--text-secondary)' }}>
                  <input type="checkbox" checked={Boolean(ctx[k])} onChange={() => toggle(k)} style={{ accentColor: 'var(--accent)' }} />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <button onClick={run} disabled={loading} className="btn-primary" style={{ width: '100%', padding: '12px', fontSize: 14 }}>
            {loading ? '⟳ Evaluating…' : '▶ Run Preview'}
          </button>
        </div>

        {/* Results */}
        <div>
          {results === null ? (
            <div className="card" style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>◉</div>
              <div>Configure user state and click Run Preview</div>
            </div>
          ) : results.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
              No ads match this user context for <strong style={{ color: 'var(--text-primary)' }}>{module}</strong>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                {results.length} ad{results.length !== 1 ? 's' : ''} would show for this user
              </div>
              {results.map((ad, i) => (
                <div key={ad.id} className="card" style={{ marginBottom: 12, display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-muted)', minWidth: 24, textAlign: 'center' }}>{i + 1}</div>
                  {ad.imageURL && (
                    <img src={ad.imageURL} alt="" style={{ height: 64, borderRadius: 6, border: '1px solid var(--border)', objectFit: 'cover' }}
                      onError={e => (e.currentTarget.style.display = 'none')} />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                      <span className="badge-module">{ad.module}</span>
                      <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--text-muted)' }}>{ad.location}</span>
                      {ad.adType && <span className="badge-rule">{ad.adType}</span>}
                    </div>
                    {ad.action && <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Action: <code style={{ color: 'var(--accent)' }}>{ad.action}</code></div>}
                    {ad.url && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, wordBreak: 'break-all' }}>{ad.url}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
