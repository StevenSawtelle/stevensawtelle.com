// Password-based encryption shared by the browser and scripts/build-courtney.mjs.
// AES-GCM fails to decrypt with the wrong key, so "does it decrypt?" doubles as
// the answer check and no answers need to ship with the page.

const ITERATIONS = 300_000;
const IV_BYTES = 12;

/** Uppercase letters only, so spacing, case and punctuation don't matter. */
export const normalize = (/** @type {string} */ text) => text.toUpperCase().replace(/[^A-Z]/g, '');

export async function deriveKey(/** @type {string} */ password, /** @type {Uint8Array} */ salt) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveKey',
  ]);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/** Returns the random IV followed by the ciphertext. */
export async function encrypt(/** @type {CryptoKey} */ key, /** @type {Uint8Array} */ plain) {
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain));
  const out = new Uint8Array(IV_BYTES + cipher.length);
  out.set(iv);
  out.set(cipher, IV_BYTES);
  return out;
}

/** Resolves to the plaintext, or null if the key is wrong. */
export async function decrypt(/** @type {CryptoKey} */ key, /** @type {Uint8Array} */ data) {
  try {
    const iv = data.subarray(0, IV_BYTES);
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data.subarray(IV_BYTES)));
  } catch {
    return null;
  }
}

export const toBase64 = (/** @type {Uint8Array} */ bytes) => btoa(String.fromCharCode(...bytes));
export const fromBase64 = (/** @type {string} */ text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
