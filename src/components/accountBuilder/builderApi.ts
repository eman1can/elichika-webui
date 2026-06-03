import { LS_USER_KEY } from '../../pages/Login';
import type { AuthInfo } from '../../auth';

export const BASE = import.meta.env.VITE_ELICHIKA_SERVER_URL ?? '';

// ── Auth ──────────────────────────────────────────────────────────────────────

export interface AuthCreds {
    userId: number;
    sessionKey: string;
}

export function getAuth(): AuthCreds | null {
    try {
        const raw = localStorage.getItem(LS_USER_KEY);
        if (!raw) return null;
        const info: AuthInfo = JSON.parse(raw);
        if (!info.user) return null;
        return { userId: info.user.user_id, sessionKey: info.sessionKey };
    } catch {
        return null;
    }
}

// ── Authed fetch helpers ───────────────────────────────────────────────────────

/**
 * GET a JSON endpoint under /webui/user/*, injecting ?u= and X-Session-Key.
 */
export async function authFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    const auth = getAuth();
    if (!auth) throw new Error('Not logged in');

    const qs = new URLSearchParams({ u: String(auth.userId), ...params });
    const res = await fetch(`${BASE}${path}?${qs}`, {
        headers: { 'X-Session-Key': auth.sessionKey },
    });
    if (!res.ok) throw new Error(`Server error ${res.status}`);
    return res.json() as Promise<T>;
}

/**
 * POST to a builder endpoint. Auth is sent via ?u= query param and X-Session-Key header.
 * Action-specific fields go in the FormData body only.
 */
export async function callBuilder(endpoint: string, body: object = {}): Promise<string> {
    const auth = getAuth();
    if (!auth) throw new Error('Not logged in');

    const qs = new URLSearchParams({ u: String(auth.userId) });

    const res = await fetch(`${BASE}${endpoint}?${qs}`, {
        method: 'POST',
        headers: {
            'X-Session-Key': auth.sessionKey,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
    });

    if (!res.ok) throw new Error(`Server error ${res.status}`);
    const data = await res.text();
    if (data.trim().length > 0) {
        const info: { response?: string; error?: string } = JSON.parse(data);
        if (info.error) throw new Error(info.error);
        return info.response ?? '';
    }
    return '';
}
