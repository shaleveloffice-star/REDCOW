// Monthly read-only health round for the live site.
// Sends only GET/HEAD-style requests to public URLs. No CMS writes, no emails, no form submits.
// Usage: npm run check:monthly            (checks https://www.sowhat.co.il)
//        npm run check:monthly -- https://preview.example.com

const origin = new URL(process.argv[2] || 'https://www.sowhat.co.il');
const legacyHosts = ['https://nbburger.co.il', 'https://sowhat.co.il'];
const TIMEOUT = 20_000;

const results = [];
const record = (area, name, ok, detail = '') => results.push({ area, name, ok, detail });

async function get(url, { redirect = 'manual' } = {}) {
  try {
    const res = await fetch(url, { redirect, signal: AbortSignal.timeout(TIMEOUT) });
    const body = res.status === 200 ? await res.text() : '';
    return { status: res.status, location: res.headers.get('location'), headers: res.headers, body };
  } catch (error) {
    return { status: 0, location: null, headers: new Headers(), body: '', error: error.message };
  }
}

const decode = (value) => value.replaceAll('&amp;', '&');

// 1. Core site availability and SEO basics.
const sitemap = await get(new URL('/sitemap.xml', origin));
const urls = [...sitemap.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => decode(m[1]));
record('אתר', 'sitemap.xml נטען', sitemap.status === 200 && urls.length > 0, `${urls.length} כתובות`);

const robots = await get(new URL('/robots.txt', origin));
record('אתר', 'robots.txt מצביע ל-sitemap', robots.status === 200 && /Sitemap:/i.test(robots.body));

const pageChecks = [];
for (let i = 0; i < urls.length; i += 4) {
  const batch = urls.slice(i, i + 4).map(async (url) => {
    const page = await get(url);
    const canonical = page.body.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const h1Count = (page.body.match(/<h1[\s>]/g) || []).length;
    const problems = [];
    if (page.status !== 200) problems.push(`סטטוס ${page.status}`);
    if (page.status === 200 && !canonical) problems.push('חסר canonical');
    if (canonical && new URL(canonical).pathname !== new URL(url).pathname) problems.push('canonical לא תואם');
    if (page.status === 200 && h1Count !== 1) problems.push(`H1 מופיע ${h1Count} פעמים`);
    if (/<meta name="robots" content="[^"]*noindex/.test(page.body)) problems.push('noindex בדף ציבורי');
    return { url, problems };
  });
  pageChecks.push(...(await Promise.all(batch)));
}
const broken = pageChecks.filter((p) => p.problems.length);
record(
  'אתר',
  'כל דפי ה-sitemap תקינים (200, canonical, H1, אינדוקס)',
  broken.length === 0,
  broken.length ? broken.map((p) => `${new URL(p.url).pathname}: ${p.problems.join(', ')}`).join(' | ') : `${pageChecks.length} דפים נבדקו`
);

const home = await get(origin);
record('אתר', 'דף הבית נטען', home.status === 200);
// Analytics must stay consent-gated: gtag must not be in the initial HTML.
record('פרטיות', 'Google Analytics לא נטען לפני הסכמה', !home.body.includes('googletagmanager.com/gtag/js'));
record('אתר', 'כותרות אבטחה (CSP, HSTS, nosniff)', ['content-security-policy', 'strict-transport-security', 'x-content-type-options'].every((h) => home.headers.get(h)));

const chat = await get(new URL('/chat', origin));
record('אתר', 'עמוד הצ׳אט הציבורי /chat נטען', chat.status === 200);

// 2. Domain redirects (old domains must reach www.sowhat.co.il in one hop).
for (const host of legacyHosts) {
  const res = await get(`${host}/menu`);
  const expected = new URL('/menu', origin).href;
  const ok = [301, 308].includes(res.status) && res.location === expected;
  record('דומיין', `${host}/menu מפנה ל-${origin.host}`, ok, `סטטוס ${res.status}`);
}

// 3. Admin protection (must never be public or indexed).
const login = await get(new URL('/admin/login', origin));
record('אדמין', 'עמוד הכניסה לאדמין noindex', login.status === 200 && /noindex/.test(login.body));
const adminPage = await get(new URL('/admin/menu', origin));
record('אדמין', 'עמוד אדמין מפנה לכניסה', adminPage.status === 307 && /\/admin\/login/.test(adminPage.location || ''), `סטטוס ${adminPage.status}`);
for (const api of ['menu-item', 'menu-image', 'gallery-image', 'stories/generate', 'stories/suggest']) {
  const res = await get(new URL(`/api/admin/${api}`, origin));
  record('אדמין', `API מוגן: /api/admin/${api} דורש כניסה`, res.status === 401, `סטטוס ${res.status}`);
}

// 4. Missing-story handling (no static-fallback 500s).
const missing = await get(new URL('/stories/missing-monthly-check-story', origin));
record('אתר', 'סיפור לא קיים מחזיר 404', missing.status === 404, `סטטוס ${missing.status}`);

// Report
const failed = results.filter((r) => !r.ok);
const areas = [...new Set(results.map((r) => r.area))];
// Reminder for checks that cannot be automated from outside (login-only consoles).
const manual = [
  'Vercel: בילד אחרון מוצלח, דומיינים מאומתים, משתני הסביבה לא השתנו',
  'Firebase: Firestore פעיל, חיובים/שימוש סביר, כללי אבטחה פרוסים',
  'Resend: דומיין sowhat.co.il מאומת, אין כשלי שליחה, ספירת מכסה',
  'OpenAI: מכסת תשלום ותקציב חודשי',
  'Vercel Blob: נפח אחסון וקבצים לא בשימוש',
  'Google Search Console: אין שגיאות אינדוקס/404 חדשות',
  'Google Business Profile: פרטים, שעות ותגובות לביקורות',
  'Beecomm: קישור ההזמנות פעיל ותקין',
  'Instagram / TikTok / Facebook: חשבונות פעילים והקישורים באתר נכונים',
  'דומיין: תאריך פקיעה רחוק, הרשומות ב-DNS לא השתנו',
  'GitHub / Bitbucket: גיבוי קוד מעודכן'
];
console.log(`\nסבב בדיקה חודשי — ${origin.origin} — ${new Date().toLocaleString('he-IL')}\n`);
for (const area of areas) {
  console.log(`[${area}]`);
  for (const r of results.filter((x) => x.area === area)) {
    console.log(`  ${r.ok ? 'OK  ' : 'FAIL'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`);
  }
}
console.log(`\nסיכום: ${results.length - failed.length}/${results.length} עברו.`);
console.log('\nבדיקה ידנית בלוחות הספקים (לא ניתנת לבדיקה מכאן):');
for (const item of manual) console.log(`  [ ] ${item}`);
if (failed.length) {
  console.log('נדרש טיפול ב:');
  for (const r of failed) console.log(`- ${r.name}${r.detail ? ` (${r.detail})` : ''}`);
  process.exitCode = 1;
}
