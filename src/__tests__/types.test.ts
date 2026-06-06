import { describe, it, expect } from 'vitest';
import { groupsFromMembers, type MemberInfo } from '../components/accountBuilder/types';

const member = (overrides: Partial<MemberInfo> & { member_id: number }): MemberInfo => ({
    member_name: `Member ${overrides.member_id}`,
    group_id: 1,
    group_name: 'Group A',
    image_asset_path: '',
    ...overrides,
});

describe('groupsFromMembers', () => {
    it('returns an empty array for no members', () => {
        expect(groupsFromMembers([])).toEqual([]);
    });

    it('groups members by group_id', () => {
        const members = [
            member({ member_id: 1, group_id: 1, group_name: 'Aqours' }),
            member({ member_id: 2, group_id: 2, group_name: "μ's" }),
            member({ member_id: 3, group_id: 1, group_name: 'Aqours' }),
        ];
        const groups = groupsFromMembers(members);
        expect(groups).toHaveLength(2);
        const aqours = groups.find(g => g.group_name === 'Aqours')!;
        expect(aqours.members).toHaveLength(2);
        expect(aqours.members.map(m => m.member_id)).toEqual([1, 3]);
    });

    it('sorts groups by numeric group_id ascending', () => {
        const members = [
            member({ member_id: 10, group_id: 30, group_name: 'Nijigaku' }),
            member({ member_id: 11, group_id: 10, group_name: "μ's" }),
            member({ member_id: 12, group_id: 20, group_name: 'Aqours' }),
        ];
        const groups = groupsFromMembers(members);
        expect(groups.map(g => g.group_name)).toEqual(["μ's", 'Aqours', 'Nijigaku']);
    });

    it('pads group_id to 3 digits in the returned group_id string', () => {
        const members = [member({ member_id: 1, group_id: 5, group_name: 'Test' })];
        const [group] = groupsFromMembers(members);
        expect(group.group_id).toBe('005');
    });

    it('preserves all member fields within a group', () => {
        const m = member({ member_id: 42, group_id: 7, group_name: 'Liella', image_asset_path: '/img/42.png' });
        const [group] = groupsFromMembers([m]);
        expect(group.members[0]).toEqual(m);
    });
});
