import {useState, useEffect, useCallback} from 'react';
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
import StepsIcon from '@mui/icons-material/Schedule';
import PaidIcon from '@mui/icons-material/Paid';

import ActionButton from './ActionButton';
import AmountModal from './AmountModal';
import ConfirmModal from './ConfirmModal';
import MemberSelectModal from './MemberSelectModal.tsx';
import CardSelectModal from './CardSelectModal';
import SuitSelectModal from './SuitSelectModal.tsx';
import BackgroundSelectModal from './BackgroundSelectModal';
import NaviVoiceModal from './NaviVoiceModal';
import StoryModal from './StoryModal';
import EventStoryModal from './EventStoryModal';
import {authFetch} from './builderApi';
import type {ModalConfig, MemberEntry, CardEntry, SuitEntry, NaviVoiceEntry, UserInfo, MainStoryChapter, ListMainStoryResponse, EventEntry} from './types';

// ── Section wrapper ───────────────────────────────────────────────────────────

function Section({label, children}: { label: string; children: React.ReactNode }) {
    return (
        <Box sx={{mb: 3}}>
            <Typography variant="overline" color="text.secondary" sx={{mb: 1, display: 'block'}}>
                {label}
            </Typography>
            <Box sx={{display: 'flex', flexWrap: 'wrap', gap: 1.5}}>{children}</Box>
        </Box>
    );
}

// ── Builder endpoint helper ───────────────────────────────────────────────────

const B = (path: string) => `/webui/user/${path}`;

type useGetInfoResult<T> = {
    data: T;
    loading: boolean;
    error: string | null;
    refetch: () => void;
}

