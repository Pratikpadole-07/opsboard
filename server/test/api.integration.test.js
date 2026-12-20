import 'dotenv/config';
import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import Issue from '../src/models/Issue.js';
const uri = process.env.TEST_MONGODB_URI;
test('REST workflow against a dedicated MongoDB database', async (t) => {
  if (!uri) throw new Error('Set TEST_MONGODB_URI to a disposable database ending in _test.');
  const dbName = new URL(uri).pathname.slice(1);
  assert.match(dbName, /_test$/, 'Refusing to run against a non-test database');
  await connectDB(uri);
  t.after(async () => { await mongoose.disconnect(); });
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const ids = [];
  // Cleanup is scoped to documents created by this test.
  try {
    const request = async (path, method = 'GET', body) => {
      const response = await fetch(base + path, { method, ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }) });
      return { status: response.status, body: response.status === 204 ? null : await response.json() };
    };
    assert.equal((await request('/health')).status, 200);
    const created = await request('/issues', 'POST', { title: 'Integration issue', description: 'Verify persistence and workflow', priority: 'High' });
    assert.equal(created.status, 201);
    const id = created.body.data._id; ids.push(id);
    assert.equal((await Issue.findById(id)).priority, 'High');
    assert.ok((await request('/issues')).body.data.some(x => x._id === id));
    assert.equal((await request(`/issues/${id}`)).body.data.status, 'Open');
    assert.equal((await request(`/issues/${id}`, 'PATCH', { status: 'In Progress', assignee: 'Sam' })).status, 200);
    const resolved = await request(`/issues/${id}`, 'PATCH', { status: 'Resolved' });
    assert.ok(resolved.body.data.resolvedAt);
    assert.equal((await request(`/issues/${id}`, 'PATCH', { status: 'In Progress' })).status, 409);
    assert.equal((await request(`/issues/${id}`, 'PATCH', { status: 'Open' })).body.data.resolvedAt, null);
    assert.equal((await request('/issues', 'POST', { title: 'x' })).status, 400);
    assert.equal((await request('/issues/not-an-id')).status, 400);
    assert.equal((await request(`/issues/${id}`, 'DELETE')).status, 204);
    assert.equal((await request(`/issues/${id}`)).status, 404);
    assert.equal(await Issue.findById(id), null);
  } finally { await Issue.deleteMany({ _id: { $in: ids } }); }
});
