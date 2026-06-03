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
import { callBuilder } from './builderApi';
import type {ModalConfig, UserInfo} from './types';

interface AmountModalProps {
    config: ModalConfig & { kind: 'amount' };
    onClose: (cancel: boolean) => void;
    onApply: () => void;
    userInfo: UserInfo | null;
}

export default function AmountModal({ userInfo, config, onClose, onApply }: AmountModalProps) {
    const [amount, setAmount] = useState(config.min);
    const [loading, setLoading] = useState<'apply' | 'confirm' | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [applied, setApplied] = useState(false);

    useEffect(() => {
        if (!applied) return;
        const t = setTimeout(() => setApplied(false), 2000);
        return () => clearTimeout(t);
    }, [applied]);

    const post = async (mode: 'apply' | 'confirm') => {
        setLoading(mode);
        setError(null);
        setApplied(false);
        try {
            await callBuilder(config.endpoint, {
                ...config.extraFields,
                amount,
            });
            if (mode === 'confirm') onClose(false);
            else {
                setApplied(true);
                onApply();
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error');
        } finally {
            setLoading(null);
        }
    };

    const busy = loading !== null;
    const current = userInfo ? userInfo[config.amountKey as keyof UserInfo] as number : 0;

    return (
        <Dialog open onClose={() => onClose(true)} maxWidth="xs" fullWidth>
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
                <Button onClick={() => onClose(true)} disabled={busy} variant="contained" color="error">Cancel</Button>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {applied && (
                        <Typography variant="caption" color="success.main" sx={{ fontWeight: 'bold' }}>
                            ✓ Applied
                        </Typography>
                    )}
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
