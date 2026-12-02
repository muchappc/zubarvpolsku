import { db, json } from '../../../lib/server';
export const prerender = false;
// Týdenní dotaz do databáze, aby se bezplatný projekt Supabase neuspal.
export async function GET({ request }: { request: Request }) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get('authorization') !== `Bearer ${secret}`) return json({ error: 'unauthorized' }, 401);
  const { data, error } = await db().rpc('ping');
  return json({ ok: !error, data, error: error?.message ?? null }, error ? 500 : 200);
}
