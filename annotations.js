const ANNOT_RE = /〖([^〖〗]*?)｜批注：([^〖〗]+?)〗|【批注：([^【】]+?)】/g;
export function parseInlineAnnotations(text) {
    const list = [];
    let idx = 0;
    ANNOT_RE.lastIndex = 0;
    let m;
    while((m = ANNOT_RE.exec(text)) !== null){
        idx += 1;
        const quote = m[1] ?? '';
        const note = (m[2] ?? m[3] ?? '').trim();
        list.push({
            id: `inline-${idx}-${m.index}`,
            quote,
            note,
            start: m.index,
            end: m.index + m[0].length,
            raw: m[0]
        });
    }
    return list;
}
export function stripInlineAnnotations(text) {
    return text.replace(ANNOT_RE, (_full, quote)=>quote ?? '');
}
export function formatInlineAnnotation(quote, note) {
    const cleanNote = note.trim().replace(/[〖〗【】]/g, '');
    const cleanQuote = quote.replace(/[〖〗]/g, '');
    if (cleanQuote.length > 0) {
        return `〖${cleanQuote}｜批注：${cleanNote}〗`;
    }
    return `【批注：${cleanNote}】`;
}
export function removeInlineAnnotationAt(text, start, end) {
    const segment = text.slice(start, end);
    const restored = stripInlineAnnotations(segment);
    return text.slice(0, start) + restored + text.slice(end);
}
export function formatFeedbackList(items) {
    if (items.length === 0) return '';
    const lines = [
        `【修改批注（共 ${items.length} 条）】`
    ];
    items.forEach((item, i)=>{
        const q = item.quote.trim();
        if (q) {
            lines.push(`${i + 1}. 原文：「${q}」\n   意见：${item.note.trim()}`);
        } else {
            lines.push(`${i + 1}. 意见：${item.note.trim()}`);
        }
    });
    return lines.join('\n');
}
