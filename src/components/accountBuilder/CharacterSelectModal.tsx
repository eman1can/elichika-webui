import { useState, useMemo } from 'react';
import Box from '@mui/material/Box';
import MemberSelect from './MemberSelect';
import { MemberThumbnail } from './Thumbnail';
import type { MemberEntry, ModalConfig } from './types';
import Button from "@mui/material/Button";

interface CharacterSelectModalProps {
    config: ModalConfig & { kind: 'character' };
    members: MemberEntry[];
    onClose: (cancel: boolean) => void;
}

export default function CharacterSelectModal({ config, members, onClose }: CharacterSelectModalProps) {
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
            selected={selected}
            tabulate={false}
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
                        return (
                            <MemberThumbnail
                                key={m.member_id}
                                item={entry}
                                selected={selected === String(0) || String(selected) === g.group_id || selected === String(m.member_id)}
                                onSelect={() => setSelected(String(m.member_id))}
                            />
                        );
                    })}
                </Box>
            )}
        />
    );
}
