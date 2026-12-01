// FREE_SIGNING=1 derlemesi için: ücretsiz Apple ID (kişisel takım) push ve "Apple ile giriş" yetkilerini imzalayamaz.
// Paketler bu yetkileri kendiliğinden eklediği için en sonda silinir (bkz. app.config.js).
const { withEntitlementsPlist } = require('expo/config-plugins');

module.exports = function withFreeSigning(config) {
  return withEntitlementsPlist(config, (c) => {
    delete c.modResults['aps-environment'];
    delete c.modResults['com.apple.developer.applesignin'];
    return c;
  });
};
