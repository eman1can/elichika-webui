import type {MemberInfo} from "./types.ts";

export function unfoldSelected<T extends MemberInfo>(items: Array<T>, selected: string | null, key: keyof T): Array<number> {
    if (selected === null) return [];
    if (selected === '0') return items.map(c => c[key] as number);
    const byGroup = items.filter(c => String(c.group_id).padStart(3, '0') === selected);
    if (byGroup.length > 0) return byGroup.map(c => c[key] as number);
    const byMember = items.filter(c => String(c.member_id) === selected);
    if (byMember.length > 0) return byMember.map(c => c[key] as number);
    return [Number.parseInt(selected)];
}
