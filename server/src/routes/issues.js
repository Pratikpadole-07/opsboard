import { Router } from 'express';
import { listIssues, getIssue, createIssue, updateIssue, deleteIssue } from '../controllers/issues.js';
import { asyncHandler } from '../middleware/errors.js';
const router = Router();
router.route('/').get(asyncHandler(listIssues)).post(asyncHandler(createIssue));
router.route('/:id').get(asyncHandler(getIssue)).patch(asyncHandler(updateIssue)).delete(asyncHandler(deleteIssue));
export default router;
