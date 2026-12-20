export const STATUSES = ['Open', 'In Progress', 'Resolved'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const CATEGORIES = ['Bug', 'Incident', 'Improvement', 'Task'];
export const FIELDS = ['title', 'description', 'assignee', 'priority', 'category', 'status'];
export const transitions = {
  Open: ['In Progress', 'Resolved'],
  'In Progress': ['Open', 'Resolved'],
  Resolved: ['Open'],
};
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
export function validateIssue(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Expected a JSON object');
  }
  const errors = Object.create(null);
  const data = {};
  for (const field of Object.keys(body)) {
    if (!FIELDS.includes(field)) errors[field] = 'Unknown field';
  }
  const text = (field, min, max, fallback) => {
    if (!Object.hasOwn(body, field)) {
      if (!partial) {
        if (fallback !== undefined) data[field] = fallback;
        else errors[field] = 'Required';
      }
      return;
    }
    const value = body[field];
    if (typeof value !== 'string' || value.trim().length < min || value.trim().length > max) {
      errors[field] = `Must be a string of ${min} to ${max} characters`;
    } else data[field] = value.trim();
  };
  const choice = (field, allowed, fallback) => {
    if (!Object.hasOwn(body, field)) {
      if (!partial) data[field] = fallback;
    } else if (!allowed.includes(body[field])) errors[field] = `Choose one of: ${allowed.join(', ')}`;
    else data[field] = body[field];
  };
  text('title', 3, 100);
  text('description', 10, 2000);
  text('assignee', 0, 60, '');
  choice('priority', PRIORITIES, 'Medium');
  choice('category', CATEGORIES, 'Bug');
  choice('status', STATUSES, 'Open');
  if (partial && Object.keys(body).length === 0) errors.body = 'Supply at least one field';
  if (Object.keys(errors).length) throw new HttpError(400, 'Validation failed', errors);
  return data;
}
export function assertTransition(from, to) {
  if (from !== to && !transitions[from]?.includes(to)) {
    throw new HttpError(409, `Cannot move from ${from} to ${to}. Reopen a resolved issue first.`);
  }
}
export function applyStatus(issue, next, now = new Date()) {
  assertTransition(issue.status, next);
  if (issue.status === next) return;
  issue.status = next;
  issue.resolvedAt = next === 'Resolved' ? now : null;
}
