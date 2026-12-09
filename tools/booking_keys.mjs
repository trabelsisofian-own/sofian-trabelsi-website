// Generates the RSA key pair for encrypted booking details.
//   node tools/booking_keys.mjs <path-for-PRIVATE-key.jwk>
// Writes the PUBLIC key to assets/mawadda/booking-pub.json (safe to publish).
// Keep the private key file secret (password manager); it is never committed. Whoever has it can read bookings.
import fs from 'fs'; import {webcrypto as c} from 'crypto';
const out = process.argv[2]; if (!out) { console.log('usage: node tools/booking_keys.mjs <private-key-output.jwk>'); process.exit(1); }
const k = await c.subtle.generateKey({name: 'RSA-OAEP', modulusLength: 3072, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256'}, true, ['encrypt', 'decrypt']);
fs.writeFileSync(new URL('../assets/mawadda/booking-pub.json', import.meta.url), JSON.stringify(await c.subtle.exportKey('jwk', k.publicKey)) + '\n');
fs.writeFileSync(out, JSON.stringify(await c.subtle.exportKey('jwk', k.privateKey)), {mode: 0o600});
console.log('public key -> assets/mawadda/booking-pub.json ; private key ->', out);
