// app.json'un üstüne ortama bağlı ayarlar (Expo, .env değişkenlerini yapılandırma sırasında yükler).
// Google ile giriş: iOS istemci kimliği tanımlıysa eklentisi eklenir; yoksa derleme bozulmaz, buton "henüz hazır değil" der.
//
// FREE_SIGNING=1: ücretsiz Apple ID (kişisel takım) ile telefona yerel geliştirme derlemesi. Ücretsiz hesap push ve
// "Apple ile giriş" yetkilerini vermediği için bu iki eklenti çıkarılır, paket kimliği ayrılır (jamlabs.swish.app mağaza sürümüne kalır).
// DEV_LAUNCH_URL: geliştirme istemcisi açılışta doğrudan bu Metro adresine bağlanır (ör. http://192.168.1.10:8081).
const FREE_SIGNING_OFF = ['expo-notifications', 'expo-apple-authentication'];
const pluginName = (p) => (Array.isArray(p) ? p[0] : p);

module.exports = ({ config }) => {
  const freeSigning = process.env.FREE_SIGNING === '1';
  let plugins = [...(config.plugins ?? [])];
  // Ücretsiz geliştirme derlemesi ayrı paket kimliğiyle (app.basket.dev) çalışır; Google'da ayrı iOS istemcisi var.
  const iosClientId = freeSigning
    ? process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID_DEV
    : process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  if (iosClientId) {
    // "<önek>.apps.googleusercontent.com" → "com.googleusercontent.apps.<önek>"
    const prefix = iosClientId.replace('.apps.googleusercontent.com', '');
    plugins.push(['@react-native-google-signin/google-signin', { iosUrlScheme: `com.googleusercontent.apps.${prefix}` }]);
  }
  if (freeSigning) plugins = [...plugins.filter((p) => !FREE_SIGNING_OFF.includes(pluginName(p))), './plugins/with-free-signing'];
  if (process.env.DEV_LAUNCH_URL) plugins.push(['expo-dev-client', { ios: { defaultLaunchURL: process.env.DEV_LAUNCH_URL } }]);

  return {
    ...config,
    plugins,
    ios: freeSigning ? { ...config.ios, bundleIdentifier: 'app.basket.dev', usesAppleSignIn: false } : config.ios,
    extra: {
      ...config.extra,
      // EAS proje kimliği push token'ı için gerekir (eas init ile gelir).
      eas: { ...(config.extra?.eas ?? {}), ...(process.env.EAS_PROJECT_ID ? { projectId: process.env.EAS_PROJECT_ID } : {}) },
    },
  };
};
