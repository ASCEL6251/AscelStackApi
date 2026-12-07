import assert from 'node:assert/strict';
import { test } from 'node:test';
import { harness } from './harness';

const identities = {
  ceo: { id: 'user_ceo', email: 'ceo@example.test' },
  staff: { id: 'user_staff', email: 'staff@example.test' },
};

test('team mailbox: founders only, passed to the website with the server token', async (t) => {
  const { db, env, request, signIn } = await harness(identities, { CEO: identities.ceo.email });
  t.after(() => db.close());
  await db.query(`insert into ascel_members (clerk_user_id, email, display_name, role, discount_limit_bps) values
    ('user_ceo', 'ceo@example.test', 'Test CEO', 'CEO', null), ('user_staff', 'staff@example.test', 'Test Staff', 'Staff', 0)`);
  const ceo = await signIn('ceo');
  const staff = await signIn('staff');

  const calls: { url: string; method: string; auth: string | null; actor: string | null; body: string | null }[] = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (!url.startsWith('https://site.example.test/api/admin/')) return realFetch(input, init);
    const headers = new Headers(init?.headers);
    calls.push({ url, method: init?.method ?? 'GET', auth: headers.get('authorization'), actor: headers.get('x-ascel-actor'), body: (init?.body as string) ?? null });
    if (url.endsWith('/send')) return new Response(JSON.stringify({ error: 'Add a subject.' }), { status: 400 });
    return new Response(JSON.stringify({ messages: [], counts: {} }), { status: 200 });
  }) as typeof fetch;
  t.after(() => { globalThis.fetch = realFetch; });

  await request('/v1/mail', 401);
  // Not configured yet.
  await request('/v1/mail', 503, { token: ceo });

  Object.assign(env, { MAIL_API_TOKEN: 'x'.repeat(40), MAIL_ORIGIN: 'https://site.example.test' });
  await request('/v1/mail', 403, { token: staff });
  await request('/v1/mail?folder=nope', 400, { token: ceo });
  await request('/v1/mail/not-an-id', 400, { token: ceo });

  const { payload } = await request('/v1/mail?folder=sent&q=invoice', 200, { token: ceo });
  assert.deepEqual(payload.messages, []);
  const list = calls.at(-1)!;
  assert.equal(list.url, 'https://site.example.test/api/admin/mail?folder=sent&page=1&q=invoice');
  assert.equal(list.auth, `Bearer ${'x'.repeat(40)}`);
  assert.match(list.actor ?? '', /^desktop CEO /);

  // Larger bodies are allowed for sending; the website's message comes back for input problems.
  const big = 'a'.repeat(20_000);
  const sent = await request('/v1/mail/send', 400, { method: 'POST', token: ceo, data: { to: 'x@example.test', subject: '', text: big } });
  assert.equal(sent.payload.message, 'Add a subject.');
  assert.equal(JSON.parse(calls.at(-1)!.body!).text.length, 20_000);
  await request('/v1/mail/send', 403, { method: 'POST', token: staff, data: { to: 'x@example.test' } });

  // Client updates: the record list and drafts come from the website's admin routes.
  await request('/v1/mail/records', 200, { token: ceo });
  assert.equal(calls.at(-1)!.url, 'https://site.example.test/api/admin/mail/records');
  await request('/v1/mail/records/nope/00000000-0000-4000-8000-000000000000', 400, { token: ceo });
  await request('/v1/mail/records/agreement/00000000-0000-4000-8000-000000000000', 200, { token: ceo });
  assert.equal(calls.at(-1)!.url, 'https://site.example.test/api/admin/agreements/00000000-0000-4000-8000-000000000000/email');
  await request('/v1/mail/records/quotation/00000000-0000-4000-8000-000000000000', 403, { token: staff });
});
