/**
 * global-setup.ts
 *
 * Runs once before the entire test suite.
 * Writes pre-built Playwright storage-state files so individual tests can
 * start already authenticated without going through the login UI or needing
 * a live Elichika backend server.
 *
 * Saved files:
 *   tests/auth/user.storageState.json
 *   tests/auth/admin.storageState.json
 */

import fs   from 'fs';
import path from 'path';
import type { FullConfig } from '@playwright/test';

export const USER_STORAGE  = path.join('tests', 'auth', 'user.storageState.json');
export const ADMIN_STORAGE = path.join('tests', 'auth', 'admin.storageState.json');

// ── Auth shapes (must match Login.tsx / auth.ts) ──────────────────────────────

const FAKE_USER_AUTH = {
    sessionKey: 'fake-session-key-for-testing',
    stayLoggedIn: true,
    user: {
        user_id: 1,
        name: 'Test User',
        nickname: 'Tester',
        message: 'Test account',
        rank: 100,
        exp: 500_000,
        last_login_at: Math.floor(Date.now() / 1000),
        image_asset_path: '',
    },
};

const FAKE_ADMIN_AUTH = {
    sessionKey: 'fake-session-key-for-testing',
    stayLoggedIn: true,
    // no `user` field for admin
};

// ── Storage-state builder ────────────────────────────────────────────────────

function makeStorageState(
    origin: string,
    entries: Record<string, unknown>,
): object {
    return {
        cookies: [],
        origins: [
            {
                origin,
                localStorage: Object.entries(entries).map(([name, value]) => ({
                    name,
                    value: JSON.stringify(value),
                })),
            },
        ],
    };
}

// ── Global setup ─────────────────────────────────────────────────────────────

export default async function globalSetup(config: FullConfig): Promise<void> {
    const baseURL = config.projects[0].use.baseURL ?? 'http://localhost:5173';
    const origin  = new URL(baseURL).origin;

    // Ensure the auth directory exists
    fs.mkdirSync(path.dirname(USER_STORAGE),  { recursive: true });
    fs.mkdirSync(path.dirname(ADMIN_STORAGE), { recursive: true });

    fs.writeFileSync(
        USER_STORAGE,
        JSON.stringify(
            makeStorageState(origin, { webui_user_auth: FAKE_USER_AUTH }),
            null,
            2,
        ),
    );

    fs.writeFileSync(
        ADMIN_STORAGE,
        JSON.stringify(
            makeStorageState(origin, { webui_admin_auth: FAKE_ADMIN_AUTH }),
            null,
            2,
        ),
    );
}
