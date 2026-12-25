import { stripInlineAnnotations } from './annotations.js';
const DIVIDER_RE = /^[=\-─━_*]{6,}$/;
const BODY_START_RE = /^(?:【?(?:正文|口播正文)(?:[｜|:：].*?)?】?)$/;
const FOOTER_START_RE = /^【(?:全片配乐|配乐与剪辑|剪辑衔接|剪辑备忘|多平台标题|多平台发布|多平台备选|发布文案|标题\s*\/|BGM\s*Credits|前5置顶|拓展备选)/i;
const PLACEHOLDER_START_RE = /^【(?:待补位|待补充|占位)/;
const ASSET_START_RE = /^【(?:已有素材|素材复用|素材补采|素材提示|素材清单|画面素材)/;
const CUE_LINE_RE = /^(?:\[(?:画面|BGM|音效|镜头|字幕|转场|剪辑|节奏|配乐|停顿|情绪)[^\]]*\]|【(?:画面|BGM|音效|镜头|字幕|转场|配乐)[^】]*】|(?:画面|BGM|音效|配乐|镜头)[：:])/i;
const CHAPTER_HEADING_RE = /^【[^【】]{1,48}】$/;
const MD_HEADING_RE = /^#{1,3}\s+/;
const ASSET_BULLET_RE = /^(?:[-•]\s*)?(?:复用|补采|素材|参考来源|出处|备注)[：:]/;
const HEADER_META_LINE_RE = /^(?:版本说明|时态基准|结构形态|目标时长|预计时长|适用账号|文案定位)[：:]/;
const INLINE_CUE_RE = /\[(?:画面|BGM|音效|镜头|字幕|转场|剪辑|节奏|配乐|停顿|情绪)[^\]]*\]/gi;
const PAREN_NOTE_RE = /（[^（）]*）/g;
export function classifyScriptLines(lines) {
    const cleaned = lines.map((line)=>stripInlineAnnotations(line).trim());
    const hasExplicitBodyStart = cleaned.some((l)=>BODY_START_RE.test(l));
    const hasLeadingMeta = !hasExplicitBodyStart && cleaned.slice(0, 12).some((l)=>HEADER_META_LINE_RE.test(l));
    let section = hasExplicitBodyStart || hasLeadingMeta ? 'header' : 'body';
    let subBlock = 'none';
    return cleaned.map((trimmed)=>{
        if (!trimmed) {
            if (section === 'body') {
                subBlock = 'none';
            }
            return 'empty';
        }
        if (DIVIDER_RE.test(trimmed)) {
            subBlock = 'none';
            if (section === 'header' && !hasExplicitBodyStart) {
                section = 'body';
            }
            return 'divider';
        }
        if (BODY_START_RE.test(trimmed)) {
            section = 'body';
            subBlock = 'none';
            return 'chapter';
        }
        if (FOOTER_START_RE.test(trimmed)) {
            section = 'footer';
            subBlock = 'none';
            return 'meta';
        }
        if (section === 'header' || section === 'footer') {
            return 'meta';
        }
        if (PLACEHOLDER_START_RE.test(trimmed)) {
            subBlock = 'placeholder';
            return 'meta';
        }
        if (ASSET_START_RE.test(trimmed)) {
            subBlock = 'asset';
            return 'asset';
        }
        if (CUE_LINE_RE.test(trimmed)) {
            subBlock = 'none';
            return 'cue';
        }
        if (subBlock === 'placeholder') {
            return 'meta';
        }
        if (subBlock === 'asset') {
            return 'asset';
        }
        if (CHAPTER_HEADING_RE.test(trimmed) || MD_HEADING_RE.test(trimmed)) {
            return 'chapter';
        }
        if (ASSET_BULLET_RE.test(trimmed)) {
            return 'asset';
        }
        return 'body';
    });
}
export function extractSpokenBodyText(raw) {
    const lines = raw.split(/\r?\n/);
    const kinds = classifyScriptLines(lines);
    const spokenParts = [];
    let hasNonBody = false;
    for(let i = 0; i < lines.length; i += 1){
        const kind = kinds[i];
        if (kind === 'body') {
            const noAnnot = stripInlineAnnotations(lines[i]);
            const noInlineCue = noAnnot.replace(INLINE_CUE_RE, '');
            const noParens = noInlineCue.replace(PAREN_NOTE_RE, '');
            spokenParts.push(noParens);
        } else if (kind !== 'empty') {
            hasNonBody = true;
        }
    }
    return {
        spoken: spokenParts.join('\n'),
        hasNonBody
    };
}
export function countSpokenStats(raw, charsPerSec = 5.6) {
    const totalClean = stripInlineAnnotations(raw);
    const totalCjk = (totalClean.match(/[\u4e00-\u9fff]/g) ?? []).length;
    const { spoken, hasNonBody } = extractSpokenBodyText(raw);
    const spokenCjk = (spoken.match(/[\u4e00-\u9fff]/g) ?? []).length;
    const seconds = Math.round(spokenCjk / charsPerSec);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    const duration = spokenCjk === 0 ? '0秒' : mins > 0 ? `${mins}分${secs < 10 ? `0${secs}` : secs}秒` : `${secs}秒`;
    return {
        spokenCjk,
        totalCjk,
        duration,
        hasNonBody
    };
}
