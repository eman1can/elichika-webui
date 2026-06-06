import { describe, it, expect } from 'vitest';
import { unfoldSelected } from '../components/accountBuilder/utils';
import type { MemberInfo } from '../components/accountBuilder/types';

const m = (member_id: number, group_id: number): MemberInfo => ({
    member_id,
    group_id,
    member_name: `M${member_id}`,
    group_name: `G${group_id}`,
    image_asset_path: '',
});

// Three members in group 1, two in group 5
const ITEMS = [
    m(10, 1), m(11, 1), m(12, 1),
    m(20, 5), m(21, 5),
];

describe('unfoldSelected', () => {
    it('returns [] when selected is null', () => {
        expect(unfoldSelected(ITEMS, null, 'member_id')).toEqual([]);
    });

    it('returns all item keys when selected is "0"', () => {
        expect(unfoldSelected(ITEMS, '0', 'member_id')).toEqual([10, 11, 12, 20, 21]);
    });

    it('returns all members in a group when selected matches padded group_id', () => {
        // group_id=1 pads to "001"
        expect(unfoldSelected(ITEMS, '001', 'member_id')).toEqual([10, 11, 12]);
        expect(unfoldSelected(ITEMS, '005', 'member_id')).toEqual([20, 21]);
    });

    it('returns all members with matching member_id when selected is a member string', () => {
        expect(unfoldSelected(ITEMS, '11', 'member_id')).toEqual([11]);
        expect(unfoldSelected(ITEMS, '20', 'member_id')).toEqual([20]);
    });

    it('falls back to parsing the string as a single id when nothing matches', () => {
        expect(unfoldSelected(ITEMS, '999', 'member_id')).toEqual([999]);
    });

    it('works with a different key (e.g. card_id)', () => {
        const cards = [
            { ...m(1, 1), card_id: 100 },
            { ...m(2, 1), card_id: 200 },
        ] as (MemberInfo & { card_id: number })[];
        expect(unfoldSelected(cards, '0', 'card_id' as keyof typeof cards[0])).toEqual([100, 200]);
        expect(unfoldSelected(cards, '001', 'card_id' as keyof typeof cards[0])).toEqual([100, 200]);
    });
});
