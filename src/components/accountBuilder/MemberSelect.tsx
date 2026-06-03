import { useState, useMemo, useEffect } from 'react';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import NumberField from '../NumberField';
import { type Group, groupsFromMembers } from './types';
import type { MemberInfo, ModalConfig } from './types';
import {decodeHtml} from "../../utils.ts";

export interface MemberSelectProps {
    config: ModalConfig & { kind: 'member' | 'card' | 'suit' | 'voice' };
    members: MemberInfo[];
    onClose: (cancel: boolean) => void;
    onApply: () => void;
    onGroupChange: () => void;
    onSelect: (id: string) => void;
    selected: string | null;
    tabulate: boolean;
    renderMembers: (group: Group) => ReactNode;
    showAll?: boolean;
    post: (amount: number) => Promise<void>;
}

export default function MemberSelect({
    config,
    members,
    onClose,
    onApply,
    onGroupChange,
    onSelect,
    selected,
    tabulate,
    renderMembers,
    showAll,
    post
}: MemberSelectProps) {
    const [groupTab, setGroupTab] = useState(0);
    const [amount, setAmount] = useState(config.withAmount?.min ?? 1);
    const [loading, setLoading] = useState<'apply' | 'confirm' | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [applied, setApplied] = useState(false);

    useEffect(() => {
        if (!applied) return;
        const t = setTimeout(() => setApplied(false), 2000);
        return () => clearTimeout(t);
    }, [applied]);

    const groups = useMemo(() => groupsFromMembers(members), [members]);
    const busy = loading !== null;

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

    return (
        <Dialog open onClose={() => onClose(true)} maxWidth="xl" fullWidth>
            <DialogTitle sx={{ color: "text.primary" }}>{config.title}</DialogTitle>
            <DialogContent sx={{ p: 2 }}>
                {(showAll ?? true) && (
                    <Button
                        fullWidth
                        variant={String(selected) === '0' ? 'contained' : 'outlined'}
                        onClick={() => onSelect(String(0))}
                    >
                        All
                    </Button>
                )}

                {!tabulate && groups.map(g => (
                    <Box key={g.group_id} sx={{ p: 0 }}>
                        <Typography sx={{ borderBottom: '2px solid black' }}>
                            {decodeHtml(g.group_name)}
                        </Typography>
                        <Box sx={{ p: 0 }}>{renderMembers(g)}</Box>
                    </Box>
                ))}

                {tabulate && (
                    <Tabs
                        value={groupTab}
                        onChange={(_, v) => { setGroupTab(v); onGroupChange(); }}
                        variant="scrollable"
                        scrollButtons="auto"
                        sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
                    >
                        {groups.map(g => (
                            <Tab key={g.group_id} label={decodeHtml(g.group_name)} />
                        ))}
                    </Tabs>
                )}

                {tabulate && (
                    <Box sx={{ p: 2 }}>{renderMembers(groups[groupTab])}</Box>
                )}

                {config.withAmount && (
                    <Box sx={{ px: 2, pb: 1 }}>
                        <NumberField
                            size="small"
                            label="Amount"
                            value={amount}
                            onValueChange={v => setAmount(v ?? config.withAmount?.min ?? 1)}
                            min={config.withAmount.min}
                            max={config.withAmount.max}
                        />
                    </Box>
                )}

                {error && (
                    <Box sx={{ px: 2, pb: 1 }}>
                        <Alert severity="error">{error}</Alert>
                    </Box>
                )}
            </DialogContent>
            <DialogActions sx={{ justifyContent: 'space-between' }}>
                <Button onClick={() => onClose(true)} disabled={busy} variant="contained" color="error">Cancel</Button>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {applied && (
                        <Typography variant="caption" color="success.main" sx={{ fontWeight: 'bold' }}>
                            ✓ Applied
                        </Typography>
                    )}
                    <Button
                        onClick={() => postInternal('apply')}
                        variant="outlined"
                        disabled={busy || selected === null || (config.withAmount ? amount < 1 : false)}
                    >
                        {loading === 'apply' ? <CircularProgress size={20} /> : 'Apply'}
                    </Button>
                    <Button
                        onClick={() => postInternal('confirm')}
                        variant="contained"
                        disabled={busy || selected === null || (config.withAmount ? amount < 1 : false)}
                    >
                        {loading === 'confirm' ? <CircularProgress size={20} /> : 'Confirm'}
                    </Button>
                </Box>
            </DialogActions>
        </Dialog>
    );
}
