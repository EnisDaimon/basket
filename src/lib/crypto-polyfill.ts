import * as Crypto from 'expo-crypto';

/**
 * Hermes'te WebCrypto yok. Supabase PKCE'si yalnızca iki şey kullanıyor:
 * crypto.getRandomValues (doğrulayıcı) ve crypto.subtle.digest('SHA-256') (challenge).
 * Bunlar olmazsa Math.random + "plain" yönteme düşüyor; expo-crypto ile dolduruyoruz.
 */
type MinimalCrypto = {
  getRandomValues?: <T extends ArrayBufferView | null>(array: T) => T;
  subtle?: { digest: (algorithm: string, data: BufferSource) => Promise<ArrayBuffer> };
};

const g = globalThis as unknown as { crypto?: MinimalCrypto };
g.crypto ??= {};

if (typeof g.crypto.getRandomValues !== 'function') {
  g.crypto.getRandomValues = (array) => {
    if (array) Crypto.getRandomValues(array as unknown as Uint8Array);
    return array;
  };
}

if (!g.crypto.subtle) {
  g.crypto.subtle = {
    digest: (algorithm, data) => {
      if (algorithm !== Crypto.CryptoDigestAlgorithm.SHA256) return Promise.reject(new Error(`Unsupported digest: ${algorithm}`));
      return Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data);
    },
  };
}
