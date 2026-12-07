// Session glue — we rely on the server's httpOnly cookie for identity, but
// we also cache the user's chosen display name in localStorage so it survives
// reloads. Before any socket connection we hit /api/me to ensure the cookie
// exists and to learn our userId (used as socket handshake auth).

export interface Me {
  userId: string;
  username: string;
}

const USERNAME_KEY = 'muw:username';

// SERVER_URL is the absolute origin of the API server. Set at build time via
// VITE_SERVER_URL — required when the frontend lives on a different host
// than the backend (Cloudflare Pages deploy). Empty string means same-origin
// (local dev with Vite proxy, or the bundled nginx deploy on disinteg).
export const SERVER_URL: string = (import.meta.env.VITE_SERVER_URL as string | undefined) ?? '';

function api(path: string): string {
  return SERVER_URL ? `${SERVER_URL.replace(/\/$/, '')}${path}` : path;
}

export function getUsername(): string {
  return localStorage.getItem(USERNAME_KEY) ?? '';
}

export function setUsername(name: string): void {
  localStorage.setItem(USERNAME_KEY, name.trim().slice(0, 24));
}

// Fails fast: a down API behind Cloudflare answers 530 without CORS
// headers, which the browser reports as a network TypeError; a dead origin
// can also just hang, so we cap the wait.
export async function fetchMe(timeoutMs = 8000): Promise<Me> {
  const ctrl = new AbortController();
  const t = setTimeout(() => { ctrl.abort(); }, timeoutMs);
  let res: Response;
  try {
    res = await fetch(api('/api/me'), { credentials: 'include', signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
  if (!res.ok) throw new Error('session fetch failed');
  const data = await res.json() as { userId: string };
  return { userId: data.userId, username: getUsername() || 'Guest' };
}
