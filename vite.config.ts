/// <reference types="vitest" />
import { defineConfig, loadEnv } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import type { Plugin, Connect } from 'vite'
import type { IncomingMessage, ServerResponse } from 'http'

// ── Mock-API Vite plugin (used in --mode test only) ───────────────────────────

const FAKE_ACCOUNTS = JSON.stringify([
    {
        user_id: 1,
        name: 'Test User',
        nickname: 'Tester',
        rank: 100,
        exp: 500_000,
        message: 'Test account',
        last_login_at: Math.floor(Date.now() / 1000),
        image_asset_path: '',
    },
]);

const DEFAULT_USER_INFO = JSON.stringify({
    money: 0,
    experience: 0,
    user_experience: 0,
    lp: 0,
    ap: 0,
    sns_coin: 0,
    subscription_coin: 0,
    login_days: 0,
    story_finished: false,
});

function readBody(req: IncomingMessage): Promise<string> {
    return new Promise(resolve => {
        let body = '';
        req.on('data', (chunk: Buffer) => { body += chunk.toString(); });
        req.on('end', () => resolve(body));
    });
}

function mockApiPlugin(): Plugin {
    return {
        name: 'mock-api',
        configureServer(server) {
            const json = (res: ServerResponse, body: string) => {
                res.setHeader('Content-Type', 'application/json');
                res.end(body);
            };

            const handler: Connect.NextHandleFunction = async (req, res, next) => {
                const url    = new URL(req.url ?? '/', 'http://localhost');
                const path   = url.pathname;
                const method = (req.method ?? 'GET').toUpperCase();

                // Only handle /webui/** — let everything else through unchanged
                if (!path.startsWith('/webui/')) {
                    next();
                    return;
                }

                if (path === '/webui/accounts') {
                    json(res, FAKE_ACCOUNTS);
                    return;
                }

                if (path === '/webui/user/info') {
                    json(res, DEFAULT_USER_INFO);
                    return;
                }

                // Login: empty password → success; any password → error
                if (path === '/webui/login' && method === 'POST') {
                    const body = await readBody(req);
                    const passwordMatch = body.match(/name="password"\r?\n\r?\n([^\r\n-]*)/);
                    const password = passwordMatch ? passwordMatch[1].trim() : '';
                    json(res, password !== ''
                        ? JSON.stringify({ error: 'Invalid credentials' })
                        : JSON.stringify({ response: 'fake-session-key-for-testing' }),
                    );
                    return;
                }

                // All other /webui/** routes return an empty array
                json(res, '[]');
            };

            server.middlewares.use(handler);
        },
    };
}

// ── Vite config ───────────────────────────────────────────────────────────────

export default defineConfig(({ mode }) => {
    const env    = loadEnv(mode, process.cwd(), '');
    const isTest = mode === 'test';

    return {
        define: {
            __APP_ENV__: JSON.stringify(env.APP_ENV),
        },
        plugins: [
            react(),
            babel({ presets: [reactCompilerPreset()] }),
            ...(isTest ? [mockApiPlugin()] : []),
        ],
        test: {
            environment: 'jsdom',
            globals: true,
            setupFiles: ['./src/__tests__/setup.ts'],
            include: ['src/__tests__/**/*.test.{ts,tsx}'],
            coverage: {
                provider: 'v8',
                include: ['src/**/*.{ts,tsx}'],
                exclude: [
                    'src/__tests__/**',
                    'src/main.tsx',       // entry point, no logic to test
                ],
                reporter: ['text', 'html', 'lcov'],
                reportsDirectory: 'coverage',
            },
        },
    };
});
