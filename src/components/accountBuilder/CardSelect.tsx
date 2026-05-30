import { useMemo } from 'react';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MemberSelect from './MemberSelect';
import type { MemberInfo, ModalConfig } from './types';
import Typography from "@mui/material/Typography";

interface CardSelectProps {
    config: ModalConfig & { kind: 'card' | 'costume' | 'voice' };
    /** Full item list (CardEntry[] or SuitEntry[]) — all extend MemberInfo */
    items: MemberInfo[];
    selected: string | null;
    onSelect: (id: string | null) => void;
    onClose: (cancel: boolean) => void;
    /** Renders the item grid for a specific member_id */
    renderItems: (memberId: number) => ReactNode;
}

export default function CardSelect({
    config,
    items,
    selected,
    onSelect,
    onClose,
    renderItems,
}: CardSelectProps) {
    const uniqueMembers = useMemo(
        () => items.filter((c, i, arr) => arr.findIndex(m => m.member_id === c.member_id) === i),
        [items],
    );

    return (
        <MemberSelect
            config={config}
            members={uniqueMembers}
            onClose={onClose}
            onGroupChange={() => {
                onSelect(null);
            }}
            onSelect={onSelect}
            selected={selected}
            tabulate={true}
            renderMembers={g => {
                return (
                    <Box sx={{ p: 0 }}>
                        <Button
                            fullWidth
                            sx={{ mt: 1 }}
                            key={g.group_id}
                            variant={selected === g.group_id ? 'contained' : 'outlined'}
                            onClick={() => onSelect(g.group_id)}
                        >
                            All of {g.group_name.replace('&apos;', '\'')}
                        </Button>
                        {g.members.map(m => (
                            <Box sx={{ p: 0 }}>
                                <Typography sx={{ borderBottom: '2px solid black' }}>{m.member_name.replace('&apos;', '\'')}</Typography>
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                    <Button
                                        key={m.member_id}
                                        variant={
                                            selected === '0' || selected === g.group_id || selected === String(m.member_id)
                                                ? 'contained'
                                                : 'outlined'
                                        }
                                        onClick={() => onSelect(String(m.member_id))}
                                        sx={{ width: 80, p: 0, mt: 2, mb: 2 }}
                                    >
                                        All
                                    </Button>
                                    {renderItems(m.member_id)}
                                </Box>
                            </Box>
                        ))}
                    </Box>
                )
            }}
        />
    );
}
