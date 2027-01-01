const test = require('node:test');
const assert = require('node:assert/strict');
const { createLoader } = require('./helpers.cjs');

test('home defaults and intent fallback agree on the approved brand title and description', () => {
  const load = createLoader();
  const defaults = load('@/data/seo-content-defaults').getDefaultPageMeta('he', 'home');
  const resolved = load('@/lib/seo-content/resolve-seo-content').resolveSeoPageContent('he', 'home');
  const intent = load('@/data/seo-intent-map').applySeoIntentOverrides('he', 'home', resolved);
  assert.equal(defaults.title, 'SO WHAT BURGER | המבורגר ברעננה | כשר');
  assert.equal(intent.metaTitle, defaults.title);
  assert.equal(intent.metaDescription, defaults.description);
  for (const phrase of ['SO WHAT BURGER', 'המבורגר ברעננה', 'בכשרות רבנות רעננה', 'שנטחן במקום']) assert.ok(defaults.description.includes(phrase));
});

test('home metadata retains CMS authority and does not rewrite other page titles or canonicals', async () => {
  const load = createLoader({ '@/lib/cache/cached-data': {
    getCachedResolvedSeoPageContent: async (_, id) => ({ metaTitle: id === 'home' ? 'SO WHAT BURGER | המבורגר ברעננה | כשר' : 'כותרת התפריט הקיימת | SO WHAT', metaDescription: 'תיאור שנשמר באדמין' }),
    getCachedSiteImagesMap: async () => ({ 'site-share': '/images/custom.jpg' })
  } });
  const api = load('@/lib/page-metadata');
  const home = await api.getHomePageMetadata('he');
  assert.equal(home.title, 'SO WHAT BURGER | המבורגר ברעננה | כשר');
  assert.equal(home.description, 'תיאור שנשמר באדמין');
  assert.equal(home.openGraph.title, home.title);
  assert.equal(home.twitter.title, home.title);
  assert.equal(home.openGraph.siteName, 'SO WHAT BURGER');
  assert.equal(home.openGraph.images[0].url, '/images/custom.jpg');
  assert.equal(home.alternates.canonical, '/');
  const menu = await api.getMenuPageMetadata('he');
  assert.equal(menu.title, 'כותרת התפריט הקיימת | SO WHAT');
  assert.equal(menu.alternates.canonical, '/menu');
});

test('schema brand names agree and retain short alias and business information', () => {
  const load = createLoader();
  const business = load('@/data/business').BUSINESS;
  const ld = load('@/lib/seo/json-ld');
  const restaurant = ld.buildRestaurantJsonLd();
  for (const schema of [restaurant, ld.buildOrganizationJsonLd(), ld.buildWebSiteJsonLd()]) {
    assert.equal(schema.name, 'SO WHAT BURGER');
    assert.equal(schema.alternateName, 'SO WHAT');
  }
  assert.equal(restaurant.email, business.email);
  assert.equal(restaurant.address.streetAddress, business.address.streetAddress);
  assert.deepEqual(restaurant.openingHoursSpecification.map(({ dayOfWeek, opens, closes }) => ({ dayOfWeek, opens, closes })), business.openingHours);
});

test('admin settings use the canonical site name without rewriting unrelated settings', async () => {
  const business = createLoader()('@/data/business').BUSINESS;
  const stored = { siteName: 'SO WHAT', email: business.email, phone: '077-303-4390', heroMediaUrl: '/existing.mp4', seoTitle: 'existing title' };
  let writes = 0;
  const load = createLoader({
    '@/lib/firebase/local-stores': {},
    '@/lib/firebase/firestore-store': {
      createFirestoreCollectionStore: () => ({}),
      createFirestoreDocumentStore: () => ({ get: async () => stored, save: async value => { writes++; return value; } })
    }
  });
  const settings = await load('@/repositories/settings.repository').getSiteSettings();
  assert.deepEqual(settings, { ...stored, siteName: 'SO WHAT BURGER' });
  assert.equal(writes, 0);
  assert.equal(stored.siteName, 'SO WHAT');
});
