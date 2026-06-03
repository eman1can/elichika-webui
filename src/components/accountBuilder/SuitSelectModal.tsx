import { useState } from 'react';
import CardSelect from './CardSelect';
import { SuitThumbnail } from './Thumbnail';
import type {SuitEntry, ModalConfig} from './types';
import {callBuilder} from "./builderApi.ts";
import {unfoldSelected} from "./utils";

interface SuitSelectModalProps {
    config: ModalConfig & { kind: 'suit' };
    suits: SuitEntry[];
    onClose: (cancel: boolean) => void;
    onApply: () => void;
}

function removeDisabled(suits: SuitEntry[], selectedSuits: number[]): number[] {
    return selectedSuits.filter(id => {
        const c = suits.find(c => c.suit_id === id);
        return c !== undefined && c.owned === false;
    });
}

export default function SuitSelectModal({ config, suits, onApply, onClose }: SuitSelectModalProps) {
    const [selected, setSelected] = useState<string | null>(null);

    return (
        <CardSelect
            config={config}
            items={suits}
            selected={selected}
            onSelect={setSelected}
            onClose={onClose}
            onApply={onApply}
            post={async (amount: number) => {
                const toUnlock = removeDisabled(suits, unfoldSelected(suits, selected, 'suit_id'));
                if (toUnlock.length > 0) {
                    await callBuilder(config.endpoint, {
                        [`${config.kind}_master_ids`]: toUnlock,
                        amount
                    });
                }
            }}
            renderItems={memberId =>
                suits
                    .filter(c => c.member_id === memberId)
                    .sort((a, b) => a.suit_id - b.suit_id)
                    .map(c => (
                        <SuitThumbnail
                            key={c.suit_id}
                            item={c}
                            selected={
                            !c.owned && (
                                selected === '0' ||
                                selected === String(c.group_id).padStart(3, '0') ||
                                selected === String(c.member_id) ||
                                selected === String(c.suit_id))
                            }
                            disabled={c.owned}
                            onSelect={() => { if (!c.owned) setSelected(String(c.suit_id)); }}
                        />
                    ))
            }
        />
    );
}
