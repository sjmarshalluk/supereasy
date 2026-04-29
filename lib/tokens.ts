import { createHmac, timingSafeEqual } from "node:crypto";

function getSecret(): string {
  const s = process.env.PROJECT_TOKEN_SECRET;
  if (!s || s.length < 16) {
    throw new Error("PROJECT_TOKEN_SECRET must be set to a string of at least 16 characters.");
  }
  return s;
}

function b64url(buf: Buffer | string): string {
  const base = (typeof buf === "string" ? Buffer.from(buf) : buf).toString("base64");
  return base.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): Buffer {
  const padded = s.replace(/-/g, "+").replace(/_/g, "/") + "==".slice((s.length + 2) % 4);
  return Buffer.from(padded, "base64");
}

/**
 * Sign a project id into a URL-safe access token. Format: <projectId>.<base64url(hmac)>.
 * The signature uses HMAC-SHA256 over the project id with PROJECT_TOKEN_SECRET.
 */
export function signToken(projectId: string): string {
  const sig = createHmac("sha256", getSecret()).update(projectId).digest();
  return `${projectId}.${b64url(sig)}`;
}

/**
 * Verify a token. Returns the project id if valid, null if tampered/malformed.
 */
export function verifyToken(token: string): string | null {
  const dot = token.lastIndexOf(".");
  if (dot < 0) return null;
  const projectId = token.slice(0, dot);
  const sigEncoded = token.slice(dot + 1);
  let sig: Buffer;
  try {
    sig = fromB64url(sigEncoded);
  } catch {
    return null;
  }
  const expected = createHmac("sha256", getSecret()).update(projectId).digest();
  if (sig.length !== expected.length) return null;
  if (!timingSafeEqual(sig, expected)) return null;
  return projectId;
}
