/** basket.app/i/<kod> → kod. */
export function parseInvite(data: string) {
  return /basket\.app\/i\/([A-Za-z0-9]+)/.exec(data)?.[1];
}

/** Yalnızca Supabase yokken (tasarım/mock): her kod Mert K.'ya çıkar. Gerçek çözüm: social-service resolveInviteCode. */
export function resolveInvite(code?: string): string | undefined {
  return code ? 'mert.k' : undefined;
}
