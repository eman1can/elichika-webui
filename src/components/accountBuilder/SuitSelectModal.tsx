import { useState } from 'react';
import CardSelect from './CardSelect';
import { SuitThumbnail } from './Thumbnail';
import type { SuitEntry } from './types';
import { unfoldSelected } from './utils';
import { useBuilderStore, selectSuits } from './store';

function removeDisabled(suits: SuitEntry[], ids: number[]): number[] {
    return ids.filter(id => {
        const s = suits.find(s => s.suit_id === id);
        return s !== undefined && !s.owned;
    });
}

export default function SuitSelectModal() {
    const modal       = useBuilderStore(s => s.modal);
    const suits       = useBuilderStore(selectSuits).data;
    const closeModal  = useBuilderStore(s => s.closeModal);
    const refetch     = useBuilderStore(s => s.refetch);
    const callBuilder = useBuilderStore(s => s.callBuilder);

    const [selected, setSelected] = useState<string | null>(null);

    const config = modal?.kind === 'suit' ? modal : null;
    if (!config) return null;

    return (
        <CardSelect
            config={config}
            items={suits}
            selected={selected}
            onSelect={setSelected}
            onClose={cancel => closeModal(cancel)}
            onApply={() => refetch('suits')}
            post={async (amount) => {
                const toUnlock = removeDisabled(
                    suits,
                    unfoldSelected(suits, selected, 'suit_id'),
                );
                if (toUnlock.length > 0) {
                    await callBuilder(config.endpoint, {
                        [`${config.kind}_master_ids`]: toUnlock,
                        amount,
                    });
                }
            }}
            renderItems={memberId =>
                suits
                    .filter(s => s.member_id === memberId)
                    .sort((a, b) => a.suit_id - b.suit_id)
                    .map(s => (
                        <SuitThumbnail
                            key={s.suit_id}
                            item={s}
                            selected={!s.owned && (
                                selected === '0' ||
                                selected === String(s.group_id).padStart(3, '0') ||
                                selected === String(s.member_id) ||
                                selected === String(s.suit_id)
                            )}
                            disabled={s.owned}
                            onSelect={() => { if (!s.owned) setSelected(String(s.suit_id)); }}
                        />
                    ))
            }
        />
    );
}
