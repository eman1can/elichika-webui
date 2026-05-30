import { useState, useEffect, useRef } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import { authFetch, BASE } from './builderApi';
import type { NaviVoiceEntry, ModalConfig } from './types';
import {SuitThumbnail} from "./Thumbnail.tsx";
import CardSelect from "./CardSelect.tsx";

function decodeHtml(s: string): string {
    const el = document.createElement('textarea');
    el.innerHTML = s;
    return el.value;
}

interface NaviVoiceModalProps {
    config: ModalConfig & { kind: 'voice' };
    onClose: () => void;
}

// Group voices: group_id → member_id → entries[]
type VoiceTree = Map<number, {
    group_name: string;
    members: Map<number, { member_name: string; voices: NaviVoiceEntry[] }>;
}>;

function buildTree(voices: NaviVoiceEntry[]): VoiceTree {
    const tree: VoiceTree = new Map();
    for (const v of voices) {
        if (!tree.has(v.group_id)) {
            tree.set(v.group_id, { group_name: v.group_name, members: new Map() });
        }
        const group = tree.get(v.group_id)!;
        if (!group.members.has(v.member_id)) {
            group.members.set(v.member_id, { member_name: v.member_name, voices: [] });
        }
        group.members.get(v.member_id)!.voices.push(v);
    }
    // Sort voices within each member by display_order
    for (const group of tree.values()) {
        for (const member of group.members.values()) {
            member.voices.sort((a, b) => a.display_order - b.display_order);
        }
    }
    return tree;
}

function soundUrl(voice: NaviVoiceEntry) {
    return `${BASE}/webui/item/sound?id=${voice.id}&route=${voice.release_route}&value=${voice.release_value}`;
}

type VoiceEntryProps = {

}

const VoiceEntry = ({ }: Readonly<VoiceEntryProps>) => {

}

