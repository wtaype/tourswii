// src/feature/blog/lib/procesarmd.js
// ⚡ Motor Ligero Markdown -> HTML + TOC + Lectura (Compilado en SSG y Live Preview)

const ALERT_TITLES = {
  NOTE:      { es: 'Nota',       en: 'Note',      pt: 'Nota',       fr: 'Note',         de: 'Hinweis',     nl: 'Opmerking', it: 'Nota',       ja: 'メモ',   zh: '提示', ko: '참고' },
  TIP:       { es: 'Consejo',    en: 'Tip',       pt: 'Dica',       fr: 'Conseil',      de: 'Tipp',        nl: 'Tip',       it: 'Consiglio',  ja: 'コツ',   zh: '技巧', ko: '팁' },
  WARNING:   { es: 'Atención',   en: 'Warning',   pt: 'Atenção',    fr: 'Attention',    de: 'Warnung',     nl: 'Let op',    it: 'Attenzione', ja: '注意',   zh: '注意', ko: '주의' },
  IMPORTANT: { es: 'Importante', en: 'Important', pt: 'Importante', fr: 'Important',    de: 'Wichtig',     nl: 'Belangrijk',it: 'Importante', ja: '重要',   zh: '重要', ko: '중요' },
  CAUTION:   { es: 'Precaución', en: 'Caution',   pt: 'Cuidado',    fr: 'Précaution',   de: 'Vorsicht',    nl: 'Pas op',    it: 'Cautela',    ja: '警告',   zh: '警告', ko: '경고' }
};

const ALERT_ICONS = {
  NOTE: 'fa-solid fa-circle-info',
  TIP: 'fa-solid fa-lightbulb',
  WARNING: 'fa-solid fa-triangle-exclamation',
  IMPORTANT: 'fa-solid fa-circle-exclamation',
  CAUTION: 'fa-solid fa-ban'
};

