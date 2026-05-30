import { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

import StarIcon from '@mui/icons-material/Star';
import FavoriteIcon from '@mui/icons-material/Favorite';
import DiamondIcon from '@mui/icons-material/Diamond';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import CheckroomIcon from '@mui/icons-material/Checkroom';
import StyleIcon from '@mui/icons-material/Style';
import UpgradeIcon from '@mui/icons-material/Upgrade';
import GridViewIcon from '@mui/icons-material/GridView';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import WallpaperIcon from '@mui/icons-material/Wallpaper';
import HistoryEduIcon from '@mui/icons-material/HistoryEdu';

import ActionButton from './ActionButton';
import AmountModal from './AmountModal';
import ConfirmModal from './ConfirmModal';
import CharacterSelectModal from './CharacterSelectModal';
import CardSelectModal from './CardSelectModal';
import CostumeModal from './CostumeSelectModal.tsx';
import BackgroundSelectModal from './BackgroundSelectModal';
import NaviVoiceModal from './NaviVoiceModal';
import { authFetch } from './builderApi';
import type { ModalConfig, MemberEntry, CardEntry, SuitEntry } from './types';

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <Box sx={{ mb: 3 }}>
            <Typography variant="overline" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                {label}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>{children}</Box>
        </Box>
    );
}

// ── Builder endpoint helper ───────────────────────────────────────────────────

const B = (path: string) => `/webui/user/builder/${path}`;

// ── Main panel ────────────────────────────────────────────────────────────────

