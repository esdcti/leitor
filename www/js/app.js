/* Leitor — roteamento, transições, botão voltar e inicialização. */
(function () {
  'use strict';

  // ---------- Transições ----------
  const PROFUNDIDADE = { biblioteca: 0, ajustes: 1, estatisticas: 1, livro: 1, ler: 2 };
  let profAnterior = null;
  const GRUPOS = [
    '.stats > div',
    '.grade > .card',
    '.caps > li',
    '.chips > .chip',
    '.painel',
    '.secao',
    '.destaques > li',
    '.continuar, .busca-linha, .livro-hero, .descricao, .btn.largo, .acoes-livro, .abas, .grafico',
  ];
  A.animar = (rotaNome, animarTela = true) => {
    const prof = PROFUNDIDADE[rotaNome] ?? 0;
    const dir =
      profAnterior == null ? 'surge' : prof > profAnterior ? 'avanca' : prof < profAnterior ? 'volta' : 'surge';
    profAnterior = prof;
    if (!animarTela) return;
    const v = A.view;
    v.classList.remove('anim', 'avanca', 'volta', 'surge');
    void v.offsetWidth; // reinicia as animações CSS
    GRUPOS.forEach((sel) => v.querySelectorAll(sel).forEach((el, i) => el.style.setProperty('--i', Math.min(i, 14))));
    v.classList.add('anim', dir);
  };

  // ---------- Roteamento ----------
  A.rota = (animarTela = true) => {
    if (A.limpar) {
      A.limpar();
      A.limpar = null;
    }
    A.fecharSheet();
    document.querySelectorAll('.zoom').forEach((z) => z.remove());
    document.body.style.background = '';
    const [r, a, b, c] = (location.hash.slice(1) || '/').split('/').filter(Boolean).map(decodeURIComponent);
    const nome = ['livro', 'ler', 'ajustes', 'estatisticas'].includes(r) ? r : 'biblioteca';
    document.body.dataset.rota = nome;
    if (nome !== 'ler') window.scrollTo(0, 0);
    let render;
    if (nome === 'livro') render = A.viewLivro(a);
    else if (nome === 'ler') render = A.viewLeitor(a, Number(b) || 0, c || '');
    else if (nome === 'ajustes') render = A.viewAjustes();
    else if (nome === 'estatisticas') render = A.viewEstatisticas();
    else render = A.viewBiblioteca();
    return Promise.resolve(render).then(() => {
      A.animar(nome, animarTela);
      const h = A.view.querySelector('h1');
      document.title = nome === 'biblioteca' || !h ? 'Leitor' : `${h.textContent.trim()} · Leitor`;
    });
  };
  A.atualizarTela = () => {
    if (document.body.dataset.rota !== 'ler') A.rota(false);
  };

  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-voltar]');
    if (!v) return;
    e.preventDefault();
    if (history.length > 1 && sessionStorage.getItem('navegou')) history.back();
    else location.replace(v.dataset.voltar);
  });
  addEventListener('hashchange', () => {
    sessionStorage.setItem('navegou', '1');
    A.rota();
  });

  // botão voltar do Android: fecha painéis antes de navegar; na biblioteca, sai do app
  NATIVO.aoVoltar(() => {
    const zoom = document.querySelector('.zoom');
    if (zoom) return zoom.remove();
    if (A.sheetAberto()) return A.fecharSheet();
    const sel = getSelection();
    if (sel && !sel.isCollapsed) return sel.removeAllRanges();
    if (document.body.dataset.rota === 'biblioteca') {
      const app = NATIVO.plugin('App');
      return app && app.exitApp();
    }
    if (history.length > 1 && sessionStorage.getItem('navegou')) history.back();
    else location.replace('#/');
  });

  // ---------- Inicialização ----------
  async function iniciar() {
    I18N.definir(A.cfg.idioma);
    sessionStorage.removeItem('navegou');
    await A.recarregar();
    A.rota();
    const n = await A.carregarEmbutidos();
    if (n) {
      await A.recarregar();
      A.atualizarTela();
    }
    if (A.cfg.autoSync && navigator.onLine !== false) A.sincronizar({ silencioso: true });
    if (A.cfg.gistToken && navigator.onLine !== false) A.sincronizarProgresso({ silencioso: true });
    A.verificarVersao();
    // PWA: service worker para funcionar offline no navegador (no app nativo não é necessário)
    if (!NATIVO.nativo() && 'serviceWorker' in navigator && /^(https:|http:\/\/localhost)/.test(location.href)) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }
  iniciar();
})();
