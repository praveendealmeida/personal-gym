import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const CLIENT_SESSION_COOKIE = "pg_client_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecretKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET environment variable is not set");
  }
  return new TextEncoder().encode(secret);
}

export interface ClientSessionPayload {
  clientId: string;
  clientCode: string;
}

export async function signClientSessionToken(payload: ClientSessionPayload) {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getSecretKey());
}

export async function verifyClientSessionToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.clientId !== "string" || typeof payload.clientCode !== "string") {
      return null;
    }
    return {
      clientId: payload.clientId,
      clientCode: payload.clientCode,
    } satisfies ClientSessionPayload;
  } catch {
    return null;
  }
}

/** Sets the client session cookie. Call from a Server Action or Route Handler. */
export async function createClientSession(payload: ClientSessionPayload) {
  const token = await signClientSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(CLIENT_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearClientSession() {
  const cookieStore = await cookies();
  cookieStore.delete(CLIENT_SESSION_COOKIE);
}

/** Reads and verifies the current client session, if any. */
export async function getClientSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CLIENT_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyClientSessionToken(token);
}