export default function NaviVoiceModal({ config, onClose }: NaviVoiceModalProps) {
    const [voices, setVoices] = useState<NaviVoiceEntry[]>([]);
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [playingId, setPlayingId] = useState<number | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        authFetch<NaviVoiceEntry[]>('/webui/user/voice', { l: 'en' })
            .then(setVoices)
            .catch(() => setFetchError('Failed to load voice lines'));
    }, []);

    // Stop audio when modal closes
    useEffect(() => () => { audioRef.current?.pause(); }, []);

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
        <CardSelect
            config={config}
            items={voices}
            selected={'none'}
            onSelect={() => {}}
            onClose={onClose}
            renderItems={memberId => {
                const memberVoices = voices.filter(v => v.member_id === memberId);
                const member = memberVoices.length > 0 ? memberVoices[0] : null;
                return (
                    <Accordion
                        key={memberId}
                        disableGutters
                        elevation={0}
                        sx={{ '&:before': { display: 'none' } }}
                    >
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            sx={{ px: 2, minHeight: 44 }}
                        >
                            <Typography variant="body2" fontWeight={600}>
                                {member?.member_name ?? 'Unknown Member'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ ml: 1.5, alignSelf: 'center' }}>
                                {memberVoices.filter(v => v.owned).length}/{memberVoices.length} owned
                            </Typography>
                        </AccordionSummary>
                        <AccordionDetails sx={{ p: 0 }}>
                            {memberVoices.map(voice => (
                                <Box
                                    key={voice.id}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 1,
                                        px: 3,
                                        py: 0.75,
                                        borderTop: '1px solid',
                                        borderColor: 'divider',
                                        bgcolor: playingId === voice.id ? 'action.selected' : 'transparent',
                                    }}
                                >
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography variant="body2" noWrap>
                                            {decodeHtml(voice.name)}
                                        </Typography>
                                    </Box>
                                    <Chip
                                        label={voice.owned ? 'Owned' : 'Locked'}
                                        size="small"
                                        color={voice.owned ? 'success' : 'default'}
                                        variant={voice.owned ? 'filled' : 'outlined'}
                                        sx={{ minWidth: 62, fontSize: '0.7rem' }}
                                    />
                                    <IconButton
                                        size="small"
                                        disabled={!voice.has_sound}
                                        onClick={() => play(voice)}
                                        color={playingId === voice.id ? 'primary' : 'default'}
                                        title={
                                            !voice.has_sound ? 'No audio available'
                                                : playingId === voice.id ? 'Stop'
                                                    : 'Play'
                                        }
                                    >
                                        {playingId === voice.id
                                            ? <StopIcon fontSize="small" />
                                            : <PlayArrowIcon fontSize="small" />
                                        }
                                    </IconButton>
                                </Box>
                            ))}
                        </AccordionDetails>
                    </Accordion>
                );
            }
                // voices
                //     .filter(v => v.member_id === memberId)
                //     .sort((a, b) => a.suit_id - b.suit_id)
                //     .map(v => (
                //         <SuitThumbnail
                //             key={v.suit_id}
                //             item={v}
                //             selected={
                //                 !v.owned && (
                //                     selected === '0' ||
                //                     selected === String(c.group_id).padStart(3, '0') ||
                //                     selected === String(c.member_id) ||
                //                     selected === String(c.suit_id))
                //             }
                //             disabled={c.owned}
                //             onSelect={() => { if (!c.owned) setSelected(String(c.suit_id)); }}
                //         />
                //     ))
            }
        />
        // <Dialog open onClose={onClose} maxWidth="md" fullWidth>
        //     <DialogTitle color="text.primary">{config.title}</DialogTitle>
        //     <DialogContent dividers sx={{ p: 0 }}>
        //         {fetchError ? (
        //             <Alert severity="error" sx={{ m: 2 }}>{fetchError}</Alert>
        //         ) : voices.length === 0 ? (
        //             <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        //                 <CircularProgress />
        //             </Box>
        //         ) : (
        //             sortedGroups.map(([groupId, group]) => {
        //                 const sortedMembers = [...group.members.entries()].sort(([a], [b]) => a - b);
        //                 return (
        //                     <Box key={groupId}>
        //                         <Typography
        //                             variant="overline"
        //                             sx={{
        //                                 display: 'block',
        //                                 px: 2,
        //                                 pt: 1.5,
        //                                 pb: 0.5,
        //                                 color: 'text.secondary',
        //                                 bgcolor: 'action.hover',
        //                                 letterSpacing: 2,
        //                             }}
        //                         >
        //                             {group.group_name}
        //                         </Typography>
        //                         {sortedMembers.map(([memberId, member]) => (
        //                             <Accordion
        //                                 key={memberId}
        //                                 disableGutters
        //                                 elevation={0}
        //                                 sx={{ '&:before': { display: 'none' } }}
        //                             >
        //                                 <AccordionSummary
        //                                     expandIcon={<ExpandMoreIcon />}
        //                                     sx={{ px: 2, minHeight: 44 }}
        //                                 >
        //                                     <Typography variant="body2" fontWeight={600}>
        //                                         {member.member_name}
        //                                     </Typography>
        //                                     <Typography variant="caption" color="text.secondary" sx={{ ml: 1.5, alignSelf: 'center' }}>
        //                                         {member.voices.filter(v => v.owned).length}/{member.voices.length} owned
        //                                     </Typography>
        //                                 </AccordionSummary>
        //                                 <AccordionDetails sx={{ p: 0 }}>
        //                                     {member.voices.map(voice => (
        //                                         <Box
        //                                             key={voice.id}
        //                                             sx={{
        //                                                 display: 'flex',
        //                                                 alignItems: 'center',
        //                                                 gap: 1,
        //                                                 px: 3,
        //                                                 py: 0.75,
        //                                                 borderTop: '1px solid',
        //                                                 borderColor: 'divider',
        //                                                 bgcolor: playingId === voice.id ? 'action.selected' : 'transparent',
        //                                             }}
        //                                         >
        //                                             <Box sx={{ flex: 1, minWidth: 0 }}>
        //                                                 <Typography variant="body2" noWrap>
        //                                                     {decodeHtml(voice.name)}
        //                                                 </Typography>
        //                                             </Box>
        //                                             <Chip
        //                                                 label={voice.owned ? 'Owned' : 'Locked'}
        //                                                 size="small"
        //                                                 color={voice.owned ? 'success' : 'default'}
        //                                                 variant={voice.owned ? 'filled' : 'outlined'}
        //                                                 sx={{ minWidth: 62, fontSize: '0.7rem' }}
        //                                             />
        //                                             <IconButton
        //                                                 size="small"
        //                                                 disabled={!voice.has_sound}
        //                                                 onClick={() => play(voice)}
        //                                                 color={playingId === voice.id ? 'primary' : 'default'}
        //                                                 title={
        //                                                     !voice.has_sound ? 'No audio available'
        //                                                     : playingId === voice.id ? 'Stop'
        //                                                     : 'Play'
        //                                                 }
        //                                             >
        //                                                 {playingId === voice.id
        //                                                     ? <StopIcon fontSize="small" />
        //                                                     : <PlayArrowIcon fontSize="small" />
        //                                                 }
        //                                             </IconButton>
        //                                         </Box>
        //                                     ))}
        //                                 </AccordionDetails>
        //                             </Accordion>
        //                         ))}
        //                     </Box>
        //                 );
        //             })
        //         )}
        //     </DialogContent>
        //     <DialogActions>
        //         <Button onClick={onClose} variant="contained">Close</Button>
        //     </DialogActions>
        // </Dialog>
    );
}
