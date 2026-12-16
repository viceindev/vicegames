import assert from 'node:assert/strict';
import test from 'node:test';
import {
  resolveRadioGroupTargetIndex,
  resolveRovingTabIndex,
} from './radioGroupNavigation';

test('resolveRadioGroupTargetIndex handles arrows, wrapping, Home, End, and unrelated keys', () => {
  // 2-item language radiogroup
  assert.equal(resolveRadioGroupTargetIndex('ArrowRight', 0, 2), 1);
  assert.equal(resolveRadioGroupTargetIndex('ArrowRight', 1, 2), 0);
  assert.equal(resolveRadioGroupTargetIndex('ArrowDown', 0, 2), 1);
  assert.equal(resolveRadioGroupTargetIndex('ArrowLeft', 0, 2), 1);
  assert.equal(resolveRadioGroupTargetIndex('ArrowUp', 0, 2), 1);
  assert.equal(resolveRadioGroupTargetIndex('Home', 1, 2), 0);
  assert.equal(resolveRadioGroupTargetIndex('End', 0, 2), 1);

  // 9-item currency radiogroup
  assert.equal(resolveRadioGroupTargetIndex('ArrowDown', 8, 9), 0);
  assert.equal(resolveRadioGroupTargetIndex('ArrowUp', 0, 9), 8);
  assert.equal(resolveRadioGroupTargetIndex('ArrowRight', 3, 9), 4);
  assert.equal(resolveRadioGroupTargetIndex('ArrowLeft', 3, 9), 2);
  assert.equal(resolveRadioGroupTargetIndex('Home', 5, 9), 0);
  assert.equal(resolveRadioGroupTargetIndex('End', 2, 9), 8);

  // Unrelated keys and invalid bounds return null
  assert.equal(resolveRadioGroupTargetIndex('Tab', 0, 9), null);
  assert.equal(resolveRadioGroupTargetIndex('Enter', 0, 9), null);
  assert.equal(resolveRadioGroupTargetIndex('Escape', 0, 9), null);
  assert.equal(resolveRadioGroupTargetIndex('ArrowRight', -1, 9), null);
  assert.equal(resolveRadioGroupTargetIndex('ArrowRight', 0, 0), null);
});

test('resolveRovingTabIndex assigns 0 only to the active option and -1 to all others', () => {
  const total = 9;
  const selected = 3;
  const tabIndices = Array.from({ length: total }, (_, idx) =>
    resolveRovingTabIndex(idx, selected),
  );
  assert.deepEqual(tabIndices, [-1, -1, -1, 0, -1, -1, -1, -1, -1]);

  // Fallback to index 0 if no option matches
  assert.equal(resolveRovingTabIndex(0, -1), 0);
  assert.equal(resolveRovingTabIndex(1, -1), -1);
});
