import {useState, useCallback, useMemo, useRef} from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import {Stack} from '@mui/material';
import {useVirtualizer} from '@tanstack/react-virtual';

import {imageUrl} from './builderApi';
import {useBuilderStore, type DataEntry, type DataKey} from './store';
import ModalDialogActions from '../ModalDialogActions.tsx';
import type {StoryChapter, StoryEntry} from './types.ts';
import {decodeHtml} from '../../utils.ts';

// ── Individual chapter thumbnail ──────────────────────────────────────────────

function StoryChapterTile({chapter, isChecked, toggle}: Readonly<{
    chapter: StoryChapter;
    isChecked: boolean;
    toggle: (id: number) => void;
}>) {
    const isFinished = chapter.is_new === false;
    return (
        <Tooltip title={decodeHtml(chapter.title || `Chapter ${chapter.chapter}`)} placement="top">
            <Box
                onClick={() => chapter.is_new && toggle(chapter.id)}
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
                        maxHeight: 60,
                        objectFit: 'cover',
                        borderRadius: 1,
                        border: isChecked ? '2px solid' : '2px solid transparent',
                        borderColor: isChecked ? 'primary.main' : 'transparent',
                        bgcolor: 'action.disabledBackground',
                        transition: 'border-color 0.15s',
                    }}
                    onError={e => {(e.currentTarget as HTMLImageElement).style.display = 'none';}}
                />
                <Chip
                    label={isFinished ? `Ch.${chapter.chapter} ✓` : `Ch.${chapter.chapter}`}
                    size="small"
                    color={isFinished ? 'success' : isChecked ? 'primary' : 'default'}
                    variant={isFinished || isChecked ? 'filled' : 'outlined'}
                    sx={{fontSize: '0.65rem', height: 20, px: 0.5}}
                />
            </Box>
        </Tooltip>
    );
}

// ── One story / event row ─────────────────────────────────────────────────────

function StoryChapterRow({story, isFirst, selected, toggleStory, toggleChapter}: Readonly<{
    story: StoryEntry;
    isFirst: boolean;
    selected: number[];
    toggleStory: (id: number) => void;
    toggleChapter: (id: number) => void;
}>) {
    const sorted    = useMemo(() => [...story.chapters].sort((a, b) => a.id - b.id), [story.chapters]);
    const finished  = useMemo(() => story.chapters.filter(ch => !ch.is_new), [story.chapters]);
    const unfinished = useMemo(() => story.chapters.filter(ch => ch.is_new),  [story.chapters]);

    return (
        <Box>
            {!isFirst && <Divider/>}

            {/* Row header */}
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1, bgcolor: 'background.paper'}}>
                <Checkbox
                    checked={selected.length === story.chapters.length}
                    indeterminate={selected.length > 0 && selected.length < unfinished.length}
                    onChange={() => toggleStory(story.id)}
                    disabled={unfinished.length === 0}
                    size="small"
                />
                <Typography variant="body2" sx={{flex: 1, fontWeight: 600, minWidth: 0}} noWrap>
                    {decodeHtml(story.title)} — {decodeHtml(story.description)}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{flexShrink: 0}}>
                    {finished.length}/{story.chapters.length}
                </Typography>
            </Box>

            {/* Horizontal chapter strip */}
            <Stack direction="row" sx={{overflowX: 'auto', px: 2, pb: 1.5, gap: 1,
                '&::-webkit-scrollbar': {height: 4}}}>
                <Box
                    component="img"
                    src={imageUrl(story.image_asset_path)}
                    alt={story.title}
                    sx={{borderRadius: 1, flexShrink: 0, maxHeight: 80, bgcolor: 'action.disabledBackground'}}
                    onError={e => {(e.currentTarget as HTMLImageElement).style.display = 'none';}}
                />
                {sorted.map(chapter => (
                    <StoryChapterTile
                        key={chapter.id}
                        chapter={chapter}
                        isChecked={selected.includes(chapter.id)}
                        toggle={toggleChapter}
                    />
                ))}
            </Stack>
        </Box>
    );
}

// ── Modal ─────────────────────────────────────────────────────────────────────

