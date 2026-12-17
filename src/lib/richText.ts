/**
 * Product descriptions are written in the POS as a little HTML (paragraphs,
 * lists, bold). On the site only those formatting tags survive, with no
 * attributes at all; scripts, styles and frames go with their content, any
 * other tag goes and leaves its text. The placeholder the POS uses for "no
 * description" counts as none.
 */
const KEEP = new Set(['p', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'br']);
const DROP_WITH_CONTENT = /<(script|style|iframe|object|embed|template|noscript)\b[\s\S]*?(<\/\1\s*>|$)/gi;
const PLACEHOLDERS = new Set(['no description', 'لا يوجد وصف']);

const escapeText = (s: string) => s.replace(/&(?!(#\d+|#x[0-9a-f]+|[a-z]+);)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const safeHtml = (html: string | null | undefined): string => {
    const input = String(html || '').trim();
    if (!input || PLACEHOLDERS.has(input.toLowerCase())) return '';
    const withoutDangerous = input.replace(DROP_WITH_CONTENT, '');
    let out = '';
    let last = 0;
    const tag = /<\/?([a-z][a-z0-9]*)\b[^>]*>/gi;
    for (let m = tag.exec(withoutDangerous); m; m = tag.exec(withoutDangerous)) {
        out += escapeText(withoutDangerous.slice(last, m.index));
        const name = m[1].toLowerCase();
        if (KEEP.has(name)) out += name === 'br' ? '<br>' : m[0].startsWith('</') ? `</${name}>` : `<${name}>`;
        last = m.index + m[0].length;
    }
    out += escapeText(withoutDangerous.slice(last));
    return out.trim();
};

export const plainText = (html: string | null | undefined): string =>
    safeHtml(html)
        .replace(/<[^>]+>/g, ' ')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&')
        .replace(/\s+/g, ' ')
        .trim();
