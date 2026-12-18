/* Leitor — app principal (SPA com rotas por hash). */
(() => {
  'use strict';

  // ---------- Configuração ----------
  const CFG_PADRAO = { repo: 'esdcti/leitor', branch: 'main', pasta: 'conteudo', autoSync: true };
  const PREF_PADRAO = { tema: 'noite', fonte: 'serif', tamanho: 19, entrelinha: 1.75 };
  const TEMAS = {
    noite: { nome: 'Noite', bg: '#0b1020', escuro: true },
    amoled: { nome: 'AMOLED', bg: '#000000', escuro: true },
    sepia: { nome: 'Sépia', bg: '#f3e9d7', escuro: false },
    claro: { nome: 'Claro', bg: '#f7f8fb', escuro: false },
  };
  const FONTES = { serif: 'Serifada', sans: 'Sem serifa', mono: 'Mono' };
  const APP_BG = '#070b14';

  let cfg = { ...CFG_PADRAO, ...LS.get('cfg', {}) };
  let pref = { ...PREF_PADRAO, ...LS.get('pref', {}) };
  let progresso = LS.get('progresso', {});
  let livros = [];
  let limpar = null; // cleanup da view atual
  let filtro = { busca: '', tema: '' };

  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view');
  const esc = MD.esc;

  // ---------- Ícones (SVG inline) ----------
  const P = {
    voltar: '<path d="M15 18l-6-6 6-6"/>',
    sync: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 12A9 9 0 0 1 18.5 5.8L21 8"/><path d="M21 3v5h-5"/><path d="M3 21v-5h5"/>',
    importar: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    lixo: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
    fonte: '<path d="M4 20l5-14 5 14"/><path d="M6 15h6"/><path d="M15 20l3-8 3 8"/><path d="M16 17.5h4"/>',
    prox: '<path d="M9 18l6-6-6-6"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
    colar: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    arquivo: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    livro: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
  };
  const ic = (n, cls = '') =>
    `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n]}</svg>`;

  // ---------- Utilidades ----------
  const pad = (n) => String(n).padStart(2, '0');
  const slug = (s) =>
    String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'livro';
  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function matiz(livro) {
    const m = /^#?([0-9a-f]{6})$/i.exec(livro.cor || '');
    if (!m) return hash(livro.id) % 360;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    if (!d) return 200;
    let h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return Math.round(h * 60 + 360) % 360;
  }
  const palavras = (t) => (String(t).match(/\S+/g) || []).length;
  const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? pad(m % 60) : ''}` : `${m} min`);
  function quando(ts) {
    if (!ts) return 'nunca';
    const s = (Date.now() - ts) / 1000;
    if (s < 60) return 'agora';
    if (s < 3600) return `há ${Math.floor(s / 60)} min`;
    if (s < 86400) return `há ${Math.floor(s / 3600)} h`;
    return new Date(ts).toLocaleDateString('pt-BR');
  }

  let toastT;
  function toast(msg, tipo = '') {
    const t = $('#toast');
    t.className = `toast show ${tipo}`;
    t.innerHTML = msg;
    clearTimeout(toastT);
    toastT = setTimeout(() => (t.className = 'toast'), 3200);
  }

  // ---------- Plugins nativos (Capacitor) ----------
  const plugin = (n) => {
    try {
      const C = window.Capacitor;
      if (!C || !C.isNativePlatform || !C.isNativePlatform()) return null;
      return (C.Plugins && C.Plugins[n]) || (C.registerPlugin && C.registerPlugin(n)) || null;
    } catch {
      return null;
    }
  };
  function statusBar(cor, escuro) {
    const sb = plugin('StatusBar');
    if (!sb) return;
    sb.setBackgroundColor({ color: cor }).catch(() => {});
    sb.setStyle({ style: escuro ? 'DARK' : 'LIGHT' }).catch(() => {});
  }

  // ---------- Normalização de livros ----------
  function normalizar(bruto, origem) {
    if (!bruto || typeof bruto !== 'object') throw new Error('JSON não é um objeto de livro');
    const titulo = String(bruto.titulo || bruto.title || '').trim();
    if (!titulo) throw new Error('Campo "titulo" ausente');
    const caps = bruto.capitulos || bruto.chapters;
    if (!Array.isArray(caps) || !caps.length) throw new Error(`"${titulo}": lista "capitulos" vazia ou ausente`);
    const capitulos = caps.map((c, i) => {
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
      cor: bruto.cor || '',
      versao: Number(bruto.versao) || 1,
      atualizado_em: bruto.atualizado_em || '',
      capitulos,
      origem,
    };
    livro.minutos = capitulos.reduce((a, c) => a + c.minutos, 0);
    livro.assinatura = hash(JSON.stringify([livro.titulo, livro.subtitulo, livro.descricao, livro.tema, livro.cor, capitulos]));
    return livro;
  }

  function extrair(dados) {
    if (Array.isArray(dados)) return dados;
    if (dados && Array.isArray(dados.livros)) return dados.livros;
    return [dados];
  }

  function parseJSON(texto) {
    texto = String(texto).replace(/^\uFEFF/, '').trim();
    // aceita JSON colado dentro de bloco ```json ... ``` (comum ao copiar de chats de IA)
    const m = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(texto);
    if (m) texto = m[1];
    return JSON.parse(texto);
  }

  /* Um livro pode vir dividido em vários arquivos (partes) com o mesmo "id".
     Cada fonte (arquivo ou texto colado) é guardada separadamente em livro.partes
     e os capítulos são unidos pelo "numero" (a parte mais recente vence em caso de repetição). */
  const META = ['titulo', 'subtitulo', 'autor', 'tema', 'tags', 'descricao', 'cor', 'versao', 'atualizado_em'];
  const menorNum = (pt) => Math.min(...pt.capitulos.map((c) => c.numero));

  function compor(id, partes) {
    const lista = Object.values(partes).sort((a, b) => a.recebido - b.recebido);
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

  // compatibilidade com livros salvos antes da divisão em partes
  const partesDe = (atual) =>
    atual.partes || { legado: { meta: Object.fromEntries(META.map((k) => [k, atual[k]])), capitulos: atual.capitulos, assinatura: atual.assinatura, recebido: atual.recebido || 0, origem: atual.origem } };

  // retorna 'novo' | 'atualizado' | 'igual' | 'oculto'
  async function salvar(livro, fonte) {
    const ocultos = LS.get('ocultos', []);
    if (livro.origem === 'embutido' && ocultos.includes(livro.id)) return 'oculto';
    const atual = await DB.get(livro.id);
    const partes = atual ? partesDe(atual) : {};
    const ant = partes[fonte];
    if (ant && ant.assinatura === livro.assinatura) return 'igual';
    // conteúdo embutido no APK não sobrescreve versão mais nova vinda do repo/importação
    if (livro.origem === 'embutido' && ant && ant.origem !== 'embutido' && livro.versao <= (ant.meta.versao || 1)) return 'igual';
    if (livro.origem === 'embutido' && atual && !ant && atual.partes === undefined && atual.origem !== 'embutido') return 'igual';
    partes[fonte] = {
      meta: Object.fromEntries(META.map((k) => [k, livro[k]])),
      capitulos: livro.capitulos,
      assinatura: livro.assinatura,
      recebido: Date.now(),
      origem: livro.origem,
    };
    await DB.put(compor(livro.id, partes));
    if (ocultos.includes(livro.id)) LS.set('ocultos', ocultos.filter((x) => x !== livro.id));
    return atual ? 'atualizado' : 'novo';
  }

  // fonte: nome do arquivo (mesmo nome = mesma parte) ou null para texto colado
  async function importarDados(dados, origem, fonte) {
    const r = { novo: 0, atualizado: 0, igual: 0, oculto: 0, erros: [] };
    for (const b of extrair(dados)) {
      try {
        const livro = normalizar(b, origem);
        const chave = fonte ? 'arquivo:' + fonte : 'colado:' + livro.capitulos.map((c) => c.numero).join(',');
        r[await salvar(livro, chave)]++;
      } catch (e) {
        r.erros.push(e.message);
      }
    }
    return r;
  }

  async function recarregar() {
    livros = (await DB.all()).sort((a, b) => (ultimaLeitura(b.id) || b.recebido || 0) - (ultimaLeitura(a.id) || a.recebido || 0));
  }

  // ---------- Fontes de conteúdo ----------
  async function carregarEmbutidos() {
    try {
      const idx = await (await fetch('conteudo/index.json', { cache: 'no-store' })).json();
      let mudou = 0;
      for (const arq of idx.arquivos || []) {
        try {
          const dados = parseJSON(await (await fetch('conteudo/' + encodeURIComponent(arq))).text());
          const r = await importarDados(dados, 'embutido', arq);
          mudou += r.novo + r.atualizado;
        } catch (e) {
          console.warn('Falha ao carregar embutido', arq, e);
        }
      }
      return mudou;
    } catch {
      return 0;
    }
  }

  let sincronizando = false;
  async function sincronizar({ silencioso = false } = {}) {
    if (sincronizando) return;
    sincronizando = true;
    document.body.classList.add('sincronizando');
    try {
      const api = `https://api.github.com/repos/${cfg.repo}/contents/${cfg.pasta}?ref=${encodeURIComponent(cfg.branch)}`;
      const resp = await fetch(api, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
      if (resp.status === 404) throw new Error(`Pasta "${cfg.pasta}" não encontrada em ${cfg.repo}@${cfg.branch}`);
      if (resp.status === 403) throw new Error('Limite da API do GitHub atingido. Tente em alguns minutos.');
      if (!resp.ok) throw new Error(`GitHub respondeu ${resp.status}`);
      const itens = (await resp.json()).filter((f) => f.type === 'file' && /\.json$/i.test(f.name) && f.name !== 'index.json');
      const shas = LS.get('shas', {});
      const tot = { novo: 0, atualizado: 0, erros: [] };
      for (const f of itens) {
        if (shas[f.path] === f.sha) continue;
        try {
          const txt = await (await fetch(`${f.download_url}?v=${f.sha}`, { cache: 'no-store' })).text();
          const r = await importarDados(parseJSON(txt), 'repo', f.name);
          tot.novo += r.novo;
          tot.atualizado += r.atualizado;
          r.erros.forEach((e) => tot.erros.push(`${f.name}: ${e}`));
          if (!r.erros.length) shas[f.path] = f.sha;
        } catch (e) {
          tot.erros.push(`${f.name}: ${e.message}`);
        }
      }
      LS.set('shas', shas);
      LS.set('ultimaSync', Date.now());
      await recarregar();
      const n = tot.novo + tot.atualizado;
      if (tot.erros.length) toast(`${ic('sync')} ${n} atualizado(s) · ${tot.erros.length} com erro<br><small>${esc(tot.erros[0])}</small>`, 'erro');
      else if (n) toast(`${ic('check')} ${tot.novo} novo(s), ${tot.atualizado} atualizado(s)`, 'ok');
      else if (!silencioso) toast(`${ic('check')} Biblioteca em dia`);
      if (n || !silencioso) atualizarTela();
    } catch (e) {
      if (!silencioso) toast(`Falha na sincronização<br><small>${esc(e.message)}</small>`, 'erro');
    } finally {
      sincronizando = false;
      document.body.classList.remove('sincronizando');
    }
  }

  async function importarArquivos(files) {
    const tot = { novo: 0, atualizado: 0, igual: 0, erros: [] };
    for (const f of files) {
      try {
        const r = await importarDados(parseJSON(await f.text()), 'importado', f.name);
        tot.novo += r.novo;
        tot.atualizado += r.atualizado;
        tot.igual += r.igual;
        r.erros.forEach((e) => tot.erros.push(`${f.name}: ${e}`));
      } catch (e) {
        tot.erros.push(`${f.name}: JSON inválido (${e.message})`);
      }
    }
    return tot;
  }

  function resumoImport(tot) {
    if (tot.erros.length) toast(`Erro na importação<br><small>${esc(tot.erros[0])}</small>`, 'erro');
    else if (tot.novo + tot.atualizado) toast(`${ic('check')} ${tot.novo} novo(s), ${tot.atualizado} atualizado(s)`, 'ok');
    else toast('Nada novo — conteúdo idêntico ao já salvo');
  }

  // ---------- Progresso ----------
  const prog = (id) => progresso[id] || { caps: {} };
  const ultimaLeitura = (id) => progresso[id] && progresso[id].em;
  const capProg = (livro, i) => prog(livro.id).caps[livro.capitulos[i]?.numero];
  function salvarProg(livro, i, pct, forcarLido) {
    const n = livro.capitulos[i].numero;
    const p = (progresso[livro.id] = progresso[livro.id] || { caps: {} });
    const c = (p.caps[n] = p.caps[n] || { pct: 0, lido: false });
    c.pct = pct;
    if (pct >= 0.97 || forcarLido) c.lido = true;
    p.ultimo = n;
    p.em = Date.now();
    LS.set('progresso', progresso);
  }
  function pctLivro(livro) {
    const p = prog(livro.id);
    let lidas = 0;
    livro.capitulos.forEach((c, i) => {
      const cp = p.caps[c.numero];
      if (cp) lidas += cp.lido ? c.palavras : c.palavras * Math.min(cp.pct || 0, 1);
    });
    const tot = livro.capitulos.reduce((a, c) => a + c.palavras, 0) || 1;
    return Math.min(1, lidas / tot);
  }
  const capsLidos = (livro) => livro.capitulos.filter((c) => prog(livro.id).caps[c.numero]?.lido).length;
  function proximoCap(livro) {
    const p = prog(livro.id);
    const u = livro.capitulos.findIndex((c) => c.numero === p.ultimo);
    if (u >= 0 && !p.caps[p.ultimo]?.lido) return u;
    const i = livro.capitulos.findIndex((c) => !p.caps[c.numero]?.lido);
    return i < 0 ? 0 : i;
  }

  // ---------- Componentes ----------
  function capa(livro, grande = false) {
    const h = matiz(livro);
    return `<div class="capa ${grande ? 'capa-g' : ''}" style="--h:${h}">
      <div class="capa-grade"></div>
      <div class="capa-brilho"></div>
      <span class="capa-tema">// ${esc(livro.tema)}</span>
      <span class="capa-titulo">${esc(livro.titulo)}</span>
      <span class="capa-id">0x${(hash(livro.id) & 0xffff).toString(16).toUpperCase().padStart(4, '0')} · ${livro.capitulos.length} caps</span>
    </div>`;
  }
  const barra = (pct) => `<div class="barra"><i style="width:${(pct * 100).toFixed(1)}%"></i></div>`;

  function topo(titulo, { voltar = null, acoes = '' } = {}) {
    return `<header class="topo">
      ${voltar ? `<button class="btn-ic" data-voltar="${voltar}" aria-label="Voltar">${ic('voltar')}</button>` : ''}
      <div class="topo-titulo">${titulo}</div>
      <div class="topo-acoes">${acoes}</div>
    </header>`;
  }

  // ---------- Views ----------
  function viewBiblioteca() {
    statusBar(APP_BG, true);
    const temas = [...new Set(livros.map((l) => l.tema))].sort();
    const totCaps = livros.reduce((a, l) => a + l.capitulos.length, 0);
    const totLidos = livros.reduce((a, l) => a + capsLidos(l), 0);
    const recente = livros.find((l) => ultimaLeitura(l.id) && pctLivro(l) < 0.999);
    const b = filtro.busca.toLowerCase();
    const lista = livros.filter(
      (l) =>
        (!filtro.tema || l.tema === filtro.tema) &&
        (!b || [l.titulo, l.subtitulo, l.tema, l.descricao, ...l.tags].join(' ').toLowerCase().includes(b))
    );

    view.innerHTML = `
      ${topo(`<span class="logo">LEITOR<span class="cursor">_</span></span>`, {
        acoes: `<button class="btn-ic" id="bSync" aria-label="Sincronizar">${ic('sync', 'gira')}</button>
                <button class="btn-ic" id="bImp" aria-label="Importar">${ic('importar')}</button>
                <a class="btn-ic" href="#/ajustes" aria-label="Ajustes">${ic('ajustes')}</a>`,
      })}
      <section class="hero-lib">
        <p class="mono dim">&gt; biblioteca.init()<span class="ok"> ✓</span></p>
        <h1 class="titulo-lib">O que vamos<br><span class="grad">aprender hoje?</span></h1>
        <div class="stats">
          <div><b>${livros.length}</b><span>livros</span></div>
          <div><b>${totCaps}</b><span>capítulos</span></div>
          <div><b>${totLidos}</b><span>lidos</span></div>
        </div>
      </section>

      ${recente ? cardContinuar(recente) : ''}

      ${livros.length ? `
      <div class="busca">
        ${ic('busca')}
        <input id="iBusca" type="search" placeholder="buscar por título, tema, tag…" value="${esc(filtro.busca)}" autocomplete="off">
      </div>
      ${temas.length > 1 ? `<div class="chips">
        <button class="chip ${!filtro.tema ? 'on' : ''}" data-tema="">todos</button>
        ${temas.map((t) => `<button class="chip ${filtro.tema === t ? 'on' : ''}" data-tema="${esc(t)}">${esc(t)}</button>`).join('')}
      </div>` : ''}
      <h2 class="secao"><span class="mono">01</span> Biblioteca <small>${lista.length}</small></h2>
      <div class="grade">
        ${lista.map(cardLivro).join('') || '<p class="vazio-busca mono dim">nenhum resultado para o filtro.</p>'}
      </div>` : vazio()}
      <div class="rodape mono dim">sync: ${quando(LS.get('ultimaSync'))} · ${esc(cfg.repo)}</div>
    `;

    $('#bSync').onclick = () => sincronizar();
    $('#bImp').onclick = abrirImport;
    const ib = $('#iBusca');
    if (ib) {
      ib.oninput = () => {
        filtro.busca = ib.value;
        view.classList.remove('anim'); // sem cascata a cada tecla
        const pos = ib.selectionStart;
        viewBiblioteca();
        const n = $('#iBusca');
        n.focus();
        n.setSelectionRange(pos, pos);
      };
    }
    view.querySelectorAll('[data-tema]').forEach((c) => (c.onclick = () => { filtro.tema = c.dataset.tema; viewBiblioteca(); animar('biblioteca'); }));
    const be = $('#bVazioImp');
    if (be) be.onclick = abrirImport;
    const bs = $('#bVazioSync');
    if (bs) bs.onclick = () => sincronizar();
  }

  function cardContinuar(l) {
    const i = proximoCap(l);
    const c = l.capitulos[i];
    const pct = pctLivro(l);
    return `<a class="continuar" href="#/ler/${encodeURIComponent(l.id)}/${i}" style="--h:${matiz(l)}">
      <div class="continuar-info">
        <span class="mono tag-neon">${ic('play')} continuar lendo</span>
        <strong>${esc(l.titulo)}</strong>
        <span class="dim">Cap. ${pad(c.numero)} · ${esc(c.titulo)}</span>
        ${barra(pct)}
        <span class="mono dim mini">${Math.round(pct * 100)}% concluído</span>
      </div>
      <div class="continuar-seta">${ic('prox')}</div>
    </a>`;
  }

  function cardLivro(l) {
    const pct = pctLivro(l);
    return `<a class="card" href="#/livro/${encodeURIComponent(l.id)}">
      ${capa(l)}
      <div class="card-info">
        <strong>${esc(l.titulo)}</strong>
        ${barra(pct)}
        <span class="mono dim mini">${pct >= 0.999 ? '✓ concluído' : pct > 0 ? Math.round(pct * 100) + '%' : 'novo'} · ${fmtMin(l.minutos)}</span>
      </div>
    </a>`;
  }

  function vazio() {
    return `<div class="vazio">
      <div class="vazio-ic">${ic('livro')}</div>
      <h3>Biblioteca vazia</h3>
      <p class="dim">Coloque arquivos <code>.json</code> na pasta <code>${esc(cfg.pasta)}/</code> do repositório e sincronize, ou importe/cole um JSON gerado pela IA.</p>
      <div class="linha-btns">
        <button class="btn primario" id="bVazioSync">${ic('sync')} Sincronizar</button>
        <button class="btn" id="bVazioImp">${ic('importar')} Importar</button>
      </div>
    </div>`;
  }

  async function viewLivro(id) {
    statusBar(APP_BG, true);
    const l = livros.find((x) => x.id === id) || (await DB.get(id));
    if (!l) return (location.hash = '#/');
    const p = prog(l.id);
    const pct = pctLivro(l);
    const prox = proximoCap(l);
    const iniciado = Object.keys(p.caps).length > 0;
    const nPartes = Object.keys(l.partes || {}).length;
    const nums = l.capitulos.map((c) => c.numero);
    const faltando = [];
    for (let n = 1; n < Math.max(...nums) && faltando.length < 20; n++) if (!nums.includes(n)) faltando.push(n);
    const origem = { embutido: 'embutido no app', repo: 'sincronizado do repo', importado: 'importado' }[l.origem] || l.origem;

    view.innerHTML = `
      ${topo(`<span class="mono dim">livro/${esc(l.id)}</span>`, { voltar: '#/' })}
      <section class="livro-hero" style="--h:${matiz(l)}">
        ${capa(l, true)}
        <div class="livro-meta">
          <span class="mono tag-neon">${esc(l.tema)}</span>
          <h1>${esc(l.titulo)}</h1>
          ${l.subtitulo ? `<p class="subtitulo">${esc(l.subtitulo)}</p>` : ''}
          ${l.autor ? `<p class="mono dim mini">por ${esc(l.autor)}</p>` : ''}
        </div>
      </section>
      ${l.descricao ? `<p class="descricao">${MD.inline(l.descricao)}</p>` : ''}
      ${l.tags.length ? `<div class="chips estatico">${l.tags.map((t) => `<span class="chip">#${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="stats stats-livro">
        <div><b>${l.capitulos.length}</b><span>capítulos</span></div>
        <div><b>${fmtMin(l.minutos)}</b><span>leitura</span></div>
        <div><b>${Math.round(pct * 100)}%</b><span>concluído</span></div>
      </div>
      ${barra(pct)}
      <a class="btn primario largo" href="#/ler/${encodeURIComponent(l.id)}/${prox}">
        ${ic('play')} ${!iniciado ? 'Começar a ler' : pct >= 0.999 ? 'Ler novamente' : `Continuar · cap. ${pad(l.capitulos[prox].numero)}`}
      </a>

      <h2 class="secao"><span class="mono">02</span> Capítulos</h2>
      <ol class="caps">
        ${l.capitulos.map((c, i) => {
          const cp = p.caps[c.numero];
          const st = cp?.lido ? 'lido' : cp?.pct > 0.02 ? 'lendo' : '';
          return `<li><a class="cap ${st}" href="#/ler/${encodeURIComponent(l.id)}/${i}">
            <span class="cap-num mono">${pad(c.numero)}</span>
            <span class="cap-txt">
              <strong>${esc(c.titulo)}</strong>
              ${c.resumo ? `<span class="dim">${esc(c.resumo)}</span>` : ''}
              <span class="mono dim mini">${ic('relogio')} ${fmtMin(c.minutos)}${st === 'lendo' ? ` · ${Math.round(cp.pct * 100)}%` : ''}</span>
            </span>
            <span class="cap-st">${st === 'lido' ? ic('check') : st === 'lendo' ? `<i class="anel" style="--p:${cp.pct}"></i>` : ic('prox')}</span>
          </a></li>`;
        }).join('')}
      </ol>

      <div class="livro-rodape mono dim mini">
        <span>origem: ${esc(origem)} · v${l.versao}${l.atualizado_em ? ' · ' + esc(l.atualizado_em) : ''}${nPartes > 1 ? ` · ${nPartes} partes` : ''}</span>
        ${faltando.length ? `<span>⚠ capítulos ainda não recebidos: ${faltando.join(', ')}</span>` : ''}
        <div class="linha-btns">
          <button class="btn mini" id="bZerar">zerar progresso</button>
          <button class="btn mini perigo" id="bRemover">${ic('lixo')} remover</button>
        </div>
      </div>
    `;
    $('#bZerar').onclick = () => {
      if (!confirm('Zerar o progresso deste livro?')) return;
      delete progresso[l.id];
      LS.set('progresso', progresso);
      viewLivro(id);
    };
    $('#bRemover').onclick = async () => {
      if (!confirm(`Remover "${l.titulo}" da biblioteca?`)) return;
      await DB.del(l.id);
      if (l.origem === 'embutido') LS.set('ocultos', [...new Set([...LS.get('ocultos', []), l.id])]);
      delete progresso[l.id];
      LS.set('progresso', progresso);
      await recarregar();
      toast('Livro removido');
      location.hash = '#/';
    };
  }

  async function viewLeitor(id, i) {
    const l = livros.find((x) => x.id === id) || (await DB.get(id));
    if (!l) return (location.hash = '#/');
    i = Math.max(0, Math.min(i, l.capitulos.length - 1));
    const c = l.capitulos[i];
    const total = l.capitulos.length;
    const base = `#/ler/${encodeURIComponent(l.id)}/`;
    const ant = i > 0 ? l.capitulos[i - 1] : null;
    const prx = i < total - 1 ? l.capitulos[i + 1] : null;

    view.innerHTML = `
      <div class="leitor" id="leitor">
        <div class="progresso-topo"><i id="pBar"></i></div>
        <header class="leitor-topo" id="lTopo">
          <button class="btn-ic" data-voltar="#/livro/${encodeURIComponent(l.id)}" aria-label="Voltar">${ic('voltar')}</button>
          <div class="leitor-titulo">
            <span class="mono mini">CAP ${pad(i + 1)}/${pad(total)}</span>
            <span class="trunc">${esc(l.titulo)}</span>
          </div>
          <button class="btn-ic" id="bIndice" aria-label="Capítulos">${ic('lista')}</button>
          <button class="btn-ic" id="bAa" aria-label="Aparência">${ic('fonte')}</button>
        </header>
        <article class="artigo">
          <header class="artigo-cab">
            <span class="mono tag-neon">capítulo ${pad(c.numero)}</span>
            <h1>${esc(c.titulo)}</h1>
            <span class="mono dim mini">${ic('relogio')} ${fmtMin(c.minutos)} · ${c.palavras.toLocaleString('pt-BR')} palavras</span>
            ${c.resumo ? `<p class="artigo-resumo">${esc(c.resumo)}</p>` : ''}
          </header>
          <div class="texto">${MD.render(c.conteudo)}</div>
          <footer class="artigo-fim">
            <div class="fim-marca mono"><span></span>fim do capítulo ${pad(c.numero)}<span></span></div>
            <div class="nav-caps">
              ${ant ? `<a class="nav-cap" href="${base}${i - 1}" data-replace><span class="mono mini">← anterior</span><strong>${esc(ant.titulo)}</strong></a>` : '<span></span>'}
              ${prx ? `<a class="nav-cap prox" href="${base}${i + 1}" data-replace><span class="mono mini">próximo →</span><strong>${esc(prx.titulo)}</strong></a>`
                    : `<a class="nav-cap prox" href="#/livro/${encodeURIComponent(l.id)}" data-replace><span class="mono mini">✓ livro concluído</span><strong>Voltar ao livro</strong></a>`}
            </div>
          </footer>
        </article>
      </div>`;

    const leitor = $('#leitor');
    aplicarPref(leitor);
    const pBar = $('#pBar');
    const lTopo = $('#lTopo');
    const cp = capProg(l, i);

    const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
    requestAnimationFrame(() => {
      const alvo = cp && !cp.lido && cp.pct > 0.02 ? cp.pct * maxScroll() : 0;
      window.scrollTo(0, alvo);
      salvarProg(l, i, cp ? cp.pct : 0);
    });

    let ultimoY = scrollY, tSalvar;
    const onScroll = () => {
      const y = scrollY;
      const pct = Math.min(1, y / maxScroll());
      pBar.style.width = (pct * 100).toFixed(2) + '%';
      if (y > ultimoY + 6 && y > 120) lTopo.classList.add('oculto');
      else if (y < ultimoY - 6 || y < 60) lTopo.classList.remove('oculto');
      ultimoY = y;
      clearTimeout(tSalvar);
      tSalvar = setTimeout(() => {
        const atual = capProg(l, i);
        salvarProg(l, i, atual?.lido ? Math.max(pct, atual.pct) : pct);
      }, 300);
    };
    addEventListener('scroll', onScroll, { passive: true });
    // capítulo curto (sem rolagem) conta como lido ao abrir
    setTimeout(() => { if (maxScroll() <= 1) salvarProg(l, i, 1, true); }, 600);

    $('#bAa').onclick = () => abrirAparencia(leitor);
    $('#bIndice').onclick = () => abrirIndice(l, i);
    view.querySelectorAll('[data-replace]').forEach((a) => {
      a.onclick = (e) => {
        e.preventDefault();
        const href = a.getAttribute('href');
        if (a.classList.contains('prox')) salvarProg(l, i, 1, true);
        if (href.startsWith('#/livro/') && sessionStorage.getItem('navegou')) history.back();
        else location.replace(href);
      };
    });

    limpar = () => {
      removeEventListener('scroll', onScroll);
      clearTimeout(tSalvar);
    };
  }

  function viewAjustes() {
    statusBar(APP_BG, true);
    const versao = window.APP_VERSAO || 'dev';
    view.innerHTML = `
      ${topo('<span class="mono">ajustes</span>', { voltar: '#/' })}
      <h2 class="secao"><span class="mono">01</span> Fonte de conteúdo (GitHub)</h2>
      <div class="painel">
        <label>Repositório <input id="cRepo" value="${esc(cfg.repo)}" placeholder="usuario/repo" autocapitalize="off" autocomplete="off"></label>
        <div class="duas">
          <label>Branch <input id="cBranch" value="${esc(cfg.branch)}" autocapitalize="off"></label>
          <label>Pasta <input id="cPasta" value="${esc(cfg.pasta)}" autocapitalize="off"></label>
        </div>
        <label class="toggle"><input type="checkbox" id="cAuto" ${cfg.autoSync ? 'checked' : ''}><span></span> Sincronizar ao abrir o app</label>
        <p class="mono dim mini">última sync: ${quando(LS.get('ultimaSync'))}</p>
        <div class="linha-btns">
          <button class="btn primario" id="bSalvarSync">${ic('sync', 'gira')} Salvar e sincronizar</button>
          <button class="btn" id="bForcar">Baixar tudo de novo</button>
        </div>
      </div>

      <h2 class="secao"><span class="mono">02</span> Importar</h2>
      <div class="painel">
        <p class="dim">Importe um arquivo <code>.json</code> do celular ou cole o JSON que a IA gerou.</p>
        <div class="linha-btns">
          <button class="btn" id="bArq">${ic('arquivo')} Escolher arquivo</button>
          <button class="btn" id="bColar">${ic('colar')} Colar JSON</button>
        </div>
      </div>

      <h2 class="secao"><span class="mono">03</span> Dados</h2>
      <div class="painel">
        <div class="linha-btns">
          <button class="btn" id="bZerarTudo">Zerar todo o progresso</button>
          <button class="btn perigo" id="bApagar">${ic('lixo')} Apagar biblioteca</button>
        </div>
      </div>
      <div class="rodape mono dim">leitor v${esc(versao)} · feito com IA, lido por humanos</div>
    `;
    const ler = () => {
      cfg = {
        repo: $('#cRepo').value.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '').replace(/\/$/, '') || CFG_PADRAO.repo,
        branch: $('#cBranch').value.trim() || 'main',
        pasta: $('#cPasta').value.trim().replace(/^\/|\/$/g, '') || 'conteudo',
        autoSync: $('#cAuto').checked,
      };
      LS.set('cfg', cfg);
    };
    $('#cAuto').onchange = ler;
    $('#bSalvarSync').onclick = () => { ler(); sincronizar(); };
    $('#bForcar').onclick = () => { ler(); LS.set('shas', {}); sincronizar(); };
    $('#bArq').onclick = escolherArquivo;
    $('#bColar').onclick = abrirColar;
    $('#bZerarTudo').onclick = () => {
      if (!confirm('Zerar o progresso de todos os livros?')) return;
      progresso = {};
      LS.set('progresso', progresso);
      toast('Progresso zerado');
    };
    $('#bApagar').onclick = async () => {
      if (!confirm('Apagar TODOS os livros do aparelho? (o repositório não é afetado)')) return;
      for (const l of await DB.all()) await DB.del(l.id);
      LS.set('shas', {});
      LS.set('ocultos', []);
      progresso = {};
      LS.set('progresso', progresso);
      await recarregar();
      toast('Biblioteca apagada');
      location.hash = '#/';
    };
  }

  // ---------- Bottom sheets ----------
  function sheet(html, onOpen) {
    const s = $('#sheet');
    $('#sheetCorpo').innerHTML = html;
    s.classList.add('aberto');
    const fechar = () => s.classList.remove('aberto');
    $('#sheetFundo').onclick = fechar;
    if (onOpen) onOpen(fechar);
    return fechar;
  }

  function abrirImport() {
    sheet(`
      <h3>Adicionar conteúdo</h3>
      <button class="opcao" id="oSync">${ic('sync')}<span><strong>Sincronizar do repositório</strong><small class="dim">${esc(cfg.repo)}/${esc(cfg.pasta)}</small></span></button>
      <button class="opcao" id="oArq">${ic('arquivo')}<span><strong>Importar arquivo .json</strong><small class="dim">do armazenamento do celular</small></span></button>
      <button class="opcao" id="oColar">${ic('colar')}<span><strong>Colar JSON</strong><small class="dim">copiado de um chat de IA</small></span></button>
    `, (fechar) => {
      $('#oSync').onclick = () => { fechar(); sincronizar(); };
      $('#oArq').onclick = () => { fechar(); escolherArquivo(); };
      $('#oColar').onclick = () => { fechar(); setTimeout(abrirColar, 250); };
    });
  }

  function escolherArquivo() {
    const inp = $('#inpArquivo');
    inp.value = '';
    inp.onchange = async () => {
      if (!inp.files.length) return;
      resumoImport(await importarArquivos([...inp.files]));
      await recarregar();
      atualizarTela();
    };
    inp.click();
  }

  function abrirColar() {
    sheet(`
      <h3>Colar JSON</h3>
      <textarea id="tJson" class="mono" placeholder='{ "titulo": "...", "capitulos": [ ... ] }' spellcheck="false"></textarea>
      <div class="linha-btns">
        <button class="btn" id="bLerClip">${ic('colar')} Da área de transferência</button>
        <button class="btn primario" id="bImpJson">${ic('importar')} Importar</button>
      </div>
    `, (fechar) => {
      const t = $('#tJson');
      $('#bLerClip').onclick = async () => {
        try { t.value = await navigator.clipboard.readText(); } catch { toast('Sem acesso à área de transferência — cole manualmente'); }
      };
      $('#bImpJson').onclick = async () => {
        let dados;
        try { dados = parseJSON(t.value); } catch (e) { return toast(`JSON inválido<br><small>${esc(e.message)}</small>`, 'erro'); }
        const r = await importarDados(dados, 'importado', null);
        resumoImport(r);
        if (!r.erros.length) fechar();
        await recarregar();
        atualizarTela();
      };
    });
  }

  function abrirAparencia(leitor) {
    const render = () => `
      <h3>Aparência</h3>
      <div class="rotulo mono">tema</div>
      <div class="temas">
        ${Object.entries(TEMAS).map(([k, t]) => `<button class="tema-op t-${k} ${pref.tema === k ? 'on' : ''}" data-k="${k}"><i>Aa</i><span>${t.nome}</span></button>`).join('')}
      </div>
      <div class="rotulo mono">fonte</div>
      <div class="seg">
        ${Object.entries(FONTES).map(([k, n]) => `<button class="f-${k} ${pref.fonte === k ? 'on' : ''}" data-f="${k}">${n}</button>`).join('')}
      </div>
      <div class="rotulo mono">tamanho · ${pref.tamanho}px</div>
      <div class="seg">
        <button data-t="-1">A−</button>
        <button data-t="1">A+</button>
      </div>
      <div class="rotulo mono">espaçamento</div>
      <div class="seg">
        ${[[1.5, 'Compacto'], [1.75, 'Normal'], [2, 'Amplo']].map(([v, n]) => `<button class="${pref.entrelinha === v ? 'on' : ''}" data-e="${v}">${n}</button>`).join('')}
      </div>`;
    sheet(render(), () => {
      const corpo = $('#sheetCorpo');
      corpo.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.k) pref.tema = b.dataset.k;
        if (b.dataset.f) pref.fonte = b.dataset.f;
        if (b.dataset.t) pref.tamanho = Math.max(14, Math.min(30, pref.tamanho + Number(b.dataset.t)));
        if (b.dataset.e) pref.entrelinha = Number(b.dataset.e);
        LS.set('pref', pref);
        aplicarPref(leitor);
        corpo.innerHTML = render();
      };
    });
  }

  function abrirIndice(l, atual) {
    const p = prog(l.id);
    sheet(`
      <h3>${esc(l.titulo)}</h3>
      <ol class="indice">
        ${l.capitulos.map((c, i) => `<li><a href="#/ler/${encodeURIComponent(l.id)}/${i}" data-i="${i}" class="${i === atual ? 'atual' : ''} ${p.caps[c.numero]?.lido ? 'lido' : ''}">
          <span class="mono">${pad(c.numero)}</span><span>${esc(c.titulo)}</span>${p.caps[c.numero]?.lido ? ic('check') : ''}</a></li>`).join('')}
      </ol>`, (fechar) => {
      $('#sheetCorpo').querySelectorAll('[data-i]').forEach((a) => (a.onclick = (e) => {
        e.preventDefault();
        fechar();
        location.replace(a.getAttribute('href'));
      }));
      const at = $('#sheetCorpo .atual');
      if (at) at.scrollIntoView({ block: 'center' });
    });
  }

  function aplicarPref(el) {
    if (!el) return;
    el.dataset.tema = pref.tema;
    el.dataset.fonte = pref.fonte;
    el.style.setProperty('--fs', pref.tamanho + 'px');
    el.style.setProperty('--lh', pref.entrelinha);
    const t = TEMAS[pref.tema];
    document.body.style.background = t.bg;
    statusBar(t.bg, t.escuro);
  }

  // ---------- Roteamento ----------
  // ---------- Transições ----------
  const PROFUNDIDADE = { biblioteca: 0, ajustes: 1, livro: 1, ler: 2 };
  let profAnterior = null;
  const GRUPOS = ['.stats > div', '.grade > .card', '.caps > li', '.chips > .chip', '.painel', '.secao', '.continuar, .busca, .livro-hero, .descricao, .btn.largo'];
  function animar(rotaNome, animarTela = true) {
    const prof = PROFUNDIDADE[rotaNome] ?? 0;
    const dir = profAnterior == null ? 'surge' : prof > profAnterior ? 'avanca' : prof < profAnterior ? 'volta' : 'surge';
    profAnterior = prof;
    if (!animarTela) return;
    view.classList.remove('anim', 'avanca', 'volta', 'surge');
    void view.offsetWidth; // reinicia as animações CSS
    GRUPOS.forEach((sel) => view.querySelectorAll(sel).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 14))));
    view.classList.add('anim', dir);
  }

  function rota(animarTela = true) {
    if (limpar) { limpar(); limpar = null; }
    $('#sheet').classList.remove('aberto');
    document.body.style.background = '';
    const partes = (location.hash.slice(1) || '/').split('/').filter(Boolean).map(decodeURIComponent);
    const [r, a, b] = partes;
    document.body.dataset.rota = r || 'biblioteca';
    if (r !== 'ler') window.scrollTo(0, 0);
    const nome = ['livro', 'ler', 'ajustes'].includes(r) ? r : 'biblioteca';
    const render = r === 'livro' ? viewLivro(a) : r === 'ler' ? viewLeitor(a, Number(b) || 0) : r === 'ajustes' ? viewAjustes() : viewBiblioteca();
    return Promise.resolve(render).then(() => animar(nome, animarTela));
  }
  function atualizarTela() {
    if (document.body.dataset.rota !== 'ler') rota(false);
  }

  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-voltar]');
    if (!v) return;
    e.preventDefault();
    // volta no histórico quando possível (mantém o botão voltar do Android coerente)
    if (history.length > 1 && sessionStorage.getItem('navegou')) history.back();
    else location.replace(v.dataset.voltar);
  });
  addEventListener('hashchange', () => { sessionStorage.setItem('navegou', '1'); rota(); });

  // ---------- Inicialização ----------
  async function iniciar() {
    sessionStorage.removeItem('navegou');
    await recarregar();
    rota();
    const n = await carregarEmbutidos();
    if (n) { await recarregar(); atualizarTela(); }
    if (cfg.autoSync && navigator.onLine !== false) sincronizar({ silencioso: true });
  }
  iniciar();
})();
