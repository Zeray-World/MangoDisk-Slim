import assert from 'node:assert/strict';
import test from 'node:test';

import {
  applyStarReminderAction,
  emptyStarReminderState,
  shouldShowStarReminder,
  type StarReminderState,
} from '../src/mini/star-reminder.ts';

function stateAt(launchCount: number, starred = false): StarReminderState {
  return { schemaVersion: 1, launchCount, starred };
}

test('reminds on launches 3, 20 and 100 only', () => {
  const milestones = [3, 20, 100];
  for (let launch = 0; launch <= 105; launch += 1) {
    assert.equal(shouldShowStarReminder(stateAt(launch)), milestones.includes(launch));
  }
});

test('first reminder happens at launch 3 instead of launch 4', () => {
  assert.equal(shouldShowStarReminder(stateAt(2)), false);
  assert.equal(shouldShowStarReminder(stateAt(3)), true);
  assert.equal(shouldShowStarReminder(stateAt(4)), false);
});

test('later keeps reminding at future milestones; starred stops forever', () => {
  let state = stateAt(3);
  state = applyStarReminderAction(state, 'later');
  assert.deepEqual(state, stateAt(3));
  assert.equal(shouldShowStarReminder(stateAt(19)), false);
  assert.equal(shouldShowStarReminder(stateAt(20)), true);

  const starred = applyStarReminderAction(state, 'starred');
  assert.equal(starred.starred, true);
  for (const launch of [3, 20, 100, 101, 1000]) {
    assert.equal(shouldShowStarReminder({ ...starred, launchCount: launch }), false);
  }
  assert.equal(applyStarReminderAction(state, 'open').starred, true);
});

test('empty state starts before the first milestone', () => {
  assert.deepEqual(emptyStarReminderState(), stateAt(0));
  assert.equal(shouldShowStarReminder(emptyStarReminderState()), false);
});
