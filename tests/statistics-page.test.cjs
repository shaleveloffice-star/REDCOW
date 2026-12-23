const { test } = require('node:test');
const assert = require('node:assert/strict');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { createLoader } = require('./helpers.cjs');

function pageFixture({ authenticated = true, unavailable = false, rows = [] } = {}) {
  let reads = 0;
  const query = { where() { return this; }, async get() { reads++; return { docs: rows.map(data => ({ data: () => data })) }; } };
  const load = createLoader({
    'react/jsx-runtime': require('react/jsx-runtime'),
    'next/link': ({ children, ...props }) => React.createElement('a', props, children),
    'next/navigation': { redirect(path) { throw new Error('redirect:' + path); } },
    '@/app/admin/(panel)/statistics/statistics.module.css': new Proxy({}, { get: (_, name) => name === '__esModule' ? false : String(name) }),
    '@/lib/auth/get-current-admin-session': { getCurrentAdminSession: async () => authenticated ? {} : null },
    '@/lib/firebase/admin-firestore': { getAdminFirestore: async () => unavailable ? null : { collection: () => query } }
  });
  const page = load('@/app/admin/(panel)/statistics/page').default;
  return { async render(params) { return renderToStaticMarkup(await page({ searchParams: Promise.resolve(params) })); }, reads: () => reads };
}
test('statistics remain admin-only before querying data', async () => {
  const fixture = pageFixture({ authenticated: false });
  await assert.rejects(fixture.render({ days: '7' }), /redirect:\/admin\/login/);
  assert.equal(fixture.reads(), 0);
});
test('invalid ranges never query storage; unavailable data is not shown as zeros', async () => {
  const fixture = pageFixture();
  assert.match(await fixture.render({ from: '2026-02-30', to: '2026-03-01' }), /בחרו שני תאריכים/);
  assert.equal(fixture.reads(), 0);
  assert.match(await pageFixture({ unavailable: true }).render({ days: '7' }), /אינם זמינים/);
});
test('custom range renders actual totals, chart data and page shares', async () => {
  const fixture = pageFixture({ rows: [
    { day: '2026-12-06', path: '/', views: 75, orders: 5, hourlyViews: { '17': 75 } },
    { day: '2026-12-06', path: '/menu', views: 25, phones: 2, hourlyViews: { '18': 25 } }
  ] });
  const html = await fixture.render({ from: '2026-12-06', to: '2026-12-07' });
  assert.match(html, /75%/);
  assert.match(html, /25%/);
  assert.match(html, /17:00/);
  assert.match(html, /ממוצע צפיות ביום/);
  assert.match(html, />50</);
  assert.match(html, /ממוצע צפיות לפי יום בשבוע/);
  assert.equal(fixture.reads(), 1);
});
