import { useState, useEffect, useRef, useMemo } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import { Stack } from '@mui/material';
import { BASE } from './builderApi';
import type { NaviVoiceEntry, MemberInfo } from './types';
import { decodeHtml } from '../../utils';
import MemberSelect from './MemberSelect';
import { useBuilderStore, selectVoices } from './store';

// ── Voice row ────────────────────────────────────────────────────────────────

function soundUrl(voice: NaviVoiceEntry) {
    return `${BASE}/webui/sound?sound_asset_path=${voice.sound_asset_path}`;
}

type VoiceEntryProps = { voice: NaviVoiceEntry; isPlaying: boolean; onPlay: () => void };

const VoiceEntry = ({ voice, isPlaying, onPlay }: Readonly<VoiceEntryProps>) => (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 3, py: 0.75, borderTop: '1px solid', borderColor: 'divider', bgcolor: isPlaying ? 'action.selected' : 'transparent' }}>
        <Box sx={{ flex: 1, minWidth: 0 }}>
            <Box sx={{ p: 0, display: 'flex' }}>
                <Typography variant="body1" noWrap sx={{ fontWeight: 'bold' }}>{decodeHtml(voice.name).trim()}</Typography>
                {voice.release_route === 1 && !voice.name.endsWith(`Lv. ${voice.release_value}`) && (
                    <Typography variant="caption" noWrap sx={{ ml: 1 }}>Lv. {voice.release_value}</Typography>
                )}
            </Box>
            <Typography variant="body2">{decodeHtml(voice.description)}</Typography>
        </Box>
        <Tooltip title={voice.owned ? 'Already Unlocked' : 'Unlock this voice'} placement="top">
            <Chip
                label={voice.owned ? 'Owned' : 'Locked'}
                size="small"
                color={voice.owned ? 'success' : 'default'}
                variant={voice.owned ? 'filled' : 'outlined'}
                sx={{ minWidth: 62, fontSize: '0.7rem', cursor: 'pointer' }}
                onClick={() => {}}
            />
        </Tooltip>
        <IconButton size="small" onClick={onPlay} color={isPlaying ? 'primary' : 'default'} title={isPlaying ? 'Stop' : 'Play'}>
            {isPlaying ? <StopIcon fontSize="small" /> : <PlayArrowIcon fontSize="small" />}
        </IconButton>
    </Box>
);

// ── Per-member accordion ──────────────────────────────────────────────────────

const NaviVoiceMenu = ({ member, voices, playingId, play }: {
    member: MemberInfo;
    voices: NaviVoiceEntry[];
    playingId: number | null;
    play: (voice: NaviVoiceEntry) => void;
}) => {
    const [tab, setTab] = useState(0);
    const memberVoices   = useMemo(() => voices.filter(v => v.member_id === member.member_id), [voices, member]);
    const bondVoices     = useMemo(() => memberVoices.filter(v => v.release_route === 1), [memberVoices]);
    const birthdayVoices = useMemo(() => memberVoices.filter(v => v.release_route === 2), [memberVoices]);
    const suitVoices     = useMemo(() => memberVoices.filter(v => v.release_route === 3), [memberVoices]);
    const practiceVoices = useMemo(() => memberVoices.filter(v => v.release_route === 4), [memberVoices]);
    const rankingVoices  = useMemo(() => memberVoices.filter(v => v.release_route === 5), [memberVoices]);
    const tabVoices      = useMemo(() => memberVoices.filter(v => v.release_route === tab + 1), [memberVoices, tab]);

    return (
        <Accordion disableGutters elevation={0} sx={{ '&:before': { display: 'none' } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ px: 2, minHeight: 44 }}>
                <Typography sx={{ fontWeight: 'bold' }}>{decodeHtml(member.member_name)}</Typography>
                <Typography variant="caption" sx={{ ml: 1, color: 'text.secondary' }}>
                    {memberVoices.filter(v => v.owned).length}/{memberVoices.length}
                </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ p: 0 }}>
                <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" scrollButtons="auto" sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
                    <Tab label={`Bond Level ${bondVoices.filter(v => v.owned).length}/${bondVoices.length}`} />
                    <Tab label={`Birthday ${birthdayVoices.filter(v => v.owned).length}/${birthdayVoices.length}`} />
                    <Tab label={`Costume ${suitVoices.filter(v => v.owned).length}/${suitVoices.length}`} />
                    <Tab label={`Practice ${practiceVoices.filter(v => v.owned).length}/${practiceVoices.length}`} />
                    <Tab label={`Ranking ${rankingVoices.filter(v => v.owned).length}/${rankingVoices.length}`} />
                    <Box sx={{ flexGrow: 1 }} />
                    <Button>Unlock All</Button>
                </Tabs>
                <Stack direction="column">
                    {tabVoices.map(voice => (
                        <VoiceEntry key={voice.id} voice={voice} isPlaying={playingId === voice.id} onPlay={() => play(voice)} />
                    ))}
                </Stack>
            </AccordionDetails>
        </Accordion>
    );
};

// ── Modal ─────────────────────────────────────────────────────────────────────

export default function NaviVoiceModal() {
    const modal      = useBuilderStore(s => s.modal);
    const voices     = useBuilderStore(selectVoices).data;
    const closeModal = useBuilderStore(s => s.closeModal);

    const [playingId, setPlayingId] = useState<number | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Always call hooks before any early return
    useEffect(() => () => { audioRef.current?.pause(); }, []);

    const uniqueMembers = useMemo(
        () => {
            const seen = new Set<number>();
            const out: MemberInfo[] = [];
            for (const v of voices) {
                if (!seen.has(v.member_id)) {
                    seen.add(v.member_id);
                    out.push({
                        member_id:        v.member_id,
                        member_name:      v.member_name,
                        group_id:         v.group_id,
                        group_name:       v.group_name,
                        image_asset_path: '',   // voices don't carry member images
                    });
                }
            }
            return out;
        },
        [voices],
    );

    const config = modal?.kind === 'voice' ? modal : null;
    if (!config) return null;

    const play = (voice: NaviVoiceEntry) => {
        if (playingId === voice.id) {
            audioRef.current?.pause();
            setPlayingId(null);
            return;
        }
        audioRef.current?.pause();
        const audio = new Audio(soundUrl(voice));
        audio.onended = () => setPlayingId(null);
        audio.onerror = () => setPlayingId(null);
        audioRef.current = audio;
        audio.play();
        setPlayingId(voice.id);
    };

    return (
        <MemberSelect
            config={config}
            members={uniqueMembers}
            selected="none"
            onSelect={() => {}}
            showAll={false}
            tabulate={true}
            onClose={() => closeModal(true)}
            onGroupChange={() => setPlayingId(null)}
            onApply={() => {}}
            post={async () => {}}
            renderMembers={g => (
                <Stack>
                    {g.members.map(m => (
                        <NaviVoiceMenu key={m.member_id} member={m} voices={voices} playingId={playingId} play={play} />
                    ))}
                </Stack>
            )}
        />
    );
}
