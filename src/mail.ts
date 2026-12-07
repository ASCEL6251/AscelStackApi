import type { Hono } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import type { Dependencies } from './dependencies';
import type { AppEnv, C } from './http';

/**
 * Team mailbox (support@ascelstack.com) for AscelStack One.
 *
 * The mailbox itself lives in the website (ascelstack.com): Cloudflare Email Routing delivers incoming mail to the
 * website Worker and replies go out through Resend. These routes let founders use it from the desktop app: the
 * member is checked here, then the request is passed to the website's mail API with the shared MAIL_API_TOKEN
 * secret. The token never reaches the desktop app.
 */
type Middleware = (c: C, next: () => Promise<void>) => Promise<Response | void>;
type Member = { id: string; name: string; role: string };

const founders = new Set(['CEO', 'CTO', 'CFO', 'COO', 'CMO']);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const folders = new Set(['inbox', 'sent', 'archive', 'trash', 'spam']);

export function registerMail(app: Hono<AppEnv>, dependencies: Dependencies, authenticate: Middleware) {
  app.use('/v1/mail', authenticate);
  app.use('/v1/mail/*', authenticate);

  /** Signed-in founder, or a response refusing the request. */
  const founder = async (c: C): Promise<Member | Response> => {
    const member = await dependencies.rpc(c.env)<Member | null>('ascel_current_member', { p_token_hash: c.get('tokenHash') });
    if (!member) return c.json({ error: 'sign_in_required' }, 401);
    if (!founders.has(member.role)) return c.json({ error: 'permission_denied' }, 403);
    return member;
  };

  /** `path` is relative to the website's /api/admin (for example /mail/unread). */
  const forward = async (c: C, member: Member, path: string, init: { method: string; body?: string; accept?: string }) => {
    const token = c.env.MAIL_API_TOKEN ?? '';
    const origin = c.env.MAIL_ORIGIN ?? 'https://ascelstack.com';
    if (token.length < 32) return c.json({ error: 'not_configured' }, 503);
    const response = await fetch(new URL(`/api/admin${path}`, origin), {
      method: init.method,
      redirect: 'manual',
      headers: {
        Authorization: `Bearer ${token}`,
        'X-Ascel-Actor': `desktop ${member.role} ${member.id}`.slice(0, 120),
        ...(init.accept ? { Accept: init.accept } : {}),
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: init.body,
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 503 && (data as { setup?: boolean }).setup) return c.json({ error: 'mail_not_ready' }, 503);
    if (response.ok) return c.json(data, response.status as 200);
    const status = response.status;
    // Pass the website's plain-language message through for input problems; hide anything else.
    const message = typeof (data as { error?: unknown }).error === 'string' ? (data as { error: string }).error.slice(0, 300) : undefined;
    if (status === 400 || status === 404 || status === 409) return c.json({ error: 'invalid_input', message }, 400);
    if (status === 502) return c.json({ error: 'mail_not_sent', message }, 502);
    if (status === 503) return c.json({ error: 'mail_send_off', message }, 503);
    return c.json({ error: 'service_unavailable' }, 503);
  };

  app.get('/v1/mail', async (c) => {
    const member = await founder(c);
    if (member instanceof Response) return member;
    const folder = c.req.query('folder') ?? 'inbox';
    if (!folders.has(folder)) return c.json({ error: 'invalid_input' }, 400);
    const params = new URLSearchParams({ folder, page: String(Math.max(1, Math.min(500, Number(c.req.query('page')) || 1))) });
    const q = c.req.query('q')?.trim().slice(0, 100);
    if (q) params.set('q', q);
    return forward(c, member, `/mail?${params}`, { method: 'GET' });
  });

  app.get('/v1/mail/unread', async (c) => {
    const member = await founder(c);
    if (member instanceof Response) return member;
    return forward(c, member, '/mail/unread', { method: 'GET' });
  });

  /** Emails used today and this month against the Resend plan limits (100 a day, 3,000 a month on the free plan). */
  app.get('/v1/mail/usage', async (c) => {
    const member = await founder(c);
    if (member instanceof Response) return member;
    return forward(c, member, '/mail/usage', { method: 'GET' });
  });

  // Client updates about an agreement or a request: list, load the written draft, send it.
  const kinds: Record<string, string> = { agreement: 'agreements', quotation: 'quotations' };
  app.get('/v1/mail/records', async (c) => {
    const member = await founder(c);
    if (member instanceof Response) return member;
    const q = c.req.query('q')?.trim().slice(0, 80);
    return forward(c, member, `/mail/records${q ? `?${new URLSearchParams({ q })}` : ''}`, { method: 'GET' });
  });
  app.get('/v1/mail/records/:kind/:id', async (c) => {
    const member = await founder(c);
    if (member instanceof Response) return member;
    const kind = kinds[c.req.param('kind')], id = c.req.param('id');
    if (!kind || !uuid.test(id)) return c.json({ error: 'invalid_input' }, 400);
    return forward(c, member, `/${kind}/${id}/email`, { method: 'GET' });
  });
  app.post('/v1/mail/records/:kind/:id/send', async (c) => {
    const member = await founder(c);
    if (member instanceof Response) return member;
    const kind = kinds[c.req.param('kind')], id = c.req.param('id');
    if (!kind || !uuid.test(id)) return c.json({ error: 'invalid_input' }, 400);
    return forward(c, member, `/${kind}/${id}/email`, { method: 'POST', body: await c.req.text() });
  });
  app.post('/v1/mail/preview', async (c) => {
    const member = await founder(c);
    if (member instanceof Response) return member;
    return forward(c, member, '/mail/preview', { method: 'POST', body: await c.req.text(), accept: 'application/json' });
  });

  app.get('/v1/mail/:id', async (c) => {
    const member = await founder(c);
    if (member instanceof Response) return member;
    const id = c.req.param('id');
    if (!uuid.test(id)) return c.json({ error: 'invalid_input' }, 400);
    return forward(c, member, `/mail/${id}`, { method: 'GET' });
  });

  for (const method of ['PATCH', 'DELETE'] as const) {
    app.on(method, '/v1/mail', async (c) => {
      const member = await founder(c);
      if (member instanceof Response) return member;
      const body = await c.req.text();
      return forward(c, member, '/mail', { method, body });
    });
  }

  app.post('/v1/mail/send', bodyLimit({ maxSize: 15 * 1024 * 1024, onError: (c) => c.json({ error: 'payload_too_large' }, 413) }), async (c) => {
    const member = await founder(c);
    if (member instanceof Response) return member;
    const body = await c.req.text();
    return forward(c, member, '/mail/send', { method: 'POST', body });
  });
}
