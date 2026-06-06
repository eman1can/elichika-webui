export const BASE = import.meta.env.VITE_ELICHIKA_SERVER_URL ?? '';

export function imageUrl(assetPath: string) {
    return `${BASE}/webui/image?image_asset_path=${encodeURIComponent(assetPath)}`;
}

/**
 * GET a JSON endpoint under /webui/user/*, injecting ?u=.
 * Auth is carried by the session cookie.
 */
export async function authFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
    const qs = new URLSearchParams(params);
    const res = await fetch(`${BASE}${path}?${qs}`, {credentials: 'include'});
    if (!res.ok) throw new Error(`Server error ${res.status}`);
    return res.json() as Promise<T>;
}

/**
 * POST to a builder endpoint. Auth is sent via session cookie + ?u= query param.
 */
export async function callBuilder(endpoint: string, body: object = {}, params: Record<string, string> = {}): Promise<string> {
    const qs = new URLSearchParams(params);
    const url = Object.keys(params).length > 0 ? `${BASE}${endpoint}?${qs}` : `${BASE}${endpoint}`;
    const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: {'Content-Type': 'application/json'},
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
