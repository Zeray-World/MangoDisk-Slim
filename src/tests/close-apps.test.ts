import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildCloseAppItems } from '../src/mini/close-apps.ts';

function rule(overrides: Record<string, unknown>) {
  return {
    ruleId: 'app.fixture',
    category: 'application',
    group: 'app',
    risk: 'safe',
    defaultSelected: false,
    recommendedSelected: true,
    bytes: 0,
    fileCount: 1,
    available: true,
    selectable: true,
    status: 'requiresClose',
    runningProcesses: [],
    requiresAppClose: true,
    sources: [],
    sourceCount: 0,
    sourcesTruncated: false,
    scanElapsedMs: 1,
    name: 'Fixture',
    categoryLabel: '应用',
    description: '',
    impact: '',
    ...overrides,
  } as Parameters<typeof buildCloseAppItems>[0][number];
}

test('groups shared applications into one checkbox item', () => {
  const targets = [
    rule({ ruleId: 'app.one', name: 'One', bytes: 100, runningProcesses: ['chrome.exe', 'chrome-proxy.exe'] }),
    rule({ ruleId: 'app.two', name: 'Two', bytes: 50, runningProcesses: ['chrome.exe'] }),
  ];
  const items = buildCloseAppItems(targets, [
    { ruleId: 'app.one', applicationId: 'application:chrome', applicationName: 'Google Chrome' },
    { ruleId: 'app.two', applicationId: 'application:chrome', applicationName: 'Google Chrome' },
  ]);
  assert.equal(items.length, 1);
  assert.equal(items[0].key, 'application:chrome');
  assert.equal(items[0].name, 'Google Chrome');
  assert.deepEqual(items[0].ruleIds, ['app.one', 'app.two']);
  assert.deepEqual(items[0].processes, ['chrome.exe', 'chrome-proxy.exe']);
  assert.equal(items[0].bytes, 150);
});

test('falls back to rule-scoped rows when no application identity exists', () => {
  const items = buildCloseAppItems([
    rule({ ruleId: 'app.one', name: 'One', bytes: 20, runningProcesses: ['one.exe'] }),
    rule({ ruleId: 'app.two', name: 'Two', bytes: 30, runningProcesses: ['two.exe'] }),
  ]);
  assert.deepEqual(
    items.map(item => [item.key, item.name, item.ruleIds, item.processes]),
    [
      ['rule:app.one', 'One', ['app.one'], ['one.exe']],
      ['rule:app.two', 'Two', ['app.two'], ['two.exe']],
    ]
  );
});
