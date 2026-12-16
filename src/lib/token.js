import { identityClaims } from '../data/identity.js';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const encoder = new TextEncoder();

export function base64url(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const encodeJson = (obj) => base64url(encoder.encode(JSON.stringify(obj)));

function randomSignature() {
  let s = '';
  for (let i = 0; i < 43; i++) s += ALPHABET[Math.floor(Math.random() * 64)];
  return s;
}

export async function issueToken(options = {}) {
  const { secret = 'hablamos', now = Date.now(), claims = identityClaims } = options;
  // `subtle: undefined` explícito significa "sin WebCrypto" (no se aplica el valor por defecto).
  const subtle = 'subtle' in options ? options.subtle : globalThis.crypto?.subtle;

  const iat = Math.floor(now / 1000);
  const fullClaims = { ...claims, iat, exp: iat + 3600 };
  const header = encodeJson({ alg: 'HS256', typ: 'JWT' });
  const payload = encodeJson(fullClaims);

  let signature;
  let signed = false;
  try {
    if (!subtle) throw new Error('WebCrypto no disponible');
    const key = await subtle.importKey(
      'raw',
      encoder.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const mac = await subtle.sign('HMAC', key, encoder.encode(`${header}.${payload}`));
    signature = base64url(new Uint8Array(mac));
    signed = true;
  } catch {
    signature = randomSignature();
  }

  return { header, payload, signature, raw: `${header}.${payload}.${signature}`, claims: fullClaims, signed };
}

// Longitud de cada parte del token que emitiría issueToken con estas claims (iat y exp de
// 10 cifras, como hasta 2286): sirve para pintar marcadores del mismo largo antes de tenerlo.
export function tokenLengths(claims = identityClaims) {
  const sample = 1_800_000_000;
  return {
    header: encodeJson({ alg: 'HS256', typ: 'JWT' }).length,
    payload: encodeJson({ ...claims, iat: sample, exp: sample + 3600 }).length,
    signature: 43,
  };
}

export function decodePayload(raw) {
  const part = raw.split('.')[1] ?? '';
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}
