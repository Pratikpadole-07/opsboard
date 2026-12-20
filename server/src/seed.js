import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Issue from './models/Issue.js';
const samples = [
  ['API gateway returning 502 errors','Intermittent gateway failures are affecting checkout requests. Inspect upstream service logs.','Critical','Incident','In Progress','Aarav'],
  ['Database connection pool saturation','Connection utilization exceeds normal levels during peak traffic. Review pool configuration.','High','Incident','Open','Meera'],
  ['Fix dashboard date filter','The selected date range resets after switching between dashboard tabs.','Medium','Bug','Open','Pratik'],
  ['Add deployment health checks','Introduce a readiness endpoint and validate the deployment smoke test.','High','Improvement','In Progress','Aarav'],
  ['Update onboarding documentation','Document local environment setup and the development workflow.','Low','Task','Resolved','Meera'],
  ['Improve validation messages','Return actionable field-level messages for invalid requests.','Medium','Improvement','Resolved','Pratik'],
  ['Investigate slow report exports','Large reports take longer than expected to export during business hours.','High','Bug','Open',''],
];
try {
  await connectDB(process.env.MONGODB_URI);
  if (await Issue.exists({})) console.log('Seed skipped: database already contains issues.');
  else {
    await Issue.insertMany(samples.map(([title, description, priority, category, status, assignee]) => ({ title, description, priority, category, status, assignee, resolvedAt: status === 'Resolved' ? new Date() : null })));
    console.log('Inserted sample issues.');
  }
} catch (e) { console.error(e.message); process.exitCode = 1; }
finally { await mongoose.disconnect(); }
