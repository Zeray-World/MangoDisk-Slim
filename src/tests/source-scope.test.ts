import test from 'node:test';
import assert from 'node:assert/strict';
import { canLimitSources, requestSources, scopedRule } from '../src/mini/source-scope.ts';
import type { PresentedScanRuleResult } from '../src/lib/models/cleanup/cleanup.ts';

const id = 'system.user-temp';
const rule = {
  ruleId: id, name: 'Temp', bytes: 1024, fileCount: 3,
  sources: [{ path: 'A', bytes: 768, fileCount: 2 }, { path: 'B', bytes: 256, fileCount: 1 }],
} as PresentedScanRuleResult;

test('scoped preview, risk summary and cleanup use the exact same sources', () => {
  const limits = { [id]: ['B'], 'browser.chrome-cache': ['C'] };
  const row = scopedRule(rule, limits);
  assert.equal(row.bytes, 256);
  assert.equal(row.fileCount, 1);
  assert.equal(rule.bytes, 1024);
  const request = requestSources([id], limits);
  limits[id].push('A');
  assert.deepEqual(request, [{ ruleId: id, mode: 'include', paths: ['B'] }]);
});

test('no override keeps the whole rule, an empty override never expands to the whole rule', () => {
  assert.deepEqual(requestSources([id], {}), []);
  assert.equal(scopedRule(rule, {}), rule);
  assert.throws(() => requestSources([id], { [id]: [] }));
  assert.equal(canLimitSources('project.node-build-artifacts'), false);
  assert.equal(canLimitSources('special.windows-recycle-bin'), false);
  assert.throws(() => requestSources(['special.a'], { 'special.a': ['A'] }));
});

test('Core limits are enforced without dropping requested paths', () => {
  const limits = Object.fromEntries(Array.from({ length: 257 }, (_, i) => ['app.' + i, ['A']]));
  assert.equal(requestSources(Object.keys(limits).slice(0, 256), limits).length, 256);
  assert.throws(() => requestSources(Object.keys(limits), limits));
  assert.throws(() => requestSources([id], { [id]: Array(4097).fill('A') }));
});
