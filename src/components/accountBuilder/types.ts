import type {DataKey} from "./store.ts";

export interface UserInfo {
    money: number;
    experience: number;
    user_experience: number;
    lp: number;
    ap: number;
    sns_coin: number;
    subscription_coin: number;
    login_days: number;
    story_finished: boolean;
}

export interface MemberInfo {
    member_id: number;
    member_name: string;
    group_id: number;
    group_name: string;
    image_asset_path: string;
}

export interface MemberEntry extends MemberInfo {
    card_id: number;
    love_level: number;
    is_love_level_maxed: boolean;
    is_love_panel_maxed: boolean;
    is_all_story_unlocked: boolean;
}

export interface CardEntry extends MemberInfo {
    card_id: number;
    card_name: string;
    grade: number;
    rarity: number;
    is_all_training_activated: boolean;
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
    image_asset_path: string;
}

export interface NaviVoiceEntry {
    id: number;
    name: string;
    description: string;
    sound_asset_path: string;
    member_id: number;
    member_name: string;
    group_id: number;
    group_name: string;
    display_order: number;
    release_route: number;
    release_value: number;
    owned: boolean;
}

export interface StoryChapter {
    id: number;
    chapter: number;
    title: string;
    description: string;
    image_asset_path: string;
    is_new: boolean;
}

export interface StoryEntry {
    id: number;
    title: string;
    description: string;
    display_order: number;
    image_asset_path: string;
    chapters: Array<StoryChapter>;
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
                group_id: String(m.group_id).padStart(3, '0'),
                group_name: m.group_name,
                members: [],
            });
        }
        map.get(m.group_id)!.members.push(m);
    }
    return [...map.values()].sort((a, b) => Number.parseInt(a.group_id) - Number.parseInt(b.group_id));
}

export type ModalConfig =
    | { kind: 'amount'; title: string; description: string; endpoint: string; amountKey: string; min: number; max: number; extraFields?: Record<string, string> }
    | { kind: 'confirm'; title: string; description: string; endpoint: string; requiresCheck?: boolean; extraFields?: Record<string, string> }
    | { kind: 'member'; title: string; endpoint: string; withAmount?: { key: string; min: number; max: number } }
    | { kind: 'card'; title: string; endpoint: string; withAmount?: { key: string; min: number; max: number } }
    | { kind: 'suit'; title: string; endpoint: string; withAmount?: null }
    | { kind: 'background'; title: string; endpoint: string }
    | { kind: 'voice'; title: string; endpoint: string; withAmount?: null }
    | { kind: 'story'; title: string; endpoint: string; name: DataKey };

export interface EventEntry {
    id: number;
    event_type: number;
    title: string;
    image_asset_path: string;
    release_order: number;
}

export interface EventStoryEntry {
    story_event_id: number;
    title: string;
    description: string;
    image_asset_path: string;
    chapter: number;
    is_new: boolean;
}
