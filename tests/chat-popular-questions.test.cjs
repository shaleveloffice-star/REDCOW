const test = require('node:test');
const assert = require('node:assert/strict');
const { createLoader } = require('./helpers.cjs');
const { popularChatQuestions } = createLoader()('@/lib/chat-popular-questions');
const row = (question, askCount, extra = {}) => ({question, askCount, answer:'answer', status:'approved', approvedAt:'2026-12-01', ...extra});

test('five approved unique questions are ranked by ask count, without leaking review data', () => {
  const rows = [row('one',1),row('two',2),row('three',3),row('four',4),row('five',5),row('six',6),
    row('six',3),row('pending',100,{status:'pending'}),row('draft',99,{status:'draft'}),
    row('unapproved',98,{approvedAt:null}),row('empty',97,{answer:''}),row('0501234567',96)];
  assert.deepEqual(popularChatQuestions(rows), ['six','five','four','three','two']);
  assert.equal(rows[0].question, 'one');
});

test('never invents popular questions when fewer than five are approved', () => {
  assert.deepEqual(popularChatQuestions([]), []);
  assert.deepEqual(popularChatQuestions([row('only',1)]), ['only']);
});
