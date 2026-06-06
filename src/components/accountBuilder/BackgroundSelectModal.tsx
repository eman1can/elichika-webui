import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import { BackgroundThumbnail } from './Thumbnail';
import { useBuilderStore, selectBackgrounds } from './store';

export default function BackgroundSelectModal() {
    const modal       = useBuilderStore(s => s.modal);
    const { data: backgrounds, loading: bgLoading, error: bgError } = useBuilderStore(selectBackgrounds);
    const closeModal  = useBuilderStore(s => s.closeModal);
    const callBuilder = useBuilderStore(s => s.callBuilder);

    const [selected, setSelected] = useState<string | null>(null);
    const [loading, setLoading]   = useState<'apply' | 'confirm' | null>(null);
    const [postError, setPostError] = useState<string | null>(null);
    const [applied, setApplied]   = useState(false);

    const config = modal?.kind === 'background' ? modal : null;

    useEffect(() => {
        if (!applied) return;
        const t = setTimeout(() => setApplied(false), 2000);
        return () => clearTimeout(t);
    }, [applied]);

    if (!config) return null;

    const busy = loading !== null;

    const post = async (mode: 'apply' | 'confirm') => {
        if (selected === null) return;
        setLoading(mode);
        setPostError(null);
        setApplied(false);
        try {
            await callBuilder(config.endpoint, { background: selected });
            if (mode === 'confirm') closeModal(false);
            else setApplied(true);
        } catch (e) {
            setPostError(e instanceof Error ? e.message : 'Error');
        } finally {
            setLoading(null);
        }
    };

    return (
        <Dialog open onClose={() => closeModal(true)} maxWidth="lg" fullWidth>
            <DialogTitle color="text.primary">{config.title}</DialogTitle>
            <DialogContent>
                <Button
                    fullWidth
                    variant={selected === '0' ? 'contained' : 'outlined'}
                    onClick={() => setSelected('0')}
                    sx={{ mb: 2 }}
                >
                    All Backgrounds
                </Button>

                {bgError ? (
                    <Alert severity="error">{bgError}</Alert>
                ) : bgLoading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {backgrounds.map(bg => (
                            <BackgroundThumbnail
                                key={bg.id}
                                item={bg}
                                selected={selected === '0' || selected === String(bg.id)}
                                onSelect={() => { if (!bg.owned) setSelected(String(bg.id)); }}
                            />
                        ))}
                    </Box>
                )}

                {postError && <Alert severity="error" sx={{ mt: 2 }}>{postError}</Alert>}
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'space-between' }}>
                <Button onClick={() => closeModal(true)} disabled={busy} variant="contained" color="error">Cancel</Button>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {applied && <Typography variant="caption" color="success.main" sx={{ fontWeight: 'bold' }}>✓ Applied</Typography>}
                    <Button onClick={() => post('apply')} variant="outlined" disabled={busy || selected === null}>
                        {loading === 'apply' ? <CircularProgress size={20} /> : 'Apply'}
                    </Button>
                    <Button onClick={() => post('confirm')} variant="contained" disabled={busy || selected === null}>
                        {loading === 'confirm' ? <CircularProgress size={20} /> : 'Confirm'}
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
}
