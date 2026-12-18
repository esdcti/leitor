/* Renderizador Markdown seguro (escapa todo HTML do conteúdo).
   Suporta: títulos, parágrafos, **negrito**, *itálico*, ~~riscado~~, ==marca==, `código`, blocos ```,
   citações >, caixas de destaque > [!DICA], listas (aninhadas e checklists), tabelas, links,
   imagens ![alt](https://… ou data:image/…), fórmulas $…$ / $$…$$ e diagramas ```mermaid. */
(function (raiz) {
  'use strict';

  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const ROTULOS = {
    nota: 'Nota',
    dica: 'Dica',
    importante: 'Importante',
    atencao: 'Atenção',
    perigo: 'Cuidado',
  };
  const TIPOS = {
    note: 'nota',
    nota: 'nota',
    info: 'nota',
    tip: 'dica',
    dica: 'dica',
    important: 'importante',
    importante: 'importante',
    warning: 'atencao',
    atencao: 'atencao',
    atenção: 'atencao',
    aviso: 'atencao',
    caution: 'perigo',
    cuidado: 'perigo',
    perigo: 'perigo',
    danger: 'perigo',
  };
  const ICONES = { nota: 'ℹ', dica: '💡', importante: '❗', atencao: '⚠', perigo: '⛔' };

  const mathHTML = (tex, bloco) => {
    const tag = bloco ? 'div' : 'span';
    return `<${tag} class="math${bloco ? ' math-bloco' : ''}" data-tex="${esc(tex.trim())}">${esc(tex)}</${tag}>`;
  };

  const SRC_IMG = '((?:https:\\/\\/|data:image\\/)[^\\s)]+)';
  const RE_IMG = new RegExp(`!\\[([^\\]]*)\\]\\(\\s*${SRC_IMG}(?:\\s+"([^"]*)")?\\s*\\)`, 'g');
  const RE_IMG_SO = new RegExp(`^!\\[([^\\]]*)\\]\\(\\s*${SRC_IMG}(?:\\s+"([^"]*)")?\\s*\\)$`);
  const imgHTML = (alt, src, tit) =>
    `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy"${tit ? ` title="${esc(tit)}"` : ''}>`;

  function inline(raw) {
    const guarda = [];
    const por = (html) => {
      guarda.push(html);
      return `\u0000${guarda.length - 1}\u0000`;
    };
    let s = String(raw);
    s = s.replace(/`([^`]+)`/g, (_, c) => por(`<code>${esc(c)}</code>`));
    s = s.replace(/\\\((.+?)\\\)/g, (_, t) => por(mathHTML(t, false)));
    s = s.replace(/(^|[^\\\w$])\$(?!\s)([^$\n]+?)(?<!\s)\$(?![\w$])/g, (_, p, t) => p + por(mathHTML(t, false)));
    s = s.replace(RE_IMG, (_, alt, src, tit) => por(imgHTML(alt, src, tit)));
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^\w])_([^_\s][^_]*?)_(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    s = s.replace(/==([^=\n]+)==/g, '<mark class="md-mark">$1</mark>');
    s = s.replace(/ {2,}\n|\\\n/g, '<br>');
    // eslint-disable-next-line no-control-regex
    return s.replace(/\u0000(\d+)\u0000/g, (_, i) => guarda[i]);
  }

  const blank = (l) => /^\s*$/.test(l);
  const indent = (l) => l.match(/^\s*/)[0].length;
  const RE = {
    fence: /^\s*```\s*([\w+#.-]*)/,
    heading: /^\s{0,3}(#{1,6})\s+(.*)$/,
    hr: /^\s{0,3}([-*_])(\s*\1){2,}\s*$/,
    quote: /^\s*>/,
    item: /^\s*([-*+]|\d+[.)])\s+(.*)$/,
    tableSep: /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/,
    math: /^\s*(\$\$|\\\[)/,
  };
  const startsBlock = (l, next) =>
    RE.fence.test(l) ||
    RE.heading.test(l) ||
    RE.hr.test(l) ||
    RE.quote.test(l) ||
    RE.item.test(l) ||
    RE.math.test(l) ||
    (l.includes('|') && next !== undefined && RE.tableSep.test(next));

  const isOrd = (l) => /^\s*\d/.test(l);

  function dedent(ls) {
    const min = Math.min(...ls.filter((l) => !blank(l)).map(indent));
    return ls.map((l) => l.slice(Number.isFinite(min) ? min : 0)).join('\n');
  }

  let nivel = 1; // nível do menor título do documento vira <h2>

  function list(lines, i) {
    const base = indent(lines[i]);
    const ordered = isOrd(lines[i]);
    const items = [];
    while (i < lines.length) {
      const l = lines[i];
      if (blank(l)) {
        let j = i + 1;
        while (j < lines.length && blank(lines[j])) j++;
        if (
          j < lines.length &&
          indent(lines[j]) >= base &&
          (indent(lines[j]) > base || (RE.item.test(lines[j]) && isOrd(lines[j]) === ordered))
        ) {
          if (items.length && indent(lines[j]) > base) items[items.length - 1].push('');
          i = j;
          continue;
        }
        break;
      }
      const m = l.match(RE.item);
      const ind = indent(l);
      if (m && ind === base) {
        if (isOrd(l) !== ordered) break;
        items.push([m[2]]);
        i++;
      } else if (ind > base && items.length) {
        items[items.length - 1].push(l);
        i++;
      } else break;
    }
    const tag = ordered ? 'ol' : 'ul';
    const html = items
      .map(([first, ...rest]) => {
        const sub = rest.length ? render(dedent(rest), false) : '';
        const t = /^\[([ xX])\]\s+/.exec(first);
        if (t) {
          const feita = t[1] !== ' ';
          return `<li class="tarefa${feita ? ' feita' : ''}">${inline(first.slice(t[0].length))}${sub}</li>`;
        }
        return `<li>${inline(first)}${sub}</li>`;
      })
      .join('');
    return [`<${tag}>${html}</${tag}>`, i];
  }

  function table(lines, i) {
    const row = (l) =>
      l
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim());
    const head = row(lines[i]);
    const al = row(lines[i + 1]).map((c) =>
      c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : ''
    );
    i += 2;
    const rows = [];
    while (i < lines.length && !blank(lines[i]) && lines[i].includes('|')) rows.push(row(lines[i++]));
    const cell = (t, c, k) => `<${t}${al[k] ? ` style="text-align:${al[k]}"` : ''}>${inline(c || '')}</${t}>`;
    const thead = `<tr>${head.map((c, k) => cell('th', c, k)).join('')}</tr>`;
    const tbody = rows.map((r) => `<tr>${head.map((_, k) => cell('td', r[k], k)).join('')}</tr>`).join('');
    return [`<div class="table-wrap"><table><thead>${thead}</thead><tbody>${tbody}</tbody></table></div>`, i];
  }

  function quote(buf) {
    const m = /^\s*\[!([^\]]+)\]\s*(.*)$/.exec(buf[0] || '');
    const tipo = m && TIPOS[m[1].trim().toLowerCase()];
    if (!tipo) return `<blockquote>${render(buf.join('\n'), false)}</blockquote>`;
    const titulo = m[2].trim() ? inline(m[2].trim()) : esc(api.rotulos[tipo] || ROTULOS[tipo]);
    const corpo = render(buf.slice(1).join('\n'), false);
    return `<div class="callout callout-${tipo}" role="note"><div class="callout-tit"><span aria-hidden="true">${ICONES[tipo]}</span> ${titulo}</div>${corpo}</div>`;
  }

  function render(src, raiz = true) {
    if (raiz) {
      const semCodigo = String(src || '').replace(/```[\s\S]*?```/g, '');
      const ns = [...semCodigo.matchAll(/^\s{0,3}(#{1,6})\s/gm)].map((m) => m[1].length);
      nivel = ns.length ? Math.min(...ns) : 1;
    }
    const lines = String(src || '')
      .replace(/\r\n?/g, '\n')
      .split('\n');
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      let m;
      if (blank(l)) {
        i++;
        continue;
      }
      if ((m = l.match(RE.fence))) {
        const lang = m[1].toLowerCase();
        const buf = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        const codigo = buf.join('\n');
        const attrLang = lang ? ` data-lang="${esc(lang)}"` : '';
        const classe = lang ? ` class="language-${esc(lang)}"` : '';
        const pre = `<pre class="code"${attrLang}><code${classe}>${esc(codigo)}</code></pre>`;
        out.push(lang === 'mermaid' ? `<div class="mermaid-bloco" data-src="${esc(codigo)}">${pre}</div>` : pre);
        continue;
      }
      if ((m = l.match(RE.math))) {
        const fim = m[1] === '$$' ? '$$' : '\\]';
        const resto = l.replace(RE.math, '');
        const buf = [];
        if (resto.includes(fim)) {
          buf.push(resto.slice(0, resto.indexOf(fim)));
          i++;
        } else {
          buf.push(resto);
          i++;
          while (i < lines.length && !lines[i].includes(fim)) buf.push(lines[i++]);
          if (i < lines.length) buf.push(lines[i].slice(0, lines[i].indexOf(fim)));
          i++;
        }
        out.push(mathHTML(buf.join('\n'), true));
        continue;
      }
      if ((m = l.match(RE.heading))) {
        const n = Math.min(Math.max(m[1].length - nivel + 2, 2), 6);
        out.push(`<h${n}>${inline(m[2].replace(/\s+#+\s*$/, ''))}</h${n}>`);
        i++;
        continue;
      }
      if (RE.hr.test(l)) {
        out.push('<hr>');
        i++;
        continue;
      }
      if (RE.quote.test(l)) {
        const buf = [];
        while (i < lines.length && !blank(lines[i]) && (RE.quote.test(lines[i]) || buf.length)) {
          if (!RE.quote.test(lines[i]) && startsBlock(lines[i], lines[i + 1])) break;
          buf.push(lines[i++].replace(/^\s*>\s?/, ''));
        }
        out.push(quote(buf));
        continue;
      }
      if (l.includes('|') && i + 1 < lines.length && RE.tableSep.test(lines[i + 1])) {
        const [html, j] = table(lines, i);
        out.push(html);
        i = j;
        continue;
      }
      if (RE.item.test(l)) {
        const [html, j] = list(lines, i);
        out.push(html);
        i = j;
        continue;
      }
      const buf = [l];
      i++;
      while (i < lines.length && !blank(lines[i]) && !startsBlock(lines[i], lines[i + 1])) buf.push(lines[i++]);
      const texto = buf.map((s) => s.replace(/^\s+/, '')).join('\n');
      const so = RE_IMG_SO.exec(texto.trim());
      if (so) {
        const leg = so[3] || so[1];
        out.push(
          `<figure>${imgHTML(so[1], so[2], so[3])}${leg ? `<figcaption>${esc(leg)}</figcaption>` : ''}</figure>`
        );
      } else {
        out.push(`<p>${inline(texto).replace(/\n/g, ' ')}</p>`);
      }
    }
    return out.join('\n');
  }

  const api = { render, inline, esc, rotulos: { ...ROTULOS } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.MD = api;
})(typeof window !== 'undefined' ? window : globalThis);
