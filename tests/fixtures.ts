/**
 * fixtures.ts
 *
 * Exports an extended `test` with two pre-authenticated page fixtures:
 *
 *   userPage   – opens to /user already logged in as the first user account
 *   adminPage  – opens to /admin already logged in as admin
 *
 * All /webui/** requests are served by the Vite mock-API middleware (active
 * in --mode test), so no per-fixture route overrides are needed.
 *
 * Usage in spec files:
 *
 *   import { test, expect } from '../fixtures';
 *
 *   test('something on user page', async ({ userPage }) => {
 *       await expect(userPage.getByText('Resources')).toBeVisible();
 *   });
 */

import { test as base, expect, type Page } from '@playwright/test';
import { USER_STORAGE, ADMIN_STORAGE } from './global-setup';

interface AuthFixtures {
    userPage:  Page;
    adminPage: Page;
}

export const test = base.extend<AuthFixtures>({
    userPage: async ({ browser }, use) => {
        const ctx  = await browser.newContext({ storageState: USER_STORAGE });
        const page = await ctx.newPage();
        await page.goto('/user');
        await use(page);
        await ctx.close();
    },

    adminPage: async ({ browser }, use) => {
        const ctx  = await browser.newContext({ storageState: ADMIN_STORAGE });
        const page = await ctx.newPage();
        await page.goto('/admin');
        await use(page);
        await ctx.close();
    },
});

export { expect };
