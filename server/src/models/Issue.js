import mongoose from 'mongoose';
import { PRIORITIES, STATUSES, CATEGORIES } from '../domain/issues.js';
const issueSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  assignee: { type: String, trim: true, maxlength: 60, default: '' },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  category: { type: String, enum: CATEGORIES, default: 'Bug' },
  status: { type: String, enum: STATUSES, default: 'Open' },
  resolvedAt: { type: Date, default: null },
}, { timestamps: true, optimisticConcurrency: true });
issueSchema.index({ createdAt: -1 });
issueSchema.set('toJSON', { versionKey: false });
export default mongoose.model('Issue', issueSchema);
