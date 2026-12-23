const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createLoader } = require('./helpers.cjs');
const { statisticsInsights } = createLoader()('@/lib/statistics-insights');
const activity = views => ({ views, orders: 0, seconds: 0 });

test('empty statistics do not invent a peak day or hour', () => {
  const result = statisticsInsights([], [{ label: '00:00', value: 0 }]);
  assert.equal(result.peakDay, null);
  assert.equal(result.peakHour, null);
  assert.equal(result.averageDaily, 0);
});
test('weekday averages include zero days and normalize unequal weekday counts', () => {
  const result = statisticsInsights([
    ['2026-12-06', activity(100)], ['2026-12-07', activity(80)], ['2026-12-13', activity(0)]
  ], [{ label: '09:00', value: 30 }, { label: '17:00', value: 50 }]);
  assert.equal(result.averageDaily, 60);
  assert.equal(result.weekdays[0].value, 50);
  assert.equal(result.weekdays[1].value, 80);
  assert.equal(result.peakDay.label, '2026-12-06');
  assert.equal(result.peakHour.label, '17:00');
  assert.equal(result.hourlyCoverage, 80);
});
