
export function decodeHtml(s: string): string {
    const el = document.createElement('textarea');
    el.innerHTML = s;
    return el.value;
}