import test from 'node:test';
import assert from 'node:assert/strict';
import { filterIssues, validateForm, statusOptions } from '../src/lib/issues.js';
const items = [
  { _id:'000001', title:'API outage', description:'Gateway down', assignee:'Aarav', category:'Incident', priority:'Critical', status:'Open', createdAt:'2026-01-01' },
  { _id:'000002', title:'API fix', description:'Fixed gateway', assignee:'Meera', category:'Bug', priority:'Critical', status:'Resolved', createdAt:'2026-01-02' },
  { _id:'000003', title:'Docs update', description:'New readme', assignee:'Aarav', category:'Task', priority:'Low', status:'In Progress', createdAt:'2026-01-03' },
];
const filters = { query:'', status:'All', priority:'All', sort:'newest' };
test('search is case-insensitive and supports assignee and ID', () => { assert.equal(filterIssues(items,{...filters,query:'AARAV'}).length,2); assert.equal(filterIssues(items,{...filters,query:'ops-000002'})[0]._id,'000002'); });
test('active critical excludes resolved issues', () => assert.deepEqual(filterIssues(items,{...filters,status:'Active',priority:'Critical'}).map(i=>i._id),['000001']));
test('sort by priority then newest without mutating source', () => { assert.deepEqual(filterIssues(items,{...filters,sort:'priority'}).map(i=>i._id),['000002','000001','000003']); assert.equal(items[0]._id,'000001'); });
test('form validation catches whitespace and length violations', () => { assert.deepEqual(Object.keys(validateForm({title:'  ',description:'x',assignee:'a'.repeat(61)})),['title','description','assignee']); assert.deepEqual(validateForm({title:'Fix bug',description:'Detailed steps here',assignee:''}),{}); });
test('resolved status allows only reopen or no change', () => assert.deepEqual(statusOptions('Resolved'),['Resolved','Open']));
