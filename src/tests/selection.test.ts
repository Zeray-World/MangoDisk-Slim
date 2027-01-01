import assert from 'node:assert/strict';
import test from 'node:test';
import { toggleAllVisible } from '../src/mini/selection.ts';

test('select-all in a filtered view selects visible items without dropping hidden selections', () => {
  const selected = toggleAllVisible(new Set(['A']), ['B']);
  assert.deepEqual([...selected].sort(), ['A', 'B']);
});

test('select-all toggles off only the currently visible items when all of them are selected', () => {
  const selected = toggleAllVisible(new Set(['A', 'B']), ['B']);
  assert.deepEqual([...selected], ['A']);
});

test('select-all leaves selection unchanged when the filtered view is empty', () => {
  assert.deepEqual([...toggleAllVisible(new Set(['A']), [])], ['A']);
});
