/**
 * modals.test.tsx
 *
 * Unit tests for every account-builder modal component.
 *
 * Strategy
 * --------
 * • builderApi is mocked so no real network calls are made.
 * • The real Zustand store is used; each test seeds its state via
 *   useBuilderStore.setState() so we can vary modal configs and data
 *   without re-mocking the entire module.
 * • closeModal / refetch are replaced with vi.fn() spies per-test.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createTheme, ThemeProvider } from '@mui/material/styles';

// ── Mock @tanstack/react-virtual so all rows render in jsdom (0-height container) ──

vi.mock('@tanstack/react-virtual', () => ({
    useVirtualizer: ({count, estimateSize}: {count: number; estimateSize: () => number}) => ({
        getVirtualItems: () =>
            Array.from({length: count}, (_, i) => ({
                key: i, index: i, start: i * estimateSize(), size: estimateSize(),
            })),
        getTotalSize: () => count * estimateSize(),
        measureElement: () => {},
    }),
}));

// ── Mock builderApi so nothing reaches the network ────────────────────────────

vi.mock('../components/accountBuilder/builderApi', () => ({
    authFetch:   vi.fn().mockRejectedValue(new Error('Not logged in')),
    callBuilder: vi.fn().mockRejectedValue(new Error('Not logged in')),
    imageUrl:    (path: string) => `/img/${path}`,
    BASE:        '',
}));

import { useBuilderStore } from '../components/accountBuilder/store';
import AmountModal         from '../components/accountBuilder/AmountModal';
import ConfirmModal        from '../components/accountBuilder/ConfirmModal';
import BackgroundSelectModal from '../components/accountBuilder/BackgroundSelectModal';
import StoryModal          from '../components/accountBuilder/StoryModal.tsx';
import MemberSelectModal   from '../components/accountBuilder/MemberSelectModal';
import CardSelectModal     from '../components/accountBuilder/CardSelectModal';
import SuitSelectModal     from '../components/accountBuilder/SuitSelectModal';
import NaviVoiceModal      from '../components/accountBuilder/NaviVoiceModal';

import type {
    MemberEntry, CardEntry, SuitEntry, NaviVoiceEntry,
    StoryEntry, StoryChapter, BackgroundEntry,
} from '../components/accountBuilder/types';

// ── Helpers ───────────────────────────────────────────────────────────────────

const theme = createTheme();

function wrap(ui: React.ReactElement) {
    return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
}

/** Shared spies reset before every test. */
let closeModal: ReturnType<typeof vi.fn>;
let refetch:    ReturnType<typeof vi.fn>;

beforeEach(() => {
    closeModal = vi.fn();
    refetch    = vi.fn();

    // Reset store to a neutral state with injected spy actions
    useBuilderStore.setState({
        modal:   null,
        toast:   { open: false, message: '', severity: 'success' },
        cards:                 { data: [], loading: false, error: null },
        suits:                 { data: [], loading: false, error: null },
        members:               { data: [], loading: false, error: null },
        voices:                { data: [], loading: false, error: null },
        main_story_chapters:   { data: [], loading: false, error: null },
        member_story_chapters: { data: [], loading: false, error: null },
        event_story_chapters:  { data: [], loading: false, error: null },
        userInfo:              { data: null, loading: false, error: null },
        backgrounds:           { data: [], loading: false, error: null },
        closeModal,
        refetch,
    });
});

// ── Sample data factories ─────────────────────────────────────────────────────

const member = (id: number, groupId = 1): MemberEntry => ({
    member_id: id, member_name: `Member ${id}`,
    group_id: groupId, group_name: `Group ${groupId}`,
    image_asset_path: '', card_id: id * 10,
    love_level: 0, is_love_level_maxed: false,
    is_love_panel_maxed: false, is_all_story_unlocked: false,
});

const card = (id: number): CardEntry => ({
    card_id: id, card_name: `Card ${id}`,
    member_id: 1, member_name: 'Member 1',
    group_id: 1, group_name: 'Group 1',
    image_asset_path: '', grade: -1, rarity: 4,
    is_all_training_activated: false,
});

const suit = (id: number): SuitEntry => ({
    suit_id: id, suit_name: `Suit ${id}`,
    member_id: 1, member_name: 'Member 1',
    group_id: 1, group_name: 'Group 1',
    image_asset_path: '', owned: false,
});

const voice = (id: number): NaviVoiceEntry => ({
    id, name: `Voice ${id}`, description: `Desc ${id}`,
    sound_asset_path: '', member_id: 1, member_name: 'Member 1',
    group_id: 1, group_name: 'Group 1',
    display_order: id, release_route: 1, release_value: 1, owned: false,
});

