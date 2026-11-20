import { useEffect, useState } from 'react';

import { checkUsername } from '@/features/auth/mock-auth-service';
import { USERNAME_PATTERN } from '@/features/auth/schemas';

export type UsernameState =
  | { kind: 'idle' }
  | { kind: 'invalid' }
  | { kind: 'checking' }
  | { kind: 'available' }
  | { kind: 'taken'; suggestions: string[] };

type Result = { username: string; available: boolean; suggestions: string[] };

/** Kullanıcı adı anlık müsaitlik kontrolü (docs/03 A-1, 4. adım). */
export function useUsernameCheck(username: string, delay = 400): UsernameState {
  const [result, setResult] = useState<Result | null>(null);
  const valid = USERNAME_PATTERN.test(username);

  useEffect(() => {
    if (!valid) return;
    let cancelled = false;
    const id = setTimeout(async () => {
      const res = await checkUsername(username);
      if (!cancelled) setResult({ username, ...res });
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [username, valid, delay]);

  if (!username) return { kind: 'idle' };
  if (!valid) return { kind: 'invalid' };
  if (result?.username !== username) return { kind: 'checking' };
  return result.available ? { kind: 'available' } : { kind: 'taken', suggestions: result.suggestions };
}
