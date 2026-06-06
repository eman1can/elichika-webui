import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock import.meta.env before the module is imported
vi.stubEnv('VITE_ELICHIKA_SERVER_URL', '');

// Mock the builderApi so the store doesn't make real network calls
vi.mock('../components/accountBuilder/builderApi', () => ({
    authFetch: vi.fn().mockRejectedValue(new Error('Not logged in')),
    callBuilder: vi.fn().mockRejectedValue(new Error('Not logged in')),
    getAuth: vi.fn().mockReturnValue(null),
    BASE: '',
}));

import { useBuilderStore } from '../components/accountBuilder/store';

function freshState() {
    // Reset the store to its initial values between tests
    useBuilderStore.setState({
        modal: null,
        toast: { open: false, message: '', severity: 'success' },
    });
}

describe('BuilderStore – UI actions', () => {
    beforeEach(freshState);

    // ── openModal ─────────────────────────────────────────────────────────────

    it('openModal sets modal config', () => {
        const cfg = {
            kind: 'amount' as const,
            title: 'Add Money',
            description: 'Test',
            endpoint: '/webui/user/add_money',
            amountKey: 'money',
            min: 1,
            max: 1_000_000_000,
        };
        useBuilderStore.getState().openModal(cfg);
        expect(useBuilderStore.getState().modal).toEqual(cfg);
    });

    it('openModal replaces any existing modal', () => {
        const first = { kind: 'confirm' as const, title: 'A', description: 'a', endpoint: '/a', requiresCheck: false };
        const second = { kind: 'confirm' as const, title: 'B', description: 'b', endpoint: '/b', requiresCheck: true };
        useBuilderStore.getState().openModal(first);
        useBuilderStore.getState().openModal(second);
        expect(useBuilderStore.getState().modal?.title).toBe('B');
    });

    // ── closeModal ────────────────────────────────────────────────────────────

    it('closeModal clears the modal', () => {
        useBuilderStore.getState().openModal({ kind: 'confirm' as const, title: 'T', description: 'D', endpoint: '/e' });
        useBuilderStore.getState().closeModal(true);
        expect(useBuilderStore.getState().modal).toBeNull();
    });

    it('closeModal(false) shows a success toast', () => {
        useBuilderStore.getState().openModal({ kind: 'confirm' as const, title: 'T', description: 'D', endpoint: '/e' });
        useBuilderStore.getState().closeModal(false);
        const toast = useBuilderStore.getState().toast;
        expect(toast.open).toBe(true);
        expect(toast.severity).toBe('success');
        expect(toast.message).toBe('Done!');
    });

    it('closeModal(true) does not show a toast', () => {
        useBuilderStore.getState().openModal({ kind: 'confirm' as const, title: 'T', description: 'D', endpoint: '/e' });
        useBuilderStore.getState().closeModal(true);
        expect(useBuilderStore.getState().toast.open).toBe(false);
    });

    // ── showToast / hideToast ────────────────────────────────────────────────

    it('showToast opens a toast with the given message and severity', () => {
        useBuilderStore.getState().showToast('Something went wrong', 'error');
        const toast = useBuilderStore.getState().toast;
        expect(toast.open).toBe(true);
        expect(toast.message).toBe('Something went wrong');
        expect(toast.severity).toBe('error');
    });

    it('showToast defaults severity to success', () => {
        useBuilderStore.getState().showToast('All good');
        expect(useBuilderStore.getState().toast.severity).toBe('success');
    });

    it('hideToast sets open to false without clearing message', () => {
        useBuilderStore.getState().showToast('Hello');
        useBuilderStore.getState().hideToast();
        const toast = useBuilderStore.getState().toast;
        expect(toast.open).toBe(false);
        expect(toast.message).toBe('Hello');
    });
});

describe('BuilderStore – initial data state', () => {
    it('all data entries start with empty arrays / null and loading false', () => {
        const state = useBuilderStore.getState();
        expect(state.cards).toEqual({ data: [], loading: false, error: null });
        expect(state.suits).toEqual({ data: [], loading: false, error: null });
        expect(state.members).toEqual({ data: [], loading: false, error: null });
        expect(state.voices).toEqual({ data: [], loading: false, error: null });
        expect(state.main_story_chapters).toEqual({ data: [], loading: false, error: null });
        expect(state.member_story_chapters).toEqual({ data: [], loading: false, error: null });
        expect(state.event_story_chapters).toEqual({ data: [], loading: false, error: null });
        expect(state.userInfo).toEqual({ data: null, loading: false, error: null });
        expect(state.backgrounds).toEqual({ data: [], loading: false, error: null });
    });
});
