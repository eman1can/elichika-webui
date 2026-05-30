import { useState } from 'react';
import CardSelect from './CardSelect';
import { SuitThumbnail } from './Thumbnail';
import type { SuitEntry, ModalConfig } from './types';

interface CostumeSelectModalProps {
    config: ModalConfig & { kind: 'costume' };
    costumes: SuitEntry[];
    onClose: (cancel: boolean) => void;
}

export default function CostumeSelectModal({ config, costumes, onClose }: CostumeSelectModalProps) {
    const [selected, setSelected] = useState<string | null>(null);

    return (
        <CardSelect
            config={config}
            items={costumes}
            selected={selected}
            onSelect={setSelected}
            onClose={onClose}
            renderItems={memberId =>
                costumes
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
