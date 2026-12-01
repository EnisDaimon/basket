// RevenueCat webhook → profiles.is_premium (docs/02 §3.7). Yalnızca RevenueCat'in panelde tanımlanan
// Authorization başlığıyla gelen istekler kabul edilir. Her olay bir kez işlenir (apply_revenuecat_event).
import { createClient } from 'npm:@supabase/supabase-js@2';

const secretKey =
  (JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>).default ??
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const admin = createClient(Deno.env.get('SUPABASE_URL')!, secretKey, { auth: { persistSession: false } });

/** Zamanlamadan bilgi sızdırmayan karşılaştırma. */
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('method_not_allowed', { status: 405 });
  const expected = Deno.env.get('REVENUECAT_WEBHOOK_AUTH');
  if (!expected) return new Response('not_configured', { status: 503 });
  if (!safeEqual(req.headers.get('Authorization') ?? '', expected)) return new Response('unauthorized', { status: 401 });

  let event: Record<string, unknown> | undefined;
  try {
    event = (await req.json())?.event;
  } catch {
    return new Response('bad_json', { status: 400 });
  }
  if (!event || typeof event.id !== 'string') return new Response('bad_event', { status: 400 });

  const { error } = await admin.rpc('apply_revenuecat_event', { p_event: event });
  // Hata 5xx: RevenueCat yeniden dener; aynı id ikinci kez işlenmez.
  if (error) {
    console.error(error);
    return new Response('error', { status: 500 });
  }
  return new Response('ok', { status: 200 });
});
