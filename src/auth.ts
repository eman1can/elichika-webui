import {useEffect, useState} from "react";

const BASE = import.meta.env.VITE_ELICHIKA_SERVER_URL ?? '';

export interface AccountInfo {
    user_id: number;
    last_login_at: number;
    image_asset_path: string;
    name: string;
    nickname: string;
    message: string;
    rank: number;
    exp: number;
}

export interface AuthResponse {
    authenticated: boolean;
    admin: boolean;
    developer: boolean;
    user?: AccountInfo;
}

export async function checkMe(): Promise<AuthResponse> {
    try {
        const res = await fetch(`${BASE}/webui/me`, {credentials: 'include'});
        if (!res.ok) return {authenticated: false, admin: false, developer: false};
        return res.json() as Promise<AuthResponse>;
    } catch {
        return {authenticated: false, admin: false, developer: false};
    }
}

export function useAuth(): AuthResponse & { online: boolean, loading: boolean, logout: () => void } {
    const [loading, setLoading] = useState(true);
    const [auth, setAuth] = useState<AuthResponse & { online: boolean }>({authenticated: false, admin: false, developer: false, online: false});

    const logout = () => {
        fetch(`${BASE}/webui/logout`, {method: 'POST', credentials: 'include'})
            .then(() => setAuth({authenticated: false, admin: false, developer: false, online: true}))
            .catch(() => setAuth({authenticated: false, admin: false, developer: false, online: false}))
    }

    useEffect(() => {
        const poll = async () => {
            try {
                const r = await fetch(`${import.meta.env.VITE_ELICHIKA_SERVER_URL}/webui/me`, {credentials: 'include'});
                if (!r.ok) throw new Error(`Server responded ${r.status}`);
                const me = await r.json();
                setAuth({...me, online: true});
            } catch {
                console.log('Failed to fetch auth status, retrying in 5 seconds...');
                setAuth({authenticated: false, admin: false, developer: false, online: false});
            } finally {
                setLoading(false);
            }
        };

        poll().then(() => {}); // initial check immediately
        const timer = setInterval(poll, 30 * 1000);
        return () => clearInterval(timer);
    }, []);

    return { ...auth, logout, loading };
}