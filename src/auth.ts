import {LS_ADMIN_KEY, LS_USER_KEY,LS_DEVELOPER_KEY} from "./pages/Login.tsx";

interface AccountInfo {
    user_id: number;
    last_login_at: number;
    name: { dot_under_text: string };
    nickname: { dot_under_text: string };
    message: { dot_under_text: string };
    rank: number;
    exp: number;
    recommend_card_master_id: number;
}

interface AuthInfo {
    sessionKey: string;
    user?: AccountInfo;
    stayLoggedIn: boolean;
}

function loadStoredAuth(): { user?: AuthInfo; admin?: AuthInfo, developer?: AuthInfo } {
    const result: { user?: AuthInfo; admin?: AuthInfo, developer?: AuthInfo } = {};
    try {
        const u = localStorage.getItem(LS_USER_KEY);
        if (u) {
            result.user = JSON.parse(u) as AuthInfo;
            if (!result.user.stayLoggedIn) {
                localStorage.removeItem(LS_USER_KEY);
            }
        }

        const a = localStorage.getItem(LS_ADMIN_KEY);
        if (a) {
            result.admin = JSON.parse(a) as AuthInfo;
            if (!result.admin.stayLoggedIn) {
                localStorage.removeItem(LS_ADMIN_KEY);
            }
        }

        const d = localStorage.getItem(LS_DEVELOPER_KEY);
        if (d) {
            result.developer = JSON.parse(d) as AuthInfo;
            if (!result.developer.stayLoggedIn) {
                localStorage.removeItem(LS_DEVELOPER_KEY);
            }
        }
    } catch { /* ignore malformed entries */
    }

    return result;
}

export type { AuthInfo, AccountInfo };
export { loadStoredAuth };