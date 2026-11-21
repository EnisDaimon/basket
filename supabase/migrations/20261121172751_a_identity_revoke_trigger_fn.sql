-- Tetikleyici fonksiyonu RPC olarak dışarı açık olmasın (advisor 0028/0029).
revoke execute on function public.create_default_prefs() from public, anon, authenticated;
revoke execute on function public.enforce_min_age() from public, anon, authenticated;
