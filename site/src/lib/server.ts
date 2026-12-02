// Pomocné funkce pro serverová API (serverless funkce na Vercelu).
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createHash } from 'node:crypto';

const env = (k: string) => process.env[k] ?? (import.meta.env as any)[k] ?? '';

let _sb: SupabaseClient | null = null;
export function db() {
  if (!_sb) {
    const url = env('PUBLIC_SUPABASE_URL'), key = env('PUBLIC_SUPABASE_ANON_KEY'), serverKey = env('SUPABASE_SERVER_KEY');
    if (!url || !key || !serverKey) throw new HttpError(503, 'Služba zatím není nastavená. Zkuste to prosím později.');
    _sb = createClient(url, key, { auth: { persistSession: false }, global: { headers: { 'x-server-key': serverKey } } });
  }
  return _sb;
}

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

export function handler(fn: (body: any, ctx: { request: Request; ip: string }) => Promise<Response>) {
  return async ({ request, clientAddress }: { request: Request; clientAddress?: string }) => {
    try {
      let body: any = {};
      try { body = await request.json(); } catch { throw new HttpError(400, 'Neplatný požadavek.'); }
      if (body.website_url) return json({ ok: true, message: 'Odesláno.' });
      if (typeof body._t === 'number' && body._t < 2500) throw new HttpError(400, 'Formulář byl odeslán příliš rychle. Zkuste to prosím znovu.');
      const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || clientAddress || '';
      return await fn(body, { request, ip });
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: 'Něco se pokazilo. Zkuste to prosím za chvíli znovu, nebo napište na info@zubnikliniky.cz.' }, 500);
    }
  };
}

export const hash = (s: string) => createHash('sha256').update(env('HASH_SALT') + '|' + s.trim().toLowerCase()).digest('hex');
export function str(v: unknown, { min = 0, max = 2000, name = 'Pole' } = {}) {
  const s = String(v ?? '').trim();
  if (s.length < min) throw new HttpError(400, min <= 1 ? `${name} je povinné.` : `${name} je příliš krátké.`);
  if (s.length > max) throw new HttpError(400, `${name} je příliš dlouhé.`);
  return s;
}
export function email(v: unknown, required = true) {
  const s = String(v ?? '').trim().toLowerCase();
  if (!s && !required) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) || s.length > 200) throw new HttpError(400, 'Zkontrolujte prosím e-mailovou adresu.');
  return s;
}
export const siteUrl = () => env('PUBLIC_SITE_URL') || 'https://www.zubarivpolsku.cz';
export const adminEmail = () => (env('ADMIN_EMAIL') || '').split(',').map((s) => s.trim()).filter(Boolean);

export async function rateLimit(ipHash: string | null, max = 5) {
  if (!ipHash) return;
  const { count } = await db().from('leads').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', new Date(Date.now() - 3600e3).toISOString());
  if ((count ?? 0) >= max) throw new HttpError(429, 'Odeslali jste hodně zpráv najednou. Zkuste to prosím za hodinu.');
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
export async function sendMail(opts: { to: string | string[]; subject: string; text: string; replyTo?: string }) {
  const key = env('RESEND_API_KEY');
  if (!key) { console.warn('[mail] RESEND_API_KEY chybí:', opts.subject); return false; }
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.55;color:#14243a;max-width:560px">${esc(opts.text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>').replace(/\n/g, '<br>')}</div>`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env('MAIL_FROM') || 'zubarivpolsku.cz <leady@zubnikliniky.cz>', to: opts.to, subject: opts.subject, text: opts.text, html, reply_to: opts.replyTo }),
  });
  if (!res.ok) { console.error('[mail] Resend', res.status, await res.text()); return false; }
  return true;
}
