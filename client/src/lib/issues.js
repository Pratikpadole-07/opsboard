export const STATUSES = ['Open', 'In Progress', 'Resolved'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const CATEGORIES = ['Bug', 'Incident', 'Improvement', 'Task'];
export const statusOptions = (status) => status === 'Resolved' ? ['Resolved', 'Open'] : STATUSES;
export const slug = (text) => text.toLowerCase().replaceAll(' ', '-');
export const issueCode = (id) => `OPS-${id.slice(-6).toUpperCase()}`;
export function filterIssues(issues, { query, status, priority, sort }) {
  const q = query.trim().toLowerCase();
  return issues.filter(i => (!q || [i.title, i.description, i.assignee, i.category, issueCode(i._id)].some(v => v.toLowerCase().includes(q))) && (status === 'All' || (status === 'Active' ? i.status !== 'Resolved' : i.status === status)) && (priority === 'All' || i.priority === priority)).sort((a,b) => sort === 'priority' ? PRIORITIES.indexOf(b.priority) - PRIORITIES.indexOf(a.priority) || new Date(b.createdAt) - new Date(a.createdAt) : sort === 'oldest' ? new Date(a.createdAt) - new Date(b.createdAt) : new Date(b.createdAt) - new Date(a.createdAt));
}
export function validateForm(form) {
  const errors = {};
  if (form.title.trim().length < 3 || form.title.trim().length > 100) errors.title = 'Enter 3 to 100 characters.';
  if (form.description.trim().length < 10 || form.description.trim().length > 2000) errors.description = 'Enter 10 to 2000 characters.';
  if (form.assignee.trim().length > 60) errors.assignee = 'Maximum 60 characters.';
  return errors;
}
