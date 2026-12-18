/* Leitor — tela de leitura: rolagem ou páginas, destaques e anotações, leitura em voz alta,
   busca no texto, modo foco, tempo restante, tela ligada e registro de tempo de leitura. */
(function () {
  'use strict';
  const { t } = I18N;
  const N = Nucleo;
  const { $, $$, esc, ic, pad, fmtMin } = A;

  // ---------- texto: mapeamento de nós de texto para destaques/buscas ----------
  const IGNORAR = '.katex, svg, .mermaid-bloco, .math';
  function nosTexto(raiz) {
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement.closest(IGNORAR) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    const nos = [];
    let tot = 0;
    while (w.nextNode()) {
      nos.push({ n: w.currentNode, ini: tot });
      tot += w.currentNode.nodeValue.length;
    }
    return { nos, texto: nos.map((x) => x.n.nodeValue).join(''), total: tot };
  }

  function offsetDe(nos, total, container, offset) {
    if (container.nodeType === 3) {
      const x = nos.find((y) => y.n === container);
      if (x) return x.ini + offset;
    }
    const r = document.createRange();
    r.setStart(container, offset);
    r.collapse(true);
    for (const x of nos) if (r.comparePoint(x.n, 0) >= 0) return x.ini;
    return total;
  }

  function marcar(raiz, ini, fim, criar) {
    const { nos } = nosTexto(raiz);
    const criados = [];
    for (const { n, ini: s } of nos) {
      const e = s + n.nodeValue.length;
      if (e <= ini || s >= fim) continue;
      const a = Math.max(ini, s) - s;
      const b = Math.min(fim, e) - s;
      let alvo = n;
      if (b < alvo.nodeValue.length) alvo.splitText(b);
      if (a > 0) alvo = alvo.splitText(a);
      if (!alvo.nodeValue.trim() && alvo.parentElement.closest('tr, tbody, table, ul, ol')) continue;
      const m = criar();
      alvo.parentNode.insertBefore(m, alvo);
      m.appendChild(alvo);
      criados.push(m);
    }
    return criados;
  }

  function desmarcar(raiz, seletor) {
    raiz.querySelectorAll(seletor).forEach((m) => {
      const pai = m.parentNode;
      while (m.firstChild) pai.insertBefore(m.firstChild, m);
      pai.removeChild(m);
    });
    raiz.normalize();
  }

  function localizar(texto, d) {
    if (d.pos != null && texto.substr(d.pos, d.texto.length) === d.texto) return d.pos;
    let idx = texto.indexOf(d.texto);
    let melhor = idx;
    while (idx >= 0) {
      if (d.prefixo && texto.slice(Math.max(0, idx - d.prefixo.length), idx) === d.prefixo) return idx;
      idx = texto.indexOf(d.texto, idx + 1);
    }
    return melhor;
  }

  // ---------- tela ----------
  A.viewLeitor = async (id, i, extra = '') => {
    const l = A.livros.find((x) => x.id === id) || (await DB.get(id));
    if (!l) return (location.hash = '#/');
    i = Math.max(0, Math.min(i, l.capitulos.length - 1));
    const c = l.capitulos[i];
    const total = l.capitulos.length;
    const ant = i > 0 ? l.capitulos[i - 1] : null;
    const prx = i < total - 1 ? l.capitulos[i + 1] : null;
    const paginado = A.pref.modo === 'paginado';
    const tema = A.temaEfetivo();
    const restLivro = N.minutosRestantes(l, A.prog(l.id));

    A.view.innerHTML = `
      <div class="leitor" id="leitor" lang="${esc(l.idioma || I18N.lang())}">
        <div class="progresso-topo" aria-hidden="true"><i id="pBar"></i></div>
        <header class="leitor-topo" id="lTopo">
          <button class="btn-ic" data-voltar="${A.hrefLivro(l.id)}" aria-label="${t('Voltar')}">${ic('voltar')}</button>
          <div class="leitor-titulo">
            <span class="mono mini"><span>CAP ${pad(i + 1)}/${pad(total)}</span> · <span id="tRestante">${fmtMin(c.minutos)}</span></span>
            <span class="trunc">${esc(l.titulo)}</span>
          </div>
          <button class="btn-ic" id="bVoz" aria-label="${t('Ouvir capítulo')}">${ic('fone')}</button>
          <button class="btn-ic" id="bIndice" aria-label="${t('Capítulos')}">${ic('lista')}</button>
          <button class="btn-ic" id="bAa" aria-label="${t('Aparência')}">${ic('fonte')}</button>
        </header>
        <div class="pag-container" id="pagCont">
          <article class="artigo" id="artigo">
            <header class="artigo-cab">
              <span class="mono tag-neon">${t('capítulo')} ${pad(c.numero)}</span>
              <h1 data-falavel>${esc(c.titulo)}</h1>
              <span class="mono dim mini">${ic('relogio')} ${fmtMin(c.minutos)} · ${t('{n} palavras', { n: c.palavras.toLocaleString(I18N.locale()) })}</span>
              ${c.resumo ? `<p class="artigo-resumo" data-falavel>${esc(c.resumo)}</p>` : ''}
            </header>
            <div class="texto" id="texto">${MD.render(c.conteudo)}</div>
            <footer class="artigo-fim">
              <div class="fim-marca mono"><span></span>${t('fim do capítulo {n}', { n: pad(c.numero) })}<span></span></div>
              ${restLivro > c.minutos ? `<p class="mono dim mini fim-resta">${t('faltam ~{m} para terminar o livro', { m: fmtMin(Math.max(0, restLivro - c.minutos)) })}</p>` : ''}
              <div class="nav-caps">
                ${ant ? `<a class="nav-cap" href="${A.hrefLer(l.id, i - 1)}" data-replace><span class="mono mini">← ${t('anterior')}</span><strong>${esc(ant.titulo)}</strong></a>` : '<span></span>'}
                ${
                  prx
                    ? `<a class="nav-cap prox" href="${A.hrefLer(l.id, i + 1)}" data-replace><span class="mono mini">${t('próximo')} →</span><strong>${esc(prx.titulo)}</strong></a>`
                    : `<a class="nav-cap prox" href="${A.hrefLivro(l.id)}" data-replace><span class="mono mini">✓ ${t('livro concluído')}</span><strong>${t('Voltar ao livro')}</strong></a>`
                }
              </div>
            </footer>
          </article>
        </div>
        <div class="barra-pagina mono" id="barraPag" aria-live="polite"></div>
        <div class="barra-selecao" id="barraSel" role="toolbar" aria-label="${t('Ações do trecho selecionado')}">
          <button data-acao="destacar">${ic('marca')}<span>${t('Destacar')}</span></button>
          <button data-acao="nota">${ic('nota')}<span>${t('Nota')}</span></button>
          <button data-acao="copiar">${ic('copiar')}<span>${t('Copiar')}</span></button>
          <button data-acao="compartilhar">${ic('compartilhar')}<span>${t('Compartilhar')}</span></button>
        </div>
        <div class="player" id="player" role="region" aria-label="${t('Leitura em voz alta')}">
          <button class="btn-ic" id="pAnt" aria-label="${t('Parágrafo anterior')}">${ic('anterior')}</button>
          <button class="btn-ic player-play" id="pPlay" aria-label="${t('Reproduzir')}">${ic('play')}</button>
          <button class="btn-ic" id="pProx" aria-label="${t('Próximo parágrafo')}">${ic('seguinte')}</button>
          <button class="btn mini" id="pVel" aria-label="${t('Velocidade')}">${A.pref.vozVelocidade}×</button>
          <span class="mono mini dim player-info" id="pInfo"></span>
          <button class="btn-ic" id="pFechar" aria-label="${t('Fechar')}">${ic('x')}</button>
        </div>
      </div>`;

    const leitor = $('#leitor');
    const texto = $('#texto');
    const cont = $('#pagCont');
    const pBar = $('#pBar');
    const lTopo = $('#lTopo');
    aplicarPref(leitor);
    const cp = A.capProg(l, i);
    let pctAtual = cp ? cp.pct : 0;
    let ultimaInteracao = Date.now();
    const tocou = () => (ultimaInteracao = Date.now());

    // conteúdo rico (código, fórmulas, diagramas) e destaques
    const prontoRico = EXTRAS.enriquecer(texto, { escuro: A.TEMAS[tema].escuro });
    const aplicarDestaques = () => {
      desmarcar(texto, 'mark.destaque-marca');
      const { texto: plano } = nosTexto(texto);
      A.destaquesDe(l.id)
        .filter((d) => d.cap === c.numero)
        .forEach((d) => {
          const ini = localizar(plano, d);
          if (ini < 0) return;
          marcar(texto, ini, ini + d.texto.length, () => {
            const m = document.createElement('mark');
            m.className = `destaque-marca cor-${d.cor || 'amarelo'}${d.nota ? ' com-nota' : ''}`;
            m.dataset.id = d.id;
            return m;
          });
        });
    };
    aplicarDestaques();

    // ---------- posição e progresso ----------
    const W = () => cont.clientWidth;
    const paginas = () => Math.max(1, Math.round(cont.scrollWidth / W()));
    let pagAlvo = null; // página de destino (a rolagem suave ainda pode estar em andamento)
    const paginaAtual = () => (pagAlvo != null ? pagAlvo : Math.round(cont.scrollLeft / W()));
    const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const atualizarIndicadores = (pct, pag = paginaAtual()) => {
      pctAtual = pct;
      pBar.style.width = (pct * 100).toFixed(2) + '%';
      const resta = fmtMin(c.minutos * (1 - pct));
      const tr = $('#tRestante');
      tr.textContent = '⏱ ' + resta;
      tr.setAttribute('aria-label', t('{m} restantes', { m: resta }));
      if (paginado) $('#barraPag').textContent = t('pág. {a} de {b}', { a: pag + 1, b: paginas() });
    };
    let tSalvar;
    const salvarDepois = (pct) => {
      clearTimeout(tSalvar);
      tSalvar = setTimeout(() => {
        const atual = A.capProg(l, i);
        A.salvarProg(l, i, atual?.lido ? Math.max(pct, atual.pct) : pct);
      }, 300);
    };

    const irPagina = (k, suave = true) => {
      k = Math.max(0, Math.min(k, paginas() - 1));
      pagAlvo = k;
      cont.scrollTo({ left: k * W(), behavior: suave ? 'smooth' : 'auto' });
      const pct = paginas() > 1 ? k / (paginas() - 1) : 1;
      atualizarIndicadores(pct, k);
      salvarDepois(pct);
      tocou();
    };
    const irPara = (el, suave = true) => {
      if (!el) return;
      if (paginado) {
        const x = el.getBoundingClientRect().left - cont.getBoundingClientRect().left + cont.scrollLeft;
        irPagina(Math.floor(x / W()), suave);
      } else {
        el.scrollIntoView({ block: 'center', behavior: suave ? 'smooth' : 'auto' });
      }
    };
    A._irPara = irPara;

    // ---------- destino inicial (destaque, busca ou posição salva) ----------
    const restaurar = () => {
      let alvo = null;
      if (extra.startsWith('d:')) {
        alvo = texto.querySelector(`mark.destaque-marca[data-id="${CSS.escape(extra.slice(2))}"]`);
        if (alvo)
          texto
            .querySelectorAll(`mark[data-id="${CSS.escape(extra.slice(2))}"]`)
            .forEach((m) => m.classList.add('piscar'));
      } else if (extra.startsWith('q:')) {
        const q = N.semAcento(extra.slice(2));
        const { texto: plano } = nosTexto(texto);
        const norm = N.semAcento(plano);
        const posicoes = [];
        let p = norm.indexOf(q);
        while (p >= 0 && posicoes.length < 50) {
          posicoes.push(p);
          p = norm.indexOf(q, p + q.length);
        }
        posicoes.reverse().forEach((pos) =>
          marcar(texto, pos, pos + q.length, () => {
            const m = document.createElement('mark');
            m.className = 'achado';
            return m;
          })
        );
        alvo = texto.querySelector('mark.achado');
      }
      if (alvo) return irPara(alvo, false);
      const pct = cp && !cp.lido && cp.pct > 0.02 ? cp.pct : 0;
      if (paginado) irPagina(Math.round(pct * (paginas() - 1)), false);
      else window.scrollTo(0, pct * maxScroll());
      atualizarIndicadores(pct);
    };
    requestAnimationFrame(() => {
      restaurar();
      A.salvarProg(l, i, cp ? cp.pct : 0);
      // fórmulas/diagramas mudam a altura do texto: reajusta a posição depois que carregam
      prontoRico.then(() => {
        aplicarDestaques();
        if (!extra && cp && !cp.lido && cp.pct > 0.02) restaurar();
      });
    });

    // ---------- rolagem ----------
    let ultimoY = scrollY;
    const onScroll = () => {
      if (paginado) return;
      const y = scrollY;
      const pct = Math.min(1, y / maxScroll());
      atualizarIndicadores(pct);
      if (!A.pref.foco) {
        if (y > ultimoY + 6 && y > 120) lTopo.classList.add('oculto');
        else if (y < ultimoY - 6 || y < 60) lTopo.classList.remove('oculto');
      }
      ultimoY = y;
      tocou();
      salvarDepois(pct);
    };
    addEventListener('scroll', onScroll, { passive: true });
    if (A.pref.foco) lTopo.classList.add('oculto');

    // ---------- páginas: toques nas laterais, deslizar e teclado ----------
    const temSelecao = () => {
      const s = getSelection();
      return s && !s.isCollapsed && s.toString().trim().length > 0;
    };
    const alternarTopo = () => lTopo.classList.toggle('oculto');
    cont.addEventListener('click', (e) => {
      if (temSelecao() || e.target.closest('a, button, mark.destaque-marca, img, .table-wrap, input')) return;
      if (!paginado) {
        if (A.pref.foco) alternarTopo();
        return;
      }
      const x = e.clientX / innerWidth;
      if (x < 0.3) irPagina(paginaAtual() - 1);
      else if (x > 0.7) irPagina(paginaAtual() + 1);
      else alternarTopo();
    });
    let toqueX = null;
    let toqueY = null;
    cont.addEventListener(
      'touchstart',
      (e) => {
        toqueX = e.touches[0].clientX;
        toqueY = e.touches[0].clientY;
        tocou();
      },
      { passive: true }
    );
    cont.addEventListener(
      'touchend',
      (e) => {
        if (!paginado || toqueX == null || temSelecao()) return;
        const dx = e.changedTouches[0].clientX - toqueX;
        const dy = e.changedTouches[0].clientY - toqueY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) irPagina(paginaAtual() + (dx < 0 ? 1 : -1));
        toqueX = null;
      },
      { passive: true }
    );
    const onKey = (e) => {
      if (A.sheetAberto() || /input|textarea|select/i.test(document.activeElement.tagName)) return;
      if (paginado && ['ArrowRight', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        irPagina(paginaAtual() + 1);
      }
      if (paginado && ['ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        irPagina(paginaAtual() - 1);
      }
      tocou();
    };
    document.addEventListener('keydown', onKey);
    const onResize = () => {
      if (paginado) irPagina(Math.round(pctAtual * (paginas() - 1)), false);
    };
    addEventListener('resize', onResize);
    // capítulo curto (sem rolagem/página única) conta como lido ao abrir
    setTimeout(() => {
      if ((paginado && paginas() <= 1) || (!paginado && maxScroll() <= 1)) A.salvarProg(l, i, 1, true);
    }, 700);

    // ---------- seleção → destaque ----------
    const barraSel = $('#barraSel');
    let faixa = null;
    const onSel = () => {
      const s = getSelection();
      if (!s || s.isCollapsed || !s.rangeCount) {
        barraSel.classList.remove('visivel');
        return;
      }
      const r = s.getRangeAt(0);
      if (!texto.contains(r.commonAncestorContainer) || s.toString().trim().length < 2) {
        barraSel.classList.remove('visivel');
        return;
      }
      faixa = r.cloneRange();
      barraSel.classList.add('visivel');
    };
    let tSel;
    const onSelDeb = () => {
      clearTimeout(tSel);
      tSel = setTimeout(onSel, 180);
    };
    document.addEventListener('selectionchange', onSelDeb);
    const criarDestaque = (cor = 'amarelo') => {
      if (!faixa) return null;
      const { nos, texto: plano, total: tot } = nosTexto(texto);
      let ini = offsetDe(nos, tot, faixa.startContainer, faixa.startOffset);
      let fim = offsetDe(nos, tot, faixa.endContainer, faixa.endOffset);
      while (ini < fim && /\s/.test(plano[ini])) ini++;
      while (fim > ini && /\s/.test(plano[fim - 1])) fim--;
      if (fim - ini < 2) return null;
      const d = {
        id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        cap: c.numero,
        texto: plano.slice(ini, fim),
        prefixo: plano.slice(Math.max(0, ini - 32), ini),
        pos: ini,
        cor,
        nota: '',
        em: Date.now(),
      };
      A.salvarDestaque(l.id, d);
      getSelection().removeAllRanges();
      barraSel.classList.remove('visivel');
      aplicarDestaques();
      return d;
    };
    barraSel.addEventListener('mousedown', (e) => e.preventDefault());
    barraSel.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-acao]');
      if (!b || !faixa) return;
      const acao = b.dataset.acao;
      const trecho = faixa.toString().trim();
      if (acao === 'destacar') {
        if (criarDestaque()) A.toast(`${ic('marca')} ${t('Trecho destacado')}`, 'ok');
      } else if (acao === 'nota') {
        const d = criarDestaque();
        if (d) A.abrirDestaque(l, d, aplicarDestaques);
      } else if (acao === 'copiar') {
        try {
          await navigator.clipboard.writeText(trecho);
          A.toast(t('Copiado para a área de transferência'));
        } catch {
          A.toast(t('Não foi possível copiar'));
        }
      } else if (acao === 'compartilhar') {
        const r = await NATIVO.compartilharTexto(l.titulo, `“${trecho}”\n\n— ${l.titulo}, ${t('Cap.')} ${c.numero}`);
        if (r === 'copiado') A.toast(t('Copiado para a área de transferência'));
      }
    });
    texto.addEventListener('click', (e) => {
      const m = e.target.closest('mark.destaque-marca');
      if (!m || temSelecao()) return;
      const d = A.destaquesDe(l.id).find((x) => x.id === m.dataset.id);
      if (d) A.abrirDestaque(l, d, aplicarDestaques);
    });

    // ---------- leitura em voz alta ----------
    const player = $('#player');
    let tocando = false;
    let idxVoz = 0;
    let geracao = 0;
    const blocos = () =>
      $$(
        '[data-falavel], .texto > p, .texto > h2, .texto > h3, .texto > h4, .texto > ul > li, .texto > ol > li, .texto > blockquote, .texto > .callout, .texto figcaption',
        leitor
      ).filter((el) => el.innerText.trim());
    const pedacos = (s) => {
      const frases = s.replace(/\s+/g, ' ').match(/[^.!?…]+[.!?…]*\s*/g) || [s];
      const out = [];
      let atual = '';
      frases.forEach((f) => {
        if ((atual + f).length > 900 && atual) {
          out.push(atual);
          atual = '';
        }
        atual += f;
      });
      if (atual.trim()) out.push(atual);
      return out;
    };
    const marcarFalando = (el) => {
      $$('.falando', leitor).forEach((x) => x.classList.remove('falando'));
      if (el) {
        el.classList.add('falando');
        irPara(el);
      }
    };
    const atualizarPlayer = () => {
      $('#pPlay').innerHTML = ic(tocando ? 'pausa' : 'play');
      $('#pPlay').setAttribute('aria-label', tocando ? t('Pausar') : t('Reproduzir'));
      const n = blocos().length;
      $('#pInfo').textContent = n ? `${Math.min(idxVoz + 1, n)}/${n}` : '';
    };
    const tocar = async () => {
      if (!NATIVO.voz.disponivel()) return A.toast(t('Leitura em voz alta indisponível neste aparelho'), 'erro');
      tocando = true;
      const minha = ++geracao;
      atualizarPlayer();
      const lista = blocos();
      while (tocando && minha === geracao && idxVoz < lista.length) {
        const el = lista[idxVoz];
        marcarFalando(el);
        atualizarPlayer();
        try {
          for (const p of pedacos(el.innerText)) {
            if (!tocando || minha !== geracao) break;
            await NATIVO.voz.falar(p, { idioma: l.idioma || I18N.vozPadrao(), velocidade: A.pref.vozVelocidade });
            tocou();
          }
        } catch (e) {
          tocando = false;
          A.toast(`${t('Falha na leitura em voz alta')}<br><small>${esc(e.message || String(e))}</small>`, 'erro');
        }
        if (tocando && minha === geracao) idxVoz++;
      }
      if (tocando && minha === geracao && idxVoz >= lista.length) {
        tocando = false;
        marcarFalando(null);
        A.salvarProg(l, i, 1, true);
        if (prx) {
          sessionStorage.setItem('vozContinuar', '1');
          location.replace(A.hrefLer(l.id, i + 1));
          return;
        }
      }
      atualizarPlayer();
    };
    const pausar = async () => {
      tocando = false;
      geracao++;
      await NATIVO.voz.parar();
      atualizarPlayer();
    };
    const pular = async (d) => {
      const eraTocando = tocando;
      await pausar();
      idxVoz = Math.max(0, Math.min(idxVoz + d, blocos().length - 1));
      marcarFalando(blocos()[idxVoz]);
      atualizarPlayer();
      if (eraTocando) tocar();
    };
    const abrirPlayer = () => {
      player.classList.add('visivel');
      leitor.classList.add('com-player');
      // começa do primeiro bloco visível na tela
      const lista = blocos();
      const vis = lista.findIndex((el) => {
        const r = el.getBoundingClientRect();
        return r.bottom > 80 && r.left >= 0 && r.left < innerWidth;
      });
      idxVoz = vis >= 0 ? vis : 0;
      atualizarPlayer();
    };
    $('#bVoz').onclick = () => {
      if (player.classList.contains('visivel')) return;
      abrirPlayer();
      tocar();
    };
    $('#pPlay').onclick = () => (tocando ? pausar() : tocar());
    $('#pAnt').onclick = () => pular(-1);
    $('#pProx').onclick = () => pular(1);
    $('#pVel').onclick = () => {
      const vels = [0.8, 1, 1.25, 1.5, 2];
      A.pref.vozVelocidade = vels[(vels.indexOf(A.pref.vozVelocidade) + 1) % vels.length];
      A.salvarPref();
      $('#pVel').textContent = A.pref.vozVelocidade + '×';
      if (tocando) pular(0);
    };
    $('#pFechar').onclick = async () => {
      await pausar();
      marcarFalando(null);
      player.classList.remove('visivel');
      leitor.classList.remove('com-player');
    };
    if (sessionStorage.getItem('vozContinuar')) {
      sessionStorage.removeItem('vozContinuar');
      setTimeout(() => {
        abrirPlayer();
        idxVoz = 0;
        tocar();
      }, 600);
    }

    // ---------- tempo de leitura e tela ligada ----------
    const relogio = setInterval(() => {
      if (document.visibilityState === 'visible' && (tocando || Date.now() - ultimaInteracao < 120000))
        A.registrarLeitura(l.id, 15);
    }, 15000);
    if (A.pref.telaLigada) {
      window.__telaLigadaDesejada = true;
      NATIVO.telaLigada(true);
    }

    // ---------- botões ----------
    $('#bAa').onclick = () => abrirAparencia(leitor, () => ({ pct: pctAtual }));
    $('#bIndice').onclick = () => abrirIndice(l, i);
    $$('[data-replace]', A.view).forEach((a) => {
      a.onclick = (e) => {
        e.preventDefault();
        const href = a.getAttribute('href');
        if (a.classList.contains('prox')) A.salvarProg(l, i, 1, true);
        if (href.startsWith('#/livro/') && sessionStorage.getItem('navegou')) history.back();
        else location.replace(href);
      };
    });

    A.limpar = () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('selectionchange', onSelDeb);
      clearTimeout(tSalvar);
      clearInterval(relogio);
      if (tocando) {
        tocando = false;
        geracao++;
        NATIVO.voz.parar();
      }
      window.__telaLigadaDesejada = false;
      NATIVO.telaLigada(false);
      A._irPara = null;
      A.sincronizarProgresso({ silencioso: true });
    };
  };

  // ---------- aparência ----------
  function aplicarPref(el) {
    if (!el) return;
    const tema = A.temaEfetivo();
    el.dataset.tema = tema;
    el.dataset.fonte = A.pref.fonte;
    el.dataset.modo = A.pref.modo;
    el.dataset.foco = A.pref.foco ? '1' : '0';
    el.style.setProperty('--fs', A.pref.tamanho + 'px');
    el.style.setProperty('--lh', A.pref.entrelinha);
    const tm = A.TEMAS[tema];
    document.body.style.background = tm.bg;
    NATIVO.statusBar(tm.bg, tm.escuro);
  }
  A.aplicarPrefLeitor = aplicarPref;

  function abrirAparencia(leitor, estado) {
    const seg = (attr, valor, rotulo, atual) =>
      `<button class="${atual ? 'on' : ''}" data-${attr}="${valor}" aria-pressed="${atual}">${rotulo}</button>`;
    const render = () => `
      <h3>${t('Aparência')}</h3>
      <div class="rotulo mono">${t('tema')}</div>
      <div class="temas">
        ${Object.entries(A.TEMAS)
          .map(
            ([k, tm]) =>
              `<button class="tema-op t-${k} ${A.pref.tema === k ? 'on' : ''}" data-k="${k}" aria-pressed="${A.pref.tema === k}"><i>Aa</i><span>${t(tm.nome)}</span></button>`
          )
          .join('')}
      </div>
      <div class="rotulo mono">${t('modo de leitura')}</div>
      <div class="seg">
        ${seg('m', 'rolagem', `${ic('rolar')} ${t('Rolagem')}`, A.pref.modo === 'rolagem')}
        ${seg('m', 'paginado', `${ic('pagina')} ${t('Páginas')}`, A.pref.modo === 'paginado')}
      </div>
      <div class="rotulo mono">${t('fonte')}</div>
      <div class="seg">
        ${Object.entries(A.FONTES)
          .map(([k, n]) => seg('f', k, `<span class="f-${k}">${t(n)}</span>`, A.pref.fonte === k))
          .join('')}
      </div>
      <div class="rotulo mono">${t('tamanho')} · ${A.pref.tamanho}px</div>
      <div class="seg">${seg('t', '-1', 'A−', false)}${seg('t', '1', 'A+', false)}</div>
      <div class="rotulo mono">${t('espaçamento')}</div>
      <div class="seg">
        ${[
          [1.5, 'Compacto'],
          [1.75, 'Normal'],
          [2, 'Amplo'],
        ]
          .map(([v, n]) => seg('e', v, t(n), A.pref.entrelinha === v))
          .join('')}
      </div>
      <div class="opcoes-leitura">
        <label class="toggle"><input type="checkbox" id="oFoco" ${A.pref.foco ? 'checked' : ''}><span></span> ${t('Modo foco (esconde a barra; toque para mostrar)')}</label>
        <label class="toggle"><input type="checkbox" id="oTela" ${A.pref.telaLigada ? 'checked' : ''}><span></span> ${t('Manter a tela ligada')}</label>
      </div>`;
    A.sheet(render(), (fechar) => {
      const corpo = $('#sheetCorpo');
      const ligarToggles = () => {
        $('#oFoco').onchange = () => {
          A.pref.foco = $('#oFoco').checked;
          A.salvarPref();
          aplicarPref(leitor);
          $('#lTopo').classList.toggle('oculto', A.pref.foco);
        };
        $('#oTela').onchange = () => {
          A.pref.telaLigada = $('#oTela').checked;
          A.salvarPref();
          window.__telaLigadaDesejada = A.pref.telaLigada;
          NATIVO.telaLigada(A.pref.telaLigada);
        };
      };
      ligarToggles();
      corpo.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const mudouLayout = b.dataset.m || b.dataset.t || b.dataset.e || b.dataset.f;
        if (b.dataset.k) A.pref.tema = b.dataset.k;
        if (b.dataset.f) A.pref.fonte = b.dataset.f;
        if (b.dataset.t) A.pref.tamanho = Math.max(14, Math.min(30, A.pref.tamanho + Number(b.dataset.t)));
        if (b.dataset.e) A.pref.entrelinha = Number(b.dataset.e);
        if (b.dataset.m && b.dataset.m !== A.pref.modo) {
          A.pref.modo = b.dataset.m;
          A.salvarPref();
          fechar();
          A.rota(false); // recria a tela no novo modo, mantendo a posição salva
          return;
        }
        A.salvarPref();
        aplicarPref(leitor);
        if (b.dataset.k) EXTRAS.enriquecer($('#texto'), { escuro: A.TEMAS[A.temaEfetivo()].escuro });
        corpo.innerHTML = render();
        ligarToggles();
        if (mudouLayout && A.pref.modo === 'paginado') {
          // reposiciona a página após mudar fonte/tamanho
          const { pct } = estado();
          const cont = $('#pagCont');
          setTimeout(() => {
            const pags = Math.max(1, Math.round(cont.scrollWidth / cont.clientWidth));
            cont.scrollTo({ left: Math.round(pct * (pags - 1)) * cont.clientWidth });
          }, 60);
        }
      };
    });
  }

  function abrirIndice(l, atual) {
    const p = A.prog(l.id);
    A.sheet(
      `<h3>${esc(l.titulo)}</h3>
      <ol class="indice">
        ${l.capitulos
          .map(
            (
              c,
              i
            ) => `<li><a href="${A.hrefLer(l.id, i)}" data-i="${i}" class="${i === atual ? 'atual' : ''} ${p.caps[c.numero]?.lido ? 'lido' : ''}" ${i === atual ? 'aria-current="true"' : ''}>
          <span class="mono">${pad(c.numero)}</span><span>${esc(c.titulo)}</span>${p.caps[c.numero]?.lido ? ic('check') : ''}</a></li>`
          )
          .join('')}
      </ol>`,
      (fechar) => {
        $$('#sheetCorpo [data-i]').forEach(
          (a) =>
            (a.onclick = (e) => {
              e.preventDefault();
              fechar();
              location.replace(a.getAttribute('href'));
            })
        );
        const at = $('#sheetCorpo .atual');
        if (at) at.scrollIntoView({ block: 'center' });
      }
    );
  }
})();
