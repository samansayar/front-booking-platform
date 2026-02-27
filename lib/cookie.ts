/**
 * Secure token cookie helpers — used only by auth store.
 * No localStorage; cookie with Secure + SameSite to reduce XSS/CSRF exposure.
 */

const TOKEN_COOKIE_NAME = "booking_token";
const COOKIE_PATH = "/";

function isSecureOrigin(): boolean {
  if (typeof window === "undefined") return false;
  return window.location?.protocol === "https:";
}

/** Get token from cookie (client-only). */
export function getTokenFromCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp("(?:^|;\\s*)" + encodeURIComponent(TOKEN_COOKIE_NAME) + "=([^;]*)")
  );
  const value = match?.[1];
  if (!value) return null;
  try {
    return decodeURIComponent(value);
  } catch {
    return null;
  }
}

/** Set or clear token cookie with secure options. */
export function setTokenCookie(token: string | null): void {
  if (typeof document === "undefined") return;
  const name = encodeURIComponent(TOKEN_COOKIE_NAME);
  const path = `; Path=${COOKIE_PATH}`;
  const sameSite = "; SameSite=Strict";
  const secure = isSecureOrigin() ? "; Secure" : "";

  if (token) {
    const value = encodeURIComponent(token);
    // Session-style: no Max-Age so it’s cleared when browser closes (optional; can add Max-Age if needed)
    document.cookie = `${name}=${value}${path}${sameSite}${secure}`;
  } else {
    document.cookie = `${name}=; Path=${COOKIE_PATH}; Max-Age=0${sameSite}${secure}`;
  }
}
