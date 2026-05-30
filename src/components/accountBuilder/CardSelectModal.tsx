import { useState } from 'react';
import CardSelect from './CardSelect';
import { CardThumbnail } from './Thumbnail';
import type { CardEntry, ModalConfig } from './types';

interface CardSelectModalProps {
    config: ModalConfig & { kind: 'card' };
    cards: CardEntry[];
    onClose: (cancel: boolean) => void;
}

/** Returns true when a card should be greyed out and unselectable for the given endpoint. */
function cardDisabled(endpoint: string, card: CardEntry): boolean {
    const action = endpoint.split('/').pop();
    if (action === 'add_card')       return card.grade >= 0;  // already owned
    if (action === 'mlb')            return card.grade < 0;   // not owned
    if (action === 'practice_cards') return card.grade < 0;   // not owned
    return false;
}

export default function CardSelectModal({ config, cards, onClose }: CardSelectModalProps) {
    const [selected, setSelected] = useState<string | null>(null);

    return (
        <CardSelect
            config={config}
            items={cards}
            selected={selected}
            onSelect={setSelected}
            onClose={onClose}
            renderItems={memberId =>
                cards
                    .filter(c => c.member_id === memberId)
                    .sort((a, b) => a.card_id - b.card_id)
                    .map(c => {
                        const disabled = cardDisabled(config.endpoint, c);
                        return (
                            <CardThumbnail
                                key={c.card_id}
                                item={c}
                                selected={
                                !disabled && (
                                    selected === '0' ||
                                    selected === String(c.group_id).padStart(3, '0') ||
                                    selected === String(c.member_id) ||
                                    selected === String(c.card_id))
                                }
                                disabled={disabled}
                                onSelect={() => { if (!disabled) setSelected(String(c.card_id)); }}
                            />
                        );
                    })
            }
        />
    );
}
