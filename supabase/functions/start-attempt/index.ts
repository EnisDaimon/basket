// Tablolara girecek bir deneme için oturum (nonce, 2 saat geçerli) açar. docs/02 §5, §7.
import { handler, rpc } from '../_shared/game.ts';

Deno.serve(
  handler(async (userId, body) => {
    const challengeId = body.challenge_id;
    if (typeof challengeId !== 'string') throw new Error('bad_request');
    return await rpc('start_attempt', { p_user: userId, p_challenge: challengeId });
  }),
);
