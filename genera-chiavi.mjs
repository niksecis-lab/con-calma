import { generateKeyPairSync, randomBytes } from 'node:crypto';
const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
const j=publicKey.export({format:'jwk'});
console.log('APP_CODE='+randomBytes(24).toString('hex'));
console.log('VAPID_PUBLIC='+Buffer.concat([Buffer.from([4]),Buffer.from(j.x,'base64url'),Buffer.from(j.y,'base64url')]).toString('base64url'));
console.log('VAPID_PRIVATE='+JSON.stringify(privateKey.export({format:'jwk'})));
console.log('VAPID_SUBJECT=mailto:LA_TUA_EMAIL');
