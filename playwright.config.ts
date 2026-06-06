import { defineConfig, devices } from '@playwright/test';

const DEV_SERVER_URL = 'http://localhost:5173';

export default defineConfig({
    testDir: './tests',
    // Run all tests in parallel within a file; files run sequentially by default
    fullyParallel: true,
    // Fail the build on CI if test.only() was left in source
    forbidOnly: !!process.env.CI,
    // No retries locally; 2 on CI to account for timing flakiness
    retries: process.env.CI ? 2 : 0,
    // Limit parallelism on CI to avoid overloading the elichika backend
    workers: process.env.CI ? 1 : undefined,
    reporter: process.env.CI ? 'list' : 'html',

    // Global setup runs once before all tests: logs in and saves auth storage state
    globalSetup: './tests/global-setup',

    use: {
        baseURL: DEV_SERVER_URL,
        // Persist traces on first retry to help debug CI failures
        trace: 'on-first-retry',
        // Sensible timeout for API-backed UI interactions
        actionTimeout: 10_000,
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],

    // Start the Vite dev server automatically before running tests.
    // reuseExistingServer: true means the suite works whether or not
    // you already have `npm run start` running in another terminal.
    // Start the Vite dev server in test mode (loads .env.test, activates mock-API
    // middleware so all /webui/** requests are served locally without a backend).
    webServer: {
        command: 'npx vite --mode test',
        url: DEV_SERVER_URL,
        reuseExistingServer: false,
        timeout: 30_000,
    },
});
