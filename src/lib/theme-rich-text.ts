<<<<<<< HEAD
const prefix = 'snapshop:rich-text:';
=======
﻿const prefix = 'snapshop:rich-text:';
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
const allowedTags = new Set(['b', 'strong', 'i', 'em', 'ul', 'ol', 'li', 'p', 'div', 'br', 'a']);

function escapeText(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function cleanRichText(html: string, inline = false) {
  return html.split(/(<[^>]*>)/g).map((token, index) => {
    if (index % 2 === 0) return token.replaceAll('<', '&lt;');
    const parts = token.match(/^<(\/)?([a-z]+)(?:\s[^>]*)?\s*\/?\s*>$/i);
    if (!parts) return '';
    const tag = parts[2]!.toLowerCase();
    if (!allowedTags.has(tag)) return '';
    if (inline && ['div', 'p', 'br', 'ul', 'ol', 'li'].includes(tag)) return parts[1] ? '' : ' ';
    if (parts[1]) return tag === 'br' ? '' : '</' + tag + '>';
    if (tag !== 'a') return '<' + tag + '>';
    const href = token.match(/\shref=(?:"([^"]*)"|'([^']*)')/i);
    const url = href?.[1] ?? href?.[2] ?? '';
    return /^(https?:\/\/|mailto:|tel:|\/(?![\\/]))/i.test(url) && !/[\u0000-\u001f]/.test(url) ? '<a href="' + escapeText(url.replaceAll('&amp;', '&')) + '">' : '<a>';
  }).join('');
}

export function richTextHtml(value: string, inline = false) {
  return value.startsWith(prefix) ? cleanRichText(value.slice(prefix.length), inline)
    : escapeText(value).replaceAll('\n', inline ? ' ' : '<br>');
}

export function storeRichText(html: string, inline = false) {
  return prefix + cleanRichText(html, inline);
}
