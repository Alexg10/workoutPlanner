// Session cookie = HMAC of a fixed message keyed with APP_PASSWORD.
// It cannot be forged without the password, and changing the password logs everyone out.
// Uses Web Crypto so it works both in the proxy and on the server.

export const AUTH_COOKIE = "auth";

export async function createAuthToken(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode("workout-auth-v1"));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function isValidAuthToken(token: string | undefined): Promise<boolean> {
  const password = process.env.APP_PASSWORD;
  if (!password || !token) return false;

  const expected = await createAuthToken(password);
  if (token.length !== expected.length) return false;

  // Constant-time comparison
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= token.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return diff === 0;
}
