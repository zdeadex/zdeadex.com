/**
 * POST /api/apply  (Cloudflare Pages Function)
 * Receives /twopersonbusiness applications.
 *  - Stores each one in KV (binding APPLICATIONS) when bound.
 *  - Emails it via Resend when RESEND_API_KEY is set.
 * Succeeds if at least one of the two worked.
 *
 * Env:
 *  RESEND_API_KEY  secret, Resend sending key
 *  APPLY_TO        optional, recipient (default zdeadex@gmail.com)
 *  APPLY_FROM      optional, sender (default on the verified stakelab.zone domain)
 */

const FIELDS = {
  first_name: { label: 'First name', max: 80, required: true },
  last_name: { label: 'Last name', max: 80, required: true },
  email: { label: 'Email', max: 160, required: true },
  linkedin: { label: 'LinkedIn', max: 200, required: true },
  field: { label: 'Field / industry', max: 120, required: true },
  company_role: { label: 'Current company and role', max: 160, required: true },
  what_you_sell: { label: 'What you sell', max: 1500, required: true },
  track_record: { label: 'Track record', max: 1500, required: true },
  idea: { label: 'Market to disrupt', max: 1500, required: false },
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

async function readBody(request) {
  const type = request.headers.get('content-type') || '';
  if (type.includes('application/json')) return await request.json();
  const fd = await request.formData();
  return Object.fromEntries(fd.entries());
}

export async function onRequestPost({ request, env }) {
  let raw;
  try {
    raw = await readBody(request);
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  // Honeypot: bots fill hidden fields. Pretend it worked.
  if (raw.website) return json({ ok: true });

  const app = {};
  for (const [key, spec] of Object.entries(FIELDS)) {
    const v = String(raw[key] ?? '').trim().slice(0, spec.max);
    if (spec.required && !v) return json({ ok: false, error: `missing_${key}` }, 400);
    app[key] = v;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(app.email)) return json({ ok: false, error: 'bad_email' }, 400);

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const record = {
    id,
    received_at: now,
    country: request.cf?.country || null,
    user_agent: (request.headers.get('user-agent') || '').slice(0, 200),
    ...app,
  };

  let stored = false;
  let emailed = false;
  const errors = [];

  if (env.APPLICATIONS) {
    try {
      await env.APPLICATIONS.put(`app:${now}:${id}`, JSON.stringify(record));
      stored = true;
    } catch (e) {
      errors.push('kv:' + e.message);
    }
  }

  if (env.RESEND_API_KEY) {
    const rows = Object.entries(FIELDS)
      .map(([k, s]) => `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top;white-space:nowrap">${esc(s.label)}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(app[k] || '-')}</td></tr>`)
      .join('');
    const text = Object.entries(FIELDS).map(([k, s]) => `${s.label}: ${app[k] || '-'}`).join('\n\n');
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: env.APPLY_FROM || 'zdeadex.com <apply@stakelab.zone>',
          to: [env.APPLY_TO || 'zdeadex@gmail.com'],
          reply_to: app.email,
          subject: `Two person business: ${app.first_name} ${app.last_name} (${app.field})`,
          html: `<div style="font-family:system-ui,sans-serif;font-size:14px;color:#111"><p>New application from zdeadex.com/twopersonbusiness</p><table style="border-collapse:collapse">${rows}</table><p style="color:#888;font-size:12px">${esc(now)} · ${esc(record.country || '')} · id ${esc(id)}</p></div>`,
          text: `New application from zdeadex.com/twopersonbusiness\n\n${text}\n\n${now} id ${id}`,
        }),
      });
      if (r.ok) emailed = true;
      else errors.push('resend:' + r.status + ' ' + (await r.text()).slice(0, 200));
    } catch (e) {
      errors.push('resend:' + e.message);
    }
  }

  if (!stored && !emailed) {
    console.log('apply failed', errors.join(' | '));
    return json({ ok: false, error: 'unavailable' }, 503);
  }
  if (errors.length) console.log('apply partial', errors.join(' | '));
  return json({ ok: true });
}

export const onRequest = () => json({ ok: false, error: 'method_not_allowed' }, 405);
