import { useEffect, useRef, useState } from 'react';
import { X, Save } from 'lucide-react';
import { CATEGORIES, PRIORITIES, STATUSES, statusOptions, validateForm } from '../lib/issues.js';
const empty = { title: '', description: '', assignee: '', category: 'Bug', priority: 'Medium', status: 'Open' };
export default function IssueForm({ issue, onClose, onSave }) {
  const [form, setForm] = useState(() => issue ? Object.fromEntries(Object.keys(empty).map(k => [k, issue[k]])) : empty);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const dialog = useRef(null);
  useEffect(() => { const el = dialog.current; el.showModal(); return () => el.close(); }, []);
  const field = (name, value) => { setForm(f => ({ ...f, [name]: value })); setErrors(e => ({ ...e, [name]: undefined })); };
  async function submit(e) {
    e.preventDefault();
    const next = validateForm(form); setErrors(next); setMessage('');
    if (Object.keys(next).length) return;
    setSaving(true);
    try { await onSave(form); }
    catch (error) { setErrors(error.details || {}); setMessage(error.message); }
    finally { setSaving(false); }
  }
  const selectField = (key, label, choices) => <label>{label}<select value={form[key]} onChange={e => field(key,e.target.value)}>{choices.map(s => <option key={s}>{s}</option>)}</select>{errors[key] && <small className="field-error">{errors[key]}</small>}</label>;
  return <dialog ref={dialog} className="modal" aria-labelledby="form-title" onCancel={e => { e.preventDefault(); if (!saving) onClose(); }}>
    <div className="modal-header"><div><span className="eyebrow">ISSUE MANAGEMENT</span><h2 id="form-title">{issue ? 'Edit issue' : 'Create an issue'}</h2><p>{issue ? 'Update the details and workflow status.' : 'Capture the details your team needs to act.'}</p></div><button type="button" className="icon-btn" aria-label="Close dialog" disabled={saving} onClick={onClose}><X size={20}/></button></div>
    <form onSubmit={submit} noValidate><fieldset disabled={saving}>
      <label>Issue title <span className="required">*</span><input autoFocus value={form.title} onChange={e => field('title', e.target.value)} placeholder="e.g. API gateway returning errors" maxLength={100} aria-invalid={!!errors.title}/>{errors.title && <small className="field-error">{errors.title}</small>}</label>
      <label>Description <span className="required">*</span><textarea rows="5" value={form.description} onChange={e => field('description', e.target.value)} placeholder="What happened? What needs to change?" maxLength={2000} aria-invalid={!!errors.description}/>{errors.description && <small className="field-error">{errors.description}</small>}</label>
      <div className="form-grid">{selectField('category','Category',CATEGORIES)}{selectField('priority','Priority',PRIORITIES)}{selectField('status','Status',issue ? statusOptions(issue.status) : STATUSES)}<label>Assignee<input value={form.assignee} onChange={e => field('assignee',e.target.value)} maxLength={60} placeholder="Unassigned"/>{errors.assignee && <small className="field-error">{errors.assignee}</small>}</label></div>
      {message && <div role="alert" className="error-box">{message}</div>}
    </fieldset><div className="modal-footer"><button type="button" className="button secondary" onClick={onClose} disabled={saving}>Cancel</button><button className="button primary" disabled={saving}><Save size={17}/>{saving ? 'Saving…' : issue ? 'Save changes' : 'Create issue'}</button></div></form>
  </dialog>;
}
