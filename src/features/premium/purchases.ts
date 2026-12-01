import { Platform } from 'react-native';

import type { Plan } from './premium-store';

// RevenueCat (docs/02 §3.7). Satın alma mağazada; premium durumu sunucuda webhook ile güncellenir
// (revenuecat-webhook → profiles.is_premium). Uygulama yalnızca satın almayı başlatır ve sunucuyu bekler.

const apiKey = Platform.OS === 'ios' ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;
export const purchasesAvailable = Boolean(apiKey) && Platform.OS !== 'web';

let configuredFor: string | undefined;

/** Native modül yalnızca anahtar varsa yüklenir (Expo Go ve anahtarsız derleme bozulmasın). */
async function sdk() {
  return (await import('react-native-purchases')).default;
}

/** Giriş yapan kullanıcıyla eşle: app_user_id = Supabase kullanıcı kimliği (webhook bu kimliğe yazar). */
export async function identifyPurchaser(userId: string) {
  if (!purchasesAvailable || configuredFor === userId) return;
  const Purchases = await sdk();
  if (!configuredFor) Purchases.configure({ apiKey: apiKey!, appUserID: userId });
  else await Purchases.logIn(userId);
  configuredFor = userId;
}

export type PurchaseResult = { ok: true } | { ok: false; reason: 'unavailable' | 'cancelled' | 'failed' | 'noProduct' };

/** Yıllık/aylık paketi satın al. RevenueCat'te "current" offering'in ANNUAL / MONTHLY paketleri. */
export async function purchasePlan(plan: Plan): Promise<PurchaseResult> {
  if (!purchasesAvailable || !configuredFor) return { ok: false, reason: 'unavailable' };
  const Purchases = await sdk();
  try {
    const offerings = await Purchases.getOfferings();
    const packages = offerings.current?.availablePackages ?? [];
    const pkg = packages.find((p) => p.packageType === (plan === 'yearly' ? 'ANNUAL' : 'MONTHLY'));
    if (!pkg) return { ok: false, reason: 'noProduct' };
    await Purchases.purchasePackage(pkg);
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: (e as { userCancelled?: boolean }).userCancelled ? 'cancelled' : 'failed' };
  }
}

/** Yalnızca kullanıcı "Satın alımları geri yükle"ye bastığında (mağaza girişi isteyebilir). */
export async function restorePurchasesFromStore(): Promise<boolean> {
  if (!purchasesAvailable || !configuredFor) return false;
  const Purchases = await sdk();
  try {
    const info = await Purchases.restorePurchases();
    return Object.keys(info.entitlements.active).length > 0;
  } catch {
    return false;
  }
}
