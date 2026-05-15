'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getAd, updateAd, addRule, deleteRule, listRuleTypes, Ad, TargetingRule, RuleType } from '@/lib/api';

const PLATFORMS = ['ALL', 'IOS', 'ANDROID', 'WEB'];

export default function AdEditPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [ad, setAd] = useState<Ad | null>(null);
  const [ruleTypes, setRuleTypes] = useState<RuleType[]>([]);
  const [saving, setSaving] = useState(false);
  const [newRule, setNewRule] = useState<Partial<TargetingRule>>({ conditionGroup: 1, operator: 'EQ' });
  const [activeTab, setActiveTab] = useState<'details' | 'rules'>('details');

  useEffect(() => {
    Promise.all([getAd(Number(id)), listRuleTypes()]).then(([adRes, rtRes]) => {
      setAd(adRes.data); setRuleTypes(rtRes.data);
    });
  }, [id]);

  const save = async () => {
    if (!ad) return;
    setSaving(true);
    try { await updateAd(ad.id, ad); alert('Saved!'); } finally { setSaving(false); }
  };

  const handleAddRule = async () => {
    if (!newRule.ruleType || !newRule.value) { alert('Fill rule type and value'); return; }
    await addRule(Number(id), newRule);
    const res = await getAd(Number(id));
    setAd(res.data);
    setNewRule({ conditionGroup: 1, operator: 'EQ' });
  };

  const handleDeleteRule = async (ruleId: number) => {
    await deleteRule(Number(id), ruleId);
    const res = await getAd(Number(id));
    setAd(res.data);
  };

  if (!ad) return <div style={{ color: 'var(--text-muted)', padding: 40 }}>Loading…</div>;

  const selectedRuleType = ruleTypes.find(r => r.ruleType === newRule.ruleType);
  const allowedOps = selectedRuleType?.allowedOperators?.split(',') ?? ['EQ','NEQ','IN'];
  const valueOptions = selectedRuleType?.valueOptions ? JSON.parse(selectedRuleType.valueOptions) as string[] : null;
  const groupedRules = (ad.targetingRules ?? []).reduce<Record<number, TargetingRule[]>>((acc, r) => {
    const g = r.conditionGroup ?? 1;
    if (!acc[g]) acc[g] = [];
    acc[g].push(r); return acc;
  }, {});

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <button onClick={() => router.push('/ads')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 13, marginBottom: 8, padding: 0 }}>← Back</button>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0 }}>{ad.name}</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0', fontSize: 12, fontFamily: 'monospace' }}>{ad.module} / {ad.location}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className={ad.isActive ? 'badge-active' : 'badge-paused'}>{ad.isActive ? '● Live' : '○ Paused'}</span>
          <button onClick={save} disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save Changes'}</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 2, marginBottom: 24, borderBottom: '1px solid var(--border)' }}>
        {(['details', 'rules'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} style={{
            background: 'none', border: 'none', cursor: 'pointer', padding: '10px 18px', fontSize: 13, fontWeight: 500,
            borderBottom: activeTab === tab ? '2px solid var(--accent)' : '2px solid transparent',
            color: activeTab === tab ? 'var(--accent)' : 'var(--text-secondary)', marginBottom: -1,
          }}>{tab.charAt(0).toUpperCase() + tab.slice(1)} {tab === 'rules' ? `(${ad.targetingRules?.length ?? 0})` : ''}</button>
        ))}
      </div>

      {activeTab === 'details' && (
        <div className="card">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {[{l:'Name',k:'name'},{l:'Module',k:'module'},{l:'Location',k:'location'},{l:'Ad Type',k:'adType'},{l:'Action',k:'action'},{l:'Priority',k:'priority',t:'number'},{l:'Height',k:'height',t:'number'},{l:'Padding',k:'padding',t:'number'}].map(({l,k,t}) => (
              <div key={k}>
                <label style={{fontSize:11,fontWeight:600,letterSpacing:1,color:'var(--text-muted)',display:'block',marginBottom:6}}>{l.toUpperCase()}</label>
                <input type={t??'text'} className="input-field" value={(ad as any)[k]??''} onChange={e=>setAd({...ad,[k]:t==='number'?Number(e.target.value):e.target.value} as Ad)} />
              </div>
            ))}
            <div style={{gridColumn:'span 2'}}>
              <label style={{fontSize:11,fontWeight:600,letterSpacing:1,color:'var(--text-muted)',display:'block',marginBottom:6}}>IMAGE URL</label>
              <input className="input-field" value={ad.imageUrl??''} onChange={e=>setAd({...ad,imageUrl:e.target.value})} />
              {ad.imageUrl && <img src={ad.imageUrl} alt="" style={{height:60,borderRadius:6,marginTop:8,border:'1px solid var(--border)'}} onError={e=>(e.currentTarget.style.display='none')} />}
            </div>
            <div style={{gridColumn:'span 2'}}>
              <label style={{fontSize:11,fontWeight:600,letterSpacing:1,color:'var(--text-muted)',display:'block',marginBottom:6}}>URL / DEEPLINK</label>
              <input className="input-field" value={ad.url??''} onChange={e=>setAd({...ad,url:e.target.value})} />
            </div>
            <div>
              <label style={{fontSize:11,fontWeight:600,letterSpacing:1,color:'var(--text-muted)',display:'block',marginBottom:6}}>PLATFORM</label>
              <select className="input-field" value={ad.platform??'ALL'} onChange={e=>setAd({...ad,platform:e.target.value})}>
                {PLATFORMS.map(p=><option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label style={{fontSize:11,fontWeight:600,letterSpacing:1,color:'var(--text-muted)',display:'block',marginBottom:6}}>STATUS</label>
              <select className="input-field" value={ad.isActive?'true':'false'} onChange={e=>setAd({...ad,isActive:e.target.value==='true'})}>
                <option value="true">Active (Live)</option>
                <option value="false">Paused</option>
              </select>
            </div>
            <div>
              <label style={{fontSize:11,fontWeight:600,letterSpacing:1,color:'var(--text-muted)',display:'block',marginBottom:6}}>START DATE</label>
              <input type="datetime-local" className="input-field" value={ad.startDate??''} onChange={e=>setAd({...ad,startDate:e.target.value})} />
            </div>
            <div>
              <label style={{fontSize:11,fontWeight:600,letterSpacing:1,color:'var(--text-muted)',display:'block',marginBottom:6}}>END DATE</label>
              <input type="datetime-local" className="input-field" value={ad.endDate??''} onChange={e=>setAd({...ad,endDate:e.target.value})} />
            </div>
            <div style={{gridColumn:'span 2'}}>
              <label style={{fontSize:11,fontWeight:600,letterSpacing:1,color:'var(--text-muted)',display:'block',marginBottom:6}}>NOTES</label>
              <textarea className="input-field" rows={2} value={ad.notes??''} onChange={e=>setAd({...ad,notes:e.target.value})} />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'rules' && (
        <div>
          {Object.keys(groupedRules).length === 0 ? (
            <div className="card" style={{textAlign:'center',color:'var(--text-muted)',padding:40}}>No rules — ad shows to everyone</div>
          ) : Object.entries(groupedRules).map(([group, rules]) => (
            <div key={group} className="card" style={{marginBottom:12}}>
              <div style={{fontSize:11,fontWeight:600,color:'var(--text-muted)',marginBottom:12,letterSpacing:1}}>
                GROUP {group} {Number(group)>1?'(OR with group 1)':'(AND within group)'}
              </div>
              {rules.map(rule => (
                <div key={rule.id} style={{display:'flex',alignItems:'center',gap:10,padding:'8px 0',borderBottom:'1px solid var(--border)'}}>
                  <span className="badge-rule">{rule.ruleType}</span>
                  <span style={{fontSize:12,color:'var(--text-muted)'}}>{rule.operator}</span>
                  <code style={{fontSize:12,background:'var(--bg-secondary)',padding:'2px 8px',borderRadius:4,color:'var(--accent)'}}>{rule.value}{rule.value2?` → ${rule.value2}`:''}</code>
                  <button onClick={()=>rule.id&&handleDeleteRule(rule.id)} className="btn-danger" style={{marginLeft:'auto'}}>Remove</button>
                </div>
              ))}
            </div>
          ))}

          <div className="card" style={{marginTop:16,border:'1px dashed var(--border)'}}>
            <div style={{fontSize:13,fontWeight:600,marginBottom:16}}>Add Rule</div>
            <div style={{display:'grid',gridTemplateColumns:'2fr 1fr 2fr 1fr 80px',gap:10,alignItems:'end'}}>
              <div>
                <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>RULE TYPE</label>
                <select className="input-field" value={newRule.ruleType??''} onChange={e=>setNewRule({...newRule,ruleType:e.target.value,operator:'EQ',value:''})}>
                  <option value="">Select rule…</option>
                  {ruleTypes.map(rt=><option key={rt.ruleType} value={rt.ruleType}>{rt.label}</option>)}
                </select>
              </div>
              <div>
                <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>OPERATOR</label>
                <select className="input-field" value={newRule.operator??'EQ'} onChange={e=>setNewRule({...newRule,operator:e.target.value})}>
                  {allowedOps.map(op=><option key={op} value={op}>{op}</option>)}
                </select>
              </div>
              <div>
                <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>VALUE</label>
                {valueOptions ? (
                  <select className="input-field" value={newRule.value??''} onChange={e=>setNewRule({...newRule,value:e.target.value})}>
                    <option value="">Select…</option>
                    {valueOptions.map(v=><option key={v} value={v}>{v}</option>)}
                  </select>
                ) : (
                  <input className="input-field" placeholder="Value…" value={newRule.value??''} onChange={e=>setNewRule({...newRule,value:e.target.value})} />
                )}
              </div>
              <div>
                <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>GROUP</label>
                <input type="number" className="input-field" min={1} value={newRule.conditionGroup??1} onChange={e=>setNewRule({...newRule,conditionGroup:Number(e.target.value)})} />
              </div>
              <button onClick={handleAddRule} className="btn-primary" style={{height:36}}>Add</button>
            </div>
            {selectedRuleType?.description && (
              <div style={{marginTop:10,fontSize:11,color:'var(--text-muted)',background:'var(--bg-secondary)',padding:'8px 12px',borderRadius:6}}>
                ℹ {selectedRuleType.description}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
