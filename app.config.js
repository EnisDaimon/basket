// app.json'un üstüne ortama bağlı ayarlar (Expo, .env değişkenlerini yapılandırma sırasında yükler).
// Google ile giriş: iOS istemci kimliği tanımlıysa eklentisi eklenir; yoksa derleme bozulmaz, buton "henüz hazır değil" der.
module.exports = ({ config }) => {
  const plugins = [...(config.plugins ?? [])];
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  if (iosClientId) {
    // "<önek>.apps.googleusercontent.com" → "com.googleusercontent.apps.<önek>"
    const prefix = iosClientId.replace('.apps.googleusercontent.com', '');
    plugins.push(['@react-native-google-signin/google-signin', { iosUrlScheme: `com.googleusercontent.apps.${prefix}` }]);
  }
  return {
    ...config,
    plugins,
    extra: {
      ...config.extra,
      // EAS proje kimliği push token'ı için gerekir (eas init ile gelir).
      eas: { ...(config.extra?.eas ?? {}), ...(process.env.EAS_PROJECT_ID ? { projectId: process.env.EAS_PROJECT_ID } : {}) },
    },
  };
};
