import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  canSignInWithPasswordStatus,
  passwordSignInBlockedMessage,
} from './password-status-auth.js';

describe('password-status-auth', () => {
  it('allows sign-in only for active password status', () => {
    assert.equal(canSignInWithPasswordStatus('active'), true);
    assert.equal(canSignInWithPasswordStatus('pending'), false);
    assert.equal(canSignInWithPasswordStatus('expired'), false);
  });

  it('returns status-specific blocked messages', () => {
    assert.match(passwordSignInBlockedMessage('pending'), /ожидает активации/i);
    assert.match(passwordSignInBlockedMessage('expired'), /истёк/i);
  });
});
