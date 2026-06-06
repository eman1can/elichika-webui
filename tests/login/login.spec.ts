/**
 * login.spec.ts
 *
 * Tests for the login page (/login).
 * These tests use a bare, unauthenticated page — no auth fixtures.
 *
 * API calls go to the same Vite dev server (VITE_ELICHIKA_SERVER_URL is empty
 * in .env.test) and are handled by the mock-API middleware in vite.config.ts.
 * Per-test route overrides use page.route() which intercepts same-origin
 * requests before they reach the middleware.
 */

import { test, expect, type Page } from '@playwright/test';

// ── Helpers ───────────────────────────────────────────────────────────────────

const FAKE_ACCOUNTS = [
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
];

/** Wait until the User account dropdown is enabled (accounts have loaded). */
async function waitForAccountsLoaded(page: Page) {
    await page.waitForFunction(() => {
        const el = document.querySelector('[aria-labelledby="user-id-label"]');
        return el && !el.hasAttribute('aria-disabled');
    }, { timeout: 10_000 });
}

// ── Tests ─────────────────────────────────────────────────────────────────────

test.describe('Login page', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/login');
    });

    // ── Rendering ─────────────────────────────────────────────────────────────

    test('renders the title', async ({ page }) => {
        await expect(page.getByRole('heading', { name: 'Elichika WebUI' })).toBeVisible();
    });

    test('renders the mode toggle with all three modes', async ({ page }) => {
        const group = page.getByRole('group');
        await expect(group.getByText('User',      { exact: true })).toBeVisible();
        await expect(group.getByText('Admin',     { exact: true })).toBeVisible();
        await expect(group.getByText('Developer', { exact: true })).toBeVisible();
    });

    test('starts on User mode by default', async ({ page }) => {
        const userBtn = page.getByRole('group').getByText('User', { exact: true });
        await expect(userBtn).toHaveAttribute('aria-pressed', 'true');
    });

    test('shows the account dropdown in User mode', async ({ page }) => {
        await expect(page.getByLabel('User', { exact: true })).toBeVisible();
    });

    test('shows a password field in User mode', async ({ page }) => {
        await expect(page.getByLabel('Password', { exact: false })).toBeVisible();
    });

    test('shows the "Save login info" checkbox', async ({ page }) => {
        await expect(page.getByLabel('Save login info')).toBeVisible();
    });

    test('renders the Login button', async ({ page }) => {
        await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    });

    // ── Mode switching ────────────────────────────────────────────────────────

    test('switches to Admin mode when clicked', async ({ page }) => {
        await page.getByRole('group').getByText('Admin', { exact: true }).click();

        const adminBtn = page.getByRole('group').getByText('Admin', { exact: true });
        await expect(adminBtn).toHaveAttribute('aria-pressed', 'true');

        await expect(page.getByLabel('User', { exact: true })).not.toBeVisible();
        await expect(page.getByLabel('Admin Password', { exact: false })).toBeVisible();
    });

    test('clears the password when switching modes', async ({ page }) => {
        await page.getByLabel('Password', { exact: false }).fill('somepassword');
        await page.getByRole('group').getByText('Admin', { exact: true }).click();
        await expect(page.getByLabel('Admin Password', { exact: false })).toHaveValue('');
    });

    // ── Account dropdown ──────────────────────────────────────────────────────

    test('account dropdown is disabled while loading', async ({ page }) => {
        // Override accounts with a delayed response so we can assert the
        // disabled state before accounts finish loading.
        await page.route('**/webui/accounts*', async route => {
            await new Promise<void>(r => setTimeout(r, 1_000));
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify(FAKE_ACCOUNTS),
            });
        });
        await page.goto('/login');

        const select = page.getByLabel('User', { exact: true });
        await expect(select).toHaveAttribute('aria-disabled', 'true');
    });

    test('account dropdown populates with at least one account', async ({ page }) => {
        await waitForAccountsLoaded(page);
        const select = page.getByLabel('User', { exact: true });
        await expect(select).toBeEnabled();
        await select.click();
        await expect(page.getByRole('option').first()).toBeVisible();
    });

    // ── Auth flow ─────────────────────────────────────────────────────────────

    test('shows an error alert on wrong password', async ({ page }) => {
        // Override the login endpoint to return an error regardless of credentials
        await page.route('**/webui/login*', route => {
            if (route.request().method() === 'POST') {
                return route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({ error: 'Invalid credentials' }),
                });
            }
            return route.continue();
        });
        await page.goto('/login');

        await waitForAccountsLoaded(page);
        await page.getByLabel('Password', { exact: false }).fill('definitelywrongpassword12345');
        await page.getByRole('button', { name: 'Login' }).click();

        await expect(page.getByRole('alert')).toBeVisible({ timeout: 10_000 });
    });

    test('successful user login redirects to /user', async ({ page }) => {
        await waitForAccountsLoaded(page);
        await page.getByRole('button', { name: 'Login' }).click();
        await page.waitForURL('**/user', { timeout: 15_000 });
        expect(page.url()).toContain('/user');
    });

    test('successful admin login redirects to /admin', async ({ page }) => {
        await page.getByRole('group').getByText('Admin', { exact: true }).click();
        await page.getByRole('button', { name: 'Login' }).click();
        await page.waitForURL('**/admin', { timeout: 15_000 });
        expect(page.url()).toContain('/admin');
    });

    // ── Auth redirect guard ───────────────────────────────────────────────────

    test('unauthenticated visit to /user redirects to /login', async ({ page }) => {
        await page.evaluate(() => {
            localStorage.removeItem('webui_user_auth');
            localStorage.removeItem('webui_admin_auth');
            localStorage.removeItem('webui_developer_auth');
        });

        await page.goto('/user');
        await page.waitForURL('**/login', { timeout: 5_000 });
        expect(page.url()).toContain('/login');
    });

    // ── Keyboard interaction ──────────────────────────────────────────────────

    test('pressing Enter in the password field submits the form', async ({ page }) => {
        await waitForAccountsLoaded(page);
        await page.getByLabel('Password', { exact: false }).press('Enter');
        await page.waitForURL('**/user', { timeout: 15_000 });
        expect(page.url()).toContain('/user');
    });
});
