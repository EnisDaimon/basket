// Biten denemeyi kaydeder: oturumu doğrular, skoru şutlardan yeniden hesaplar, makullük kontrolü yapar;
// geçerliyse best_scores ve user_totals'ı aynı transaction'da günceller (public.submit_attempt). docs/02 §5, §6, §9.
import { handler, rpc } from '../_shared/game.ts';

Deno.serve(
  handler(async (userId, body) => {
    if (typeof body.id !== 'string' || typeof body.challenge_id !== 'string' || !Array.isArray(body.shots)) {
      throw new Error('bad_request');
    }
    if (body.shots.length > 400) throw new Error('too_many_shots');
    return await rpc('submit_attempt', { p_user: userId, p: body });
  }),
);
