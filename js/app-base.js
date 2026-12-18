/* Leitor — base: estado, utilidades, componentes, conteúdo (embutido/repo/importação),
   progresso, estatísticas, destaques, estantes, backup, sincronização de progresso e versão. */
(function () {
  'use strict';
  const { t } = I18N;
  const N = Nucleo;
  const esc = MD.esc;

  // Repositório do app (releases do APK). Em um fork, troque aqui e o padrão de conteúdo abaixo.
  const APP_REPO = 'esdcti/leitor';
  const FONTE_PADRAO = { repo: 'esdcti/leitor', branch: 'main', pasta: 'conteudo', token: '' };
  const PREF_PADRAO = {
    tema: 'noite',
    fonte: 'serif',
    tamanho: 19,
    entrelinha: 1.75,
    modo: 'rolagem',
    telaLigada: true,
    foco: false,
    vozVelocidade: 1,
  };
  const TEMAS = {
    auto: { nome: 'Auto (dia/noite)' },
    noite: { nome: 'Noite', bg: '#0b1020', escuro: true },
    amoled: { nome: 'AMOLED', bg: '#000000', escuro: true },
    sepia: { nome: 'Sépia', bg: '#f3e9d7', escuro: false },
    claro: { nome: 'Claro', bg: '#f7f8fb', escuro: false },
  };
  const FONTES = { serif: 'Serifada', sans: 'Sem serifa', mono: 'Mono' };
  const APP_BG = '#070b14';
  const ARQ_GIST = 'leitor-sync.json';

  function carregarCfg() {
    const c = LS.get('cfg', {});
    let fontes = Array.isArray(c.fontes) && c.fontes.length ? c.fontes : null;
    if (!fontes)
      fontes = [
        {
          ...FONTE_PADRAO,
          repo: c.repo || FONTE_PADRAO.repo,
          branch: c.branch || 'main',
          pasta: c.pasta || 'conteudo',
        },
      ];
    return {
      fontes: fontes.map((f) => ({ ...FONTE_PADRAO, ...f })),
      autoSync: c.autoSync !== false,
      removerApagados: !!c.removerApagados,
      idioma: c.idioma || 'auto',
      ordem: c.ordem || 'recentes',
      gistToken: c.gistToken || '',
      gistId: c.gistId || '',
      avisarVersao: c.avisarVersao !== false,
    };
  }

  let dispositivo = LS.get('dispositivo', '');
  if (!dispositivo) {
    dispositivo = 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    LS.set('dispositivo', dispositivo);
  }

  const A = (window.A = {
    APP_REPO,
    TEMAS,
    FONTES,
    APP_BG,
    dispositivo,
    cfg: carregarCfg(),
    pref: { ...PREF_PADRAO, ...LS.get('pref', {}) },
    progresso: LS.get('progresso', {}),
    destaques: LS.get('destaques', {}),
    destaquesRemovidos: LS.get('destaquesRemovidos', {}),
    favoritos: LS.get('favoritos', { em: 0, ids: [] }),
    estantes: LS.get('estantes', { em: 0, mapa: {} }),
    stats: LS.get('stats', { disp: {}, concluidos: {} }),
    livros: [],
    limpar: null,
    filtro: { busca: '', sel: 'todos' },
    novaVersao: null,
  });
  if (A.pref.tema && !TEMAS[A.pref.tema]) A.pref.tema = 'noite';

  A.salvarCfg = () => LS.set('cfg', A.cfg);
  A.salvarPref = () => LS.set('pref', A.pref);

  // ---------- DOM e utilidades ----------
  A.$ = (s, el = document) => el.querySelector(s);
  A.$$ = (s, el = document) => [...el.querySelectorAll(s)];
  A.view = document.getElementById('view');
  A.esc = esc;
  A.pad = (n) => String(n).padStart(2, '0');
  A.fmtMin = (m) => {
    m = Math.max(0, Math.round(m));
    return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? A.pad(m % 60) : ''}` : `${m} min`;
  };
  A.quando = (ts) => {
    if (!ts) return t('nunca');
    const s = (Date.now() - ts) / 1000;
    if (s < 60) return t('agora');
    if (s < 3600) return t('há {n} min', { n: Math.floor(s / 60) });
    if (s < 86400) return t('há {n} h', { n: Math.floor(s / 3600) });
    return new Date(ts).toLocaleDateString(I18N.locale());
  };
  A.matiz = (livro) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(livro.cor || '');
    if (!m) return N.hash(livro.id) % 360;
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b);
    const d = max - Math.min(r, g, b);
    if (!d) return 200;
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return Math.round(h * 60 + 360) % 360;
  };
  A.temaEfetivo = () => {
    if (A.pref.tema !== 'auto') return A.pref.tema;
    const h = new Date().getHours();
    return h >= 6 && h < 18 ? 'claro' : 'noite';
  };
  A.hrefLer = (id, i, extra) => `#/ler/${encodeURIComponent(id)}/${i}${extra ? '/' + encodeURIComponent(extra) : ''}`;
  A.hrefLivro = (id) => `#/livro/${encodeURIComponent(id)}`;

  // ---------- Ícones (SVG inline) ----------
  const P = {
    voltar: '<path d="M15 18l-6-6 6-6"/>',
    sync: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 12A9 9 0 0 1 18.5 5.8L21 8"/><path d="M21 3v5h-5"/><path d="M3 21v-5h5"/>',
    importar: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    exportar: '<path d="M12 15V3"/><path d="M7 8l5-5 5 5"/><path d="M5 21h14"/>',
    ajustes:
      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    lixo: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
    fonte: '<path d="M4 20l5-14 5 14"/><path d="M6 15h6"/><path d="M15 20l3-8 3 8"/><path d="M16 17.5h4"/>',
    prox: '<path d="M9 18l6-6-6-6"/>',
    lista:
      '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
    colar:
      '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
    arquivo: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    livro: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>',
    play: '<path d="M7 4l13 8-13 8z"/>',
    pausa: '<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>',
    coracao:
      '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    estante: '<path d="M4 4v16M9 4v16M14 6l4 14M3 20h18"/>',
    marca: '<path d="M9 11l-6 6v3h3l6-6"/><path d="M22 6l-8 8-4-4 8-8z"/>',
    nota: '<path d="M4 4h16v12H8l-4 4z"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    compartilhar:
      '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>',
    fone: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/>',
    grafico: '<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>',
    fogo: '<path d="M12 2s5 5 5 10a5 5 0 0 1-10 0c0-2 1-4 2-5 0 2 1 3 2 3 0-4 1-6 1-8z"/>',
    pagina: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/>',
    rolar: '<path d="M12 3v18M7 8l5-5 5 5M7 16l5 5 5-5"/>',
    olho: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    ajuda:
      '<circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.2a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.5-2.8 4.3"/><path d="M12 17.6h.01"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    nuvem: '<path d="M18 10h-1.3A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
    alerta:
      '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    globo: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    anterior: '<path d="M19 20L9 12l10-8zM5 19V5"/>',
    seguinte: '<path d="M5 4l10 8-10 8zM19 5v14"/>',
  };
  A.ic = (n, cls = '') =>
    `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  // ---------- Toast ----------
  let toastT;
  A.toast = (msg, tipo = '') => {
    const el = A.$('#toast');
    el.className = `toast show ${tipo}`;
    el.innerHTML = msg;
    clearTimeout(toastT);
    toastT = setTimeout(() => (el.className = 'toast'), 3400);
  };

  // ---------- Bottom sheet acessível ----------
  let focoAntes = null;
  A.sheetAberto = () => A.$('#sheet').classList.contains('aberto');
  A.fecharSheet = () => {
    const s = A.$('#sheet');
    if (!s.classList.contains('aberto')) return;
    s.classList.remove('aberto');
    s.setAttribute('aria-hidden', 'true');
    if (focoAntes && focoAntes.focus) focoAntes.focus();
  };
  A.sheet = (html, aoAbrir, titulo = '') => {
    const s = A.$('#sheet');
    focoAntes = document.activeElement;
    A.$('#sheetCorpo').innerHTML = html;
    s.classList.add('aberto');
    s.setAttribute('aria-hidden', 'false');
    A.$('.sheet-painel').setAttribute('aria-label', titulo || (A.$('#sheetCorpo h3') || {}).textContent || '');
    A.$('#sheetFundo').onclick = A.fecharSheet;
    if (aoAbrir) aoAbrir(A.fecharSheet);
    setTimeout(() => {
      const f = A.$('#sheetCorpo button, #sheetCorpo input, #sheetCorpo textarea, #sheetCorpo a');
      if (f) f.focus({ preventScroll: true });
    }, 80);
    return A.fecharSheet;
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.querySelector('.zoom')) document.querySelector('.zoom').remove();
      else A.fecharSheet();
    }
  });

  A.confirmar = (msg) => window.confirm(msg);

  // Manual do app: livro embutido "manual-do-leitor" (gerado de docs/MANUAL.md); sem ele, abre no GitHub.
  A.ID_MANUAL = 'manual-do-leitor';
  A.abrirManual = async () => {
    if (await DB.get(A.ID_MANUAL)) location.hash = A.hrefLivro(A.ID_MANUAL);
    else NATIVO.abrirExterno(`https://github.com/${A.APP_REPO}/blob/main/docs/MANUAL.md`);
  };

  // ---------- Componentes ----------
  const cssUrl = (u) => u.replace(/["'()\\\s]/g, (c) => encodeURIComponent(c));
  A.capa = (livro, grande = false) => {
    const h = A.matiz(livro);
    const img = livro.capa ? ` capa-img" style="--h:${h};--img:url('${cssUrl(livro.capa)}')` : `" style="--h:${h}`;
    return `<div class="capa ${grande ? 'capa-g' : ''}${img}" aria-hidden="true">
      <div class="capa-grade"></div>
      <div class="capa-brilho"></div>
      <span class="capa-tema">// ${esc(livro.tema)}</span>
      ${livro.icone ? `<span class="capa-icone">${esc(livro.icone)}</span>` : ''}
      <span class="capa-titulo">${esc(livro.titulo)}</span>
      <span class="capa-id">0x${(N.hash(livro.id) & 0xffff).toString(16).toUpperCase().padStart(4, '0')} · ${livro.capitulos.length} caps</span>
    </div>`;
  };
  A.barra = (pct, rotulo = '') =>
    `<div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct * 100)}"${
      rotulo ? ` aria-label="${esc(rotulo)}"` : ''
    }><i style="width:${(pct * 100).toFixed(1)}%"></i></div>`;
  A.topo = (titulo, { voltar = null, acoes = '' } = {}) => `<header class="topo">
      ${voltar ? `<button class="btn-ic" data-voltar="${voltar}" aria-label="${t('Voltar')}">${A.ic('voltar')}</button>` : ''}
      <div class="topo-titulo">${titulo}</div>
      <div class="topo-acoes">${acoes}</div>
    </header>`;

  // ---------- Livros: persistência e importação ----------
  A.recarregar = async () => {
    A.livros = await DB.all();
  };

  async function salvar(livro, chave, extra) {
    const ocultos = LS.get('ocultos', []);
    if (livro.origem === 'embutido' && ocultos.includes(livro.id)) return 'oculto';
    const atual = await DB.get(livro.id);
    const { resultado, partes } = N.aplicarParte(atual, livro, chave, extra);
    if (resultado === 'igual') return 'igual';
    await DB.put(N.compor(livro.id, partes));
    if (ocultos.includes(livro.id))
      LS.set(
        'ocultos',
        ocultos.filter((x) => x !== livro.id)
      );
    return resultado;
  }

  // opts: { chave, fonte, arquivo } — sem chave, é texto colado (uma parte por faixa de capítulos)
  A.importarDados = async (dados, origem, opts = {}) => {
    const r = { novo: 0, atualizado: 0, igual: 0, oculto: 0, erros: [], backup: false };
    if (dados && dados.app === 'leitor' && Array.isArray(dados.livros)) {
      const b = await A.restaurarBackup(dados);
      return { ...r, ...b, backup: true };
    }
    for (const bruto of N.extrair(dados)) {
      try {
        const livro = N.normalizar(bruto, origem);
        const chave = opts.chave || 'colado:' + livro.capitulos.map((c) => c.numero).join(',');
        r[await salvar(livro, chave, opts.fonte ? { fonte: opts.fonte, arquivo: opts.arquivo } : {})]++;
      } catch (e) {
        r.erros.push(e.message);
      }
    }
    return r;
  };

  A.carregarEmbutidos = async () => {
    try {
      const idx = await (await fetch('conteudo/index.json', { cache: 'no-store' })).json();
      let mudou = 0;
      for (const arq of idx.arquivos || []) {
        try {
          const dados = N.parseJSON(await (await fetch('conteudo/' + encodeURIComponent(arq))).text());
          const r = await A.importarDados(dados, 'embutido', {
            chave: 'arquivo:' + arq,
            fonte: 'embutido',
            arquivo: arq,
          });
          mudou += r.novo + r.atualizado;
        } catch (e) {
          console.warn('Falha ao carregar embutido', arq, e);
        }
      }
      return mudou;
    } catch {
      return 0;
    }
  };

  // ---------- Sincronização com repositórios do GitHub ----------
  const caminho = (p) => p.split('/').map(encodeURIComponent).join('/');
  async function sincronizarFonte(f, k) {
    const headers = { Accept: 'application/vnd.github+json' };
    if (f.token) headers.Authorization = 'Bearer ' + f.token;
    const base = `https://api.github.com/repos/${f.repo}/contents/`;
    const resp = await fetch(`${base}${caminho(f.pasta)}?ref=${encodeURIComponent(f.branch)}`, {
      headers,
      cache: 'no-store',
    });
    if (resp.status === 404)
      throw new Error(
        f.token
          ? t('Pasta "{p}" não encontrada', { p: f.pasta })
          : t('Pasta "{p}" não encontrada (repositório privado precisa de token)', { p: f.pasta })
      );
    if (resp.status === 401) throw new Error(t('Token inválido ou expirado'));
    if (resp.status === 403) throw new Error(t('Limite da API do GitHub atingido. Tente em alguns minutos.'));
    if (!resp.ok) throw new Error(t('GitHub respondeu {s}', { s: resp.status }));
    const itens = (await resp.json()).filter(
      (x) => x.type === 'file' && /\.json$/i.test(x.name) && x.name !== 'index.json'
    );
    const fonteId = `repo:${f.repo}/${f.pasta}`;
    const shas = LS.get('shas', {});
    const tot = { novo: 0, atualizado: 0, erros: [], fonteId, presentes: new Set(itens.map((x) => x.name)) };
    for (const item of itens) {
      const chaveSha = k === 0 ? item.path : `${fonteId}|${item.path}`;
      if (shas[chaveSha] === item.sha) continue;
      try {
        const r = f.token
          ? await fetch(`${base}${caminho(item.path)}?ref=${encodeURIComponent(f.branch)}`, {
              headers: { ...headers, Accept: 'application/vnd.github.raw+json' },
              cache: 'no-store',
            })
          : await fetch(`${item.download_url}?v=${item.sha}`, { cache: 'no-store' });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const chave = k === 0 ? 'arquivo:' + item.name : `arquivo:${f.repo}/${f.pasta}/${item.name}`;
        const res = await A.importarDados(N.parseJSON(await r.text()), 'repo', {
          chave,
          fonte: fonteId,
          arquivo: item.name,
        });
        tot.novo += res.novo;
        tot.atualizado += res.atualizado;
        res.erros.forEach((e) => tot.erros.push(`${item.name}: ${e}`));
        if (!res.erros.length) shas[chaveSha] = item.sha;
      } catch (e) {
        tot.erros.push(`${item.name}: ${e.message}`);
      }
    }
    LS.set('shas', shas);
    return tot;
  }

  async function limparApagados(resultados) {
    const presentes = Object.fromEntries(resultados.map((r) => [r.fonteId, r.presentes]));
    const afetados = [];
    for (const l of await DB.all()) {
      const partes = N.partesDe(l);
      const sobra = Object.fromEntries(
        Object.entries(partes).filter(([, p]) => !(p.fonte && presentes[p.fonte] && !presentes[p.fonte].has(p.arquivo)))
      );
      if (Object.keys(sobra).length !== Object.keys(partes).length) afetados.push({ l, sobra });
    }
    if (!afetados.length) return 0;
    const nomes = afetados.map((a) => '• ' + a.l.titulo).join('\n');
    if (
      !A.confirmar(
        t('Estes livros (ou partes) foram apagados do repositório:\n{nomes}\n\nRemover também do app?', { nomes })
      )
    )
      return 0;
    for (const { l, sobra } of afetados) {
      if (Object.keys(sobra).length) await DB.put(N.compor(l.id, sobra));
      else await DB.del(l.id);
    }
    return afetados.length;
  }

  let sincronizando = false;
  A.sincronizar = async ({ silencioso = false } = {}) => {
    if (sincronizando) return;
    sincronizando = true;
    document.body.classList.add('sincronizando');
    const tot = { novo: 0, atualizado: 0, erros: [] };
    const ok = [];
    try {
      for (const [k, f] of A.cfg.fontes.entries()) {
        try {
          const r = await sincronizarFonte(f, k);
          tot.novo += r.novo;
          tot.atualizado += r.atualizado;
          tot.erros.push(...r.erros);
          ok.push(r);
        } catch (e) {
          tot.erros.push(`${f.repo}: ${e.message}`);
        }
      }
      let removidos = 0;
      if (A.cfg.removerApagados && ok.length) removidos = await limparApagados(ok);
      LS.set('ultimaSync', Date.now());
      await A.recarregar();
      const n = tot.novo + tot.atualizado + removidos;
      if (tot.erros.length && (!silencioso || !ok.length || n))
        A.toast(
          `${A.ic('alerta')} ${t('{n} atualizado(s) · {e} com erro', { n, e: tot.erros.length })}<br><small>${esc(tot.erros[0])}</small>`,
          'erro'
        );
      else if (n)
        A.toast(`${A.ic('check')} ${t('{a} novo(s), {b} atualizado(s)', { a: tot.novo, b: tot.atualizado })}`, 'ok');
      else if (!silencioso) A.toast(`${A.ic('check')} ${t('Biblioteca em dia')}`);
      if (n || !silencioso) A.atualizarTela();
    } finally {
      sincronizando = false;
      document.body.classList.remove('sincronizando');
    }
  };

  A.importarArquivos = async (files) => {
    const tot = { novo: 0, atualizado: 0, igual: 0, erros: [], backup: false };
    for (const f of files) {
      try {
        const r = await A.importarDados(N.parseJSON(await f.text()), 'importado', { chave: 'arquivo:' + f.name });
        tot.novo += r.novo;
        tot.atualizado += r.atualizado;
        tot.igual += r.igual;
        tot.backup = tot.backup || r.backup;
        r.erros.forEach((e) => tot.erros.push(`${f.name}: ${e}`));
      } catch (e) {
        tot.erros.push(`${f.name}: ${t('JSON inválido')} (${e.message})`);
      }
    }
    return tot;
  };

  A.resumoImport = (tot) => {
    if (tot.erros.length) A.toast(`${t('Erro na importação')}<br><small>${esc(tot.erros[0])}</small>`, 'erro');
    else if (tot.backup) A.toast(`${A.ic('check')} ${t('Backup restaurado')}`, 'ok');
    else if (tot.novo + tot.atualizado)
      A.toast(`${A.ic('check')} ${t('{a} novo(s), {b} atualizado(s)', { a: tot.novo, b: tot.atualizado })}`, 'ok');
    else A.toast(t('Nada novo — conteúdo idêntico ao já salvo'));
  };

  A.removerLivro = async (l) => {
    await DB.del(l.id);
    if (Object.values(N.partesDe(l)).some((p) => p.origem === 'embutido'))
      LS.set('ocultos', [...new Set([...LS.get('ocultos', []), l.id])]);
    delete A.progresso[l.id];
    LS.set('progresso', A.progresso);
    A.favoritos = { em: Date.now(), ids: A.favoritos.ids.filter((x) => x !== l.id) };
    LS.set('favoritos', A.favoritos);
    await A.recarregar();
  };

  A.livroComoJSON = (l) =>
    JSON.stringify(
      {
        id: l.id,
        titulo: l.titulo,
        subtitulo: l.subtitulo,
        autor: l.autor,
        tema: l.tema,
        tags: l.tags,
        descricao: l.descricao,
        cor: l.cor,
        capa: l.capa || undefined,
        icone: l.icone || undefined,
        versao: l.versao,
        atualizado_em: l.atualizado_em,
        capitulos: l.capitulos.map((c) => ({
          numero: c.numero,
          titulo: c.titulo,
          resumo: c.resumo,
          conteudo: c.conteudo,
        })),
      },
      null,
      2
    );

  // ---------- Progresso ----------
  A.prog = (id) => A.progresso[id] || { caps: {} };
  A.ultimaLeitura = (id) => A.progresso[id] && A.progresso[id].em;
  A.capProg = (livro, i) => A.prog(livro.id).caps[(livro.capitulos[i] || {}).numero];
  A.pctLivro = (livro) => N.pctLivro(livro, A.prog(livro.id));
  A.capsLidos = (livro) => livro.capitulos.filter((c) => A.prog(livro.id).caps[c.numero]?.lido).length;
  A.concluido = (livro) => A.pctLivro(livro) >= 0.999;
  A.salvarProg = (livro, i, pct, forcarLido) => {
    const n = livro.capitulos[i].numero;
    const p = (A.progresso[livro.id] = A.progresso[livro.id] || { caps: {} });
    const c = (p.caps[n] = p.caps[n] || { pct: 0, lido: false });
    c.pct = pct;
    c.em = Date.now();
    if (pct >= 0.97 || forcarLido) c.lido = true;
    p.ultimo = n;
    p.em = Date.now();
    LS.set('progresso', A.progresso);
    if (A.concluido(livro) && !A.stats.concluidos[livro.id]) {
      A.stats.concluidos[livro.id] = Date.now();
      LS.set('stats', A.stats);
      A.toast(`🎉 ${t('Livro concluído!')}`, 'ok');
    }
    A.agendarSyncProgresso();
  };
  A.proximoCap = (livro) => {
    const p = A.prog(livro.id);
    const u = livro.capitulos.findIndex((c) => c.numero === p.ultimo);
    if (u >= 0 && !p.caps[p.ultimo]?.lido) return u;
    const i = livro.capitulos.findIndex((c) => !p.caps[c.numero]?.lido);
    return i < 0 ? 0 : i;
  };

  // ---------- Estatísticas ----------
  A.registrarLeitura = (livroId, segundos) => {
    const d = (A.stats.disp[dispositivo] = A.stats.disp[dispositivo] || { dias: {}, livros: {} });
    const hoje = N.diaISO();
    d.dias[hoje] = (d.dias[hoje] || 0) + segundos;
    d.livros[livroId] = (d.livros[livroId] || 0) + segundos;
    LS.set('stats', A.stats);
  };

  // ---------- Favoritos e estantes ----------
  A.ehFavorito = (id) => A.favoritos.ids.includes(id);
  A.alternarFavorito = (id) => {
    const ids = A.ehFavorito(id) ? A.favoritos.ids.filter((x) => x !== id) : [...A.favoritos.ids, id];
    A.favoritos = { em: Date.now(), ids };
    LS.set('favoritos', A.favoritos);
    A.agendarSyncProgresso();
    return A.ehFavorito(id);
  };
  A.salvarEstantes = (mapa) => {
    A.estantes = { em: Date.now(), mapa };
    LS.set('estantes', A.estantes);
    A.agendarSyncProgresso();
  };

  // ---------- Destaques ----------
  A.destaquesDe = (id) => A.destaques[id] || [];
  A.salvarDestaque = (livroId, d) => {
    const lista = A.destaquesDe(livroId).filter((x) => x.id !== d.id);
    lista.push(d);
    lista.sort((x, y) => x.cap - y.cap || (x.pos || 0) - (y.pos || 0));
    A.destaques[livroId] = lista;
    LS.set('destaques', A.destaques);
    A.agendarSyncProgresso();
  };
  A.removerDestaque = (livroId, id) => {
    A.destaques[livroId] = A.destaquesDe(livroId).filter((x) => x.id !== id);
    if (!A.destaques[livroId].length) delete A.destaques[livroId];
    A.destaquesRemovidos[id] = Date.now();
    LS.set('destaques', A.destaques);
    LS.set('destaquesRemovidos', A.destaquesRemovidos);
    A.agendarSyncProgresso();
  };

  // ---------- Backup ----------
  A.gerarBackup = async () => ({
    app: 'leitor',
    formato: 1,
    exportado_em: new Date().toISOString(),
    versao_app: window.APP_VERSAO || 'dev',
    livros: await DB.all(),
    progresso: A.progresso,
    destaques: A.destaques,
    destaquesRemovidos: A.destaquesRemovidos,
    favoritos: A.favoritos,
    estantes: A.estantes,
    stats: A.stats,
    pref: A.pref,
  });

  function aplicarDadosSync(d) {
    if (!d) return;
    A.progresso = N.mesclarProgresso(A.progresso, d.progresso || {});
    const m = N.mesclarDestaques(A.destaques, d.destaques || {}, A.destaquesRemovidos, d.destaquesRemovidos || {});
    A.destaques = m.destaques;
    A.destaquesRemovidos = m.removidos;
    A.favoritos = N.maisRecente(A.favoritos, d.favoritos) || A.favoritos;
    A.estantes = N.maisRecente(A.estantes, d.estantes) || A.estantes;
    A.stats = N.mesclarStats(A.stats, d.stats || {}, dispositivo);
    LS.set('progresso', A.progresso);
    LS.set('destaques', A.destaques);
    LS.set('destaquesRemovidos', A.destaquesRemovidos);
    LS.set('favoritos', A.favoritos);
    LS.set('estantes', A.estantes);
    LS.set('stats', A.stats);
  }

  A.restaurarBackup = async (b) => {
    let livros = 0;
    for (const l of b.livros || []) {
      if (!l || !l.id || !Array.isArray(l.capitulos)) continue;
      const atual = await DB.get(l.id);
      const partes = atual ? { ...N.partesDe(atual), ...N.partesDe(l) } : N.partesDe(l);
      await DB.put(N.compor(l.id, partes));
      livros++;
    }
    aplicarDadosSync(b);
    if (b.pref && typeof b.pref === 'object') {
      A.pref = { ...A.pref, ...b.pref };
      A.salvarPref();
    }
    await A.recarregar();
    return { novo: livros };
  };

  // ---------- Sincronização do progresso entre aparelhos (GitHub Gist) ----------
  const dadosSync = () => ({
    formato: 1,
    atualizado: Date.now(),
    progresso: A.progresso,
    destaques: A.destaques,
    destaquesRemovidos: A.destaquesRemovidos,
    favoritos: A.favoritos,
    estantes: A.estantes,
    stats: A.stats,
  });

  let syncProgT;
  let syncandoProg = false;
  A.agendarSyncProgresso = () => {
    if (!A.cfg.gistToken) return;
    clearTimeout(syncProgT);
    syncProgT = setTimeout(() => A.sincronizarProgresso({ silencioso: true }), 20000);
  };

  A.sincronizarProgresso = async ({ silencioso = false } = {}) => {
    if (!A.cfg.gistToken || syncandoProg) return;
    syncandoProg = true;
    clearTimeout(syncProgT);
    const H = { Authorization: 'Bearer ' + A.cfg.gistToken, Accept: 'application/vnd.github+json' };
    try {
      let id = A.cfg.gistId;
      let remoto = null;
      if (!id) {
        const r = await fetch('https://api.github.com/gists?per_page=100', { headers: H, cache: 'no-store' });
        if (r.status === 401) throw new Error(t('Token inválido ou expirado'));
        if (!r.ok) throw new Error(t('GitHub respondeu {s}', { s: r.status }));
        const g = (await r.json()).find((x) => x.files && x.files[ARQ_GIST]);
        if (g) id = g.id;
      }
      if (id) {
        const r = await fetch(`https://api.github.com/gists/${id}`, { headers: H, cache: 'no-store' });
        if (r.status === 404) id = '';
        else if (r.status === 401) throw new Error(t('Token inválido ou expirado'));
        else if (r.ok) {
          const arq = (await r.json()).files[ARQ_GIST];
          if (arq) remoto = JSON.parse(arq.truncated ? await (await fetch(arq.raw_url)).text() : arq.content);
        }
      }
      aplicarDadosSync(remoto);
      const corpo = { files: { [ARQ_GIST]: { content: JSON.stringify(dadosSync()) } } };
      const r = await fetch(id ? `https://api.github.com/gists/${id}` : 'https://api.github.com/gists', {
        method: id ? 'PATCH' : 'POST',
        headers: { ...H, 'Content-Type': 'application/json' },
        body: JSON.stringify(id ? corpo : { ...corpo, description: 'Leitor — progresso sincronizado', public: false }),
      });
      if (r.status === 404 || r.status === 403) throw new Error(t('O token precisa da permissão "gist"'));
      if (!r.ok) throw new Error(t('GitHub respondeu {s}', { s: r.status }));
      if (!id) id = (await r.json()).id;
      A.cfg.gistId = id;
      A.salvarCfg();
      LS.set('ultimaSyncProgresso', Date.now());
      if (!silencioso) A.toast(`${A.ic('check')} ${t('Progresso sincronizado')}`, 'ok');
      A.atualizarTela();
    } catch (e) {
      if (!silencioso) A.toast(`${t('Falha ao sincronizar progresso')}<br><small>${esc(e.message)}</small>`, 'erro');
    } finally {
      syncandoProg = false;
    }
  };

  // ---------- Aviso de nova versão ----------
  A.verificarVersao = async () => {
    const v = window.APP_VERSAO;
    if (!A.cfg.avisarVersao || !v || v === 'dev' || !NATIVO.nativo()) return;
    const cache = LS.get('versaoRemota', null);
    let tag = cache && Date.now() - cache.em < 6 * 3600e3 ? cache.tag : null;
    if (!tag) {
      try {
        const r = await fetch(`https://api.github.com/repos/${APP_REPO}/releases/latest`, { cache: 'no-store' });
        if (!r.ok) return;
        tag = (await r.json()).tag_name;
        LS.set('versaoRemota', { tag, em: Date.now() });
      } catch {
        return;
      }
    }
    if (N.versaoMaior(tag, v) && LS.get('versaoIgnorada', '') !== tag) {
      const ios = NATIVO.plataforma() === 'ios';
      A.novaVersao = {
        tag,
        url: ios
          ? `https://github.com/${APP_REPO}/releases/latest`
          : `https://github.com/${APP_REPO}/releases/latest/download/Leitor.apk`,
      };
      A.atualizarTela();
    }
  };
})();
