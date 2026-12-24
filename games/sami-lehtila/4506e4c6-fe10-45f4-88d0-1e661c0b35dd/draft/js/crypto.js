// A card opens only with its own code: the code derives the key, and the
// entry that decrypts is the player's.
export const ITERATIONS = 600000;

export const normalizeCode = (code) => code.trim().toLowerCase().replace(/\s+/g, "");

export async function deriveKey(code, salt, iterations) {
  const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    raw, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

/** Returns { index, name, gifts } or null when no card opens with the code. */
export async function openCard(code, file) {
  const key = await deriveKey(normalizeCode(code), bytes(file.salt), ITERATIONS);
  for (let index = 0; index < file.cards.length; index++) {
    const { iv, data } = file.cards[index];
    try {
      const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(iv) }, key, bytes(data));
      return { index, ...JSON.parse(new TextDecoder().decode(plain)) };
    } catch { /* another person's card */ }
  }
  return null;
}
