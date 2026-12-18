/* Renderizador Markdown mínimo e seguro (escapa HTML do conteúdo).
   Suporta: títulos, parágrafos, **negrito**, *itálico*, ~~riscado~~, `código`,
   blocos ``` , citações >, listas (aninhadas), tabelas, links e ---. */
const MD = (() => {
  const esc = (s) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function inline(s) {
    s = esc(s);
    const codes = [];
    s = s.replace(/`([^`]+)`/g, (_, c) => {
      codes.push(c);
      return `\u0000${codes.length - 1}\u0000`;
    });
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^\w])_([^_\s][^_]*?)_(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    s = s.replace(/ {2,}\n|\\\n/g, '<br>');
    s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
    return s;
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
  };
  const startsBlock = (l, next) =>
    RE.fence.test(l) || RE.heading.test(l) || RE.hr.test(l) || RE.quote.test(l) || RE.item.test(l) ||
    (l.includes('|') && next !== undefined && RE.tableSep.test(next));

  const isOrd = (l) => /^\s*\d/.test(l);
  function list(lines, i) {
    const base = indent(lines[i]);
    const ordered = isOrd(lines[i]);
    const items = [];
    while (i < lines.length) {
      const l = lines[i];
      if (blank(l)) {
        let j = i + 1;
        while (j < lines.length && blank(lines[j])) j++;
        if (j < lines.length && indent(lines[j]) >= base &&
            (indent(lines[j]) > base || (RE.item.test(lines[j]) && isOrd(lines[j]) === ordered))) {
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
        if (t) return `<li class="tarefa${t[1] !== ' ' ? ' feita' : ''}">${inline(first.slice(t[0].length))}${sub}</li>`;
        return `<li>${inline(first)}${sub}</li>`;
      })
      .join('');
    return [`<${tag}>${html}</${tag}>`, i];
  }

  function dedent(ls) {
    const min = Math.min(...ls.filter((l) => !blank(l)).map(indent));
    return ls.map((l) => l.slice(Number.isFinite(min) ? min : 0)).join('\n');
  }

  function table(lines, i) {
    const row = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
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

  let nivel = 1; // nível do menor título do documento vira <h2>
  function render(src, raiz = true) {
    if (raiz) {
      const semCodigo = String(src || '').replace(/```[\s\S]*?```/g, '');
      const ns = [...semCodigo.matchAll(/^\s{0,3}(#{1,6})\s/gm)].map((m) => m[1].length);
      nivel = ns.length ? Math.min(...ns) : 1;
    }
    const lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      let m;
      if (blank(l)) { i++; continue; }
      if ((m = l.match(RE.fence))) {
        const lang = m[1];
        const buf = [];
        i++;
        while (i < lines.length && !/^\s*```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        out.push(`<pre class="code"${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(buf.join('\n'))}</code></pre>`);
        continue;
      }
      if ((m = l.match(RE.heading))) {
        const n = Math.min(Math.max(m[1].length - nivel + 2, 2), 6);
        out.push(`<h${n}>${inline(m[2].replace(/\s+#+\s*$/, ''))}</h${n}>`);
        i++;
        continue;
      }
      if (RE.hr.test(l)) { out.push('<hr>'); i++; continue; }
      if (RE.quote.test(l)) {
        const buf = [];
        while (i < lines.length && !blank(lines[i]) && (RE.quote.test(lines[i]) || buf.length)) {
          if (!RE.quote.test(lines[i]) && startsBlock(lines[i], lines[i + 1])) break;
          buf.push(lines[i++].replace(/^\s*>\s?/, ''));
        }
        out.push(`<blockquote>${render(buf.join('\n'), false)}</blockquote>`);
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
      out.push(`<p>${inline(buf.map((s) => s.replace(/^\s+/, '')).join('\n')).replace(/\n/g, ' ')}</p>`);
    }
    return out.join('\n');
  }

  return { render, inline, esc };
})();
