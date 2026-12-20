import mongoose from 'mongoose';
import Issue from '../models/Issue.js';
import { validateIssue, applyStatus, HttpError } from '../domain/issues.js';
async function findIssue(id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(400, 'Invalid issue ID');
  const issue = await Issue.findById(id);
  if (!issue) throw new HttpError(404, 'Issue not found');
  return issue;
}
export async function listIssues(_req, res) {
  const issues = await Issue.find().sort({ createdAt: -1, _id: -1 });
  res.json({ data: issues });
}
export async function getIssue(req, res) {
  res.json({ data: await findIssue(req.params.id) });
}
export async function createIssue(req, res) {
  const data = validateIssue(req.body);
  const issue = await Issue.create({ ...data, resolvedAt: data.status === 'Resolved' ? new Date() : null });
  res.status(201).json({ data: issue });
}
export async function updateIssue(req, res) {
  const { status, ...data } = validateIssue(req.body, true);
  const issue = await findIssue(req.params.id);
  if (status !== undefined) applyStatus(issue, status);
  issue.set(data);
  await issue.save();
  res.json({ data: issue });
}
export async function deleteIssue(req, res) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) throw new HttpError(400, 'Invalid issue ID');
  const issue = await Issue.findByIdAndDelete(req.params.id);
  if (!issue) throw new HttpError(404, 'Issue not found');
  res.status(204).end();
}
