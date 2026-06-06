import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import NumberField from '../NumberField';
import { useBuilderStore, selectUserInfo } from './store';

export default function AmountModal() {
    const modal       = useBuilderStore(s => s.modal);
    const userInfo    = useBuilderStore(selectUserInfo).data;
    const closeModal  = useBuilderStore(s => s.closeModal);
    const refetch     = useBuilderStore(s => s.refetch);
    const callBuilder = useBuilderStore(s => s.callBuilder);

    const [amount, setAmount]   = useState(0);
    const [loading, setLoading] = useState<'apply' | 'confirm' | null>(null);
    const [error, setError]     = useState<string | null>(null);
    const [applied, setApplied] = useState(false);

    const config = modal?.kind === 'amount' ? modal : null;

    // Reset amount when modal opens
    useEffect(() => {
        if (config) setAmount(config.min);
    }, [config]);

    useEffect(() => {
        if (!applied) return;
        const t = setTimeout(() => setApplied(false), 2000);
        return () => clearTimeout(t);
    }, [applied]);

    if (!config) return null;

    const post = async (mode: 'apply' | 'confirm') => {
        setLoading(mode);
        setError(null);
        setApplied(false);
        try {
            await callBuilder(config.endpoint, { ...config.extraFields, amount });
            refetch('userInfo');
            if (mode === 'confirm') closeModal(false);
            else setApplied(true);
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error');
        } finally {
            setLoading(null);
        }
    };

    const busy    = loading !== null;
    const current = userInfo ? (userInfo[config.amountKey as keyof typeof userInfo] as number ?? 0) : 0;

    return (
        <Dialog open onClose={() => closeModal(true)} maxWidth="xs" fullWidth>
            <DialogTitle sx={{ color: 'text.primary' }}>{config.title}</DialogTitle>
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '8px !important' }}>
                <Typography variant="body1" color="text.secondary">{config.description}</Typography>
                <Typography variant="body2" color="text.secondary">Currently Held: {current}</Typography>
                <NumberField
                    label="Amount"
                    value={amount}
                    min={config.min}
                    max={config.max - current}
                    onValueChange={v => setAmount(v ?? config.min)}
                />
                {error && <Alert severity="error">{error}</Alert>}
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'space-between' }}>
                <Button onClick={() => closeModal(true)} disabled={busy} variant="contained" color="error">Cancel</Button>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {applied && <Typography variant="caption" color="success.main" sx={{ fontWeight: 'bold' }}>✓ Applied</Typography>}
                    <Button onClick={() => post('apply')} variant="outlined" disabled={busy}>
                        {loading === 'apply' ? <CircularProgress size={20} /> : 'Apply'}
                    </Button>
                    <Button onClick={() => post('confirm')} variant="contained" disabled={busy}>
                        {loading === 'confirm' ? <CircularProgress size={20} /> : 'Confirm'}
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
}
