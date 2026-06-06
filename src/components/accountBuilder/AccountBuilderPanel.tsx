import {useEffect} from 'react';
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
import MemberSelectModal from './MemberSelectModal';
import CardSelectModal from './CardSelectModal';
import SuitSelectModal from './SuitSelectModal';
import BackgroundSelectModal from './BackgroundSelectModal';
import NaviVoiceModal from './NaviVoiceModal';
import StoryModal from './StoryModal.tsx';
import {useBuilderStore, selectToast, selectUserInfo} from './store';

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

const B = (path: string) => `/webui/user/${path}`;

export default function AccountBuilderPanel() {
    const toast = useBuilderStore(selectToast);
    const userInfo = useBuilderStore(selectUserInfo).data;

    const openModal = useBuilderStore(s => s.openModal);
    const hideToast = useBuilderStore(s => s.hideToast);

    // Fetch all data once on mount
    useEffect(() => {
        useBuilderStore.getState().fetchAll();
    }, []);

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
                    label={(userInfo?.money ?? 0) >= 1_000_000_000 ? 'Max Money Reached' : 'Add Money'}
                    onClick={() => openModal({
                        kind: 'amount',
                        title: 'Add Money',
                        description: 'Adds money directly to your account.',
                        endpoint: B('add_money'),
                        amountKey: 'money',
                        min: 1,
                        max: 1_000_000_000
                    })}
                />
                <ActionButton icon={<StarIcon fontSize="inherit"/>} label="Add Card EXP"
                              onClick={() => openModal({
                                  kind: 'amount',
                                  title: 'Add Card EXP',
                                  description: 'Adds card experience points to your account.',
                                  endpoint: B('add_experience'),
                                  amountKey: 'experience',
                                  min: 1,
                                  max: 10_000_000
                              })}/>
                <ActionButton icon={<StarIcon fontSize="inherit"/>} label="Add User EXP"
                              onClick={() => openModal({
                                  kind: 'amount',
                                  title: 'Add User EXP',
                                  description: 'Adds user experience points to your account.',
                                  endpoint: B('add_user_experience'),
                                  amountKey: 'user_experience',
                                  min: 1,
                                  max: 10_000_000
                              })}/>
                <ActionButton icon={<FavoriteIcon fontSize="inherit"/>} label="Add LP"
                              onClick={() => openModal({
                                  kind: 'amount',
                                  title: 'Add LP',
                                  description: 'Restores or adds Live Points.',
                                  endpoint: B('add_live_point'),
                                  amountKey: 'lp',
                                  min: 1,
                                  max: 10_000
                              })}/>
                <ActionButton icon={<StepsIcon fontSize="inherit"/>} label="Add AP"
                              onClick={() => openModal({
                                  kind: 'amount',
                                  title: 'Add AP',
                                  description: 'Restores Activity Points.',
                                  endpoint: B('add_activity_point'),
                                  amountKey: 'ap',
                                  min: 1,
                                  max: 3
                              })}/>
                <ActionButton icon={<DiamondIcon fontSize="inherit"/>} label="Add Star Gems"
                              onClick={() => openModal({
                                  kind: 'amount',
                                  title: 'Add Star Gems',
                                  description: 'Adds free Star Gems to your account.',
                                  endpoint: B('add_sns_coin'),
                                  amountKey: 'sns_coin',
                                  min: 1,
                                  max: 1_000_000
                              })}/>
                <ActionButton icon={<MonetizationOnIcon fontSize="inherit"/>} label="Add Member Coins"
                              onClick={() => openModal({
                                  kind: 'amount',
                                  title: 'Add Member Coins',
                                  description: 'Adds Member Subscription Coins.',
                                  endpoint: B('add_subscription_coin'),
                                  amountKey: 'subscription_coin',
                                  min: 1,
                                  max: 100_000
                              })}/>
                <ActionButton icon={<CalendarTodayIcon fontSize="inherit"/>} label="Add Login Days"
                              onClick={() => openModal({
                                  kind: 'amount',
                                  title: 'Add Login Days',
                                  description: "Increases the total login day count. Note: This won't grant login bonuses.",
                                  endpoint: B('add_login_days'),
                                  amountKey: 'login_days',
                                  min: 1,
                                  max: 10_000
                              })}/>
            </Section>

            <Section label="Cards & Costumes">
                <ActionButton icon={<StyleIcon fontSize="inherit"/>} label="Add Cards"
                              onClick={() => openModal({
                                  kind: 'card',
                                  title: 'Add Cards — Select Card',
                                  endpoint: B('add_card')
                              })}/>
                <ActionButton icon={<UpgradeIcon fontSize="inherit"/>} label="Limit Break"
                              onClick={() => openModal({
                                  kind: 'card',
                                  title: 'Limit Break — Select Card',
                                  endpoint: B('limit_break'),
                                  withAmount: {key: 'amount', min: 1, max: 5}
                              })}/>
                <ActionButton icon={<FitnessCenterIcon fontSize="inherit"/>} label="Practice Cards"
                              onClick={() => openModal({
                                  kind: 'card',
                                  title: 'Practice Cards — Select Card',
                                  endpoint: B('practice_card')
                              })}/>
                <ActionButton icon={<CheckroomIcon fontSize="inherit"/>} label="Add Costumes"
                              onClick={() => openModal({
                                  kind: 'suit',
                                  title: 'Add Costumes',
                                  endpoint: B('add_suit')
                              })}/>
            </Section>

            <Section label="Bond & Stories">
                <ActionButton icon={<FavoriteIcon fontSize="inherit" color="error"/>} label="Add Bond Points"
                              onClick={() => openModal({
                                  kind: 'member',
                                  title: 'Add Bond Points',
                                  endpoint: B('add_bond'),
                                  withAmount: {key: 'amount', min: 1, max: 100_000_000}
                              })}/>
                <ActionButton icon={<GridViewIcon fontSize="inherit"/>} label="Unlock Bond Boards"
                              onClick={() => openModal({
                                  kind: 'member',
                                  title: 'Unlock Bond Boards',
                                  endpoint: B('unlock_love_panel')
                              })}/>
                <ActionButton icon={<AutoStoriesIcon fontSize="inherit"/>} label="Finish Bond Episodes"
                              onClick={() => openModal({
                                  kind: 'story',
                                  name: 'member_story_chapters',
                                  title: 'Finish Bond Episodes',
                                  endpoint: B('finish_member_story')
                              })}/>
                <ActionButton icon={<MenuBookIcon fontSize="inherit"/>} label="Finish Main Story"
                              onClick={() => openModal({
                                  kind: 'story',
                                  name: 'main_story_chapters',
                                  title: 'Main Story Chapters',
                                  endpoint: B('finish_main_story')
                              })}/>
                <ActionButton icon={<HistoryEduIcon fontSize="inherit"/>} label="Unlock Event Stories"
                              onClick={() => openModal({
                                  kind: 'story',
                                  name: 'event_story_chapters',
                                  title: 'Event Stories',
                                  endpoint: B('finish_event_story')
                              })}/>
            </Section>

            <Section label="Achievements">
                <ActionButton icon={<TaskAltIcon fontSize="inherit"/>} label="Clear All Missions"
                              onClick={() => openModal({
                                  kind: 'confirm',
                                  title: 'Clear All Missions',
                                  description: 'Completes every mission, delivers all rewards, and loses current mission progress.',
                                  endpoint: B('clear_mission'),
                                  requiresCheck: true
                              })}/>
                <ActionButton icon={<EmojiEventsIcon fontSize="inherit"/>} label="Clear All Challenges"
                              onClick={() => openModal({
                                  kind: 'confirm',
                                  title: 'Clear All Beginner Challenges',
                                  description: 'Completes all beginner challenges and delivers their rewards.',
                                  endpoint: B('clear_beginner_challenge'),
                                  requiresCheck: true
                              })}/>
            </Section>

            <Section label="Unlockables">
                <ActionButton icon={<VolumeUpIcon fontSize="inherit"/>} label="Unlock Voice Lines"
                              onClick={() => openModal({
                                  kind: 'voice',
                                  title: 'Voice Lines',
                                  endpoint: B('unlock_voice')
                              })}/>
                <ActionButton icon={<WallpaperIcon fontSize="inherit"/>} label="Unlock Backgrounds"
                              onClick={() => openModal({
                                  kind: 'background',
                                  title: 'Unlock Backgrounds — Select Background',
                                  endpoint: B('unlock_background')
                              })}/>
            </Section>

            {/* Active modal — no props needed; each modal reads config + data from store */}
            <AmountModal/>
            <ConfirmModal/>
            <MemberSelectModal/>
            <CardSelectModal/>
            <SuitSelectModal/>
            <BackgroundSelectModal/>
            <NaviVoiceModal/>
            <MemberSelectModal/>
            <StoryModal/>

            <Snackbar
                open={toast.open}
                autoHideDuration={3000}
                onClose={hideToast}
                anchorOrigin={{vertical: 'bottom', horizontal: 'center'}}
            >
                <Alert severity={toast.severity} onClose={hideToast}>
                    {toast.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
