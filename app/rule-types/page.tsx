'use client';
import { useEffect, useState } from 'react';
import { listRuleTypes, createRuleType, updateRuleType, deleteRuleType, RuleType } from '@/lib/api';

export default function RuleTypesPage() {
  const [types, setTypes] = useState<RuleType[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<RuleType> | null>(null);
  const [showForm, setShowForm] = useState(false);

  const load = async () => { setLoading(true); try { const r = await listRuleTypes(); setTypes(r.data); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing) return;
    if (editing.id) await updateRuleType(editing.id, editing);
    else await createRuleType(editing);
    setEditing(null); setShowForm(false); load();
  };

  const remove = async (id: number) => {
    if (!confirm('Deactivate this rule type?')) return;
    await deleteRuleType(id); load();
  };

  const startNew = () => { setEditing({ evalStrategy: 'FIELD', dataType: 'BOOLEAN', allowedOperators: 'EQ', displayOrder: 100, isActive: true }); setShowForm(true); };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, margin: 0 }}>Rule Types</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0', fontSize: 13 }}>
            Define new targeting conditions without writing code
          </p>
        </div>
        <button onClick={startNew} className="btn-primary">＋ New Rule Type</button>
      </div>

      {showForm && editing && (
        <div className="card" style={{ marginBottom: 24, border: '1px solid var(--accent)', borderRadius: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>{editing.id ? 'Edit' : 'New'} Rule Type</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            {[{l:'Rule Type Key',k:'ruleType'},{l:'Label',k:'label'},{l:'Field Path (for FIELD)',k:'fieldPath'}].map(({l,k})=>(
              <div key={k}>
                <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>{l.toUpperCase()}</label>
                <input className="input-field" value={(editing as any)[k]??''} onChange={e=>setEditing({...editing,[k]:e.target.value})} />
              </div>
            ))}
            <div>
              <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>EVAL STRATEGY</label>
              <select className="input-field" value={editing.evalStrategy??'FIELD'} onChange={e=>setEditing({...editing,evalStrategy:e.target.value as 'FIELD'|'SQL'})}>
                <option value="FIELD">FIELD (UserContext field)</option>
                <option value="SQL">SQL (custom query)</option>
              </select>
            </div>
            <div>
              <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>DATA TYPE</label>
              <select className="input-field" value={editing.dataType??'BOOLEAN'} onChange={e=>setEditing({...editing,dataType:e.target.value})}>
                {['BOOLEAN','STRING','INTEGER','LIST'].map(t=><option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>ALLOWED OPERATORS</label>
              <input className="input-field" placeholder="EQ,NEQ,IN,GTE" value={editing.allowedOperators??''} onChange={e=>setEditing({...editing,allowedOperators:e.target.value})} />
            </div>
            <div style={{gridColumn:'span 3'}}>
              <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>SQL TEMPLATE (use :userId placeholder)</label>
              <textarea className="input-field" rows={2} placeholder='SELECT EXISTS(SELECT 1 FROM table WHERE user_id = :userId)' value={editing.sqlTemplate??''} onChange={e=>setEditing({...editing,sqlTemplate:e.target.value})} />
            </div>
            <div style={{gridColumn:'span 2'}}>
              <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>VALUE OPTIONS (JSON array for admin dropdown)</label>
              <input className="input-field" placeholder='["true","false"]' value={editing.valueOptions??''} onChange={e=>setEditing({...editing,valueOptions:e.target.value})} />
            </div>
            <div>
              <label style={{fontSize:10,color:'var(--text-muted)',letterSpacing:1,display:'block',marginBottom:4}}>DESCRIPTION</label>
              <input className="input-field" value={editing.description??''} onChange={e=>setEditing({...editing,description:e.target.value})} />
            </div>
          </div>
          <div style={{display:'flex',gap:10,marginTop:16}}>
            <button onClick={save} className="btn-primary">Save Rule Type</button>
            <button onClick={()=>{setShowForm(false);setEditing(null);}} className="btn-ghost">Cancel</button>
          </div>
        </div>
      )}

      <div className="card" style={{padding:0,overflow:'hidden'}}>
        {loading ? <div style={{textAlign:'center',padding:60,color:'var(--text-muted)'}}>Loading…</div> : (
          <table style={{width:'100%',borderCollapse:'collapse'}}>
            <thead>
              <tr style={{borderBottom:'1px solid var(--border)'}}>
                {['Rule Type','Label','Strategy','Data Type','Operators','Actions'].map(h=>(
                  <th key={h} style={{padding:'12px 16px',textAlign:'left',fontSize:11,fontWeight:600,letterSpacing:1,color:'var(--text-muted)'}}>{h.toUpperCase()}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {types.map(rt=>(
                <tr key={rt.id} className="table-row" style={{borderBottom:'1px solid var(--border)'}}>
                  <td style={{padding:'12px 16px',fontFamily:'monospace',fontSize:12,color:'var(--accent)'}}>{rt.ruleType}</td>
                  <td style={{padding:'12px 16px',fontSize:13,fontWeight:500}}>{rt.label}<div style={{fontSize:10,color:'var(--text-muted)',marginTop:2}}>{rt.description}</div></td>
                  <td style={{padding:'12px 16px'}}><span className="badge-module">{rt.evalStrategy}</span></td>
                  <td style={{padding:'12px 16px',fontSize:12,color:'var(--text-secondary)'}}>{rt.dataType}</td>
                  <td style={{padding:'12px 16px',fontSize:11,color:'var(--text-muted)',fontFamily:'monospace'}}>{rt.allowedOperators}</td>
                  <td style={{padding:'12px 16px'}}>
                    <div style={{display:'flex',gap:6}}>
                      <button onClick={()=>{setEditing(rt);setShowForm(true);}} className="btn-ghost">Edit</button>
                      <button onClick={()=>rt.id&&remove(rt.id)} className="btn-danger">Remove</button>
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
