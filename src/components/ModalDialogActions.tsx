import {type Dispatch, type SetStateAction, useEffect, useState} from "react";
import Button from "@mui/material/Button";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import DialogActions from "@mui/material/DialogActions";

const ModalDialogActions = ({selected, amount, disabled, post, setError, onClose, onApply}: Readonly<{
    selected: string | string[] | number[] |  null;
    amount: number;
    disabled: boolean;
    post: (amount: number) => Promise<void>;
    onClose: (cancel: boolean) => void;
    onApply: () => void;
    setError: Dispatch<SetStateAction<string | null>>;
}>) => {
    const [loading, setLoading] = useState<'apply' | 'confirm' | null>(null);
    const [applied, setApplied] = useState(false);

    useEffect(() => {
        if (!applied) return;
        const t = setTimeout(() => setApplied(false), 2000);
        return () => clearTimeout(t);
    }, [applied]);

    const postInternal = async (mode: 'apply' | 'confirm') => {
        if (selected === null) return;
        setLoading(mode);
        setError(null);
        setApplied(false);
        try {
            await post(amount);
            if (mode === 'confirm') {
                onClose(false);
            } else {
                onApply();
                setApplied(true);
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Error');
        } finally {
            setLoading(null);
        }
    };

    const busy = loading !== null;

    return (
        <DialogActions sx={{justifyContent: 'space-between'}}>
            <Button onClick={() => onClose(true)} disabled={busy} variant="contained" color="error">Cancel</Button>
            <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                {applied && (
                    <Typography variant="caption" color="success.main" sx={{fontWeight: 'bold'}}>
                        ✓ Applied
                    </Typography>
                )}
                {Array.isArray(selected) && (
                    <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center' }}>
                        {selected.length} selected
                    </Typography>
                )}
                <Button
                    onClick={() => postInternal('apply')}
                    variant="outlined"
                    disabled={disabled || busy || selected === null}
                >
                    {loading === 'apply' ? <CircularProgress size={20}/> : 'Apply'}
                </Button>
                <Button
                    onClick={() => postInternal('confirm')}
                    variant="contained"
                    disabled={disabled || busy || selected === null}
                >
                    {loading === 'confirm' ? <CircularProgress size={20}/> : 'Confirm'}
                </Button>
            </Box>
        </DialogActions>
    );
}

export default ModalDialogActions;