/**
 * user-layout.spec.ts
 *
 * End-to-end tests for the /user page: title bar, tab navigation, and
 * Account Builder panel content.  All tests use the pre-authenticated
 * `userPage` fixture so no login flow is required.
 */

import { test, expect } from '../fixtures';

test.describe('User page – layout', () => {

    // ── Title bar ─────────────────────────────────────────────────────────────

    test('renders the app title bar', async ({ userPage }) => {
        await expect(userPage.getByText(/Elichika WebUI/i)).toBeVisible();
    });

    test('renders the Logout button in the title bar', async ({ userPage }) => {
        await expect(userPage.getByRole('button', { name: /Logout/i })).toBeVisible();
    });

    test('title bar shows "User Mode"', async ({ userPage }) => {
        await expect(userPage.getByText(/User Mode/i)).toBeVisible();
    });

    // ── Tab navigation ────────────────────────────────────────────────────────

    test('renders the Account Builder tab', async ({ userPage }) => {
        await expect(userPage.getByRole('tab', { name: /Account Builder/i })).toBeVisible();
    });

    test('Account Builder tab is selected by default', async ({ userPage }) => {
        const tab = userPage.getByRole('tab', { name: /Account Builder/i });
        await expect(tab).toHaveAttribute('aria-selected', 'true');
    });

    test('renders Resource Helper tab', async ({ userPage }) => {
        await expect(userPage.getByRole('tab', { name: /Resource Helper/i })).toBeVisible();
    });

    test('clicking Resource Helper tab shows its content', async ({ userPage }) => {
        await userPage.getByRole('tab', { name: /Resource Helper/i }).click();
        await expect(userPage.getByText(/Quickly add common resources/i)).toBeVisible();
    });

    test('clicking Add Present tab shows its content', async ({ userPage }) => {
        await userPage.getByRole('tab', { name: /Add Present/i }).click();
        await expect(userPage.getByText(/advanced.*present box/i)).toBeVisible();
    });

    // ── Logout navigation ────────────────────────────────────────────────────

    test('clicking Logout redirects to /login', async ({ userPage }) => {
        await userPage.getByRole('button', { name: /Logout/i }).click();
        await userPage.waitForURL('**/login', { timeout: 5_000 });
        expect(userPage.url()).toContain('/login');
    });
});

test.describe('Account Builder panel', () => {

    // ── Info text ────────────────────────────────────────────────────────────

    test('renders the informational note', async ({ userPage }) => {
        await expect(
            userPage.getByText(/Account modifications might not be immediately reflected/i),
        ).toBeVisible();
    });

    // ── Section headings ─────────────────────────────────────────────────────

    test('renders Resources section', async ({ userPage }) => {
        await expect(userPage.getByText('Resources')).toBeVisible();
    });

    test('renders Cards & Costumes section', async ({ userPage }) => {
        await expect(userPage.getByText('Cards & Costumes')).toBeVisible();
    });

    test('renders Bond & Stories section', async ({ userPage }) => {
        await expect(userPage.getByText('Bond & Stories')).toBeVisible();
    });

    test('renders Achievements section', async ({ userPage }) => {
        await expect(userPage.getByText('Achievements')).toBeVisible();
    });

    test('renders Unlockables section', async ({ userPage }) => {
        await expect(userPage.getByText('Unlockables')).toBeVisible();
    });

    // ── Key action buttons ────────────────────────────────────────────────────

    test('renders Add Money button', async ({ userPage }) => {
        await expect(userPage.getByRole('button', { name: /Add Money/i }).first()).toBeVisible();
    });

    test('renders Add Star Gems button', async ({ userPage }) => {
        await expect(userPage.getByRole('button', { name: /Add Star Gems/i }).first()).toBeVisible();
    });

    test('renders Add Cards button', async ({ userPage }) => {
        await expect(userPage.getByRole('button', { name: /Add Cards/i }).first()).toBeVisible();
    });

    test('renders Add Bond Points button', async ({ userPage }) => {
        await expect(userPage.getByRole('button', { name: /Add Bond Points/i }).first()).toBeVisible();
    });

    test('renders Clear All Missions button', async ({ userPage }) => {
        await expect(userPage.getByRole('button', { name: /Clear All Missions/i }).first()).toBeVisible();
    });

    test('renders Voice Lines button', async ({ userPage }) => {
        await expect(userPage.getByRole('button', { name: /Voice Lines/i }).first()).toBeVisible();
    });

    // ── Modal interaction: amount modal ───────────────────────────────────────

    test('clicking Add LP opens the Add LP modal', async ({ userPage }) => {
        await userPage.getByRole('button', { name: /^Add LP$/i }).first().click();
        await expect(userPage.getByRole('dialog')).toBeVisible({ timeout: 5_000 });
        await expect(userPage.getByRole('dialog').getByText(/Add LP/i)).toBeVisible();
    });

    test('closing the amount modal via Cancel hides it', async ({ userPage }) => {
        await userPage.getByRole('button', { name: /^Add LP$/i }).first().click();
        await userPage.getByRole('dialog').waitFor({ state: 'visible' });
        await userPage.getByRole('button', { name: /Cancel/i }).click();
        await expect(userPage.getByRole('dialog')).not.toBeVisible({ timeout: 3_000 });
    });

    // ── Modal interaction: confirm modal ──────────────────────────────────────

    test('clicking Clear All Missions opens a confirm modal', async ({ userPage }) => {
        await userPage.getByRole('button', { name: /Clear All Missions/i }).first().click();
        await expect(userPage.getByRole('dialog')).toBeVisible({ timeout: 5_000 });
        await expect(userPage.getByRole('dialog').getByText(/Clear All Missions/i)).toBeVisible();
    });
});
