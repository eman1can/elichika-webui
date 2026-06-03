import { useState, useEffect, useCallback } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';

import { authFetch, BASE, callBuilder } from './builderApi';
import type { ModalConfig, EventEntry, EventStoryEntry } from './types';

interface EventStoryModalProps {
    config: ModalConfig & { kind: 'event_story' };
    events: EventEntry[];
    onClose: (cancel: boolean) => void;
}

type StoryMap = Map<number, EventStoryEntry[]>;  // event_id → chapters

function imageUrl(assetPath: string) {
    return `${BASE}/webui/image?image_asset_path=${encodeURIComponent(assetPath)}`;
}

export default function EventStoryModal({ config, events, onClose }: EventStoryModalProps) {
    const [storyMap, setStoryMap] = useState<StoryMap>(new Map());
    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);
    const [selected, setSelected] = useState<Set<number>>(new Set());
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Fetch all event stories in parallel on open
    useEffect(() => {
        if (events.length === 0) return;
        setLoading(true);
        setFetchError(null);

        Promise.all(
            events.map(ev =>
                authFetch<EventStoryEntry[]>('/webui/user/list_event_story', { l: 'en', id: String(ev.id) })
                    .then(stories => ({ eventId: ev.id, stories }))
            )
        ).then(results => {
            const map: StoryMap = new Map();
            const preSelected = new Set<number>();
            for (const { eventId, stories } of results) {
                const sorted = [...stories].sort((a, b) => a.chapter - b.chapter);
                map.set(eventId, sorted);
                for (const s of sorted) {
                    if (s.is_new) preSelected.add(s.story_event_id);
                }
            }
            setStoryMap(map);
            setSelected(preSelected);
            setLoading(false);
        }).catch(() => {
            setFetchError('Failed to load event stories');
            setLoading(false);
        });
    }, [events]);

    // Sorted events by release_order
    const sortedEvents = [...events].sort((a, b) => a.release_order - b.release_order);

    const toggleChapter = (storyEventId: number) => {
        setSelected(prev => {
            const next = new Set(prev);
            if (next.has(storyEventId)) next.delete(storyEventId);
            else next.add(storyEventId);
            return next;
        });
    };

    const toggleEvent = useCallback((eventId: number) => {
        const chapters = storyMap.get(eventId) ?? [];
        const unfinished = chapters.filter(c => c.is_new);
        const allSelected = unfinished.length > 0 && unfinished.every(c => selected.has(c.story_event_id));
        setSelected(prev => {
            const next = new Set(prev);
            if (allSelected) {
                for (const c of unfinished) next.delete(c.story_event_id);
            } else {
                for (const c of unfinished) next.add(c.story_event_id);
            }
            return next;
        });
    }, [storyMap, selected]);

    const toggleAll = useCallback(() => {
        const allUnfinished: number[] = [];
        for (const chapters of storyMap.values()) {
            for (const c of chapters) {
                if (c.is_new) allUnfinished.push(c.story_event_id);
            }
        }
        const allSelected = allUnfinished.every(id => selected.has(id));
        setSelected(allSelected ? new Set() : new Set(allUnfinished));
    }, [storyMap, selected]);

    const totalUnfinished = [...storyMap.values()].flatMap(cs => cs.filter(c => c.is_new));
    const totalFinished = [...storyMap.values()].flatMap(cs => cs.filter(c => !c.is_new));
    const allSelected = totalUnfinished.length > 0 && totalUnfinished.every(c => selected.has(c.story_event_id));
    const someSelected = selected.size > 0;
    const indeterminate = someSelected && !allSelected;

    const handleUnlock = async () => {
        if (selected.size === 0) return;
        setSubmitting(true);
        setSubmitError(null);
        try {
            await callBuilder('/webui/user/finish_event_story', {
                master_ids: [...selected],
            });
            onClose(false);
        } catch (e: unknown) {
            setSubmitError(e instanceof Error ? e.message : 'Failed to unlock stories');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Dialog open onClose={() => onClose(true)} maxWidth="md" fullWidth>
            <DialogTitle color="text.primary">{config.title}</DialogTitle>
            <DialogContent dividers sx={{ p: 0 }}>
                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                        <CircularProgress />
                    </Box>
                ) : fetchError ? (
                    <Alert severity="error" sx={{ m: 2 }}>{fetchError}</Alert>
                ) : (
                    <>
                        {/* Global header */}
                        <Box sx={{
                            display: 'flex', alignItems: 'center', px: 2, py: 1, gap: 1,
                            bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider',
                        }}>
                            <Checkbox
                                checked={allSelected}
                                indeterminate={indeterminate}
                                onChange={toggleAll}
                                disabled={totalUnfinished.length === 0}
                                size="small"
                            />
                            <Typography variant="body2" sx={{ flex: 1, fontWeight: 600 }}>
                                Select All Unfinished
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {totalFinished.length}/{totalFinished.length + totalUnfinished.length} finished
                            </Typography>
                        </Box>

                        {/* Per-event rows */}
                        {sortedEvents.map((ev, idx) => {
                            const chapters = storyMap.get(ev.id) ?? [];
                            const unfinished = chapters.filter(c => c.is_new);
                            const finished = chapters.filter(c => !c.is_new);
                            const evAllSelected = unfinished.length > 0 && unfinished.every(c => selected.has(c.story_event_id));
                            const evIndeterminate = unfinished.some(c => selected.has(c.story_event_id)) && !evAllSelected;

                            return (
                                <Box key={ev.id}>
                                    {idx > 0 && <Divider />}

                                    {/* Event header */}
                                    <Box sx={{
                                        display: 'flex', alignItems: 'center', gap: 1.5,
                                        px: 2, py: 1, bgcolor: 'background.paper',
                                    }}>
                                        <Checkbox
                                            checked={evAllSelected}
                                            indeterminate={evIndeterminate}
                                            onChange={() => toggleEvent(ev.id)}
                                            disabled={unfinished.length === 0}
                                            size="small"
                                        />
                                        {/* Event banner thumbnail */}
                                        <Box
                                            component="img"
                                            src={imageUrl(ev.image_asset_path)}
                                            alt={ev.title}
                                            sx={{
                                                width: 80, height: 36, objectFit: 'cover',
                                                borderRadius: 1, flexShrink: 0,
                                                bgcolor: 'action.disabledBackground',
                                            }}
                                            onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                                        />
                                        <Typography variant="body2" sx={{ flex: 1, fontWeight: 600, minWidth: 0 }} noWrap>
                                            {ev.title}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ flexShrink: 0 }}>
                                            {finished.length}/{chapters.length}
                                        </Typography>
                                    </Box>

                                    {/* Horizontal chapter chips */}
                                    {chapters.length > 0 && (
                                        <Box sx={{
                                            display: 'flex', gap: 1, px: 2, pb: 1.5,
                                            overflowX: 'auto',
                                            '&::-webkit-scrollbar': { height: 4 },
                                        }}>
                                            {chapters.map(chapter => {
                                                const isFinished = !chapter.is_new;
                                                const isChecked = selected.has(chapter.story_event_id);
                                                return (
                                                    <Tooltip
                                                        key={chapter.story_event_id}
                                                        title={chapter.title || `Chapter ${chapter.chapter}`}
                                                        placement="top"
                                                    >
                                                        <Box
                                                            onClick={() => !isFinished && toggleChapter(chapter.story_event_id)}
                                                            sx={{
                                                                flexShrink: 0,
                                                                display: 'flex',
                                                                flexDirection: 'column',
                                                                alignItems: 'center',
                                                                gap: 0.5,
                                                                cursor: isFinished ? 'default' : 'pointer',
                                                                opacity: isFinished ? 0.55 : 1,
                                                                transition: 'opacity 0.15s',
                                                            }}
                                                        >
                                                            <Box
                                                                component="img"
                                                                src={imageUrl(chapter.image_asset_path)}
                                                                alt={`Chapter ${chapter.chapter}`}
                                                                sx={{
                                                                    width: 80, height: 52, objectFit: 'cover',
                                                                    borderRadius: 1,
                                                                    border: isChecked
                                                                        ? '2px solid'
                                                                        : '2px solid transparent',
                                                                    borderColor: isChecked ? 'primary.main' : 'transparent',
                                                                    bgcolor: 'action.disabledBackground',
                                                                    transition: 'border-color 0.15s',
                                                                }}
                                                                onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                                                            />
                                                            <Chip
                                                                label={isFinished ? `Ch.${chapter.chapter} ✓` : `Ch.${chapter.chapter}`}
                                                                size="small"
                                                                color={isFinished ? 'success' : isChecked ? 'primary' : 'default'}
                                                                variant={isFinished || isChecked ? 'filled' : 'outlined'}
                                                                sx={{ fontSize: '0.65rem', height: 20, px: 0.5 }}
                                                            />
                                                        </Box>
                                                    </Tooltip>
                                                );
                                            })}
                                        </Box>
                                    )}
                                </Box>
                            );
                        })}
                    </>
                )}
                {submitError && (
                    <Alert severity="error" sx={{ m: 2 }}>{submitError}</Alert>
                )}
            </DialogContent>
            <DialogActions sx={{ gap: 1 }}>
                <Typography variant="caption" color="text.secondary" sx={{ flex: 1, pl: 1 }}>
                    {selected.size} chapter{selected.size !== 1 ? 's' : ''} selected
                </Typography>
                <Button onClick={() => onClose(true)} disabled={submitting}>Cancel</Button>
                <Button
                    variant="contained"
                    onClick={handleUnlock}
                    disabled={selected.size === 0 || submitting}
                    startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : undefined}
                >
                    {submitting ? 'Unlocking…' : `Unlock (${selected.size})`}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
