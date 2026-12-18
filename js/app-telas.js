/* Leitor — telas: biblioteca, livro, ajustes, estatísticas e painéis (importar, estantes, destaques). */
(function () {
  'use strict';
  const { t } = I18N;
  const N = Nucleo;
  const { $, $$, esc, ic, pad, fmtMin } = A;

  // ================= BIBLIOTECA =================
  const ORDENS = { recentes: 'Recentes', titulo: 'Título', progresso: 'Progresso', tema: 'Tema' };

  function ordenar(lista) {
    const o = A.cfg.ordem;
    const rec = (l) => A.ultimaLeitura(l.id) || l.recebido || 0;
    const c = [...lista];
    if (o === 'titulo') c.sort((a, b) => a.titulo.localeCompare(b.titulo, I18N.locale()));
    else if (o === 'progresso') c.sort((a, b) => A.pctLivro(b) - A.pctLivro(a) || rec(b) - rec(a));
    else if (o === 'tema') c.sort((a, b) => a.tema.localeCompare(b.tema) || a.titulo.localeCompare(b.titulo));
    else c.sort((a, b) => rec(b) - rec(a));
    return c;
  }

  function filtrar(lista) {
    const sel = A.filtro.sel;
    const b = N.semAcento(A.filtro.busca);
    return lista.filter((l) => {
      if (b && !N.semAcento([l.titulo, l.subtitulo, l.tema, l.descricao, ...(l.tags || [])].join(' ')).includes(b))
        return false;
      if (sel === 'favoritos') return A.ehFavorito(l.id);
      if (sel === 'andamento') return A.pctLivro(l) > 0 && !A.concluido(l);
      if (sel === 'concluidos') return A.concluido(l);
      if (sel.startsWith('estante:')) return (A.estantes.mapa[sel.slice(8)] || []).includes(l.id);
      if (sel.startsWith('tema:')) return l.tema === sel.slice(5);
      return true;
    });
  }

  A.viewBiblioteca = () => {
    NATIVO.statusBar(A.APP_BG, true);
    const livros = A.livros;
    const temas = [...new Set(livros.map((l) => l.tema))].sort();
    const estantes = Object.keys(A.estantes.mapa).sort();
    const totCaps = livros.reduce((a, l) => a + l.capitulos.length, 0);
    const totLidos = livros.reduce((a, l) => a + A.capsLidos(l), 0);
    const seq = N.sequencia(N.somarDias(A.stats));
    const recente = ordenar(livros.filter((l) => A.ultimaLeitura(l.id) && !A.concluido(l))).sort(
      (a, b) => A.ultimaLeitura(b.id) - A.ultimaLeitura(a.id)
    )[0];
    const lista = ordenar(filtrar(livros));
    const separarConcluidos = A.filtro.sel === 'todos' && !A.filtro.busca;
    const principais = separarConcluidos ? lista.filter((l) => !A.concluido(l)) : lista;
    const concluidos = separarConcluidos ? lista.filter((l) => A.concluido(l)) : [];
    const chip = (v, rotulo, n) =>
      `<button class="chip ${A.filtro.sel === v ? 'on' : ''}" data-sel="${esc(v)}" aria-pressed="${A.filtro.sel === v}">${rotulo}${
        n != null ? ` <small>${n}</small>` : ''
      }</button>`;
    const nFav = livros.filter((l) => A.ehFavorito(l.id)).length;
    const nAnd = livros.filter((l) => A.pctLivro(l) > 0 && !A.concluido(l)).length;
    const nConc = livros.filter((l) => A.concluido(l)).length;

    A.view.innerHTML = `
      ${A.topo(`<span class="logo">LEITOR<span class="cursor">_</span></span>`, {
        acoes: `<button class="btn-ic" id="bSync" aria-label="${t('Sincronizar')}">${ic('sync', 'gira')}</button>
                <button class="btn-ic" id="bImp" aria-label="${t('Adicionar conteúdo')}">${ic('importar')}</button>
                <a class="btn-ic" href="#/estatisticas" aria-label="${t('Estatísticas')}">${ic('grafico')}</a>
                <a class="btn-ic" href="#/ajustes" aria-label="${t('Ajustes')}">${ic('ajustes')}</a>
                <button class="btn-ic" id="bManual" aria-label="${t('Manual do app')}">${ic('ajuda')}</button>`,
      })}
      ${
        A.novaVersao
          ? `<div class="aviso-versao" role="status">
        ${ic('alerta')}<span>${t('Nova versão disponível: {v}', { v: esc(A.novaVersao.tag) })}</span>
        <a class="btn mini primario" href="${esc(A.novaVersao.url)}" target="_blank" rel="noopener">${t('Baixar')}</a>
        <button class="btn-ic mini-ic" id="bIgnorarVersao" aria-label="${t('Ignorar')}">${ic('x')}</button>
      </div>`
          : ''
      }
      <section class="hero-lib">
        <p class="mono dim">&gt; biblioteca.init()<span class="ok"> ✓</span>${seq ? ` <span class="sequencia">${ic('fogo')} ${t('{n} dia(s) seguidos', { n: seq })}</span>` : ''}</p>
        <h1 class="titulo-lib">${t('O que vamos')}<br><span class="grad">${t('aprender hoje?')}</span></h1>
        <div class="stats">
          <div><b>${livros.length}</b><span>${t('livros')}</span></div>
          <div><b>${totCaps}</b><span>${t('capítulos')}</span></div>
          <div><b>${totLidos}</b><span>${t('lidos')}</span></div>
        </div>
      </section>

      ${recente ? cardContinuar(recente) : ''}

      ${
        livros.length
          ? `
      <div class="busca-linha">
        <label class="busca">
          ${ic('busca')}
          <input id="iBusca" type="search" placeholder="${t('buscar por título, tema, tag…')}" value="${esc(A.filtro.busca)}" autocomplete="off" aria-label="${t('Buscar livros')}">
        </label>
        <label class="ordem" aria-label="${t('Ordenar por')}">
          <select id="sOrdem">${Object.entries(ORDENS)
            .map(([k, v]) => `<option value="${k}" ${A.cfg.ordem === k ? 'selected' : ''}>${t(v)}</option>`)
            .join('')}</select>
        </label>
      </div>
      <div class="chips" role="toolbar" aria-label="${t('Filtros')}">
        ${chip('todos', t('todos'))}
        ${nFav ? chip('favoritos', '♥ ' + t('favoritos'), nFav) : ''}
        ${nAnd ? chip('andamento', t('em andamento'), nAnd) : ''}
        ${nConc ? chip('concluidos', '✓ ' + t('concluídos'), nConc) : ''}
        ${estantes.map((e) => chip('estante:' + e, '▤ ' + esc(e), (A.estantes.mapa[e] || []).length)).join('')}
        ${temas.length > 1 ? temas.map((tm) => chip('tema:' + tm, esc(tm))).join('') : ''}
      </div>
      <h2 class="secao"><span class="mono">01</span> ${t('Biblioteca')} <small>${principais.length}</small></h2>
      <div class="grade">
        ${principais.map(cardLivro).join('') || `<p class="vazio-busca mono dim">${t('nenhum resultado para o filtro.')}</p>`}
      </div>
      ${
        concluidos.length
          ? `<h2 class="secao"><span class="mono">02</span> ${t('Concluídos')} <small>${concluidos.length}</small></h2>
      <div class="grade">${concluidos.map(cardLivro).join('')}</div>`
          : ''
      }`
          : vazio()
      }
      <div class="rodape mono dim">sync: ${A.quando(LS.get('ultimaSync'))} · ${esc(A.cfg.fontes.map((f) => f.repo).join(', '))}</div>
    `;

    $('#bSync').onclick = () => A.sincronizar();
    $('#bManual').onclick = () => A.abrirManual();
    $('#bImp').onclick = A.abrirImport;
    const bi = $('#bIgnorarVersao');
    if (bi)
      bi.onclick = () => {
        LS.set('versaoIgnorada', A.novaVersao.tag);
        A.novaVersao = null;
        A.viewBiblioteca();
      };
    const ib = $('#iBusca');
    if (ib) {
      ib.oninput = () => {
        A.filtro.busca = ib.value;
        A.view.classList.remove('anim'); // sem cascata a cada tecla
        const pos = ib.selectionStart;
        A.viewBiblioteca();
        const n = $('#iBusca');
        n.focus();
        n.setSelectionRange(pos, pos);
      };
    }
    const so = $('#sOrdem');
    if (so)
      so.onchange = () => {
        A.cfg.ordem = so.value;
        A.salvarCfg();
        A.viewBiblioteca();
        A.animar('biblioteca');
      };
    $$('[data-sel]').forEach(
      (c) =>
        (c.onclick = () => {
          A.filtro.sel = c.dataset.sel;
          A.viewBiblioteca();
          A.animar('biblioteca');
        })
    );
    const be = $('#bVazioImp');
    if (be) be.onclick = A.abrirImport;
    const bs = $('#bVazioSync');
    if (bs) bs.onclick = () => A.sincronizar();
  };

  function cardContinuar(l) {
    const i = A.proximoCap(l);
    const c = l.capitulos[i];
    const pct = A.pctLivro(l);
    return `<a class="continuar" href="${A.hrefLer(l.id, i)}" style="--h:${A.matiz(l)}">
      <div class="continuar-info">
        <span class="mono tag-neon">${ic('play')} ${t('continuar lendo')}</span>
        <strong>${esc(l.titulo)}</strong>
        <span class="dim">${t('Cap.')} ${pad(c.numero)} · ${esc(c.titulo)}</span>
        ${A.barra(pct, t('Progresso do livro'))}
        <span class="mono dim mini">${t('{p}% concluído', { p: Math.round(pct * 100) })} · ${t('{m} restantes', { m: fmtMin(N.minutosRestantes(l, A.prog(l.id))) })}</span>
      </div>
      <div class="continuar-seta">${ic('prox')}</div>
    </a>`;
  }

  function cardLivro(l) {
    const pct = A.pctLivro(l);
    const estado = pct >= 0.999 ? '✓ ' + t('concluído') : pct > 0 ? Math.round(pct * 100) + '%' : t('novo');
    return `<a class="card" href="${A.hrefLivro(l.id)}" aria-label="${esc(l.titulo)} — ${estado}">
      ${A.capa(l)}
      ${A.ehFavorito(l.id) ? `<span class="card-fav" aria-hidden="true">♥</span>` : ''}
      <div class="card-info">
        <strong>${esc(l.titulo)}</strong>
        ${A.barra(pct)}
        <span class="mono dim mini">${estado} · ${fmtMin(l.minutos)}</span>
      </div>
    </a>`;
  }

  function vazio() {
    return `<div class="vazio">
      <div class="vazio-ic">${ic('livro')}</div>
      <h3>${t('Biblioteca vazia')}</h3>
      <p class="dim">${t('Coloque arquivos .json na pasta do repositório e sincronize, ou importe/cole um JSON gerado pela IA.')}</p>
      <div class="linha-btns">
        <button class="btn primario" id="bVazioSync">${ic('sync')} ${t('Sincronizar')}</button>
        <button class="btn" id="bVazioImp">${ic('importar')} ${t('Importar')}</button>
      </div>
    </div>`;
  }

  // ================= LIVRO =================
  let abaLivro = 'capitulos';
  let buscaLivro = '';

  A.viewLivro = async (id) => {
    NATIVO.statusBar(A.APP_BG, true);
    const l = A.livros.find((x) => x.id === id) || (await DB.get(id));
    if (!l) return (location.hash = '#/');
    if (A._ultimoLivro !== id) {
      abaLivro = 'capitulos';
      buscaLivro = '';
      A._ultimoLivro = id;
    }
    const p = A.prog(l.id);
    const pct = A.pctLivro(l);
    const prox = A.proximoCap(l);
    const iniciado = Object.keys(p.caps).length > 0;
    const origem =
      { embutido: t('embutido no app'), repo: t('sincronizado do repo'), importado: t('importado') }[l.origem] ||
      l.origem;
    const nPartes = Object.keys(l.partes || {}).length;
    const nums = l.capitulos.map((c) => c.numero);
    const faltando = [];
    for (let n = 1; n < Math.max(...nums) && faltando.length < 20; n++) if (!nums.includes(n)) faltando.push(n);
    const dest = A.destaquesDe(l.id);
    const fav = A.ehFavorito(l.id);
    const minhasEstantes = Object.entries(A.estantes.mapa)
      .filter(([, ids]) => ids.includes(l.id))
      .map(([n]) => n);
    const aba = (k, rotulo) =>
      `<button role="tab" aria-selected="${abaLivro === k}" class="${abaLivro === k ? 'on' : ''}" data-aba="${k}">${rotulo}</button>`;

    A.view.innerHTML = `
      ${A.topo(`<span class="mono dim">livro/${esc(l.id)}</span>`, { voltar: '#/' })}
      <section class="livro-hero" style="--h:${A.matiz(l)}">
        ${A.capa(l, true)}
        <div class="livro-meta">
          <span class="mono tag-neon">${esc(l.tema)}</span>
          <h1>${esc(l.titulo)}</h1>
          ${l.subtitulo ? `<p class="subtitulo">${esc(l.subtitulo)}</p>` : ''}
          ${l.autor ? `<p class="mono dim mini">${t('por')} ${esc(l.autor)}</p>` : ''}
        </div>
      </section>
      ${l.descricao ? `<p class="descricao">${MD.inline(l.descricao)}</p>` : ''}
      ${
        (l.tags || []).length || minhasEstantes.length
          ? `<div class="chips estatico">
        ${minhasEstantes.map((e) => `<span class="chip chip-estante">▤ ${esc(e)}</span>`).join('')}
        ${(l.tags || []).map((tg) => `<span class="chip">#${esc(tg)}</span>`).join('')}
      </div>`
          : ''
      }
      <div class="stats stats-livro">
        <div><b>${l.capitulos.length}</b><span>${t('capítulos')}</span></div>
        <div><b>${fmtMin(pct > 0 && pct < 0.999 ? N.minutosRestantes(l, p) : l.minutos)}</b><span>${pct > 0 && pct < 0.999 ? t('restantes') : t('leitura')}</span></div>
        <div><b>${Math.round(pct * 100)}%</b><span>${t('concluído')}</span></div>
      </div>
      ${A.barra(pct, t('Progresso do livro'))}
      <a class="btn primario largo" href="${A.hrefLer(l.id, prox)}">
        ${ic('play')} ${!iniciado ? t('Começar a ler') : pct >= 0.999 ? t('Ler novamente') : t('Continuar · cap. {n}', { n: pad(l.capitulos[prox].numero) })}
      </a>
      <div class="acoes-livro">
        <button class="acao ${fav ? 'on' : ''}" id="bFav" aria-pressed="${fav}">${ic('coracao')}<span>${fav ? t('Favorito') : t('Favoritar')}</span></button>
        <button class="acao" id="bEstantes">${ic('estante')}<span>${t('Estantes')}</span></button>
        <button class="acao" id="bCompartilhar">${ic('compartilhar')}<span>${t('Compartilhar')}</span></button>
      </div>

      <div class="abas" role="tablist">
        ${aba('capitulos', t('Capítulos'))}
        ${aba('destaques', `${t('Destaques')}${dest.length ? ` <small>${dest.length}</small>` : ''}`)}
        ${aba('busca', t('Buscar'))}
      </div>
      <div id="abaCorpo" role="tabpanel"></div>

      <div class="livro-rodape mono dim mini">
        <span>${t('origem')}: ${esc(origem)} · v${l.versao}${l.atualizado_em ? ' · ' + esc(l.atualizado_em) : ''}${nPartes > 1 ? ` · ${t('{n} partes', { n: nPartes })}` : ''}</span>
        ${faltando.length ? `<span>⚠ ${t('capítulos ainda não recebidos: {l}', { l: faltando.join(', ') })}</span>` : ''}
        <div class="linha-btns">
          <button class="btn mini" id="bZerar">${t('zerar progresso')}</button>
          <button class="btn mini perigo" id="bRemover">${ic('lixo')} ${t('remover')}</button>
        </div>
      </div>
    `;

    const corpo = $('#abaCorpo');
    const renderAba = () => {
      $$('[data-aba]').forEach((b) => {
        b.classList.toggle('on', b.dataset.aba === abaLivro);
        b.setAttribute('aria-selected', b.dataset.aba === abaLivro);
      });
      if (abaLivro === 'capitulos') corpo.innerHTML = listaCaps(l, p);
      else if (abaLivro === 'destaques') corpo.innerHTML = listaDestaques(l);
      else {
        corpo.innerHTML = `<label class="busca">${ic('busca')}<input id="iBuscaLivro" type="search" placeholder="${t('buscar no texto do livro…')}" value="${esc(buscaLivro)}" autocomplete="off" aria-label="${t('Buscar no livro')}"></label><div id="resBusca"></div>`;
        const inp = $('#iBuscaLivro');
        const atualizar = () => {
          buscaLivro = inp.value;
          $('#resBusca').innerHTML = resultadosBusca(l, buscaLivro);
        };
        inp.oninput = atualizar;
        atualizar();
        setTimeout(() => inp.focus(), 50);
      }
      corpo.querySelectorAll('[data-destaque]').forEach((b) => {
        b.onclick = (e) => {
          e.preventDefault();
          const d = A.destaquesDe(l.id).find((x) => x.id === b.dataset.destaque);
          if (d) A.abrirDestaque(l, d, () => A.viewLivro(id));
        };
      });
    };
    $$('[data-aba]').forEach(
      (b) =>
        (b.onclick = () => {
          abaLivro = b.dataset.aba;
          renderAba();
        })
    );
    renderAba();

    $('#bFav').onclick = () => {
      const on = A.alternarFavorito(l.id);
      A.toast(on ? '♥ ' + t('Adicionado aos favoritos') : t('Removido dos favoritos'));
      A.viewLivro(id);
    };
    $('#bEstantes').onclick = () => A.abrirEstantes(l, () => A.viewLivro(id));
    $('#bCompartilhar').onclick = async () => {
      const r = await NATIVO.compartilharArquivo(`${l.id}.json`, A.livroComoJSON(l), { titulo: l.titulo });
      if (r === 'baixado') A.toast(t('Arquivo baixado'));
    };
    $('#bZerar').onclick = () => {
      if (!A.confirmar(t('Zerar o progresso deste livro?'))) return;
      delete A.progresso[l.id];
      delete A.stats.concluidos[l.id];
      LS.set('progresso', A.progresso);
      LS.set('stats', A.stats);
      A.viewLivro(id);
    };
    $('#bRemover').onclick = async () => {
      if (!A.confirmar(t('Remover "{t}" da biblioteca?', { t: l.titulo }))) return;
      await A.removerLivro(l);
      A.toast(t('Livro removido'));
      location.hash = '#/';
    };
  };

  function listaCaps(l, p) {
    return `<ol class="caps">${l.capitulos
      .map((c, i) => {
        const cp = p.caps[c.numero];
        const st = cp?.lido ? 'lido' : cp?.pct > 0.02 ? 'lendo' : '';
        const nd = A.destaquesDe(l.id).filter((d) => d.cap === c.numero).length;
        return `<li><a class="cap ${st}" href="${A.hrefLer(l.id, i)}">
          <span class="cap-num mono">${pad(c.numero)}</span>
          <span class="cap-txt">
            <strong>${esc(c.titulo)}</strong>
            ${c.resumo ? `<span class="dim">${esc(c.resumo)}</span>` : ''}
            <span class="mono dim mini">${ic('relogio')} ${fmtMin(c.minutos)}${st === 'lendo' ? ` · ${Math.round(cp.pct * 100)}%` : ''}${nd ? ` · ${ic('marca')} ${nd}` : ''}</span>
          </span>
          <span class="cap-st" aria-label="${st === 'lido' ? t('lido') : st === 'lendo' ? t('em andamento') : ''}">${st === 'lido' ? ic('check') : st === 'lendo' ? `<i class="anel" style="--p:${cp.pct}"></i>` : ic('prox')}</span>
        </a></li>`;
      })
      .join('')}</ol>`;
  }

  function listaDestaques(l) {
    const lista = A.destaquesDe(l.id);
    if (!lista.length)
      return `<div class="vazio vazio-mini"><div class="vazio-ic">${ic('marca')}</div><p class="dim">${t('Selecione um trecho durante a leitura e toque em "Destacar" para guardá-lo aqui.')}</p></div>`;
    return `<ul class="destaques">${lista
      .map((d) => {
        const i = l.capitulos.findIndex((c) => c.numero === d.cap);
        const c = l.capitulos[i];
        return `<li class="destaque cor-${esc(d.cor || 'amarelo')}">
          <a href="${A.hrefLer(l.id, Math.max(i, 0), 'd:' + d.id)}">
            <span class="mono dim mini">${t('Cap.')} ${pad(d.cap)}${c ? ' · ' + esc(c.titulo) : ''}</span>
            <q>${esc(d.texto)}</q>
            ${d.nota ? `<span class="destaque-nota">${ic('nota')} ${esc(d.nota)}</span>` : ''}
          </a>
          <button class="btn-ic" data-destaque="${esc(d.id)}" aria-label="${t('Editar destaque')}">${ic('nota')}</button>
        </li>`;
      })
      .join('')}</ul>
      <button class="btn mini" id="bExportarDestaques">${ic('compartilhar')} ${t('Compartilhar destaques')}</button>`;
  }

  document.addEventListener('click', async (e) => {
    if (!e.target.closest('#bExportarDestaques')) return;
    const l = A.livros.find((x) => x.id === A._ultimoLivro);
    if (!l) return;
    const txt = [
      `# ${l.titulo}`,
      ...A.destaquesDe(l.id).map((d) => `> ${d.texto}${d.nota ? `\n\n${d.nota}` : ''}\n\n— ${t('Cap.')} ${d.cap}`),
    ].join('\n\n');
    const r = await NATIVO.compartilharTexto(l.titulo, txt);
    if (r === 'copiado') A.toast(t('Copiado para a área de transferência'));
  });

  function resultadosBusca(l, termo) {
    if (termo.trim().length < 2) return `<p class="mono dim mini busca-dica">${t('digite pelo menos 2 letras')}</p>`;
    const res = N.buscarNoLivro(l, termo);
    if (!res.length) return `<p class="mono dim mini busca-dica">${t('nenhum resultado')}</p>`;
    return `<p class="mono dim mini busca-dica">${t('{n} resultado(s)', { n: res.length })}</p><ul class="resultados">${res
      .map(
        (r) => `<li><a href="${A.hrefLer(l.id, r.indice, 'q:' + termo.trim())}">
        <span class="mono dim mini">${t('Cap.')} ${pad(r.numero)} · ${esc(r.titulo)}</span>
        <span>${esc(r.antes)}<mark>${esc(r.achado)}</mark>${esc(r.depois)}</span></a></li>`
      )
      .join('')}</ul>`;
  }

  // ================= PAINÉIS =================
  A.abrirImport = () => {
    A.sheet(
      `<h3>${t('Adicionar conteúdo')}</h3>
      <button class="opcao" id="oSync">${ic('sync')}<span><strong>${t('Sincronizar dos repositórios')}</strong><small class="dim">${esc(A.cfg.fontes.map((f) => `${f.repo}/${f.pasta}`).join(' · '))}</small></span></button>
      <button class="opcao" id="oArq">${ic('arquivo')}<span><strong>${t('Importar arquivo .json')}</strong><small class="dim">${t('livro, partes de livro ou backup')}</small></span></button>
      <button class="opcao" id="oColar">${ic('colar')}<span><strong>${t('Colar JSON')}</strong><small class="dim">${t('copiado de um chat de IA')}</small></span></button>`,
      (fechar) => {
        $('#oSync').onclick = () => {
          fechar();
          A.sincronizar();
        };
        $('#oArq').onclick = () => {
          fechar();
          A.escolherArquivo();
        };
        $('#oColar').onclick = () => {
          fechar();
          setTimeout(A.abrirColar, 250);
        };
      }
    );
  };

  A.escolherArquivo = () => {
    const inp = $('#inpArquivo');
    inp.value = '';
    inp.onchange = async () => {
      if (!inp.files.length) return;
      A.resumoImport(await A.importarArquivos([...inp.files]));
      await A.recarregar();
      A.atualizarTela();
    };
    inp.click();
  };

  A.abrirColar = () => {
    A.sheet(
      `<h3>${t('Colar JSON')}</h3>
      <textarea id="tJson" class="mono" placeholder='{ "titulo": "...", "capitulos": [ ... ] }' spellcheck="false" aria-label="${t('JSON do livro')}"></textarea>
      <div class="linha-btns">
        <button class="btn" id="bLerClip">${ic('colar')} ${t('Da área de transferência')}</button>
        <button class="btn primario" id="bImpJson">${ic('importar')} ${t('Importar')}</button>
      </div>`,
      (fechar) => {
        const tx = $('#tJson');
        $('#bLerClip').onclick = async () => {
          try {
            tx.value = await navigator.clipboard.readText();
          } catch {
            A.toast(t('Sem acesso à área de transferência — cole manualmente'));
          }
        };
        $('#bImpJson').onclick = async () => {
          let dados;
          try {
            dados = N.parseJSON(tx.value);
          } catch (e) {
            return A.toast(`${t('JSON inválido')}<br><small>${esc(e.message)}</small>`, 'erro');
          }
          const r = await A.importarDados(dados, 'importado');
          A.resumoImport(r);
          if (!r.erros.length) fechar();
          await A.recarregar();
          A.atualizarTela();
        };
      }
    );
  };

  A.abrirEstantes = (l, aoMudar) => {
    const render = () => {
      const nomes = Object.keys(A.estantes.mapa).sort();
      return `<h3>${t('Estantes')}</h3>
        <p class="dim mini">${t('Organize seus livros em coleções. Marque as estantes deste livro:')}</p>
        <div class="lista-check">
          ${nomes.map((n) => `<label class="check"><input type="checkbox" data-estante="${esc(n)}" ${(A.estantes.mapa[n] || []).includes(l.id) ? 'checked' : ''}><span>${esc(n)}</span><small class="dim">${(A.estantes.mapa[n] || []).length}</small><button class="btn-ic mini-ic" data-apagar="${esc(n)}" aria-label="${t('Apagar estante {n}', { n })}">${ic('lixo')}</button></label>`).join('') || `<p class="mono dim mini">${t('nenhuma estante ainda')}</p>`}
        </div>
        <div class="linha-input">
          <input id="iNovaEstante" placeholder="${t('nova estante (ex.: Estudar, Trabalho)')}" aria-label="${t('Nome da nova estante')}">
          <button class="btn primario" id="bNovaEstante">${ic('mais')}</button>
        </div>`;
    };
    A.sheet(render(), () => {
      const corpo = $('#sheetCorpo');
      const ligar = () => {
        corpo.querySelectorAll('[data-estante]').forEach((cb) => {
          cb.onchange = () => {
            const mapa = { ...A.estantes.mapa };
            const ids = new Set(mapa[cb.dataset.estante] || []);
            if (cb.checked) ids.add(l.id);
            else ids.delete(l.id);
            mapa[cb.dataset.estante] = [...ids];
            A.salvarEstantes(mapa);
            aoMudar && aoMudar();
          };
        });
        corpo.querySelectorAll('[data-apagar]').forEach((b) => {
          b.onclick = (e) => {
            e.preventDefault();
            if (!A.confirmar(t('Apagar a estante "{n}"? Os livros não são removidos.', { n: b.dataset.apagar })))
              return;
            const mapa = { ...A.estantes.mapa };
            delete mapa[b.dataset.apagar];
            A.salvarEstantes(mapa);
            if (A.filtro.sel === 'estante:' + b.dataset.apagar) A.filtro.sel = 'todos';
            corpo.innerHTML = render();
            ligar();
            aoMudar && aoMudar();
          };
        });
        const criar = () => {
          const nome = $('#iNovaEstante').value.trim().slice(0, 40);
          if (!nome) return;
          const mapa = { ...A.estantes.mapa, [nome]: [...new Set([...(A.estantes.mapa[nome] || []), l.id])] };
          A.salvarEstantes(mapa);
          corpo.innerHTML = render();
          ligar();
          aoMudar && aoMudar();
        };
        $('#bNovaEstante').onclick = criar;
        $('#iNovaEstante').onkeydown = (e) => e.key === 'Enter' && criar();
      };
      ligar();
    });
  };

  const CORES = ['amarelo', 'verde', 'azul', 'rosa'];
  A.CORES_DESTAQUE = CORES;
  A.abrirDestaque = (l, d, aoMudar) => {
    A.sheet(
      `<h3>${t('Destaque')}</h3>
      <blockquote class="destaque-citacao cor-${esc(d.cor || 'amarelo')}">${esc(d.texto)}</blockquote>
      <div class="rotulo mono">${t('cor')}</div>
      <div class="cores">${CORES.map((c) => `<button class="cor cor-${c} ${(d.cor || 'amarelo') === c ? 'on' : ''}" data-cor="${c}" aria-label="${t(c)}" aria-pressed="${(d.cor || 'amarelo') === c}"></button>`).join('')}</div>
      <div class="rotulo mono">${t('anotação')}</div>
      <textarea id="tNota" class="nota-campo" placeholder="${t('escreva uma nota sobre este trecho…')}" aria-label="${t('Anotação')}">${esc(d.nota || '')}</textarea>
      <div class="linha-btns">
        <button class="btn primario" id="bSalvarNota">${ic('check')} ${t('Salvar')}</button>
        <button class="btn" id="bCopiarDest">${ic('copiar')} ${t('Copiar')}</button>
        <button class="btn perigo" id="bApagarDest">${ic('lixo')} ${t('Apagar')}</button>
      </div>`,
      (fechar) => {
        let cor = d.cor || 'amarelo';
        $$('#sheetCorpo [data-cor]').forEach((b) => {
          b.onclick = () => {
            cor = b.dataset.cor;
            $$('#sheetCorpo [data-cor]').forEach((x) => {
              x.classList.toggle('on', x === b);
              x.setAttribute('aria-pressed', x === b);
            });
          };
        });
        $('#bSalvarNota').onclick = () => {
          A.salvarDestaque(l.id, { ...d, cor, nota: $('#tNota').value.trim(), editado: Date.now() });
          fechar();
          aoMudar && aoMudar();
        };
        $('#bCopiarDest').onclick = async () => {
          try {
            await navigator.clipboard.writeText(d.texto);
            A.toast(t('Copiado para a área de transferência'));
          } catch {
            A.toast(t('Não foi possível copiar'));
          }
        };
        $('#bApagarDest').onclick = () => {
          A.removerDestaque(l.id, d.id);
          fechar();
          aoMudar && aoMudar();
        };
      }
    );
  };

  // ================= AJUSTES =================
  A.viewAjustes = () => {
    NATIVO.statusBar(A.APP_BG, true);
    const versao = window.APP_VERSAO || 'dev';
    const fonteHTML = (f, k) => `<div class="fonte" data-k="${k}">
        <div class="fonte-cab mono mini"><span>${k === 0 ? t('fonte principal') : t('fonte {n}', { n: k + 1 })}</span>
        ${k > 0 ? `<button class="btn-ic mini-ic" data-remover-fonte="${k}" aria-label="${t('Remover fonte')}">${ic('lixo')}</button>` : ''}</div>
        <label>${t('Repositório')} <input data-campo="repo" value="${esc(f.repo)}" placeholder="usuario/repo" autocapitalize="off" autocomplete="off"></label>
        <div class="duas">
          <label>Branch <input data-campo="branch" value="${esc(f.branch)}" autocapitalize="off"></label>
          <label>${t('Pasta')} <input data-campo="pasta" value="${esc(f.pasta)}" autocapitalize="off"></label>
        </div>
        <label>${t('Token (só para repositório privado)')} <input data-campo="token" type="password" value="${esc(f.token || '')}" placeholder="github_pat_…" autocomplete="off"></label>
      </div>`;
    const idiomas = { auto: t('Automático'), pt: 'Português', en: 'English', es: 'Español' };

    A.view.innerHTML = `
      ${A.topo(`<span class="mono">${t('ajustes')}</span>`, { voltar: '#/' })}
      <h2 class="secao"><span class="mono">01</span> ${t('Fontes de conteúdo (GitHub)')}</h2>
      <div class="painel">
        <div id="fontes">${A.cfg.fontes.map(fonteHTML).join('')}</div>
        <button class="btn mini" id="bAddFonte">${ic('mais')} ${t('Adicionar outra fonte')}</button>
        <label class="toggle"><input type="checkbox" id="cAuto" ${A.cfg.autoSync ? 'checked' : ''}><span></span> ${t('Sincronizar ao abrir o app')}</label>
        <label class="toggle"><input type="checkbox" id="cApagados" ${A.cfg.removerApagados ? 'checked' : ''}><span></span> ${t('Remover do app livros apagados do repositório (pergunta antes)')}</label>
        <p class="mono dim mini">${t('última sync')}: ${A.quando(LS.get('ultimaSync'))}</p>
        <div class="linha-btns">
          <button class="btn primario" id="bSalvarSync">${ic('sync', 'gira')} ${t('Salvar e sincronizar')}</button>
          <button class="btn" id="bForcar">${t('Baixar tudo de novo')}</button>
        </div>
      </div>

      <h2 class="secao"><span class="mono">02</span> ${t('Importar')}</h2>
      <div class="painel">
        <p class="dim">${t('Importe um arquivo .json do celular ou cole o JSON que a IA gerou.')}</p>
        <div class="linha-btns">
          <button class="btn" id="bArq">${ic('arquivo')} ${t('Escolher arquivo')}</button>
          <button class="btn" id="bColar">${ic('colar')} ${t('Colar JSON')}</button>
        </div>
      </div>

      <h2 class="secao"><span class="mono">03</span> ${t('Backup')}</h2>
      <div class="painel">
        <p class="dim">${t('Um único arquivo com livros, progresso, destaques, estantes e estatísticas.')}</p>
        <div class="linha-btns">
          <button class="btn" id="bExportar">${ic('exportar')} ${t('Exportar backup')}</button>
          <button class="btn" id="bRestaurar">${ic('importar')} ${t('Restaurar backup')}</button>
        </div>
      </div>

      <h2 class="secao"><span class="mono">04</span> ${t('Sincronizar progresso entre aparelhos')}</h2>
      <div class="painel">
        <p class="dim">${t('Guarda progresso, destaques, estantes e estatísticas num Gist secreto da sua conta GitHub. Crie um token com a permissão "gist" e use o mesmo token em todos os aparelhos.')}</p>
        <label>${t('Token do GitHub (permissão gist)')} <input id="cGist" type="password" value="${esc(A.cfg.gistToken)}" placeholder="ghp_… / github_pat_…" autocomplete="off"></label>
        <p class="mono dim mini">${A.cfg.gistToken ? `${t('última sync')}: ${A.quando(LS.get('ultimaSyncProgresso'))}${A.cfg.gistId ? ' · gist ' + esc(A.cfg.gistId.slice(0, 8)) : ''}` : t('desligado')}</p>
        <div class="linha-btns">
          <button class="btn primario" id="bGist">${ic('nuvem')} ${t('Salvar e sincronizar agora')}</button>
          ${A.cfg.gistToken ? `<button class="btn" id="bGistSair">${t('Desconectar')}</button>` : ''}
          <a class="btn" href="https://github.com/settings/tokens/new?scopes=gist&description=Leitor" target="_blank" rel="noopener">${t('Criar token')}</a>
        </div>
      </div>

      <h2 class="secao"><span class="mono">05</span> ${t('Preferências')}</h2>
      <div class="painel">
        <label>${t('Idioma')} <select id="cIdioma">${Object.entries(idiomas)
          .map(([k, v]) => `<option value="${k}" ${A.cfg.idioma === k ? 'selected' : ''}>${v}</option>`)
          .join('')}</select></label>
        <label class="toggle"><input type="checkbox" id="cTela" ${A.pref.telaLigada ? 'checked' : ''}><span></span> ${t('Manter a tela ligada durante a leitura')}</label>
        <label class="toggle"><input type="checkbox" id="cVersao" ${A.cfg.avisarVersao ? 'checked' : ''}><span></span> ${t('Avisar quando houver nova versão do app')}</label>
      </div>

      <h2 class="secao"><span class="mono">06</span> ${t('Dados')}</h2>
      <div class="painel">
        <div class="linha-btns">
          <button class="btn" id="bZerarTudo">${t('Zerar todo o progresso')}</button>
          <button class="btn perigo" id="bApagar">${ic('lixo')} ${t('Apagar biblioteca')}</button>
        </div>
      </div>
      <div class="rodape mono dim">leitor v${esc(versao)} · ${NATIVO.plataforma()} · ${t('leitura assistida por IA')}<br>
        <a href="#" id="lManual">${t('Manual do app')}</a> · <a href="https://github.com/${A.APP_REPO}" target="_blank" rel="noopener">github.com/${A.APP_REPO}</a></div>
    `;

    const lerFontes = () =>
      $$('.fonte').map((el) => {
        const v = (c) => el.querySelector(`[data-campo="${c}"]`).value.trim();
        return {
          repo:
            v('repo')
              .replace(/^https?:\/\/github\.com\//, '')
              .replace(/\.git$/, '')
              .replace(/\/$/, '') || 'esdcti/leitor',
          branch: v('branch') || 'main',
          pasta: v('pasta').replace(/^\/|\/$/g, '') || 'conteudo',
          token: v('token'),
        };
      });
    const ler = () => {
      A.cfg.fontes = lerFontes();
      A.cfg.autoSync = $('#cAuto').checked;
      A.cfg.removerApagados = $('#cApagados').checked;
      A.cfg.avisarVersao = $('#cVersao').checked;
      A.salvarCfg();
    };
    $('#lManual').onclick = (e) => {
      e.preventDefault();
      A.abrirManual();
    };
    $('#bAddFonte').onclick = () => {
      ler();
      A.cfg.fontes.push({ repo: '', branch: 'main', pasta: 'conteudo', token: '' });
      A.salvarCfg();
      A.viewAjustes();
    };
    $$('[data-remover-fonte]').forEach(
      (b) =>
        (b.onclick = () => {
          ler();
          A.cfg.fontes.splice(Number(b.dataset.removerFonte), 1);
          A.salvarCfg();
          A.viewAjustes();
        })
    );
    ['#cAuto', '#cApagados', '#cVersao'].forEach((s) => ($(s).onchange = ler));
    $('#cTela').onchange = () => {
      A.pref.telaLigada = $('#cTela').checked;
      A.salvarPref();
    };
    $('#cIdioma').onchange = () => {
      A.cfg.idioma = $('#cIdioma').value;
      A.salvarCfg();
      I18N.definir(A.cfg.idioma);
      A.viewAjustes();
    };
    $('#bSalvarSync').onclick = () => {
      ler();
      A.sincronizar();
    };
    $('#bForcar').onclick = () => {
      ler();
      LS.set('shas', {});
      A.sincronizar();
    };
    $('#bArq').onclick = A.escolherArquivo;
    $('#bColar').onclick = A.abrirColar;
    $('#bRestaurar').onclick = A.escolherArquivo;
    $('#bExportar').onclick = async () => {
      const nome = `leitor-backup-${N.diaISO()}.json`;
      const r = await NATIVO.compartilharArquivo(nome, JSON.stringify(await A.gerarBackup()), {
        titulo: t('Backup do Leitor'),
      });
      if (r === 'baixado') A.toast(t('Backup baixado: {n}', { n: nome }), 'ok');
    };
    $('#bGist').onclick = () => {
      const novo = $('#cGist').value.trim();
      if (novo !== A.cfg.gistToken) A.cfg.gistId = '';
      A.cfg.gistToken = novo;
      A.salvarCfg();
      if (!novo) return A.toast(t('Informe um token'));
      A.sincronizarProgresso();
    };
    const sair = $('#bGistSair');
    if (sair)
      sair.onclick = () => {
        A.cfg.gistToken = '';
        A.cfg.gistId = '';
        A.salvarCfg();
        A.viewAjustes();
      };
    $('#bZerarTudo').onclick = () => {
      if (!A.confirmar(t('Zerar o progresso de todos os livros?'))) return;
      A.progresso = {};
      A.stats.concluidos = {};
      LS.set('progresso', A.progresso);
      LS.set('stats', A.stats);
      A.toast(t('Progresso zerado'));
    };
    $('#bApagar').onclick = async () => {
      if (!A.confirmar(t('Apagar TODOS os livros do aparelho? (o repositório não é afetado)'))) return;
      for (const l of await DB.all()) await DB.del(l.id);
      LS.set('shas', {});
      LS.set('ocultos', []);
      A.progresso = {};
      LS.set('progresso', A.progresso);
      await A.recarregar();
      A.toast(t('Biblioteca apagada'));
      location.hash = '#/';
    };
  };

  // ================= ESTATÍSTICAS =================
  A.viewEstatisticas = () => {
    NATIVO.statusBar(A.APP_BG, true);
    const dias = N.somarDias(A.stats);
    const porLivro = N.somarLivros(A.stats);
    const hoje = N.diaISO();
    const total = Object.values(dias).reduce((a, b) => a + b, 0);
    const seq = N.sequencia(dias);
    let melhor = 0;
    let atual = 0;
    Object.keys(dias)
      .sort()
      .forEach((d, i, arr) => {
        const ant = arr[i - 1];
        const consecutivo = ant && (new Date(d) - new Date(ant)) / 86400000 === 1;
        atual = dias[d] >= 60 ? (consecutivo && atual ? atual + 1 : 1) : 0;
        melhor = Math.max(melhor, atual);
      });
    const ultimos = [];
    for (let k = 13; k >= 0; k--) {
      const d = new Date();
      d.setDate(d.getDate() - k);
      const iso = N.diaISO(d);
      ultimos.push({ iso, seg: dias[iso] || 0, rotulo: d.toLocaleDateString(I18N.locale(), { weekday: 'narrow' }) });
    }
    const max = Math.max(60, ...ultimos.map((u) => u.seg));
    const concluidos = Object.keys(A.stats.concluidos).filter((id) => A.livros.some((l) => l.id === id));
    const top = Object.entries(porLivro)
      .map(([id, s]) => ({ l: A.livros.find((x) => x.id === id), s }))
      .filter((x) => x.l)
      .sort((a, b) => b.s - a.s)
      .slice(0, 5);
    const nDest = Object.values(A.destaques).reduce((a, l) => a + l.length, 0);
    const min = (s) => fmtMin(s / 60);

    A.view.innerHTML = `
      ${A.topo(`<span class="mono">${t('estatísticas')}</span>`, { voltar: '#/' })}
      <section class="hero-lib">
        <p class="mono dim">&gt; stats.render()<span class="ok"> ✓</span></p>
        <h1 class="titulo-lib">${t('Seu ritmo')}<br><span class="grad">${t('de leitura')}</span></h1>
      </section>
      <div class="stats stats-4">
        <div><b>${min(dias[hoje] || 0)}</b><span>${t('hoje')}</span></div>
        <div><b>${seq}</b><span>${t('dias seguidos')}</span></div>
        <div><b>${min(total)}</b><span>${t('no total')}</span></div>
        <div><b>${concluidos.length}</b><span>${t('concluídos')}</span></div>
      </div>
      <h2 class="secao"><span class="mono">01</span> ${t('Últimos 14 dias')}</h2>
      <div class="grafico" role="img" aria-label="${t('Minutos lidos por dia nos últimos 14 dias')}">
        ${ultimos
          .map(
            (u) => `<div class="coluna ${u.iso === hoje ? 'hoje' : ''}" title="${u.iso}: ${min(u.seg)}">
          <span class="coluna-valor mono">${u.seg >= 60 ? Math.round(u.seg / 60) : ''}</span>
          <i style="height:${Math.max(2, (u.seg / max) * 100)}%"></i>
          <span class="coluna-dia mono">${esc(u.rotulo)}</span>
        </div>`
          )
          .join('')}
      </div>
      <div class="stats stats-livro">
        <div><b>${melhor}</b><span>${t('melhor sequência')}</span></div>
        <div><b>${Object.keys(dias).filter((d) => dias[d] >= 60).length}</b><span>${t('dias com leitura')}</span></div>
        <div><b>${nDest}</b><span>${t('destaques')}</span></div>
      </div>
      ${
        top.length
          ? `<h2 class="secao"><span class="mono">02</span> ${t('Livros em que você mais leu')}</h2>
      <ol class="ranking">${top.map(({ l, s }) => `<li><a href="${A.hrefLivro(l.id)}"><span class="trunc">${esc(l.titulo)}</span><span class="mono dim">${min(s)}</span></a>${A.barra(s / top[0].s)}</li>`).join('')}</ol>`
          : ''
      }
      ${
        concluidos.length
          ? `<h2 class="secao"><span class="mono">03</span> ${t('Concluídos')}</h2>
      <ul class="ranking">${concluidos
        .sort((a, b) => A.stats.concluidos[b] - A.stats.concluidos[a])
        .map((id) => {
          const l = A.livros.find((x) => x.id === id);
          return `<li><a href="${A.hrefLivro(id)}"><span class="trunc">✓ ${esc(l.titulo)}</span><span class="mono dim">${new Date(A.stats.concluidos[id]).toLocaleDateString(I18N.locale())}</span></a></li>`;
        })
        .join('')}</ul>`
          : ''
      }
      <p class="rodape mono dim">${t('Conta o tempo com o app aberto num capítulo e você interagindo (rolando, virando páginas ou ouvindo).')}</p>
    `;
  };
})();
