import { useState, useMemo } from 'react';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import NumberField from '../NumberField';
import { type Group, groupsFromMembers } from './types';
import type { MemberInfo, ModalConfig } from './types';
import {decodeHtml} from "../../utils.ts";
import ModalDialogActions from "../ModalDialogActions.tsx";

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
    const [error, setError] = useState<string | null>(null);

    const groups = useMemo(() => groupsFromMembers(members), [members]);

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
            <ModalDialogActions
                selected={selected}
                amount={amount}
                post={post}
                onApply={onApply}
                onClose={onClose}
                disabled={config.withAmount ? amount < 1 : false}
                setError={setError}
            />
        </Dialog>
    );
}
