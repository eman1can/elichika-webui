import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import { useBuilderStore } from './store';

export default function ConfirmModal() {
    const modal       = useBuilderStore(s => s.modal);
    const closeModal  = useBuilderStore(s => s.closeModal);
    const refetch     = useBuilderStore(s => s.refetch);
    const callBuilder = useBuilderStore(s => s.callBuilder);

    const [checked, setChecked] = useState(false);
    const [loading, setLoading] = useState<'apply' | 'confirm' | null>(null);
    const [error, setError]     = useState<string | null>(null);
    const [applied, setApplied] = useState(false);

    const config = modal?.kind === 'confirm' ? modal : null;

    useEffect(() => {
        if (!applied) return;
        const t = setTimeout(() => setApplied(false), 2000);
        return () => clearTimeout(t);
    }, [applied]);

    if (!config) return null;

    const canSubmit = !config.requiresCheck || checked;
    const busy      = loading !== null;

    const post = async (mode: 'apply' | 'confirm') => {
        setLoading(mode);
        setError(null);
        setApplied(false);
        try {
            const extra = config.requiresCheck
                ? { ...config.extraFields, confirm: 'on' }
                : (config.extraFields ?? {});
            await callBuilder(config.endpoint, extra);
            refetch('userInfo');
            if (mode === 'confirm') closeModal(false);
            else setApplied(true);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error');
        } finally {
            setLoading(null);
        }
    };

    return (
        <Dialog open onClose={() => closeModal(true)} maxWidth="xs" fullWidth>
            <DialogTitle sx={{ color: 'text.primary' }}>{config.title}</DialogTitle>
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
                <Typography variant="body2" color="text.secondary">{config.description}</Typography>
                {config.requiresCheck && (
                    <FormControlLabel
                        control={<Checkbox checked={checked} onChange={e => setChecked(e.target.checked)} />}
                        label="I understand — proceed"
                    />
                )}
                {error && <Alert severity="error">{error}</Alert>}
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'space-between' }}>
                <Button onClick={() => closeModal(true)} disabled={busy} variant="contained" color="error">Cancel</Button>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {applied && <Typography variant="caption" color="success.main" sx={{ fontWeight: 'bold' }}>✓ Applied</Typography>}
                    <Button onClick={() => post('apply')} variant="outlined" color="warning" disabled={busy || !canSubmit}>
                        {loading === 'apply' ? <CircularProgress size={20} /> : 'Apply'}
                    </Button>
                    <Button onClick={() => post('confirm')} variant="contained" color="warning" disabled={busy || !canSubmit}>
                        {loading === 'confirm' ? <CircularProgress size={20} /> : 'Confirm'}
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
}
