export interface MemberInfo {
    member_id: number;
    member_name: string;
    group_id: number;
    group_name: string;
}

export interface MemberEntry extends MemberInfo {
    card_id: number;
    love_level: number;
}

export interface CardEntry extends MemberInfo {
    card_id: number;
    card_name: string;
    grade: number;
    rarity: number;
}

export interface SuitEntry extends MemberInfo {
    suit_id: number;
    suit_name: string;
    owned: boolean;
}

export interface BackgroundEntry {
    id: number;
    name: string;
    display_order: number;
    owned: boolean;
}

export interface NaviVoiceEntry {
    id: number;
    name: string;
    member_id: number;
    member_name: string;
    group_id: number;
    group_name: string;
    display_order: number;
    release_route: number;
    release_value: number;
    owned: boolean;
    has_sound: boolean;
}

export interface Group {
    group_id: string;
    group_name: string;
    members: MemberInfo[];
}

export function groupsFromMembers(members: MemberInfo[]): Group[] {
    const map = new Map<number, Group>();
    for (const m of members) {
        if (!map.has(m.group_id)) {
            map.set(m.group_id, {
                group_id: `${m.group_id}`.padStart(3, '0'),
                group_name: m.group_name,
                members: [],
            });
        }
        map.get(m.group_id)!.members.push(m);
    }
    return [...map.values()].sort((a, b) => Number.parseInt(a.group_id) - Number.parseInt(b.group_id));
}

export type ModalConfig =
    | {
    kind: 'amount';
    title: string;
    description: string;
    endpoint: string;
    amountKey: string;
    min: number;
    max: number;
    extraFields?: Record<string, string>;
}
    | {
    kind: 'confirm';
    title: string;
    description: string;
    endpoint: string;
    requiresCheck?: boolean;
    extraFields?: Record<string, string>;
}
    | {
    kind: 'character';
    title: string;
    endpoint: string;
    withAmount?: { key: string; min: number; max: number };
}
    | {
    kind: 'card';
    title: string;
    endpoint: string;
    withAmount?: { key: string; min: number; max: number };
}
    | {
    kind: 'costume';
    title: string;
    endpoint: string;
    withAmount?: null;
}
    | {
    kind: 'background';
    title: string;
    endpoint: string;
}
    | {
    kind: 'voice';
    title: string;
    endpoint: string;
    withAmount?: null;
};
