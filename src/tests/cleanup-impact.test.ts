import assert from 'node:assert/strict';
import test from 'node:test';

import {
  eligibleForSelectAll,
  impactLabel,
  needsRiskConfirm,
  requiresRiskConfirmation,
  rulesInTier,
  tierOfImpact,
} from '../src/mini/cleanup-impact.ts';

test('impact labels and tiers stay consistent with the backend contract', () => {
  assert.equal(impactLabel('unnoticeable'), '无感');
  assert.equal(impactLabel('rebuild'), '需重建');
  assert.equal(impactLabel('redownload'), '需要重新下载');
  assert.equal(impactLabel('offline'), '可能影响离线使用');
  assert.equal(impactLabel('permanent'), '永久删除');
  assert.equal(tierOfImpact('unnoticeable'), 1);
  assert.equal(tierOfImpact('rebuild'), 2);
  assert.equal(tierOfImpact('redownload'), 3);
  assert.equal(tierOfImpact('offline'), 3);
  assert.equal(tierOfImpact('permanent'), 3);
});

test('true select-all arms every impact including permanent deletion', () => {
  const rules = [
    { id: 'a', impact: 'unnoticeable' as const },
    { id: 'b', impact: 'rebuild' as const },
    { id: 'c', impact: 'redownload' as const },
    { id: 'd', impact: 'offline' as const },
    { id: 'e', impact: 'permanent' as const },
  ];
  assert.deepEqual(
    eligibleForSelectAll(rules).map(rule => rule.id),
    ['a', 'b', 'c', 'd', 'e']
  );
  assert.notEqual(eligibleForSelectAll(rules), rules);
});

test('risk confirmation covers every deep-clean impact but not rebuilds', () => {
  assert.equal(needsRiskConfirm('unnoticeable'), false);
  assert.equal(needsRiskConfirm('rebuild'), false);
  assert.equal(needsRiskConfirm('redownload'), true);
  assert.equal(needsRiskConfirm('offline'), true);
  assert.equal(needsRiskConfirm('permanent'), true);

  const items = [
    { tier: 1 as const, impact: 'unnoticeable' as const },
    { tier: 2 as const, impact: 'rebuild' as const },
    { tier: 3 as const, impact: 'permanent' as const },
  ];
  assert.deepEqual(rulesInTier(items, 1).map(item => item.impact), ['unnoticeable']);
  assert.deepEqual(rulesInTier(items, 2).map(item => item.impact), ['rebuild']);
  assert.equal(requiresRiskConfirmation(items.slice(0, 2)), false);
  assert.equal(requiresRiskConfirmation(items), true);
});
