const test = require('node:test');
const assert = require('node:assert/strict');
const { createLoader } = require('./helpers.cjs');

const approved = { id: 'one', question: 'שעות?', answer: 'מידע מאושר', status: 'approved', approvedAt: '2026-12-01', updatedAt: '2026-12-01' };

test('only approved nonempty answers can be selected, invented text/IDs never pass', () => {
  const policy = createLoader()('@/lib/admin/private-chat-policy');
  const rows = [approved, { ...approved, id: 'draft', status: 'draft' }, { ...approved, id: 'pending', status: 'pending' }, { ...approved, id: 'empty', answer: '' }];
  assert.equal(policy.approvedChatEntries(rows).length, 1);
  for (const raw of ['invalid JSON', '{"supported":true,"id":"draft"}', '{"supported":true,"id":"invented"}', '{"supported":false,"id":"one"}']) {
    assert.equal(policy.selectedChatEntry(raw, rows), null);
  }
  assert.equal(policy.selectedChatEntry('{"supported":true,"id":"one","answer":"invented"}', rows).answer, 'מידע מאושר');
  assert.ok(policy.hasContactDetails('call 050-1234567'));
  assert.ok(policy.hasContactDetails('test@example.com'));
  assert.equal(policy.hasContactDetails('פתוחים ב-12:00?'), false);
  assert.throws(() => policy.cleanChatText('a'.repeat(601), 600));
});

function actionHarness({ authorized = true, selected = null, queueFails = false } = {}) {
  const writes = [], queued = [];
  let providerCalls = 0;
  const load = createLoader({
    'next/cache': { revalidatePath() {}, revalidateTag() {} },
    '@/lib/auth/admin-guard': { async requireAdmin() { if (!authorized) throw Error('unauthorized'); return { email: 'admin' }; } },
    '@/lib/security/rate-limit': { async consumeRateLimitAsync() { return true; } },
    '@/services/seo-content.service': { async getResolvedSeoPageContent() { return { faq: { items: [] } }; } },
    '@/services/private-chat.service': {
      async listChatKnowledge() { return [approved]; },
      async matchApprovedAnswer() { providerCalls++; return selected; },
      async queueChatQuestion(q) { if (queueFails) throw Error('db unavailable'); queued.push(q); },
      async chatCollection() { return { doc() { return { async set(value) { writes.push(value); }, async delete() { writes.push('delete'); } }; } }; }
    }
  });
  return { actions: load('@/server/actions/private-chat.actions'), writes, queued, calls: () => providerCalls };
}

test('all server actions deny unauthenticated requests before reads, writes or provider calls', async () => {
  const h = actionHarness({ authorized: false });
  await assert.rejects(h.actions.askPrivateChatAction('שעות?'), /unauthorized/);
  await assert.rejects(h.actions.saveChatKnowledgeAction(new FormData()), /unauthorized/);
  await assert.rejects(h.actions.deleteChatKnowledgeAction('one'), /unauthorized/);
  await assert.rejects(h.actions.importChatFaqAction(), /unauthorized/);
  assert.equal(h.calls(), 0);
  assert.equal(h.writes.length, 0);
});

test('unknown questions queue only as pending; failed persistence never claims success', async () => {
  const h = actionHarness();
  const answer = await h.actions.askPrivateChatAction('יש חניה?');
  assert.equal(answer.ok, true);
  assert.equal(h.queued.length, 1);
  const failure = await actionHarness({ queueFails: true }).actions.askPrivateChatAction('יש חניה?');
  assert.equal(failure.ok, false);
});

test('approved answer is returned verbatim, contact details rejected before provider', async () => {
  const h = actionHarness({ selected: approved });
  assert.equal((await h.actions.askPrivateChatAction('מתי פתוח?')).message, approved.answer);
  assert.equal(h.queued.length, 0);
  assert.equal((await h.actions.askPrivateChatAction('0501234567')).ok, false);
  assert.equal(h.calls(), 1);
});

test('approval is explicit and saving a draft clears previous approval', async () => {
  const h = actionHarness();
  const data = new FormData();
  data.set('id', 'one'); data.set('question', 'שעות?'); data.set('answer', 'תשובה מעודכנת');
  await h.actions.saveChatKnowledgeAction(data);
  assert.equal(h.writes[0].status, 'draft');
  assert.equal(h.writes[0].approvedAt, null);
  data.set('approve', 'yes');
  await h.actions.saveChatKnowledgeAction(data);
  assert.equal(h.writes[1].status, 'approved');
  assert.equal(h.writes[1].approvedBy, 'admin');
});

test('provider uses only approved rows and store:false; revoked answer is withheld', async () => {
  let request;
  const load = createLoader({
    'firebase-admin/firestore': { FieldValue: { increment: n => n } },
    openai: class { responses = { create: async input => { request = input; return { output_text: '{"supported":true,"id":"one"}' }; } }; },
    '@/lib/firebase/admin-runtime': { async getAdminFirestore() { return { collection() { return { doc() { return { async get() { return { exists: true, id: 'one', data: () => ({ ...approved, status: 'draft' }) }; } }; } }; } }; } }
  }, { process: { env: { OPENAI_API_KEY: 'fake-test-key' } } });
  const result = await load('@/services/private-chat.service').matchApprovedAnswer('שעות?', [approved, { ...approved, id: 'draft', status: 'draft', answer: 'PRIVATE_DRAFT' }]);
  assert.equal(result, null);
  assert.equal(request.store, false);
  assert.ok(!JSON.stringify(request).includes('PRIVATE_DRAFT'));
  assert.equal(request.input.length, 2);
});

test('queue and FAQ imports never overwrite an existing approved answer', async () => {
  const documents = new Map();
  const load = createLoader({
    'firebase-admin/firestore': { FieldValue: { increment: n => n } },
    openai: class {},
    '@/lib/firebase/admin-runtime': { async getAdminFirestore() { return { collection() { return { doc(id) { return {
      async create(value) { if (documents.has(id)) throw { code: 6 }; documents.set(id, value); },
      async get() { return { exists: documents.has(id), data: () => documents.get(id) }; },
      async set(value) { documents.set(id, { ...documents.get(id), ...value }); }
    }; } }; } }; } }
  });
  const service = load('@/services/private-chat.service');
  await service.queueChatQuestion('יש חניה?');
  assert.equal([...documents.values()][0].status, 'pending');
  const id = [...documents.keys()][0];
  documents.set(id, { ...approved });
  await service.queueChatQuestion('יש חניה?', 'תשובה מיובאת', 'FAQ');
  assert.equal(documents.get(id).answer, approved.answer);
  await service.queueChatQuestion('מה הכתובת?', 'תשובת אתר', 'FAQ');
  assert.equal([...documents.values()][1].status, 'draft');
});
