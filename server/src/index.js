import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
try {
  await connectDB(process.env.MONGODB_URI);
  const port = Number(process.env.PORT || 5000);
  const server = createApp({ origin: process.env.CLIENT_ORIGIN }).listen(port, () => console.log(`OpsBoard API: http://localhost:${port}`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close(async () => { await mongoose.disconnect(); process.exit(0); }));
} catch (error) {
  console.error('Unable to start API:', error.message);
  process.exit(1);
}