export default function AccountBuilderPanel() {
    const [modal, setModal] = useState<ModalConfig | null>(null);
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const [members, setMembers] = useState<MemberEntry[]>([]);
    const [cards, setCards] = useState<CardEntry[]>([]);
    const [costumes, setCostumes] = useState<SuitEntry[]>([]);

    useEffect(() => {
        authFetch<MemberEntry[]>('/webui/user/member', { l: 'en' })
            .then(setMembers)
            .catch(e => console.error('Failed to fetch member list', e));
    }, []);

    useEffect(() => {
        authFetch<CardEntry[]>('/webui/user/card', { l: 'en' })
            .then(setCards)
            .catch(e => console.error('Failed to fetch card list', e));
    }, []);

    useEffect(() => {
        authFetch<SuitEntry[]>('/webui/user/suit', { l: 'en' })
            .then(setCostumes)
            .catch(e => console.error('Failed to fetch costume list', e));
    }, []);

    const open = useCallback((cfg: ModalConfig) => setModal(cfg), []);
    const close = (cancel: boolean) => {
        setModal(null);
        if (!cancel) setToast({ open: true, message: 'Done!', severity: 'success' });
    };

    return (
        <Box sx={{ p: 1 }}>
            {/* Resources */}
            <Section label="Resources">
                <ActionButton icon={<StarIcon fontSize="inherit" />} label="Add User EXP"
                    onClick={() => open({ kind: 'amount', title: 'Add User EXP',
                        description: 'Adds experience points directly to your account.',
                        endpoint: B('add_user_exp'), amountKey: 'exp', min: 1, max: 10_000_000 })} />
                <ActionButton icon={<FavoriteIcon fontSize="inherit" />} label="Add LP"
                    onClick={() => open({ kind: 'amount', title: 'Add LP',
                        description: 'Restores or adds Live Points.',
                        endpoint: B('add_lp'), amountKey: 'lp', min: 1, max: 10_000 })} />
                <ActionButton icon={<DiamondIcon fontSize="inherit" />} label="Add Star Gems"
                    onClick={() => open({ kind: 'amount', title: 'Add Star Gems',
                        description: 'Adds free Star Gems (SnsCoin) to your account.',
                        endpoint: B('add_sns_coin'), amountKey: 'sns_coin', min: 1, max: 10_000 })} />
                <ActionButton icon={<MonetizationOnIcon fontSize="inherit" />} label="Add Member Coins"
                    onClick={() => open({ kind: 'amount', title: 'Add Member Coins',
                        description: 'Adds Member Coins (Subscription Coins).',
                        endpoint: B('add_subscription_coin'), amountKey: 'subscription_coin', min: 1, max: 10_000 })} />
                <ActionButton icon={<CalendarTodayIcon fontSize="inherit" />} label="Add Login Days"
                    onClick={() => open({ kind: 'amount', title: 'Add Login Days',
                        description: 'Increases the total login day count.',
                        endpoint: B('add_login_day'), amountKey: 'login_day', min: 1, max: 10_000 })} />
            </Section>

            {/* Cards & Costumes */}
            <Section label="Cards & Costumes">
                <ActionButton icon={<StyleIcon fontSize="inherit" />} label="Add Cards"
                    onClick={() => open({ kind: 'card', title: 'Add Cards — Select Card', endpoint: B('add_card') })} />
                <ActionButton icon={<UpgradeIcon fontSize="inherit" />} label="Max Limit Break"
                    onClick={() => open({ kind: 'card', title: 'Max Limit Break — Select Card', endpoint: B('mlb') })} />
                <ActionButton icon={<FitnessCenterIcon fontSize="inherit" />} label="Practice Cards"
                    onClick={() => open({ kind: 'card', title: 'Practice Cards — Select Card', endpoint: B('practice_cards') })} />
                <ActionButton icon={<CheckroomIcon fontSize="inherit" />} label="Add Costumes"
                    onClick={() => open({ kind: 'costume', title: 'Add Costumes', endpoint: B('add_suit') })} />
            </Section>

            {/* Bond & Stories */}
            <Section label="Bond & Stories">
                <ActionButton icon={<FavoriteIcon fontSize="inherit" color="error" />} label="Add Bond Points"
                    onClick={() => open({ kind: 'character', title: 'Add Bond Points — Select Character',
                        endpoint: B('increase_love'), withAmount: { key: 'amount', min: 1, max: 100_000_000 } })} />
                <ActionButton icon={<GridViewIcon fontSize="inherit" />} label="Unlock Bond Boards"
                    onClick={() => open({ kind: 'character', title: 'Unlock Bond Boards — Select Character',
                        endpoint: B('unlock_love_panel') })} />
                <ActionButton icon={<AutoStoriesIcon fontSize="inherit" />} label="Finish Bond Episodes"
                    onClick={() => open({ kind: 'character', title: 'Finish Bond Episodes — Select Character',
                        endpoint: B('finish_member_story') })} />
                <ActionButton icon={<MenuBookIcon fontSize="inherit" />} label="Finish Main Story"
                    onClick={() => open({ kind: 'confirm', title: 'Finish Main Story',
                        description: 'Marks the entire main story as completed and loses current progress tracking.',
                        endpoint: B('unlock_main_story'), requiresCheck: true })} />
                <ActionButton icon={<HistoryEduIcon fontSize="inherit" />} label="Unlock Event Stories"
                    onClick={() => open({ kind: 'confirm', title: 'Unlock All Event Stories',
                        description: 'Unlocks all available event stories on this account.',
                        endpoint: B('unlock_event_story') })} />
            </Section>

            {/* Achievements */}
            <Section label="Achievements">
                <ActionButton icon={<TaskAltIcon fontSize="inherit" />} label="Clear All Missions"
                    onClick={() => open({ kind: 'confirm', title: 'Clear All Missions',
                        description: 'Completes every mission, delivers all rewards, and loses current mission progress.',
                        endpoint: B('clear_mission'), requiresCheck: true })} />
                <ActionButton icon={<EmojiEventsIcon fontSize="inherit" />} label="Clear All Challenges"
                    onClick={() => open({ kind: 'confirm', title: 'Clear All Beginner Challenges',
                        description: 'Completes all beginner challenges and delivers their rewards.',
                        endpoint: B('clear_beginner_challenge'), requiresCheck: true })} />
            </Section>

            {/* Unlockables */}
            <Section label="Unlockables">
                <ActionButton icon={<VolumeUpIcon fontSize="inherit" />} label="Voice Lines"
                    onClick={() => open({ kind: 'voice', title: 'Voice Lines' })} />
                <ActionButton icon={<VolumeUpIcon fontSize="inherit" />} label="Unlock All Voices"
                    onClick={() => open({ kind: 'confirm', title: 'Unlock All Voice Lines',
                        description: 'Unlocks all navigator voice lines for all members.',
                        endpoint: B('unlock_voice') })} />
                <ActionButton icon={<WallpaperIcon fontSize="inherit" />} label="Unlock Backgrounds"
                    onClick={() => open({ kind: 'background', title: 'Unlock Backgrounds — Select Background',
                        endpoint: B('unlock_background') })} />
            </Section>

            {/* Active modal */}
            {modal?.kind === 'amount'     && <AmountModal config={modal} onClose={close} />}
            {modal?.kind === 'confirm'    && <ConfirmModal config={modal} onClose={close} />}
            {modal?.kind === 'character'  && <CharacterSelectModal config={modal} members={members} onClose={close} />}
            {modal?.kind === 'card'       && <CardSelectModal config={modal} cards={cards} onClose={close} />}
            {modal?.kind === 'costume'    && <CostumeModal config={modal} costumes={costumes} onClose={close} />}
            {modal?.kind === 'background' && <BackgroundSelectModal config={modal} onClose={close} />}
            {modal?.kind === 'voice'      && <NaviVoiceModal config={modal} onClose={() => setModal(null)} />}

            <Snackbar
                open={toast.open}
                autoHideDuration={3000}
                onClose={() => setToast(t => ({ ...t, open: false }))}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={toast.severity} onClose={() => setToast(t => ({ ...t, open: false }))}>
                    {toast.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
