/** basket.app/i/<kod> → kod. */
export function parseInvite(data: string) {
  return /basket\.app\/i\/([A-Za-z0-9]+)/.exec(data)?.[1];
}

/** MOCK: her geçerli kod Mert K.'ya çıkar. TODO(supabase): invite_codes tablosu. */
export function resolveInvite(code?: string): string | undefined {
  return code ? 'mert.k' : undefined;
}
