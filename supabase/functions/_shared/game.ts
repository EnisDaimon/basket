// start-attempt ve submit-attempt ortak kodu. Skorla ilgili tablolara yalnızca servis rolü yazar (docs/02 §9).
import { createClient } from 'npm:@supabase/supabase-js@2';

const url = Deno.env.get('SUPABASE_URL')!;
const secretKey =
  (JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}') as Record<string, string>).default ??
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

/** RLS'yi aşan istemci. Yalnızca kimliği doğrulanmış kullanıcı adına, SQL fonksiyonlarını çağırmak için. */
export const admin = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const STATUS: Record<string, number> = {
  rate_limited: 429,
  unknown_challenge: 404,
  no_profile: 403,
  invalid_session: 409,
  session_used: 409,
  conflict: 409,
};

/**
 * Ortak sarmalayıcı: yalnızca POST, gövde sınırı, kullanıcı doğrulama, SQL hata kodlarını HTTP'ye çevirme.
 * TODO(bütünlük): App Attest / Play Integrity doğrulaması ve imzalı deneme özeti (docs/02 §9) native modülle gelecek.
 */
export function handler(run: (userId: string, body: Record<string, unknown>) => Promise<unknown>) {
  return async (req: Request) => {
    if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });

    const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
    if (!token) return json(401, { error: 'unauthorized' });
    const { data, error } = await admin.auth.getUser(token);
    if (error || !data.user) return json(401, { error: 'unauthorized' });

    const raw = await req.text();
    if (raw.length > 256_000) return json(413, { error: 'too_large' });
    let body: Record<string, unknown>;
    try {
      body = JSON.parse(raw);
    } catch {
      return json(400, { error: 'bad_json' });
    }

    try {
      return json(200, await run(data.user.id, body));
    } catch (e) {
      const code = e instanceof Error ? e.message : String(e);
      const status = STATUS[code] ?? (/^[a-z_]+$/.test(code) ? 400 : 500);
      if (status === 500) console.error(e);
      return json(status, { error: status === 500 ? 'internal' : code });
    }
  };
}

/** SQL fonksiyonunu çağırır; Postgres'in raise ettiği kısa kodu (ör. rate_limited) hata mesajı yapar. */
export async function rpc(fn: 'start_attempt' | 'submit_attempt', args: Record<string, unknown>) {
  const { data, error } = await admin.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data;
}
