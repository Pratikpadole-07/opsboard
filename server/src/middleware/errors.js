import { HttpError } from '../domain/issues.js';
export const asyncHandler = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
export function notFound(_req, _res, next) { next(new HttpError(404, 'Route not found')); }
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof HttpError) return res.status(error.status).json({ message: error.message, ...(error.details ? { errors: error.details } : {}) });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON body' });
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request body too large' });
  if (error.name === 'ValidationError') return res.status(400).json({ message: 'Database validation failed' });
  if (error.name === 'VersionError' || error.name === 'DocumentNotFoundError') return res.status(409).json({ message: 'Issue changed since it was loaded. Refresh and try again.' });
  console.error(error);
  res.status(500).json({ message: 'Unexpected server error' });
}