const storyChapter = (id: number, is_new = true): StoryChapter => ({
    id, chapter: id, title: `Chapter ${id}`, description: '',
    image_asset_path: '', is_new,
});

const storyEntry = (id: number, chapters: StoryChapter[]): StoryEntry => ({
    id, title: `Story ${id}`, description: `Desc ${id}`,
    display_order: id, image_asset_path: '', chapters,
});

const background = (id: number, owned = false): BackgroundEntry => ({
    id, name: `BG ${id}`, display_order: id, owned, image_asset_path: '',
});

// ─────────────────────────────────────────────────────────────────────────────
// AmountModal
// ─────────────────────────────────────────────────────────────────────────────

describe('AmountModal', () => {
    const AMOUNT_CONFIG = {
        kind: 'amount' as const,
        title: 'Add Star Gems',
        description: 'Adds free Star Gems.',
        endpoint: '/webui/user/add_sns_coin',
        amountKey: 'sns_coin',
        min: 1,
        max: 1_000_000,
    };

    it('renders nothing when modal kind is not "amount"', () => {
        useBuilderStore.setState({ modal: null });
        wrap(<AmountModal />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders a dialog with the title and description', () => {
        useBuilderStore.setState({ modal: AMOUNT_CONFIG });
        wrap(<AmountModal />);
        expect(screen.getByRole('dialog')).toBeInTheDocument();
        expect(screen.getByText('Add Star Gems')).toBeInTheDocument();
        expect(screen.getByText('Adds free Star Gems.')).toBeInTheDocument();
    });

    it('renders the amount input field', () => {
        useBuilderStore.setState({ modal: AMOUNT_CONFIG });
        wrap(<AmountModal />);
        // NumberField uses type="text" + inputmode="numeric", so its ARIA role is "textbox"
        expect(screen.getByRole('textbox', { name: /amount/i })).toBeInTheDocument();
    });

    it('renders Apply and Confirm buttons', () => {
        useBuilderStore.setState({ modal: AMOUNT_CONFIG });
        wrap(<AmountModal />);
        expect(screen.getByRole('button', { name: 'Apply' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
    });

    it('calls closeModal(true) when Cancel is clicked', async () => {
        useBuilderStore.setState({ modal: AMOUNT_CONFIG });
        wrap(<AmountModal />);
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(closeModal).toHaveBeenCalledWith(true);
    });

    it('shows the currently held amount from userInfo', () => {
        useBuilderStore.setState({
            modal: AMOUNT_CONFIG,
            userInfo: { data: { money: 0, experience: 0, user_experience: 0, lp: 0, ap: 0, sns_coin: 250, subscription_coin: 0, login_days: 0, story_finished: false }, loading: false, error: null },
        });
        wrap(<AmountModal />);
        expect(screen.getByText(/Currently Held: 250/)).toBeInTheDocument();
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// ConfirmModal
// ─────────────────────────────────────────────────────────────────────────────

describe('ConfirmModal', () => {
    const BASE_CONFIG = {
        kind: 'confirm' as const,
        title: 'Clear All Missions',
        description: 'Completes every mission.',
        endpoint: '/webui/user/clear_mission',
    };

    it('renders nothing when modal kind is not "confirm"', () => {
        useBuilderStore.setState({ modal: null });
        wrap(<ConfirmModal />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders the dialog with title and description', () => {
        useBuilderStore.setState({ modal: BASE_CONFIG });
        wrap(<ConfirmModal />);
        expect(screen.getByText('Clear All Missions')).toBeInTheDocument();
        expect(screen.getByText('Completes every mission.')).toBeInTheDocument();
    });

    it('calls closeModal(true) when Cancel is clicked', async () => {
        useBuilderStore.setState({ modal: BASE_CONFIG });
        wrap(<ConfirmModal />);
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(closeModal).toHaveBeenCalledWith(true);
    });

    it('does not render the confirmation checkbox when requiresCheck is false', () => {
        useBuilderStore.setState({ modal: { ...BASE_CONFIG, requiresCheck: false } });
        wrap(<ConfirmModal />);
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    });

    it('renders the checkbox and disables Apply/Confirm when requiresCheck is true', () => {
        useBuilderStore.setState({ modal: { ...BASE_CONFIG, requiresCheck: true } });
        wrap(<ConfirmModal />);
        expect(screen.getByRole('checkbox')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    });

    it('enables Apply/Confirm after checking the checkbox', async () => {
        useBuilderStore.setState({ modal: { ...BASE_CONFIG, requiresCheck: true } });
        wrap(<ConfirmModal />);
        await userEvent.click(screen.getByRole('checkbox'));
        expect(screen.getByRole('button', { name: 'Apply' })).toBeEnabled();
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeEnabled();
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// BackgroundSelectModal
// ─────────────────────────────────────────────────────────────────────────────

describe('BackgroundSelectModal', () => {
    const BG_CONFIG = {
        kind: 'background' as const,
        title: 'Unlock Backgrounds',
        endpoint: '/webui/user/unlock_background',
    };

    it('renders nothing when modal kind is not "background"', () => {
        useBuilderStore.setState({ modal: null });
        wrap(<BackgroundSelectModal />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders the dialog with the title', () => {
        useBuilderStore.setState({ modal: BG_CONFIG });
        wrap(<BackgroundSelectModal />);
        expect(screen.getByText('Unlock Backgrounds')).toBeInTheDocument();
    });

    it('renders the "All Backgrounds" selection button', () => {
        useBuilderStore.setState({ modal: BG_CONFIG });
        wrap(<BackgroundSelectModal />);
        expect(screen.getByRole('button', { name: /All Backgrounds/i })).toBeInTheDocument();
    });

    it('Apply and Confirm are disabled before anything is selected', () => {
        useBuilderStore.setState({ modal: BG_CONFIG });
        wrap(<BackgroundSelectModal />);
        expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    });

    it('clicking "All Backgrounds" enables Apply and Confirm', async () => {
        useBuilderStore.setState({ modal: BG_CONFIG });
        wrap(<BackgroundSelectModal />);
        await userEvent.click(screen.getByRole('button', { name: /All Backgrounds/i }));
        expect(screen.getByRole('button', { name: 'Apply' })).toBeEnabled();
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeEnabled();
    });

    it('calls closeModal(true) when Cancel is clicked', async () => {
        useBuilderStore.setState({ modal: BG_CONFIG });
        wrap(<BackgroundSelectModal />);
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(closeModal).toHaveBeenCalledWith(true);
    });

    it('shows a loading spinner while backgrounds are loading', () => {
        useBuilderStore.setState({
            modal: BG_CONFIG,
            backgrounds: { data: [], loading: true, error: null },
        });
        wrap(<BackgroundSelectModal />);
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('renders a background tile for each loaded background', () => {
        useBuilderStore.setState({
            modal: BG_CONFIG,
            backgrounds: { data: [background(1), background(2), background(3)], loading: false, error: null },
        });
        wrap(<BackgroundSelectModal />);
        // Each BackgroundThumbnail renders with the background name as alt text or similar
        // The three items should be present in the DOM
        expect(screen.getAllByRole('img').length).toBeGreaterThanOrEqual(3);
    });

    it('shows an error alert when backgrounds fail to load', () => {
        useBuilderStore.setState({
            modal: BG_CONFIG,
            backgrounds: { data: [], loading: false, error: 'Network error' },
        });
        wrap(<BackgroundSelectModal />);
        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByText('Network error')).toBeInTheDocument();
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// StoryModal  (covers main story, member story, and event story — unified)
// ─────────────────────────────────────────────────────────────────────────────

describe('StoryModal', () => {
    const STORY_CONFIG = {
        kind: 'story' as const,
        title: 'Main Story',
        endpoint: '/webui/user/unlock_main_story',
        name: 'main_story_chapters' as const,
    };

    it('renders nothing when modal kind is not "story"', () => {
        useBuilderStore.setState({ modal: null });
        wrap(<StoryModal />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders the dialog title', () => {
        useBuilderStore.setState({
            modal: STORY_CONFIG,
            main_story_chapters: { data: [], loading: false, error: null },
        });
        wrap(<StoryModal />);
        expect(screen.getByText('Main Story')).toBeInTheDocument();
    });

    it('shows a loading spinner while stories are loading', () => {
        useBuilderStore.setState({
            modal: STORY_CONFIG,
            main_story_chapters: { data: [], loading: true, error: null },
        });
        wrap(<StoryModal />);
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('renders story titles and chapter chips when data is provided', () => {
        useBuilderStore.setState({
            modal: STORY_CONFIG,
            main_story_chapters: {
                data: [
                    storyEntry(1, [storyChapter(1), storyChapter(2)]),
                    storyEntry(2, [storyChapter(3)]),
                ],
                loading: false, error: null,
            },
        });
        wrap(<StoryModal />);
        expect(screen.getByText(/Story 1/)).toBeInTheDocument();
        expect(screen.getByText(/Story 2/)).toBeInTheDocument();
        // Chapter chips render as "Ch.N"
        expect(screen.getByText('Ch.1')).toBeInTheDocument();
        expect(screen.getByText('Ch.2')).toBeInTheDocument();
    });

    it('shows the correct finished/total count in the header', () => {
        useBuilderStore.setState({
            modal: STORY_CONFIG,
            main_story_chapters: {
                data: [storyEntry(1, [storyChapter(1, false), storyChapter(2, true), storyChapter(3, false)])],
                loading: false, error: null,
            },
        });
        wrap(<StoryModal />);
        expect(screen.getByText(/2\/3 finished/)).toBeInTheDocument();
    });

    it('calls closeModal(true) when Cancel is clicked', async () => {
        useBuilderStore.setState({
            modal: STORY_CONFIG,
            main_story_chapters: { data: [], loading: false, error: null },
        });
        wrap(<StoryModal />);
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(closeModal).toHaveBeenCalledWith(true);
    });

    it('finished chapter chips show a checkmark and are visually distinct', () => {
        useBuilderStore.setState({
            modal: STORY_CONFIG,
            main_story_chapters: {
                data: [storyEntry(1, [storyChapter(1, false)])],
                loading: false, error: null,
            },
        });
        wrap(<StoryModal />);
        expect(screen.getByText('Ch.1 ✓')).toBeInTheDocument();
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// MemberSelectModal
// ─────────────────────────────────────────────────────────────────────────────

describe('MemberSelectModal', () => {
    const CONFIG = {
        kind: 'member' as const,
        title: 'Add Bond Points — Select Character',
        endpoint: '/webui/user/add_bond',
        withAmount: { key: 'amount', min: 1, max: 100_000 },
    };

    it('renders nothing when modal kind is not "member"', () => {
        useBuilderStore.setState({ modal: null });
        wrap(<MemberSelectModal />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders the dialog with the title', () => {
        useBuilderStore.setState({ modal: CONFIG });
        wrap(<MemberSelectModal />);
        expect(screen.getByText('Add Bond Points — Select Character')).toBeInTheDocument();
    });

    it('calls closeModal(true) when Cancel is clicked', async () => {
        useBuilderStore.setState({ modal: CONFIG });
        wrap(<MemberSelectModal />);
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(closeModal).toHaveBeenCalledWith(true);
    });

    it('renders an "All" selection button for each group', () => {
        useBuilderStore.setState({
            modal: CONFIG,
            members: { data: [member(1, 1), member(2, 1), member(3, 2)], loading: false, error: null },
        });
        wrap(<MemberSelectModal />);
        // One "All" per group visible in the current group panel
        expect(screen.getAllByRole('button', { name: 'All' }).length).toBeGreaterThan(0);
    });

    it('shows the amount field when withAmount is set', () => {
        useBuilderStore.setState({ modal: CONFIG });
        wrap(<MemberSelectModal />);
        // NumberField uses type="text" + inputmode="numeric", so its ARIA role is "textbox"
        expect(screen.getByRole('textbox', { name: /amount/i })).toBeInTheDocument();
    });

    it('Apply and Confirm are disabled when nothing is selected', () => {
        useBuilderStore.setState({ modal: CONFIG });
        wrap(<MemberSelectModal />);
        expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// CardSelectModal
// ─────────────────────────────────────────────────────────────────────────────

describe('CardSelectModal', () => {
    const CONFIG = {
        kind: 'card' as const,
        title: 'Add Cards — Select Card',
        endpoint: '/webui/user/add_card',
    };

    it('renders nothing when modal kind is not "card"', () => {
        useBuilderStore.setState({ modal: null });
        wrap(<CardSelectModal />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders the dialog with the title', () => {
        // CardSelect uses tabulate=true; groups[0] must exist to avoid a crash
        useBuilderStore.setState({ modal: CONFIG, cards: { data: [card(1)], loading: false, error: null } });
        wrap(<CardSelectModal />);
        expect(screen.getByText('Add Cards — Select Card')).toBeInTheDocument();
    });

    it('calls closeModal when Cancel is clicked', async () => {
        useBuilderStore.setState({ modal: CONFIG, cards: { data: [card(1)], loading: false, error: null } });
        wrap(<CardSelectModal />);
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(closeModal).toHaveBeenCalledWith(true);
    });

    it('renders a group tab for each distinct group in the card list', () => {
        // CardSelect tabs are per-group; give cards in two different groups
        useBuilderStore.setState({
            modal: CONFIG,
            cards: {
                data: [
                    card(1),  // group_id: 1, group_name: 'Group 1'
                    { ...card(2), member_id: 2, member_name: 'Member 2', group_id: 2, group_name: 'Group 2' },
                ],
                loading: false, error: null,
            },
        });
        wrap(<CardSelectModal />);
        expect(screen.getByRole('tab', { name: 'Group 1' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Group 2' })).toBeInTheDocument();
    });

    it('Apply and Confirm are disabled when nothing is selected', () => {
        useBuilderStore.setState({ modal: CONFIG, cards: { data: [card(1)], loading: false, error: null } });
        wrap(<CardSelectModal />);
        expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// SuitSelectModal
// ─────────────────────────────────────────────────────────────────────────────

describe('SuitSelectModal', () => {
    const CONFIG = {
        kind: 'suit' as const,
        title: 'Add Costumes',
        endpoint: '/webui/user/add_suit',
    };

    it('renders nothing when modal kind is not "suit"', () => {
        useBuilderStore.setState({ modal: null });
        wrap(<SuitSelectModal />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders the dialog with the title', () => {
        useBuilderStore.setState({ modal: CONFIG, suits: { data: [suit(1)], loading: false, error: null } });
        wrap(<SuitSelectModal />);
        expect(screen.getByText('Add Costumes')).toBeInTheDocument();
    });

    it('calls closeModal(true) when Cancel is clicked', async () => {
        useBuilderStore.setState({ modal: CONFIG, suits: { data: [suit(1)], loading: false, error: null } });
        wrap(<SuitSelectModal />);
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(closeModal).toHaveBeenCalledWith(true);
    });

    it('renders a group tab for each distinct group in the suit list', () => {
        useBuilderStore.setState({
            modal: CONFIG,
            suits: {
                data: [
                    suit(1),
                    { ...suit(2), member_id: 2, member_name: 'Member 2', group_id: 2, group_name: 'Group 2' },
                ],
                loading: false, error: null,
            },
        });
        wrap(<SuitSelectModal />);
        expect(screen.getByRole('tab', { name: 'Group 1' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Group 2' })).toBeInTheDocument();
    });

    it('Apply and Confirm are disabled when nothing is selected', () => {
        useBuilderStore.setState({ modal: CONFIG, suits: { data: [suit(1)], loading: false, error: null } });
        wrap(<SuitSelectModal />);
        expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled();
        expect(screen.getByRole('button', { name: 'Confirm' })).toBeDisabled();
    });
});

// ─────────────────────────────────────────────────────────────────────────────
// NaviVoiceModal
// ─────────────────────────────────────────────────────────────────────────────

describe('NaviVoiceModal', () => {
    const CONFIG = {
        kind: 'voice' as const,
        title: 'Voice Lines',
        endpoint: '/webui/user/unlock_voice',
    };

    it('renders nothing when modal kind is not "voice"', () => {
        useBuilderStore.setState({ modal: null });
        wrap(<NaviVoiceModal />);
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders the dialog with the title', () => {
        // NaviVoiceModal uses tabulate=true; at least one voice is needed so
        // groups[0] exists when MemberSelect renders the active tab content.
        useBuilderStore.setState({ modal: CONFIG, voices: { data: [voice(1)], loading: false, error: null } });
        wrap(<NaviVoiceModal />);
        expect(screen.getByText('Voice Lines')).toBeInTheDocument();
    });

    it('calls closeModal(true) when Cancel is clicked', async () => {
        useBuilderStore.setState({ modal: CONFIG, voices: { data: [voice(1)], loading: false, error: null } });
        wrap(<NaviVoiceModal />);
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(closeModal).toHaveBeenCalledWith(true);
    });

    it('renders one group tab per distinct member in the voice list', () => {
        useBuilderStore.setState({
            modal: CONFIG,
            voices: {
                data: [
                    voice(1),
                    { ...voice(2), member_id: 2, member_name: 'Member 2', group_id: 2, group_name: 'Group 2' },
                ],
                loading: false, error: null,
            },
        });
        wrap(<NaviVoiceModal />);
        expect(screen.getByRole('tab', { name: 'Group 1' })).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: 'Group 2' })).toBeInTheDocument();
    });

    it('renders member accordions inside the active group tab', () => {
        useBuilderStore.setState({
            modal: CONFIG,
            voices: { data: [voice(1)], loading: false, error: null },
        });
        wrap(<NaviVoiceModal />);
        expect(screen.getByText('Member 1')).toBeInTheDocument();
    });
});
