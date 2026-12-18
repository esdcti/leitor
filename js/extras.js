/* Conteúdo rico carregado sob demanda: realce de sintaxe (highlight.js), fórmulas (KaTeX),
   diagramas (Mermaid) e zoom de imagens. As bibliotecas ficam em www/vendor/ (copiadas no build). */
(function () {
  'use strict';

  const carregados = {};
  function script(src) {
    if (!carregados[src]) {
      carregados[src] = new Promise((ok, erro) => {
        const s = document.createElement('script');
        s.src = src;
        s.onload = ok;
        s.onerror = () => {
          delete carregados[src];
          erro(new Error('falha ao carregar ' + src));
        };
        document.head.appendChild(s);
      });
    }
    return carregados[src];
  }
  function estilo(href) {
    if (!carregados[href]) {
      carregados[href] = new Promise((ok) => {
        const l = document.createElement('link');
        l.rel = 'stylesheet';
        l.href = href;
        l.onload = ok;
        l.onerror = ok;
        document.head.appendChild(l);
      });
    }
    return carregados[href];
  }

  async function realce(raiz) {
    const blocos = [...raiz.querySelectorAll('pre.code code[class*="language-"]')].filter(
      (c) => !c.closest('.mermaid-bloco')
    );
    if (!blocos.length) return;
    await script('vendor/hljs/highlight.min.js');
    const precisaPS = blocos.some((c) => /language-(powershell|ps1|pwsh|ps)\b/.test(c.className));
    if (precisaPS) await script('vendor/hljs/powershell.min.js');
    const hljs = window.hljs;
    blocos.forEach((c) => {
      const lang = (c.className.match(/language-([\w+#.-]+)/) || [])[1];
      const alias =
        {
          ps1: 'powershell',
          pwsh: 'powershell',
          ps: 'powershell',
          sh: 'bash',
          shell: 'bash',
          js: 'javascript',
          ts: 'typescript',
          py: 'python',
          yml: 'yaml',
        }[lang] || lang;
      if (alias && hljs.getLanguage(alias)) {
        c.innerHTML = hljs.highlight(c.textContent, { language: alias, ignoreIllegals: true }).value;
        c.classList.add('hljs');
      }
    });
  }

  async function formulas(raiz) {
    const els = raiz.querySelectorAll('.math[data-tex]');
    if (!els.length) return;
    await Promise.all([estilo('vendor/katex/katex.min.css'), script('vendor/katex/katex.min.js')]);
    els.forEach((el) => {
      try {
        window.katex.render(el.dataset.tex, el, {
          displayMode: el.classList.contains('math-bloco'),
          throwOnError: false,
          output: 'htmlAndMathml',
        });
        el.removeAttribute('data-tex');
      } catch {
        /* mantém o texto original */
      }
    });
  }

  let nDiagrama = 0;
  async function diagramas(raiz, escuro) {
    const blocos = raiz.querySelectorAll('.mermaid-bloco[data-src]');
    if (!blocos.length) return;
    await script('vendor/mermaid/mermaid.min.js');
    const m = window.mermaid;
    m.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: escuro ? 'dark' : 'default',
      fontFamily: 'system-ui, sans-serif',
      flowchart: { useMaxWidth: false },
      sequence: { useMaxWidth: false },
    });
    for (const b of blocos) {
      try {
        const { svg } = await m.render('mmd-' + ++nDiagrama, b.dataset.src);
        b.innerHTML = svg;
        b.classList.add('ok');
        b.removeAttribute('data-src');
      } catch {
        b.classList.add('erro');
      }
    }
  }

  function zoomImagens(raiz) {
    raiz.querySelectorAll('img').forEach((img) => {
      img.addEventListener('click', () => {
        const ov = document.createElement('div');
        ov.className = 'zoom';
        ov.setAttribute('role', 'dialog');
        ov.innerHTML = `<img src="${img.src.replace(/"/g, '&quot;')}" alt="">`;
        ov.onclick = () => ov.remove();
        document.body.appendChild(ov);
      });
    });
  }

  async function enriquecer(raiz, { escuro = true } = {}) {
    zoomImagens(raiz);
    await Promise.allSettled([realce(raiz), formulas(raiz), diagramas(raiz, escuro)]);
  }

  window.EXTRAS = { enriquecer, script };
})();
