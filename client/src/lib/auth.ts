/**
 * Auth helpers — thin wrappers around the server API.
 * Session is stored server-side; client holds only an HttpOnly cookie.
 * No tokens or credentials are kept in localStorage.
 */
import { api, ApiError } from "./api";

export class AuthError extends Error {
  status = 401;
  constructor(message = "Unauthorized") {
    super(message);
    this.name = "AuthError";
  }
}

export async function loginWithPassword(
  email: string,
  password: string,
): Promise<void> {
  try {
    await api.login(email, password);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      throw new AuthError("Invalid credentials.");
    }
    throw err;
  }
}

export async function logout(): Promise<void> {
  await api.logout();
}

/** Returns the admin email if the session cookie is valid, null otherwise. */
export async function getSession(): Promise<{ email: string } | null> {
  try {
    return await api.getMe();
  } catch {
    return null;
  }
}

export async function isAuthenticated(): Promise<boolean> {
  const s = await getSession();
  return s !== null;
}

/** Redirect URL for Google OAuth — proxied to Express in dev, same-origin in prod. */
export function getGoogleAuthUrl(): string {
  return "/api/auth/google";
}
