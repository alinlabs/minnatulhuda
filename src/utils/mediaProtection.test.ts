import test from 'node:test';
import assert from 'node:assert/strict';
import { isProtectedShortcut } from './mediaProtection';

test('isProtectedShortcut blocks view-source, save-page, and devtools shortcuts', () => {
  assert.equal(isProtectedShortcut({ key: 'F12' }), true);
  assert.equal(isProtectedShortcut({ key: 'u', ctrlKey: true }), true);
  assert.equal(isProtectedShortcut({ key: 's', metaKey: true }), true);
  assert.equal(isProtectedShortcut({ key: 'I', ctrlKey: true, shiftKey: true }), true);
  assert.equal(isProtectedShortcut({ key: 'j', metaKey: true, altKey: true }), true);
  assert.equal(isProtectedShortcut({ key: 'c', ctrlKey: true, shiftKey: true }), true);
});

test('isProtectedShortcut allows regular form typing, copy, and paste inside inputs', () => {
  assert.equal(isProtectedShortcut({ key: 'c', ctrlKey: true }, true), false);
  assert.equal(isProtectedShortcut({ key: 'v', ctrlKey: true }, true), false);
  assert.equal(isProtectedShortcut({ key: 'a', metaKey: true }, true), false);
  assert.equal(isProtectedShortcut({ key: 'Enter' }, false), false);
});
