import { useState, useCallback, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import IndeterminateCheckBoxIcon from '@mui/icons-material/IndeterminateCheckBox';

import { BASE, callBuilder } from './builderApi';
import type { ModalConfig, MainStoryChapter } from './types';

interface StoryModalProps {
    config: ModalConfig & { kind: 'story' };
    chapters: MainStoryChapter[];
    onClose: (cancel: boolean) => void;
}

function chapterImageUrl(assetPath: string) {
    return `${BASE}/webui/image?image_asset_path=${encodeURIComponent(assetPath)}`;
}

export default function StoryModal({ config, chapters, onClose }: StoryModalProps) {
    const [selected, setSelected] = useState<Set<number>>(new Set());
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    // Sort once and pre-select all unfinished chapters when the modal opens / chapters change
    const sorted = [...chapters].sort((a, b) => a.id - b.id);

    useEffect(() => {
        setSelected(new Set(sorted.filter(c => c.is_new).map(c => c.id)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [chapters]);

    const unfinished = sorted.filter(c => c.is_new);
    const allUnfinishedSelected = unfinished.length > 0 && unfinished.every(c => selected.has(c.id));
    const indeterminate = selected.size > 0 && !allUnfinishedSelected;

    const toggleSelectAll = useCallback(() => {
        setSelected(allUnfinishedSelected ? new Set() : new Set(unfinished.map(c => c.id)));
    }, [allUnfinishedSelected, unfinished]);

    const toggleChapter = (id: number) => {
        setSelected(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const handleUnlock = async () => {
        if (selected.size === 0) return;
        setSubmitting(true);
        setSubmitError(null);
        try {
            await callBuilder('/webui/user/finish_main_story', {
                main_story_master_ids: [...selected],
            });
            onClose(false);
        } catch (e: unknown) {
            setSubmitError(e instanceof Error ? e.message : 'Failed to unlock chapters');
        } finally {
            setSubmitting(false);
        }
    };

    const finishedCount = sorted.filter(c => !c.is_new).length;

    return (
        <Dialog open onClose={() => onClose(true)} maxWidth="sm" fullWidth>
            <DialogTitle sx={{ color: "text.primary" }}>{config.title}</DialogTitle>
            <DialogContent dividers sx={{ p: 0 }}>
                {sorted.length === 0 ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        {/* Header row */}
                        <Box sx={{
                            display: 'flex', alignItems: 'center',
                            px: 2, py: 1, gap: 1,
                            bgcolor: 'action.hover',
                            borderBottom: '1px solid', borderColor: 'divider',
                        }}>
                            <Checkbox
                                checked={allUnfinishedSelected}
                                indeterminate={indeterminate}
                                onChange={toggleSelectAll}
                                disabled={unfinished.length === 0}
                                icon={<CheckBoxOutlineBlankIcon />}
                                checkedIcon={<CheckBoxIcon />}
                                indeterminateIcon={<IndeterminateCheckBoxIcon />}
                                size="small"
                            />
                            <Typography variant="body2" sx={{ flex: 1, fontWeight: 600 }}>
                                Select All Unfinished
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {finishedCount}/{sorted.length} finished
                            </Typography>
                        </Box>

                        {/* Chapter list */}
                        {sorted.map((chapter, idx) => {
                            const isFinished = !chapter.is_new;
                            const isChecked = selected.has(chapter.id);
                            return (
                                <Box key={chapter.id}>
                                    {idx > 0 && <Divider />}
                                    <Box
                                        sx={{
                                            display: 'flex', alignItems: 'center', gap: 1.5,
                                            px: 2, py: 1,
                                            cursor: isFinished ? 'default' : 'pointer',
                                            bgcolor: isChecked ? 'action.selected' : 'transparent',
                                            '&:hover': !isFinished
                                                ? { bgcolor: isChecked ? 'action.selected' : 'action.hover' }
                                                : undefined,
                                            opacity: isFinished ? 0.6 : 1,
                                            transition: 'background-color 0.15s',
                                        }}
                                        onClick={() => !isFinished && toggleChapter(chapter.id)}
                                    >
                                        <Checkbox
                                            checked={isChecked}
                                            disabled={isFinished}
                                            onChange={() => !isFinished && toggleChapter(chapter.id)}
                                            onClick={e => e.stopPropagation()}
                                            size="small"
                                        />
                                        <Box
                                            component="img"
                                            src={chapterImageUrl(chapter.image_asset_path)}
                                            alt={chapter.title}
                                            sx={{
                                                width: 72, height: 40, objectFit: 'cover',
                                                borderRadius: 1, flexShrink: 0,
                                                bgcolor: 'action.disabledBackground',
                                            }}
                                            onError={(e) => {
                                                (e.currentTarget as HTMLImageElement).style.display = 'none';
                                            }}
                                        />
                                        <Typography variant="body2" sx={{ flex: 1, minWidth: 0 }} noWrap>
                                            {chapter.title}
                                        </Typography>
                                        <Chip
                                            label={isFinished ? 'Done' : 'Locked'}
                                            size="small"
                                            color={isFinished ? 'success' : 'default'}
                                            variant={isFinished ? 'filled' : 'outlined'}
                                            sx={{ minWidth: 54, fontSize: '0.7rem', flexShrink: 0 }}
                                        />
                                    </Box>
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
