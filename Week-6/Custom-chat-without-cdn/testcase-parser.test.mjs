import test from 'node:test';
import assert from 'node:assert/strict';
import pkg from './testcase-parser.js';

const { parseTestCases } = pkg;

test('parses pipe-delimited test case rows', () => {
  const text = [
    'TC ID|Description|Steps|Priority|Expected Result',
    'TC01|Login validation|1. Open app\n2. Enter credentials|High|User can log in successfully'
  ].join('\n');

  const rows = parseTestCases(text);

  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, 'TC01');
  assert.equal(rows[0].priority, 'High');
  assert.match(rows[0].steps, /Open app/);
});

test('creates a fallback row when no structured data is present', () => {
  const rows = parseTestCases('Generate fund transfer test cases for mobile banking users.');

  assert.equal(rows.length, 1);
  assert.equal(rows[0].description, 'Generate fund transfer test cases for mobile banking users.');
  assert.equal(rows[0].priority, 'Medium');
});

test('parses markdown-style testcase bullets', () => {
  const rows = parseTestCases('- TC01: Login validation\n  - Steps: 1. Open app\n  - Priority: High\n  - Expected Result: User can log in successfully');

  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, 'TC01');
  assert.equal(rows[0].priority, 'High');
});
