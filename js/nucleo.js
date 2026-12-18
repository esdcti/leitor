/* Núcleo: lógica pura (sem DOM), compartilhada pelo app e pelos testes automatizados. */
(function (raiz) {
  'use strict';

  const META = [
    'titulo',
    'subtitulo',
    'autor',
    'tema',
    'tags',
    'descricao',
    'cor',
    'capa',
    'icone',
    'idioma',
    'versao',
    'atualizado_em',
  ];

  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  const slug = (s) =>
    String(s)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'livro';

  const palavras = (t) => (String(t).match(/\S+/g) || []).length;

  const urlImagem = (u) => (typeof u === 'string' && /^(https:\/\/|data:image\/)/i.test(u.trim()) ? u.trim() : '');

  function normalizar(bruto, origem) {
    if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) throw new Error('JSON não é um objeto de livro');
    const titulo = String(bruto.titulo || bruto.title || '').trim();
    if (!titulo) throw new Error('Campo "titulo" ausente');
    const caps = bruto.capitulos || bruto.chapters;
    if (!Array.isArray(caps) || !caps.length) throw new Error(`"${titulo}": lista "capitulos" vazia ou ausente`);
    const capitulos = caps.map((c, i) => {
      c = c || {};
      let conteudo = c.conteudo ?? c.content ?? c.texto ?? '';
      if (Array.isArray(conteudo)) conteudo = conteudo.join('\n\n');
      conteudo = String(conteudo);
      const p = palavras(conteudo);
      return {
        numero: Number(c.numero) || i + 1,
        titulo: String(c.titulo || c.title || `Capítulo ${i + 1}`),
        resumo: c.resumo ? String(c.resumo) : '',
        conteudo,
        palavras: p,
        minutos: Number(c.tempo_leitura_min) || Math.max(1, Math.round(p / 200)),
      };
    });
    const livro = {
      id: slug(bruto.id || titulo),
      titulo,
      subtitulo: bruto.subtitulo ? String(bruto.subtitulo) : '',
      autor: bruto.autor ? String(bruto.autor) : '',
      tema: bruto.tema ? String(bruto.tema) : 'Geral',
      tags: Array.isArray(bruto.tags) ? bruto.tags.map(String) : [],
      descricao: bruto.descricao ? String(bruto.descricao) : '',
      cor: typeof bruto.cor === 'string' ? bruto.cor : '',
      capa: urlImagem(bruto.capa),
      icone: bruto.icone ? String(bruto.icone).slice(0, 8) : '',
      idioma: bruto.idioma ? String(bruto.idioma).slice(0, 12) : '',
      versao: Number(bruto.versao) || 1,
      atualizado_em: bruto.atualizado_em ? String(bruto.atualizado_em) : '',
      capitulos,
      origem,
    };
    livro.minutos = capitulos.reduce((a, c) => a + c.minutos, 0);
    livro.assinatura = hash(JSON.stringify([META.map((k) => livro[k]), capitulos]));
    return livro;
  }

  function extrair(dados) {
    if (Array.isArray(dados)) return dados;
    if (dados && Array.isArray(dados.livros) && dados.app !== 'leitor') return dados.livros;
    return [dados];
  }

  function parseJSON(texto) {
    texto = String(texto)
      .replace(/^\uFEFF/, '')
      .trim();
    // aceita JSON colado dentro de bloco ```json ... ``` (comum ao copiar de chats de IA)
    const m = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(texto);
    if (m) texto = m[1];
    return JSON.parse(texto);
  }

  const menorNum = (pt) => Math.min(...pt.capitulos.map((c) => c.numero));

  /* Um livro pode vir dividido em vários arquivos (partes) com o mesmo "id".
     Os capítulos são unidos pelo "numero"; em caso de repetição, vence a parte mais recente. */
  function compor(id, partes) {
    const lista = Object.values(partes).sort((a, b) => a.recebido - b.recebido);
    if (!lista.length) return null;
    const caps = new Map();
    lista.forEach((pt) => pt.capitulos.forEach((c) => caps.set(c.numero, c)));
    const capitulos = [...caps.values()].sort((a, b) => a.numero - b.numero);
    const base = [...lista].sort((a, b) => menorNum(a) - menorNum(b) || b.recebido - a.recebido)[0];
    const recente = lista[lista.length - 1];
    return {
      ...base.meta,
      id,
      capitulos,
      partes,
      origem: recente.origem,
      recebido: recente.recebido,
      versao: Math.max(...lista.map((pt) => pt.meta.versao || 1)),
      minutos: capitulos.reduce((a, c) => a + c.minutos, 0),
    };
  }

  function novaParte(livro, extra = {}) {
    return {
      meta: Object.fromEntries(META.map((k) => [k, livro[k]])),
      capitulos: livro.capitulos,
      assinatura: livro.assinatura,
      recebido: Date.now(),
      origem: livro.origem,
      ...extra,
    };
  }

  // compatibilidade com livros salvos antes da divisão em partes
  const partesDe = (atual) =>
    atual.partes || {
      legado: {
        meta: Object.fromEntries(META.map((k) => [k, atual[k]])),
        capitulos: atual.capitulos,
        assinatura: atual.assinatura,
        recebido: atual.recebido || 0,
        origem: atual.origem,
      },
    };

  /* Decide como uma parte nova entra num livro. Retorna { resultado, partes }.
     resultado: 'novo' | 'atualizado' | 'igual' */
  function aplicarParte(atual, livro, chave, extra) {
    const partes = atual ? { ...partesDe(atual) } : {};
    const ant = partes[chave];
    if (ant && ant.assinatura === livro.assinatura) return { resultado: 'igual', partes };
    // conteúdo embutido no APK não sobrescreve versão mais nova vinda do repo/importação
    if (livro.origem === 'embutido' && ant && ant.origem !== 'embutido' && livro.versao <= (ant.meta.versao || 1))
      return { resultado: 'igual', partes };
    if (livro.origem === 'embutido' && atual && !ant && !atual.partes && atual.origem !== 'embutido')
      return { resultado: 'igual', partes };
    partes[chave] = novaParte(livro, extra);
    return { resultado: atual ? 'atualizado' : 'novo', partes };
  }

  // ---------- progresso ----------
  function pctLivro(livro, prog) {
    const caps = (prog && prog.caps) || {};
    let lidas = 0;
    let tot = 0;
    livro.capitulos.forEach((c) => {
      tot += c.palavras;
      const cp = caps[c.numero];
      if (cp) lidas += cp.lido ? c.palavras : c.palavras * Math.min(cp.pct || 0, 1);
    });
    return tot ? Math.min(1, lidas / tot) : 0;
  }

  function minutosRestantes(livro, prog) {
    const caps = (prog && prog.caps) || {};
    return Math.round(
      livro.capitulos.reduce((a, c) => {
        const cp = caps[c.numero];
        return a + (cp && cp.lido ? 0 : c.minutos * (1 - Math.min((cp && cp.pct) || 0, 1)));
      }, 0)
    );
  }

  /* Mescla progresso de dois aparelhos: por livro, por capítulo; "lido" nunca regride,
     e o capítulo mais recente (em) define o ponto de retomada. */
  function mesclarProgresso(a = {}, b = {}) {
    const out = {};
    for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const pa = a[id] || { caps: {} };
      const pb = b[id] || { caps: {} };
      const caps = {};
      for (const n of new Set([...Object.keys(pa.caps || {}), ...Object.keys(pb.caps || {})])) {
        const ca = (pa.caps || {})[n];
        const cb = (pb.caps || {})[n];
        if (!ca || !cb) {
          caps[n] = { ...(ca || cb) };
          continue;
        }
        const recente = (cb.em || 0) > (ca.em || 0) ? cb : ca;
        caps[n] = { ...recente, lido: !!(ca.lido || cb.lido) };
      }
      const rec = (pb.em || 0) > (pa.em || 0) ? pb : pa;
      out[id] = { caps, ultimo: rec.ultimo, em: Math.max(pa.em || 0, pb.em || 0) };
    }
    return out;
  }

  // destaques: união por id, respeitando exclusões (lápides) e a edição mais recente
  function mesclarDestaques(a = {}, b = {}, removidosA = {}, removidosB = {}) {
    const removidos = { ...removidosA, ...removidosB };
    const out = {};
    for (const livro of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const mapa = new Map();
      [...(a[livro] || []), ...(b[livro] || [])].forEach((d) => {
        if (removidos[d.id]) return;
        const ex = mapa.get(d.id);
        if (!ex || (d.editado || d.em || 0) > (ex.editado || ex.em || 0)) mapa.set(d.id, d);
      });
      const lista = [...mapa.values()].sort((x, y) => x.cap - y.cap || (x.pos || 0) - (y.pos || 0));
      if (lista.length) out[livro] = lista;
    }
    return { destaques: out, removidos };
  }

  // valor com carimbo de tempo: vence o mais recente
  const maisRecente = (a, b) => (((b && b.em) || 0) > ((a && a.em) || 0) ? b : a || b);

  // ---------- estatísticas ----------
  const diaISO = (d = new Date()) => {
    const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return z.toISOString().slice(0, 10);
  };

  function somarDias(stats) {
    const dias = {};
    Object.values((stats && stats.disp) || {}).forEach((dv) =>
      Object.entries(dv.dias || {}).forEach(([d, s]) => (dias[d] = (dias[d] || 0) + s))
    );
    return dias;
  }

  function somarLivros(stats) {
    const out = {};
    Object.values((stats && stats.disp) || {}).forEach((dv) =>
      Object.entries(dv.livros || {}).forEach(([id, s]) => (out[id] = (out[id] || 0) + s))
    );
    return out;
  }

  // dias seguidos com pelo menos `minimo` segundos de leitura (conta hoje ou, se ainda não leu hoje, até ontem)
  function sequencia(dias, hoje = new Date(), minimo = 60) {
    const d = new Date(hoje);
    if (!((dias[diaISO(d)] || 0) >= minimo)) d.setDate(d.getDate() - 1);
    let n = 0;
    while ((dias[diaISO(d)] || 0) >= minimo) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }

  function mesclarStats(local = {}, remoto = {}, meuDisp) {
    const disp = { ...(remoto.disp || {}), ...(local.disp || {}) };
    if (meuDisp && local.disp && local.disp[meuDisp]) disp[meuDisp] = local.disp[meuDisp];
    return { disp, concluidos: { ...(remoto.concluidos || {}), ...(local.concluidos || {}) } };
  }

  // ---------- versões ----------
  function versaoMaior(a, b) {
    const pa = String(a || '')
      .replace(/^v/, '')
      .split('.')
      .map(Number);
    const pb = String(b || '')
      .replace(/^v/, '')
      .split('.')
      .map(Number);
    if (pa.some(isNaN) || pb.some(isNaN)) return false;
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
    }
    return false;
  }

  // ---------- busca ----------
  const semAcento = (s) =>
    String(s)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();

  function textoPlano(md) {
    return String(md)
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/[#>*_`~|]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function buscarNoLivro(livro, termo, maxPorCap = 3) {
    const q = semAcento(termo.trim());
    if (q.length < 2) return [];
    const res = [];
    livro.capitulos.forEach((c, i) => {
      const plano = textoPlano(c.conteudo);
      const norm = semAcento(plano);
      let pos = norm.indexOf(q);
      let n = 0;
      while (pos >= 0 && n < maxPorCap) {
        const ini = Math.max(0, pos - 50);
        res.push({
          indice: i,
          numero: c.numero,
          titulo: c.titulo,
          antes: (ini > 0 ? '…' : '') + plano.slice(ini, pos),
          achado: plano.slice(pos, pos + q.length),
          depois: plano.slice(pos + q.length, pos + q.length + 70) + '…',
        });
        n++;
        pos = norm.indexOf(q, pos + q.length);
      }
    });
    return res;
  }

  const api = {
    META,
    hash,
    slug,
    palavras,
    urlImagem,
    normalizar,
    extrair,
    parseJSON,
    compor,
    novaParte,
    partesDe,
    aplicarParte,
    pctLivro,
    minutosRestantes,
    mesclarProgresso,
    mesclarDestaques,
    maisRecente,
    diaISO,
    somarDias,
    somarLivros,
    sequencia,
    mesclarStats,
    versaoMaior,
    semAcento,
    textoPlano,
    buscarNoLivro,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.Nucleo = api;
})(typeof window !== 'undefined' ? window : globalThis);
