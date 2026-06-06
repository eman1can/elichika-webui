import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

// Mock the store so we don't need a real backend
vi.mock('../components/accountBuilder/store', () => {
    const openModal = vi.fn();
    const hideToast = vi.fn();
    const fetchAll  = vi.fn();

    const state = {
        modal: null,
        toast: { open: false, message: '', severity: 'success' as const },
        userInfo: { data: null, loading: false, error: null },
        openModal,
        hideToast,
        fetchAll,
        getState: () => state,
    };

    const useBuilderStore = Object.assign(
        (selector: (s: typeof state) => unknown) => selector(state),
        { getState: () => state },
    );

    const noop = () => ({ data: [], loading: false, error: null });

    return {
        useBuilderStore,
        selectModal:       (s: typeof state) => s.modal,
        selectToast:       (s: typeof state) => s.toast,
        selectUserInfo:    (s: typeof state) => s.userInfo,
        selectCards:       noop,
        selectSuits:       noop,
        selectMembers:     noop,
        selectVoices:      noop,
        selectBackgrounds: noop,
    };
});

import AccountBuilderPanel from '../components/accountBuilder/AccountBuilderPanel';

const theme = createTheme();

function renderPanel() {
    return render(
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <AccountBuilderPanel />
        </ThemeProvider>,
    );
}

describe('AccountBuilderPanel', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders the informational text', () => {
        renderPanel();
        expect(screen.getByText(/Account modifications might not be immediately reflected/i)).toBeInTheDocument();
    });

    // ── Section headings ──────────────────────────────────────────────────────

    it('renders the Resources section', () => {
        renderPanel();
        expect(screen.getByText('Resources')).toBeInTheDocument();
    });

    it('renders the Cards & Costumes section', () => {
        renderPanel();
        expect(screen.getByText('Cards & Costumes')).toBeInTheDocument();
    });

    it('renders the Bond & Stories section', () => {
        renderPanel();
        expect(screen.getByText('Bond & Stories')).toBeInTheDocument();
    });

    it('renders the Achievements section', () => {
        renderPanel();
        expect(screen.getByText('Achievements')).toBeInTheDocument();
    });

    it('renders the Unlockables section', () => {
        renderPanel();
        expect(screen.getByText('Unlockables')).toBeInTheDocument();
    });

    // ── Action buttons – Resources ────────────────────────────────────────────

    it('renders Add Money button', () => {
        renderPanel();
        expect(screen.getAllByText('Add Money').length).toBeGreaterThan(0);
    });

    it('renders Add Star Gems button', () => {
        renderPanel();
        expect(screen.getAllByText('Add Star Gems').length).toBeGreaterThan(0);
    });

    it('renders Add LP button', () => {
        renderPanel();
        expect(screen.getAllByText('Add LP').length).toBeGreaterThan(0);
    });

    // ── Action buttons – Cards & Costumes ─────────────────────────────────────

    it('renders Add Cards button', () => {
        renderPanel();
        expect(screen.getAllByText('Add Cards').length).toBeGreaterThan(0);
    });

    it('renders Add Costumes button', () => {
        renderPanel();
        expect(screen.getAllByText('Add Costumes').length).toBeGreaterThan(0);
    });

    // ── Action buttons – Bond & Stories ──────────────────────────────────────

    it('renders Add Bond Points button', () => {
        renderPanel();
        expect(screen.getAllByText('Add Bond Points').length).toBeGreaterThan(0);
    });

    it('renders Finish Main Story button', () => {
        renderPanel();
        expect(screen.getAllByText('Finish Main Story').length).toBeGreaterThan(0);
    });

    // ── Action buttons – Achievements ─────────────────────────────────────────

    it('renders Clear All Missions button', () => {
        renderPanel();
        expect(screen.getAllByText('Clear All Missions').length).toBeGreaterThan(0);
    });

    // ── Add Money disabled when at cap ────────────────────────────────────────

    it('shows "Max Money Reached" when userInfo.money is at 1 billion', async () => {
        const { useBuilderStore } = await import('../components/accountBuilder/store');
        const state = (useBuilderStore as ReturnType<typeof vi.fn>).getState();
        state.userInfo = { data: { money: 1_000_000_000 }, loading: false, error: null };

        renderPanel();
        expect(screen.getAllByText('Max Money Reached').length).toBeGreaterThan(0);

        // Reset for other tests
        state.userInfo = { data: null, loading: false, error: null };
    });

    // ── openModal called on click ─────────────────────────────────────────────

    it('clicking Add LP calls openModal with the correct config', async () => {
        const user = userEvent.setup();
        const { useBuilderStore } = await import('../components/accountBuilder/store');
        const { openModal } = (useBuilderStore as ReturnType<typeof vi.fn>).getState();

        renderPanel();

        // The clickable area is the CardActionArea — find by accessible name
        const buttons = screen.getAllByRole('button', { name: /Add LP/i });
        await user.click(buttons[0]);

        expect(openModal).toHaveBeenCalledWith(
            expect.objectContaining({ kind: 'amount', amountKey: 'lp' }),
        );
    });
});