function useGetInfo<T>(endpoint: string, initial: T): useGetInfoResult<T> {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<T>(initial);

    const fetchData = useCallback(() => {
        setLoading(true);
        setError(null);
        authFetch<T>(endpoint, {l: 'en'})
            .then(setData)
            .catch(e => setError(e instanceof Error ? e.message : 'Error'))
            .finally(() => setLoading(false));
    }, [endpoint]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return {data, loading, error, refetch: fetchData};
}


export default function AccountBuilderPanel() {
    const [modal, setModal] = useState<ModalConfig | null>(null);
    const [toast, setToast] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
        open: false,
        message: '',
        severity: 'success',
    });

    const { data: cards, refetch: refetchCards } = useGetInfo<CardEntry[]>(B('card'), []);
    const { data: suits, refetch: refetchSuits } = useGetInfo<SuitEntry[]>(B('suit'), []);
    const { data: members, refetch: refetchMembers } = useGetInfo<MemberEntry[]>(B('member'), []);
    const { data: voices } = useGetInfo<NaviVoiceEntry[]>(B('voice'), []);
    const { data: storyData, refetch: refetchStory } = useGetInfo<MainStoryChapter[]>(B('list_main_story'), []);
    const { data: events, refetch: refetchEvents } = useGetInfo<EventEntry[]>(B('list_event'), []);
    const { data: userInfo, refetch: refetchInfo } = useGetInfo<UserInfo | null>(B('info'), null);

    const open = useCallback((cfg: ModalConfig) => setModal(cfg), []);
    const close = (cancel: boolean) => {
        setModal(null);
        if (!cancel) setToast({open: true, message: 'Done!', severity: 'success'});
    };

    return (
        <Box sx={{p: 1}}>
            <Typography>
                Account modifications might not be immediately reflected in the game, until the game client asks for
                updated information. You can force this by clicking on "Home".
            </Typography>
            <Section label="Resources">
                <ActionButton
                    disabled={(userInfo?.money ?? 0) >= 1_000_000_000}
                    icon={<PaidIcon fontSize="inherit" sx={{color: 'gold'}}/>}
                    label={(userInfo?.money ?? 0) >= 1_000_000_000 ? "Max Money Reached" : "Add Money"}
                    onClick={() => open({
                        kind: 'amount',
                        title: 'Add Money',
                        description: 'Adds money directly to your account.',
                        endpoint: B('add_money'),
                        amountKey: 'money',
                        min: 1,
                        max: 1_000_000_000,
                    })}
                />
                <ActionButton
                    icon={<StarIcon fontSize="inherit"/>}
                    label="Add Card EXP"
                    onClick={() => open({
                        kind: 'amount',
                        title: 'Add Card EXP',
                        description: 'Adds experience points directly to your account.',
                        endpoint: B('add_experience'),
                        amountKey: 'experience',
                        min: 1,
                        max: 10_000_000,
                    })}
                />
                <ActionButton
                    icon={<StarIcon fontSize="inherit"/>}
                    label="Add User EXP"
                    onClick={() => open({
                        kind: 'amount',
                        title: 'Add User EXP',
                        description: 'Adds experience points directly to your account.',
                        endpoint: B('add_user_experience'),
                        amountKey: 'user_experience',
                        min: 1,
                        max: 10_000_000,
                    })}
                />
                <ActionButton
                    icon={<FavoriteIcon fontSize="inherit"/>}
                    label="Add LP"
                    onClick={() => open({
                        kind: 'amount',
                        title: 'Add LP',
                        description: 'Restores or adds Live Points.',
                        endpoint: B('add_live_point'),
                        amountKey: 'lp',
                        min: 1,
                        max: 10_000,
                    })}
                />
                <ActionButton
                    icon={<StepsIcon fontSize="inherit"/>}
                    label="Add AP"
                    onClick={() => open({
                        kind: 'amount',
                        title: 'Add AP',
                        description: 'Restores Activity Points.',
                        endpoint: B('add_activity_point'),
                        amountKey: 'ap',
                        min: 1,
                        max: 3,
                    })}
                />
                <ActionButton
                    icon={<DiamondIcon fontSize="inherit"/>}
                    label="Add Star Gems"
                    onClick={() => open({
                        kind: 'amount',
                        title: 'Add Star Gems',
                        description: 'Adds free Star Gems to your account.',
                        endpoint: B('add_sns_coin'),
                        amountKey: 'sns_coin',
                        min: 1,
                        max: 1_000_000,
                    })}/>
                <ActionButton
                    icon={<MonetizationOnIcon fontSize="inherit"/>}
                    label="Add Member Coins"
                    onClick={() => open({
                        kind: 'amount',
                        title: 'Add Member Coins',
                        description: 'Adds Member Subscription Coins',
                        endpoint: B('add_subscription_coin'),
                        amountKey: 'subscription_coin',
                        min: 1,
                        max: 100_000,
                    })}/>
                <ActionButton
                    icon={<CalendarTodayIcon fontSize="inherit"/>}
                    label="Add Login Days"
                    onClick={() => open({
                        kind: 'amount',
                        title: 'Add Login Days',
                        description: 'Increases the total login day count. Note: This won\'t grant login bonuses',
                        endpoint: B('add_login_days'),
                        amountKey: 'login_days',
                        min: 1,
                        max: 10_000,
                    })}/>
            </Section>

            <Section label="Cards & Costumes">
                <ActionButton
                    icon={<StyleIcon fontSize="inherit"/>}
                    label="Add Cards"
                    onClick={() => open({
                        kind: 'card',
                        title: 'Add Cards — Select Card',
                        endpoint: B('add_card'),
                    })}
                />
                <ActionButton
                    icon={<UpgradeIcon fontSize="inherit"/>}
                    label="Limit Break"
                    onClick={() => open({
                        kind: 'card',
                        title: 'Limit Break — Select Card',
                        endpoint: B('limit_break'),
                        withAmount: {
                            key: 'amount',
                            min: 1,
                            max: 5
                        }
                    })}
                />
                <ActionButton
                    icon={<FitnessCenterIcon fontSize="inherit"/>}
                    label="Practice Cards"
                    onClick={() => open({
                        kind: 'card',
                        title: 'Practice Cards — Select Card',
                        endpoint: B('practice_card')
                    })}
                />
                <ActionButton
                    icon={<CheckroomIcon fontSize="inherit"/>}
                    label="Add Costumes"
                    onClick={() => open({
                        kind: 'suit',
                        title: 'Add Costumes',
                        endpoint: B('add_suit')
                    })}
                />
            </Section>

            <Section label="Bond & Stories">
                <ActionButton
                    icon={<FavoriteIcon fontSize="inherit" color="error"/>}
                    label="Add Bond Points"
                    onClick={() => open({
                        kind: 'member',
                        title: 'Add Bond Points — Select Character',
                        endpoint: B('add_bond'),
                        withAmount: {key: 'amount', min: 1, max: 100_000_000}
                    })}
                />
                <ActionButton
                    icon={<GridViewIcon fontSize="inherit"/>}
                    label="Unlock Bond Boards"
                    onClick={() => open({
                        kind: 'member',
                        title: 'Unlock Bond Boards — Select Character',
                        endpoint: B('unlock_love_panel')
                    })}
                />
                <ActionButton
                    icon={<AutoStoriesIcon fontSize="inherit"/>}
                    label="Finish Bond Episodes"
                    onClick={() => open({
                        kind: 'member',
                        title: 'Finish Bond Episodes — Select Character',
                        endpoint: B('finish_member_story')
                    })}
                />
                <ActionButton
                    icon={<MenuBookIcon fontSize="inherit"/>}
                    label="Finish Main Story"
                    onClick={() => open({ kind: 'story', title: 'Main Story Chapters' })}
                />
                <ActionButton
                    icon={<HistoryEduIcon fontSize="inherit"/>}
                    label="Unlock Event Stories"
                    onClick={() => open({ kind: 'event_story', title: 'Event Stories' })}
                />
            </Section>

            {/* Achievements */}
            <Section label="Achievements">
                <ActionButton icon={<TaskAltIcon fontSize="inherit"/>} label="Clear All Missions"
                              onClick={() => open({
                                  kind: 'confirm', title: 'Clear All Missions',
                                  description: 'Completes every mission, delivers all rewards, and loses current mission progress.',
                                  endpoint: B('clear_mission'), requiresCheck: true
                              })}/>
                <ActionButton icon={<EmojiEventsIcon fontSize="inherit"/>} label="Clear All Challenges"
                              onClick={() => open({
                                  kind: 'confirm', title: 'Clear All Beginner Challenges',
                                  description: 'Completes all beginner challenges and delivers their rewards.',
                                  endpoint: B('clear_beginner_challenge'), requiresCheck: true
                              })}/>
            </Section>

            {/* Unlockables */}
            <Section label="Unlockables">
                <ActionButton icon={<VolumeUpIcon fontSize="inherit"/>} label="Voice Lines"
                              onClick={() => open({kind: 'voice', title: 'Voice Lines', endpoint: B('unlock_voice')})}/>
                <ActionButton icon={<VolumeUpIcon fontSize="inherit"/>} label="Unlock All Voices"
                              onClick={() => open({
                                  kind: 'confirm', title: 'Unlock All Voice Lines',
                                  description: 'Unlocks all navigator voice lines for all members.',
                                  endpoint: B('unlock_voice')
                              })}/>
                <ActionButton icon={<WallpaperIcon fontSize="inherit"/>} label="Unlock Backgrounds"
                              onClick={() => open({
                                  kind: 'background', title: 'Unlock Backgrounds — Select Background',
                                  endpoint: B('unlock_background')
                              })}/>
            </Section>

            {/* Active modal */}
            {modal?.kind === 'amount' && <AmountModal
                config={modal}
                onApply={() => refetchInfo()}
                onClose={(cancel: boolean) => {
                    close(cancel);
                    if (!cancel) {
                        refetchInfo();
                    }
                }}
                userInfo={userInfo}
            />}
            {modal?.kind === 'confirm' && <ConfirmModal
                config={modal}
                onApply={() => refetchInfo()}
                onClose={(cancel: boolean) => {
                    close(cancel);
                    if (!cancel) {
                        refetchInfo();
                    }
                }}
            />}
            {modal?.kind === 'member' && <MemberSelectModal
                config={modal}
                members={members}
                onApply={() => refetchMembers()}
                onClose={(cancel: boolean) => {
                    close(cancel);
                    if (!cancel) {
                        refetchMembers();
                    }
                }}
            />}
            {modal?.kind === 'card' && <CardSelectModal
                config={modal}
                cards={cards}
                onApply={() => refetchCards()}
                onClose={(cancel: boolean) => {
                    close(cancel);
                    if (!cancel) {
                        refetchCards();
                        refetchSuits();
                    }
                }}
            />}
            {modal?.kind === 'suit' && <SuitSelectModal
                config={modal}
                suits={suits}
                onApply={() => refetchSuits()}
                onClose={(cancel: boolean) => {
                    close(cancel);
                    if (!cancel) {
                        refetchSuits();
                    }
                }}
            />}
            {modal?.kind === 'background' && <BackgroundSelectModal config={modal} onClose={close}/>}
            {modal?.kind === 'voice' && <NaviVoiceModal config={modal} voices={voices} onClose={() => setModal(null)}/>}
            {modal?.kind === 'story' && <StoryModal config={modal} chapters={storyData} onClose={(cancel) => {
                close(cancel);
                if (!cancel) { refetchInfo(); refetchStory(); }
            }}/>}
            {modal?.kind === 'event_story' && <EventStoryModal config={modal} events={events} onClose={(cancel) => {
                close(cancel);
                if (!cancel) { refetchInfo(); refetchEvents(); }
            }}/>}

            <Snackbar
                open={toast.open}
                autoHideDuration={3000}
                onClose={() => setToast(t => ({...t, open: false}))}
                anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            >
                <Alert severity={toast.severity} onClose={() => setToast(t => ({...t, open: false}))}>
                    {toast.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
