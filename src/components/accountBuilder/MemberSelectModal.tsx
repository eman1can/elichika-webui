import { useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import MemberSelect from './MemberSelect';
import { MemberThumbnail } from './Thumbnail';
import type {MemberEntry, ModalConfig} from './types';
import Button from "@mui/material/Button";
import {unfoldSelected} from "./utils.ts";
import {callBuilder} from "./builderApi.ts";

function memberDisabled(endpoint: string, member: MemberEntry) {
    const action = endpoint.split('/').pop();
    if (action === 'unlock_love_panel') return member.is_love_panel_maxed;
    if (action === 'add_bond') return member.is_love_level_maxed;
    if (action === 'finish_member_story') return member.is_all_story_unlocked;
    return false;
}

function removeDisabled(endpoint: string, members: MemberEntry[], selectedCards: number[]): number[] {
    return selectedCards.filter(id => {
        const m = members.find(m => m.member_id === id);
        return m !== undefined && !memberDisabled(endpoint, m);
    })
}

interface MemberSelectModalProps {
    config: ModalConfig & { kind: 'member' };
    members: MemberEntry[];
    onClose: (cancel: boolean) => void;
    onApply: () => void;
}

export default function MemberSelectModal({ config, members, onApply, onClose }: MemberSelectModalProps) {
    const [selected, setSelected] = useState<string | null>(null);

    // Index by member_id so thumbnails can look up the full entry quickly
    const memberById = useMemo(
        () => new Map(members.map(m => [m.member_id, m])),
        [members],
    );

    return (
        <MemberSelect
            config={config}
            members={members}
            onClose={onClose}
            onGroupChange={() => setSelected(null)}
            onSelect={setSelected}
            onApply={onApply}
            selected={selected}
            tabulate={false}
            post={async (amount: number) => {
                const toUnlock = removeDisabled(config.endpoint, members, unfoldSelected(members, selected, 'member_id'));
                if (toUnlock.length > 0) {
                    await callBuilder(config.endpoint, {
                        [`${config.kind}_master_ids`]: toUnlock,
                        amount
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
                                selected={!disabled && selected === String(0) || String(selected) === g.group_id || selected === String(m.member_id)}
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