export const wiSanihtml = (html = '') =>
  String(html || '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/<\/?(iframe|embed|object|applet)\b[^>]*>/gi, '')
    .replace(/href\s*=\s*(['"]?)\s*javascript:[^>]*\1/gi, 'href="#"');

export const slugifyBlog = (text = '') =>
  String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

export const countWords = (text = '') => {
  const clean = String(text || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[#*_~`>[\]()!|]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const words = clean.length;
  return { words, min: Math.max(1, Math.ceil(words / 200)) };
};

export const extraerHeadings = (md = '') => {
  const clean = String(md || '').replace(/```[\s\S]*?```/g, '');
  const headings = [];
  let idx = 0;
  for (const line of clean.split('\n')) {
    const m = line.match(/^(#{2,3})\s+(.+?)(?:\s*\{#([a-zA-Z0-9_-]+)\})?\s*$/);
    if (!m) continue;
    const text = m[2].replace(/\*\*|\*|`/g, '').trim();
    const id = m[3] || `po_h_${idx++}_${slugifyBlog(text)}`;
    headings.push({ depth: m[1].length, text, id });
  }
  return headings;
};

const inlineMd = (str = '', preview = false) =>
  str
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => {
      const a = String(alt || '').replace(/"/g, '&quot;');
      const s = String(src || '').replace(/"/g, '&quot;');
      const imgTag = preview
        ? `<img alt="${a}" src="${s}" width="800" height="500" loading="lazy" class="wi_img_clickable" />`
        : `<img alt="${a}" src="/img.svg" data-src="${s}" width="800" height="500" loading="lazy" decoding="async" class="wi_img_clickable" />`;
      return `<figure class="po_figure">${imgTag}${a ? `<figcaption class="po_figcaption"><i class="fa-regular fa-image" aria-hidden="true"></i><span>${a}</span></figcaption>` : ''}</figure>`;
    })
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|\/[^)\s]*)\)/g, (_, txt, url) => {
      const ext = url.startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${url}"${ext}>${txt}</a>`;
    })
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/~~(.+?)~~/g, '<del>$1</del>');

/** Compila Markdown a HTML limpio. `preview:true` usa src directo en el editor; en SSG usa `/img.svg` + `data-src`. */
export function mdToHtml(md = '', lang = 'es', { preview = false } = {}) {
  if (!md) return '';

  const codeBlocks = [];
  const srcClean = String(md).replace(/\r\n/g, '\n').replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, (_, _l, code) => {
    const idx = codeBlocks.length;
    const esc = code.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    codeBlocks.push(`<pre class="po_pre"><code class="po_code_block">${esc}</code></pre>`);
    return `\n__CB_${idx}__\n`;
  });

  const lines = srcClean.split('\n');
  const out = [];
  let hIdx = 0;
  let listTag = '';
  let quoteLines = [];
  let tableRows = [];

  const closeList = () => {
    if (listTag) {
      out.push(`</${listTag}>`);
      listTag = '';
    }
  };

  const flushQuote = () => {
    if (!quoteLines.length) return;
    const first = quoteLines[0].trim();
    const am = first.match(/^\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\]$/i);
    if (am) {
      const type = am[1].toUpperCase();
      const title = ALERT_TITLES[type]?.[lang] || ALERT_TITLES[type]?.es || type;
      const body = quoteLines.slice(1).map((l) => inlineMd(l, preview)).join('<br/>');
      out.push(`<div class="po_alert po_alert_${type.toLowerCase()}"><div class="po_alert_title"><i class="${ALERT_ICONS[type]}" aria-hidden="true"></i> ${title}</div><p>${body}</p></div>`);
    } else {
      out.push(`<blockquote>${quoteLines.map((l) => inlineMd(l, preview)).join('<br/>')}</blockquote>`);
    }
    quoteLines = [];
  };

  const flushTable = () => {
    if (!tableRows.length) return;
    const rows = tableRows.filter((r) => !/^\|?[\s:-]+(\|[\s:-]+)+\|?$/.test(r.trim()));
    if (rows.length) {
      const parseCells = (r) => r.trim().replace(/^\|+|\|+$/g, '').split('|').map((c) => inlineMd(c.trim(), preview));
      const head = parseCells(rows[0]).map((c) => `<th>${c}</th>`).join('');
      const body = rows.slice(1).map((r) => `<tr>${parseCells(r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('');
      out.push(`<div class="po_table_wrap"><table><thead><tr>${head}</tr></thead>${body ? `<tbody>${body}</tbody>` : ''}</table></div>`);
    }
    tableRows = [];
  };

  for (const raw of lines) {
    const t = raw.trim();
    const cbMatch = t.match(/^__CB_(\d+)__$/);
    if (cbMatch) {
      closeList(); flushQuote(); flushTable();
      out.push(codeBlocks[Number(cbMatch[1])] || '');
      continue;
    }

    if (t.startsWith('>')) {
      closeList(); flushTable();
      quoteLines.push(t.replace(/^>\s?/, ''));
      continue;
    }
    flushQuote();

    if (/^\|.+\|$/.test(t)) {
      closeList();
      tableRows.push(t);
      continue;
    }
    flushTable();

    if (!t) { closeList(); continue; }
    if (/^---+$/.test(t)) { closeList(); out.push('<hr class="po_hr" />'); continue; }

    const hm = t.match(/^(#{2,4})\s+(.+?)(?:\s*\{#([a-zA-Z0-9_-]+)\})?\s*$/);
    if (hm) {
      closeList();
      const lvl = hm[1].length;
      const cleanTxt = hm[2].trim();
      const plain = cleanTxt.replace(/\*\*|\*|`/g, '');
      const id = hm[3] || `po_h_${hIdx++}_${slugifyBlog(plain)}`;
      out.push(`<h${lvl} id="${id}">${inlineMd(cleanTxt, preview)}</h${lvl}>`);
      continue;
    }

    const ulm = t.match(/^[-*]\s+(.+)$/);
    if (ulm) {
      if (listTag !== 'ul') { closeList(); out.push('<ul>'); listTag = 'ul'; }
      out.push(`<li>${inlineMd(ulm[1], preview)}</li>`);
      continue;
    }

    const olm = t.match(/^\d+\.\s+(.+)$/);
    if (olm) {
      if (listTag !== 'ol') { closeList(); out.push('<ol>'); listTag = 'ol'; }
      out.push(`<li>${inlineMd(olm[1], preview)}</li>`);
      continue;
    }

    closeList();
    const rendered = inlineMd(t, preview);
    out.push(rendered.startsWith('<figure') ? rendered : `<p>${rendered}</p>`);
  }

  closeList(); flushQuote(); flushTable();
  return wiSanihtml(out.join('\n'));
}
