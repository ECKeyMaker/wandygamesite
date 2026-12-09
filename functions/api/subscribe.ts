/**
 * Cloudflare Pages Function: POST /api/subscribe
 *
 * Stores launch-notification signups in the KV namespace bound as SUBSCRIBERS
 * (key = email, value = JSON with timestamp + country).
 *
 * Optional: set the TURNSTILE_SECRET env var (and the site key in src/content/site.ts)
 * to require a Cloudflare Turnstile bot check.
 *
 * Export the list any time with:
 *   npx wrangler kv key list --binding SUBSCRIBERS --remote
 *
 * To use Mailchimp/Buttondown/etc. instead of KV, replace the `SUBSCRIBERS.put` call below.
 */

interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

interface Env {
  SUBSCRIBERS: KV;
  TURNSTILE_SECRET?: string;
}

type Ctx = { request: Request; env: Env };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function respond(request: Request, ok: boolean, status: number, error?: string) {
  if ((request.headers.get('Accept') ?? '').includes('application/json')) {
    return Response.json(ok ? { ok } : { ok, error }, { status });
  }
  // No-JS form post: bounce back to the signup section with a result flag.
  const url = new URL('/', request.url);
  url.searchParams.set('subscribed', ok ? 'ok' : 'error');
  url.hash = 'signup';
  return Response.redirect(url.toString(), 303);
}

async function passesTurnstile(token: string, secret: string, ip: string | null) {
  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const data = (await res.json()) as { success: boolean };
  return data.success;
}

export const onRequestPost = async ({ request, env }: Ctx) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, false, 400, 'Invalid form data');
  }

  // Honeypot filled → silently pretend success so bots don't retry.
  if (String(form.get('website') ?? '').trim()) return respond(request, true, 200);

  const email = String(form.get('email') ?? '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return respond(request, false, 400, 'Invalid email');
  }

  if (env.TURNSTILE_SECRET) {
    const token = String(form.get('cf-turnstile-response') ?? '');
    const ok = token && (await passesTurnstile(token, env.TURNSTILE_SECRET, request.headers.get('CF-Connecting-IP')));
    if (!ok) return respond(request, false, 403, 'Bot check failed');
  }

  if (!env.SUBSCRIBERS) {
    return respond(request, false, 500, 'SUBSCRIBERS KV namespace is not bound');
  }

  if (!(await env.SUBSCRIBERS.get(email))) {
    const country = (request as Request & { cf?: { country?: string } }).cf?.country ?? null;
    await env.SUBSCRIBERS.put(email, JSON.stringify({ subscribedAt: new Date().toISOString(), country }));
  }

  return respond(request, true, 200);
};
