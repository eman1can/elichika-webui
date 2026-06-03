import { useState } from 'react';
import CardSelect from './CardSelect';
import { CardThumbnail } from './Thumbnail';
import type {CardEntry, ModalConfig} from './types';
import {callBuilder} from "./builderApi.ts";
import {unfoldSelected} from "./utils.ts";

interface CardSelectModalProps {
    config: ModalConfig & { kind: 'card' };
    cards: CardEntry[];
    onApply: () => void;
    onClose: (cancel: boolean) => void;
}

/** Returns true when a card should be greyed out and unselectable for the given endpoint. */
function cardDisabled(endpoint: string, card: CardEntry): boolean {
    const action = endpoint.split('/').pop();
    if (action === 'add_card')       return card.grade >= 0;
    if (action === 'limit_break')    return card.grade < 0 || card.grade == 5;
    if (action === 'practice_card')    return card.grade < 0 || card.is_all_training_activated;
    return false;
}

function removeDisabled(endpoint: string, cards: CardEntry[], selectedCards: number[]): number[] {
    return selectedCards.filter(id => {
        const c = cards.find(c => c.card_id === id);
        return c !== undefined && !cardDisabled(endpoint, c);
    })
}

export default function CardSelectModal({ config, cards, onApply, onClose }: CardSelectModalProps) {
    const [selected, setSelected] = useState<string | null>(null);

    return (
        <CardSelect
            config={config}
            items={cards}
            selected={selected}
            onSelect={setSelected}
            onClose={onClose}
            onApply={onApply}
            post={async (amount: number) => {
                const toUnlock = removeDisabled(config.endpoint, cards, unfoldSelected(cards, selected, 'card_id'));
                if (toUnlock.length > 0) {
                    await callBuilder(config.endpoint, {
                        [`${config.kind}_master_ids`]: toUnlock,
                        amount
                    });
                }
            }}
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
                                onSelect={() => { if (!disabled) setSelected(String(c.card_id)); }}
                                disabled={disabled}
                            />
                        );
                    })
            }
        />
    );
}
