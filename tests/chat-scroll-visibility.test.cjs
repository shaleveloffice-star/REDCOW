const test = require('node:test');
const assert = require('node:assert/strict');
const { createLoader } = require('./helpers.cjs');
const { isChatScrollVisible } = createLoader()('@/lib/chat-scroll-visibility');

test('chat appears at 15 percent of scrollable distance, and hides above it', () => {
  assert.equal(isChatScrollVisible(0, 2000, 800), false);
  assert.equal(isChatScrollVisible(179, 2000, 800), false);
  assert.equal(isChatScrollVisible(180, 2000, 800), true);
  assert.equal(isChatScrollVisible(1200, 2000, 800), true);
  assert.equal(isChatScrollVisible(20, 2000, 800), false);
});

test('short pages and updated document heights do not incorrectly show chat', () => {
  assert.equal(isChatScrollVisible(0, 800, 800), false);
  assert.equal(isChatScrollVisible(0, 600, 800), false);
  assert.equal(isChatScrollVisible(180, 3000, 800), false);
});
