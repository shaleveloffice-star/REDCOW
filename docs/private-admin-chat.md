# Private admin chat

Routes: `/admin/chat-test` and `/admin/chat-questions`. Both pages and every server action require the existing authenticated admin session. Admin layout is dynamic and noindex. No public widget, public API route, WhatsApp integration, or sitemap entry is added.

## Server configuration

- Existing admin authentication must be valid: `ADMIN_PASSWORD` (at least 6 characters) and `ADMIN_SESSION_SECRET` (at least 32 characters). Never print or expose these. The local check on 2026-12-01 found the session secret too short; middleware correctly failed closed with HTTP 500, before serving either chat page. Resolve configuration in the test environment before authenticated end-to-end testing.
- `OPENAI_API_KEY`: existing server-only OpenAI key (also used by story tools). Never use a NEXT_PUBLIC variable.
- Optional `OPENAI_CHAT_MODEL`: defaults to `gpt-4.1`, consistent with the existing story integration. Model must support Responses structured outputs.
- Existing Firebase Admin credentials: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`. The service account needs read/write access to `privateChatKnowledge` and the existing rate-limit collection. Do not grant browser clients access. Existing default-deny rules already cover the new collection; an explicit deny documents this.
- Missing credentials or database errors fail visibly; there is no mock data or local persistence fallback.

## Review workflow

1. Open question management, import current Hebrew page FAQs as drafts, or add a question and answer manually.
2. Verify menu, hours, kosher, address and delivery facts against the current business data; edit and explicitly approve each answer.
3. Import never overwrites existing answers and never auto-approves. Existing public FAQ editing is untouched. Approved chat answers are snapshots, so subsequent business/FAQ changes require review and reapproval here.
4. Saving as draft revokes bot access immediately. Delete removes the entry. Approval records authenticated admin email and time.
5. Test questions in the private chat. The AI only selects an approved entry ID; the server returns the exact approved answer, not generated claims. Unknown/invalid IDs and unsupported questions enter the pending queue. Concurrent revocation is checked again after model response.

## Privacy and limits

No conversation history is persisted or sent to the provider. The current question and approved business FAQs are sent to OpenAI with `store:false` (this is not a promise of zero provider retention). No tools or external knowledge are used. Email addresses and phone-like numbers in test questions are rejected before provider/storage access. This is not a comprehensive personal-data detector: admins must not enter customer names, addresses or other personal information. Unknown questions are stored privately for review, not automatically learned or approved. UI chat history is transient and capped at 20 turns.

15 requests/minute per authenticated admin; 600-character questions, 3000-character answers; server-only database reads capped at 501, fail closed above 500 entries. Provider timeout 20 seconds without retries. Provider or database failures do not falsely report a question as queued.

Before production use: configure credentials in the target environment, test logged-out access, approval/revocation and unknown-question persistence with a real admin session. This feature is exclusively an admin pilot, not a public customer bot.

## Verification on 2026-12-01

- TypeScript and production build passed. Existing public Firestore reads emitted permission-denied warnings during build; live database/API connectivity is not certified by the successful build.
- Seven isolated tests passed: auth rejection of every action, approved-only selection, unknown-question persistence and failure reporting, contact-detail rejection, explicit approval/revocation, provider store:false and concurrent revocation, duplicate-import protection. Tests use provider/storage mocks, never real customer data.
- Local HTTP requests to both routes were blocked by invalid admin auth configuration (500); normal login redirects and authenticated UI still require verification with a valid configuration.
- No deployment or real OpenAI request performed.
