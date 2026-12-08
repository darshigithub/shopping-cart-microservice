import test from 'node:test';
import assert from 'node:assert/strict';
import { formatDate, money } from '../src/utils/formatters.js';
import { isAdmin } from '../src/utils/session.js';

test('formatters: money formats values in INR currency', () => {
  const formattedZero = money.format(0);
  assert.ok(formattedZero.includes('0.00') || formattedZero.includes('0'));
  assert.ok(formattedZero.includes('₹') || formattedZero.includes('INR'));

  const formattedValue = money.format(1499.5);
  assert.ok(formattedValue.includes('1,499.50') || formattedValue.includes('1499.50'));
});

test('formatters: formatDate formats ISO strings and handles falsy values', () => {
  assert.equal(formatDate(null), '-');
  assert.equal(formatDate(undefined), '-');
  assert.equal(formatDate(''), '-');

  const formatted = formatDate('2026-10-25T12:00:00Z');
  assert.notEqual(formatted, '-');
  assert.ok(formatted.includes('2026') || formatted.includes('Oct') || formatted.includes('25'));
});

test('session: isAdmin correctly identifies ROLE_ADMIN', () => {
  assert.equal(isAdmin(null), false);
  assert.equal(isAdmin({}), false);
  assert.equal(isAdmin({ user: { roles: ['ROLE_CUSTOMER'] } }), false);
  assert.equal(isAdmin({ user: { roles: ['ROLE_USER', 'ROLE_ADMIN'] } }), true);
  assert.equal(isAdmin({ user: { roles: ['ROLE_ADMIN'] } }), true);
});
