import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';

// ── Stub fetch and env before the module is imported ──────────────────────────
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);
vi.stubEnv('VITE_ELICHIKA_SERVER_URL', 'http://localhost:8080');

import { checkMe, useAuth } from '../auth';

// ── Helpers ───────────────────────────────────────────────────────────────────

function okResponse(body: object) {
    return Promise.resolve({ok: true, json: () => Promise.resolve(body)} as Response);
}

// ── checkMe ──────────────────────────────────────────────────────────────────

describe('checkMe', () => {
    beforeEach(() => mockFetch.mockReset());

    it('returns authenticated:false when the server returns not-ok', async () => {
        mockFetch.mockResolvedValueOnce({ok: false} as Response);
        expect((await checkMe()).authenticated).toBe(false);
    });

    it('returns authenticated:false when fetch throws (server offline)', async () => {
        mockFetch.mockRejectedValueOnce(new Error('Network error'));
        expect((await checkMe()).authenticated).toBe(false);
    });

    it('returns the parsed body when the server responds ok', async () => {
        mockFetch.mockResolvedValueOnce(okResponse({authenticated: true, admin: true, developer: false}));
        expect(await checkMe()).toMatchObject({authenticated: true, admin: true});
    });
});

// ── useAuth ───────────────────────────────────────────────────────────────────

describe('useAuth', () => {
    beforeEach(() => mockFetch.mockReset());

    it('starts in a loading state before the first /me call resolves', async () => {
        // Use a controllable promise so we can check state before resolution
        // then resolve cleanly so act() / cleanup doesn't hang.
        let resolve!: (r: Response) => void;
        mockFetch.mockReturnValue(
            new Promise<Response>(res => { resolve = res; }),
        );
        const {result} = renderHook(() => useAuth());
        // The very first render — effects haven't resolved yet
        expect(result.current.loading).toBe(true);
        expect(result.current.authenticated).toBe(false);
        // Resolve the pending fetch so cleanup can finish without hanging
        resolve({ok: true, json: async () => ({authenticated: false, admin: false, developer: false})} as Response);
        await act(async () => {});
    });

    it('resolves to authenticated:true for a user session', async () => {
        mockFetch.mockResolvedValue(okResponse({authenticated: true, admin: false, developer: false}));
        const {result} = renderHook(() => useAuth());
        // Flush all pending effects and promise microtasks
        await act(async () => {});
        expect(result.current.loading).toBe(false);
        expect(result.current.authenticated).toBe(true);
        expect(result.current.admin).toBe(false);
    });

    it('resolves to admin:true for an admin session', async () => {
        mockFetch.mockResolvedValue(okResponse({authenticated: true, admin: true, developer: false}));
        const {result} = renderHook(() => useAuth());
        await act(async () => {});
        expect(result.current.admin).toBe(true);
    });

    it('sets online:false and authenticated:false when the server is unreachable', async () => {
        // Use a non-ok response (no rejected promise) so Vitest doesn't treat
        // any floating rejection as an unhandled error for this test.
        mockFetch.mockResolvedValue({ok: false, status: 503, json: async () => null} as unknown as Response);
        const {result} = renderHook(() => useAuth());
        await act(async () => {});
        expect(result.current.authenticated).toBe(false);
        expect(result.current.online).toBe(false);
    });

    it('re-polls after the 30-second interval', async () => {
        vi.useFakeTimers();
        try {
            mockFetch
                .mockResolvedValueOnce(okResponse({authenticated: false, admin: false, developer: false}))
                .mockResolvedValueOnce(okResponse({authenticated: true,  admin: false, developer: false}));

            const {result} = renderHook(() => useAuth());
            await act(async () => {});
            expect(result.current.authenticated).toBe(false);

            // Trigger the 30-second interval and flush the resulting fetch
            await act(async () => { vi.advanceTimersByTime(30_000); });
            await act(async () => {});
            expect(result.current.authenticated).toBe(true);
        } finally {
            vi.useRealTimers();
        }
    });
});
