import { useEffect, useMemo, useState } from 'react';
import { Activity, LayoutDashboard, ListTodo, CircleDot, Clock3, CircleCheck, AlertTriangle, Plus, Search, RefreshCw, Layers, ArrowUpRight, Filter, PanelTop } from 'lucide-react';
import { api } from './lib/api.js';
import { filterIssues, STATUSES, PRIORITIES } from './lib/issues.js';
import IssueForm from './components/IssueForm.jsx';
import IssueTable from './components/IssueTable.jsx';
const blankFilters = { query: '', status: 'All', priority: 'All', sort: 'newest' };
export default function App() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState(null);
  const [filters, setFilters] = useState(blankFilters);
  const [view, setView] = useState('overview');
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(null);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setLoadError('');
    api.list(controller.signal).then(data => { if (!controller.signal.aborted) setIssues(data); }).catch(e => { if (!controller.signal.aborted) setLoadError(e.message); }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [reload]);
  const counts = useMemo(() => ({ total: issues.length, open: issues.filter(i => i.status === 'Open').length, progress: issues.filter(i => i.status === 'In Progress').length, resolved: issues.filter(i => i.status === 'Resolved').length, critical: issues.filter(i => i.priority === 'Critical' && i.status !== 'Resolved').length }), [issues]);
  const visible = useMemo(() => filterIssues(issues, filters), [issues,filters]);
  const setFilter = (key,value) => setFilters(f => ({ ...f,[key]:value }));
  const navigate = (next, status = 'All') => { setView(next); setFilters({ ...blankFilters, status }); };
  const refresh = () => { setNotice(null); setReload(n => n+1); };
  const report = (message, error = false) => setNotice({ message, error });
  const edit = issue => setModal({ issue });
  async function save(form) {
    const issue = modal.issue;
    const result = issue ? await api.update(issue._id, form) : await api.create(form);
    setIssues(old => issue ? old.map(i => i._id === result._id ? result : i) : [result,...old]);
    if (!issue) setFilters(blankFilters);
    setModal(null); report(issue ? 'Issue updated.' : 'Issue created.');
  }
  async function changeStatus(issue,status) {
    setBusy(issue._id); setNotice(null);
    try { const result = await api.update(issue._id,{status}); setIssues(old => old.map(i => i._id === result._id ? result : i)); report('Status updated.'); }
    catch(e) { report(e.message,true); }
    finally { setBusy(null); }
  }
  async function remove(issue) {
    if (!window.confirm(`Delete “${issue.title}”? This cannot be undone.`)) return;
    setBusy(issue._id); setNotice(null);
    try { await api.remove(issue._id); setIssues(old => old.filter(i => i._id !== issue._id)); report('Issue deleted.'); }
    catch(e) { report(e.message,true); }
    finally { setBusy(null); }
  }
  const stats = [ ['Total issues',counts.total,Layers,'blue','All'], ['Open',counts.open,CircleDot,'amber','Open'], ['In progress',counts.progress,Clock3,'violet','In Progress'], ['Resolved',counts.resolved,CircleCheck,'green','Resolved'] ];
  const rate = counts.total ? Math.round(counts.resolved/counts.total*100) : 0;
  return <div className="layout"><aside className="sidebar"><div className="brand"><div className="brand-icon"><Activity size={24}/></div><div>OpsBoard<small>ENGINEERING WORKSPACE</small></div></div><div className="workspace"><div className="workspace-icon"><PanelTop size={18}/></div><div>Core Engineering<small>Shared workspace</small></div></div><div className="nav-label">WORKSPACE</div><nav aria-label="Main navigation"><button className={view==='overview'?'active':''} onClick={() => navigate('overview')}><LayoutDashboard size={19}/>Overview</button><button className={view==='issues'?'active':''} onClick={() => navigate('issues')}><ListTodo size={19}/>All issues<span>{counts.total}</span></button></nav><div className="sidebar-footer"><span className="online-dot"/> Local workspace <small>v1.0</small></div></aside>
  <main><header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> <b>{view==='overview'?'Overview':'All issues'}</b></div><div className="top-right"><span className="top-label"><Activity size={16}/> Issue management</span><div className="profile-avatar" title="Local workspace">OP</div></div></header><div className="content"><div className="page-heading"><div><div className="eyebrow">ENGINEERING OPERATIONS</div><h1>{view==='overview'?'Overview':'All issues'}</h1><p>{view==='overview'?'Monitor issues and keep your engineering work on track.':'Manage, prioritize and resolve issues in your workspace.'}</p></div><div className="heading-actions"><button className="button secondary" onClick={refresh} disabled={loading || !!busy}><RefreshCw size={16}/>Refresh</button><button className="button primary" onClick={() => setModal({issue:null})} disabled={loading || !!loadError || !!busy}><Plus size={19}/>New issue</button></div></div>
  {view==='overview' && <><section className="stats" aria-label="Issue statistics">{stats.map(([label,value,Icon,color,status]) => <button className="stat-card" key={label} onClick={() => navigate('issues',status)}><div className="stat-top"><div className={`stat-icon ${color}`}><Icon size={21}/></div><ArrowUpRight size={16} className="muted"/></div><span className="stat-label">{label}</span><strong>{loading || loadError ? '…' : value}</strong></button>)}</section><section className="insights"><div className="insight-card"><div><span className="eyebrow">WORKSPACE HEALTH</span><h3>Resolution rate</h3><p>{counts.resolved} of {counts.total} issues resolved</p></div><div className="progress-wrap"><strong>{rate}%</strong><div className="progress-track" role="progressbar" aria-label="Resolution rate" aria-valuenow={rate} aria-valuemin={0} aria-valuemax={100}><div style={{width:`${rate}%`}}/></div></div></div><div className="insight-card critical-card"><div className="stat-icon red"><AlertTriangle size={22}/></div><div><h3>{counts.critical} active critical {counts.critical===1?'issue':'issues'}</h3><p>Requires immediate attention</p></div><button className="text-btn" onClick={() => { navigate('issues'); setFilters({...blankFilters,priority:'Critical',status:'Active'}); }}>View <ArrowUpRight size={15}/></button></div></section></>}
  {notice && <div role={notice.error?'alert':'status'} className={notice.error?'error-box notice':'success-box notice'}>{notice.message}<button onClick={() => setNotice(null)} aria-label="Dismiss message">×</button></div>}
  <section className="panel"><div className="panel-title"><div><h2>Issue register <span>{issues.length}</span></h2><p>Search and manage your team's reported issues.</p></div><Filter size={20} className="muted"/></div><div className="filters"><label className="search"><Search size={18}/><input aria-label="Search issues" value={filters.query} onChange={e => setFilter('query',e.target.value)} placeholder="Search by title, ID, assignee…"/></label><select aria-label="Filter by status" value={filters.status} onChange={e => setFilter('status',e.target.value)}><option value="All">All statuses</option><option value="Active">Active only</option>{STATUSES.map(s => <option key={s}>{s}</option>)}</select><select aria-label="Filter by priority" value={filters.priority} onChange={e => setFilter('priority',e.target.value)}><option value="All">All priorities</option>{PRIORITIES.map(s => <option key={s}>{s}</option>)}</select><select aria-label="Sort issues" value={filters.sort} onChange={e => setFilter('sort',e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="priority">Highest priority</option></select></div>
  {loading ? <div className="empty" role="status"><RefreshCw className="spin" size={25}/><p>Loading issues…</p></div> : loadError ? <div className="empty" role="alert"><AlertTriangle size={25}/><h3>Unable to load issues</h3><p>{loadError}. Check the API and database connection.</p><button className="button secondary" onClick={refresh}>Retry</button></div> : <IssueTable issues={visible} onEdit={edit} onDelete={remove} onStatus={changeStatus} busy={busy} onReset={() => setFilters(blankFilters)}/>}
  <div className="panel-footer">{loading || loadError ? 'Issue data unavailable' : `Showing ${visible.length} of ${issues.length} issues`}<span>OpsBoard · Issue register</span></div></section><footer className="main-footer">OpsBoard <span>Built for engineering teams</span></footer></div></main>
  {modal && <IssueForm issue={modal.issue} onClose={() => setModal(null)} onSave={save}/>}</div>;
}