export default function StoryModal() {
    const modal       = useBuilderStore(s => s.modal);
    const refetch     = useBuilderStore(s => s.refetch);
    const closeModal  = useBuilderStore(s => s.closeModal);
    const callBuilder = useBuilderStore(s => s.callBuilder);
    const EMPTY_STORIES: DataEntry<StoryEntry[]> = {data: [], loading: false, error: null};
    const stories    = useBuilderStore(
        s => (s[(modal?.kind === 'story' ? modal.name : 'main_story_chapters') as DataKey] as DataEntry<StoryEntry[]>)
            ?? EMPTY_STORIES
    );

    const [selected, setSelected] = useState<number[]>([]);
    const [error, setError]       = useState<string | null>(null);

    const sorted     = useMemo(() => [...stories.data].sort((a, b) => a.display_order - b.display_order), [stories.data]);
    const allChapters = useMemo(() => stories.data.flatMap(c => c.chapters), [stories.data]);
    const finished   = useMemo(() => allChapters.filter(ch => !ch.is_new), [allChapters]);
    const unfinished = useMemo(() => allChapters.filter(ch => ch.is_new),  [allChapters]);

    const toggleSelectAll = useCallback(() => {
        setSelected(unfinished.map(c => c.id));
    }, [unfinished]);

    const toggleStory = useCallback((id: number) => {
        const story = stories.data.find(s => s.id === id);
        const storyIds = story?.chapters.map(c => c.id) ?? [];
        setSelected(prev =>
            storyIds.every(sid => prev.includes(sid))
                ? prev.filter(sid => !storyIds.includes(sid))
                : [...new Set([...prev, ...storyIds])]
        );
    }, [stories.data]);

    const toggleChapter = useCallback((id: number) => {
        setSelected(prev => prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]);
    }, []);

    // ── Virtualizer ────────────────────────────────────────────────────────────
    const scrollRef = useRef<HTMLDivElement>(null);

    const virtualizer = useVirtualizer({
        count: sorted.length,
        getScrollElement: () => scrollRef.current,
        // Rough initial estimate; measureElement corrects it after first render.
        estimateSize: () => 160,
        overscan: 5,
        measureElement: el => el.getBoundingClientRect().height,
    });

    // ── Guard ──────────────────────────────────────────────────────────────────
    const config = modal?.kind === 'story' ? modal : null;
    if (!config) return null;

    return (
        <Dialog open onClose={() => closeModal(true)} maxWidth="xl" fullWidth>
            <DialogTitle sx={{color: 'text.primary'}}>{modal?.title}</DialogTitle>

            {/*
              * overflow:'hidden' on DialogContent stops it from scrolling itself.
              * The inner scrollRef div is the actual scroll container for the
              * virtualizer.
              */}
            <DialogContent dividers sx={{p: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden'}}>
                {stories.loading ? (
                    <Box sx={{display: 'flex', justifyContent: 'center', py: 6}}>
                        <CircularProgress/>
                    </Box>
                ) : (
                    <>
                        {/* Sticky "Select All" header */}
                        <Box sx={{
                            display: 'flex', alignItems: 'center', px: 2, py: 1, gap: 1,
                            bgcolor: 'action.hover', borderBottom: '1px solid', borderColor: 'divider',
                            flexShrink: 0,
                        }}>
                            <Checkbox
                                checked={selected.length === allChapters.length}
                                indeterminate={selected.length > 0 && selected.length < allChapters.length}
                                onChange={toggleSelectAll}
                                disabled={unfinished.length === 0}
                                size="small"
                            />
                            <Typography variant="body2" sx={{flex: 1, fontWeight: 600}}>
                                Select All Unfinished
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {finished.length}/{allChapters.length} finished
                            </Typography>
                        </Box>

                        {/* Virtualised story list */}
                        <Box ref={scrollRef} sx={{flex: 1, overflowY: 'auto', minHeight: 0}}>
                            <Box style={{height: virtualizer.getTotalSize(), position: 'relative'}}>
                                {virtualizer.getVirtualItems().map(vItem => (
                                    <Box
                                        key={vItem.key}
                                        data-index={vItem.index}
                                        ref={virtualizer.measureElement}
                                        style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            transform: `translateY(${vItem.start}px)`,
                                        }}
                                    >
                                        <StoryChapterRow
                                            story={sorted[vItem.index]}
                                            isFirst={vItem.index === 0}
                                            selected={selected.filter(id =>
                                                sorted[vItem.index].chapters.some(c => c.id === id)
                                            )}
                                            toggleStory={toggleStory}
                                            toggleChapter={toggleChapter}
                                        />
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    </>
                )}

                {error && (
                    <Box sx={{px: 2, pb: 1, flexShrink: 0}}>
                        <Alert severity="error">{error}</Alert>
                    </Box>
                )}
            </DialogContent>

            <ModalDialogActions
                selected={selected}
                amount={1}
                post={async () => {
                    const toUnlock = selected.filter(id => {
                        const c = allChapters.find(ch => ch.id === id);
                        return c?.is_new;
                    });
                    if (toUnlock.length > 0) {
                        await callBuilder(modal?.endpoint ?? '', {master_ids: toUnlock});
                    }
                }}
                onApply={() => refetch(config.name)}
                onClose={cancel => {
                    closeModal(cancel);
                    if (!cancel) refetch(config.name);
                }}
                disabled={false}
                setError={setError}
            />
        </Dialog>
    );
}
