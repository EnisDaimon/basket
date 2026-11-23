-- G · Abonelik (docs/02 §3.7). is_premium yalnızca RevenueCat webhook'u ile değişir; istemci yazamaz (A'daki sütun yetkisi).
alter table public.profiles add column premium_until timestamptz;

-- Aynı olay yeniden gönderilirse (RevenueCat 5 kez dener) bir kez işlenir.
create table public.revenuecat_events (
  id text primary key,
  type text not null,
  app_user_id text,
  received_at timestamptz not null default now(),
  payload jsonb not null
);
alter table public.revenuecat_events enable row level security;
revoke all on public.revenuecat_events from anon, authenticated;

/**
 * Webhook olayını uygular. Satın alma/yenileme/uzatma → premium (bitişe kadar); EXPIRATION → kapanır.
 * CANCELLATION aboneliği hemen kapatmaz: dönem sonunda EXPIRATION gelir. Döner: işlendi mi (yinelenen olay false).
 */
create function public.apply_revenuecat_event(p_event jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  v_type text := p_event->>'type';
  v_user uuid;
  v_until timestamptz := to_timestamp(nullif(p_event->>'expiration_at_ms', '')::bigint / 1000.0);
begin
  insert into public.revenuecat_events (id, type, app_user_id, payload)
  values (p_event->>'id', v_type, p_event->>'app_user_id', p_event) on conflict (id) do nothing;
  if not found then return false; end if;

  -- app_user_id = Supabase kullanıcı kimliği (uygulama Purchases.logIn ile verir); takma adlar da denenir.
  select p.id into v_user from public.profiles p
  where p.id::text = any (array[p_event->>'app_user_id', p_event->>'original_app_user_id']
                          || coalesce(array(select jsonb_array_elements_text(p_event->'aliases')), '{}'))
  limit 1;
  if v_user is null then return true; end if;

  if v_type in ('INITIAL_PURCHASE', 'RENEWAL', 'UNCANCELLATION', 'PRODUCT_CHANGE', 'NON_RENEWING_PURCHASE', 'SUBSCRIPTION_EXTENDED', 'TRANSFER') then
    update public.profiles set is_premium = coalesce(v_until > now(), true), premium_until = v_until where id = v_user;
  elsif v_type = 'EXPIRATION' then
    update public.profiles set is_premium = false, premium_until = v_until where id = v_user;
  end if;
  return true;
end $$;

-- Webhook kaçarsa güvenlik ağı: bitiş tarihi geçmiş abonelik saatlik kapanır.
create function public.expire_premiums() returns void
language sql security definer set search_path = '' as $$
  update public.profiles set is_premium = false where is_premium and premium_until is not null and premium_until < now() - interval '1 hour';
$$;
select cron.schedule('expire-premiums', '20 * * * *', 'select public.expire_premiums()');

revoke execute on function public.apply_revenuecat_event(jsonb) from public, anon, authenticated;
revoke execute on function public.expire_premiums() from public, anon, authenticated;
grant execute on function public.apply_revenuecat_event(jsonb) to service_role;
