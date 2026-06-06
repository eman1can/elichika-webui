import { useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MemberSelect from './MemberSelect';
import { MemberThumbnail } from './Thumbnail';
import type { MemberEntry } from './types';
import { unfoldSelected } from './utils';
import { useBuilderStore, selectMembers } from './store';

function memberDisabled(endpoint: string, member: MemberEntry) {
    const action = endpoint.split('/').pop();
    if (action === 'unlock_love_panel')   return member.is_love_panel_maxed;
    if (action === 'add_bond')            return member.is_love_level_maxed;
    if (action === 'finish_member_story') return member.is_all_story_unlocked;
    return false;
}

function removeDisabled(endpoint: string, members: MemberEntry[], ids: number[]): number[] {
    return ids.filter(id => {
        const m = members.find(m => m.member_id === id);
        return m !== undefined && !memberDisabled(endpoint, m);
    });
}

export default function MemberSelectModal() {
    const modal       = useBuilderStore(s => s.modal);
    const members     = useBuilderStore(selectMembers).data;
    const closeModal  = useBuilderStore(s => s.closeModal);
    const refetch     = useBuilderStore(s => s.refetch);
    const callBuilder = useBuilderStore(s => s.callBuilder);

    const [selected, setSelected] = useState<string | null>(null);

    const config = modal?.kind === 'member' ? modal : null;

    const memberById = useMemo(
        () => new Map(members.map(m => [m.member_id, m])),
        [members],
    );

    if (!config) return null;

    return (
        <MemberSelect
            config={config}
            members={members}
            onClose={cancel => closeModal(cancel)}
            onApply={() => refetch('members')}
            onGroupChange={() => setSelected(null)}
            onSelect={setSelected}
            selected={selected}
            tabulate={false}
            post={async (amount) => {
                const toUnlock = removeDisabled(
                    config.endpoint,
                    members,
                    unfoldSelected(members, selected, 'member_id'),
                );
                if (toUnlock.length > 0) {
                    await callBuilder(config.endpoint, {
                        [`${config.kind}_master_ids`]: toUnlock,
                        amount,
                    });
                }
            }}
            renderMembers={g => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    <Button
                        sx={{ width: 80, m: 2 }}
                        key={g.group_id}
                        variant={selected === String(0) || String(selected) === g.group_id ? 'contained' : 'outlined'}
                        onClick={() => setSelected(g.group_id)}
                    >
                        All
                    </Button>
                    {g.members.map(m => {
                        const entry = memberById.get(m.member_id);
                        if (!entry) return null;
                        const disabled = memberDisabled(config.endpoint, entry);
                        return (
                            <MemberThumbnail
                                key={m.member_id}
                                item={entry}
                                selected={!disabled && (selected === String(0) || String(selected) === g.group_id || selected === String(m.member_id))}
                                onSelect={() => setSelected(String(m.member_id))}
                                disabled={disabled}
                            />
                        );
                    })}
                </Box>
            )}
        />
    );
}
