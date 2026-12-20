import { Pencil, Trash2, Inbox, ChevronDown } from 'lucide-react';
import { issueCode, slug, statusOptions } from '../lib/issues.js';
const date = value => new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric'}).format(new Date(value));
export default function IssueTable({ issues, onEdit, onDelete, onStatus, busy, onReset }) {
  if (!issues.length) return <div className="empty"><div className="empty-icon"><Inbox size={30}/></div><h3>No issues found</h3><p>Create an issue or clear the current filters.</p><button className="button secondary" onClick={onReset}>Clear filters</button></div>;
  return <div className="table-scroll"><table><thead><tr><th>Issue</th><th>Priority</th><th>Status</th><th>Assignee</th><th>Created</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>{issues.map(i => <tr key={i._id}>
    <td><button className="issue-title" onClick={() => onEdit(i)} disabled={!!busy}>{i.title}</button><div className="issue-meta">{issueCode(i._id)} <span>·</span> {i.category}</div></td>
    <td><span className={`priority ${slug(i.priority)}`}><span className="dot"/>{i.priority}</span></td>
    <td><div className={`status-control ${slug(i.status)}`}><span className="dot"/><select aria-label={`Status for ${i.title}`} value={i.status} disabled={!!busy} onChange={e => onStatus(i,e.target.value)}>{statusOptions(i.status).map(s => <option key={s}>{s}</option>)}</select><ChevronDown size={13}/></div></td>
    <td><div className="assignee">{i.assignee ? <><span className="avatar">{i.assignee.split(/\s+/).slice(0,2).map(x => x[0]).join('').toUpperCase()}</span>{i.assignee}</> : <span className="muted">Unassigned</span>}</div></td><td className="muted nowrap">{date(i.createdAt)}</td>
    <td><div className="actions"><button className="icon-btn" title="Edit issue" aria-label={`Edit ${i.title}`} onClick={() => onEdit(i)} disabled={!!busy}><Pencil size={16}/></button><button className="icon-btn danger-icon" title="Delete issue" aria-label={`Delete ${i.title}`} onClick={() => onDelete(i)} disabled={!!busy}><Trash2 size={16}/></button></div></td>
  </tr>)}</tbody></table></div>;
}
