import assert from 'node:assert/strict';
import test from 'node:test';
import { canAccessAdminStudio } from './adminAccess';

test('canAccessAdminStudio permits /admin only in development and denies production access', () => {
  assert.equal(canAccessAdminStudio(true), true);
  assert.equal(canAccessAdminStudio(false), false);
});
