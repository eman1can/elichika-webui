import { useMemo } from 'react';
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MemberSelect from './MemberSelect';
import type { MemberInfo, ModalConfig } from './types';
import Typography from "@mui/material/Typography";
import {decodeHtml} from "../../utils.ts";

interface CardSelectProps {
    config: ModalConfig & { kind: 'card' | 'suit' | 'voice' };
    /** Full item list (CardEntry[] or SuitEntry[]) — all extend MemberInfo */
    items: MemberInfo[];
    selected: string | null;
    onSelect: (id: string | null) => void;
    onClose: (cancel: boolean) => void;
    onApply: () => void;
    /** Renders the item grid for a specific member_id */
    renderItems: (memberId: number) => ReactNode;
    renderHeader?: (m: MemberInfo) => ReactNode;
    showAll?: boolean;
    post: (amount: number) => Promise<void>;
}

export default function CardSelect({
    config,
    items,
    showAll,
    selected,
    onSelect,
    onApply,
    onClose,
    renderItems,
    renderHeader,
    post
}: CardSelectProps) {
    const uniqueMembers = useMemo(
        () => items.filter((c, i, arr) => arr.findIndex(m => m.member_id === c.member_id) === i),
        [items],
    );

    const defaultRenderHeader = (m: MemberInfo) => <Typography sx={{ borderBottom: '2px solid black' }}>{decodeHtml(m.member_name)}</Typography>;
    const renderHeaderItem = renderHeader ?? defaultRenderHeader;

    return (
        <MemberSelect
            config={config}
            members={uniqueMembers}
            onApply={onApply}
            onClose={onClose}
            onGroupChange={() => {
                onSelect(null);
            }}
            onSelect={onSelect}
            selected={selected}
            tabulate={true}
            showAll={showAll}
            post={post}
            renderMembers={g => {
                return (
                    <Box sx={{ p: 0 }}>
                        {(showAll ?? true) && (
                            <Button
                                fullWidth
                                sx={{ mt: 1 }}
                                key={g.group_id}
                                variant={selected === g.group_id ? 'contained' : 'outlined'}
                                onClick={() => onSelect(g.group_id)}
                            >
                                All of {decodeHtml(g.group_name)}
                            </Button>
                        )}
                        {g.members.map(m => (
                            <Box sx={{ p: 0 }}>
                                {renderHeaderItem(m)}
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                    {(showAll ?? true) && (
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
                                    )}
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
