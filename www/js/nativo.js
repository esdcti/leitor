/* Recursos nativos via plugins Capacitor, com alternativa web quando rodando no navegador (PWA). */
(function () {
  'use strict';

  const C = () => window.Capacitor;
  const nativo = () => {
    try {
      return !!(C() && C().isNativePlatform && C().isNativePlatform());
    } catch {
      return false;
    }
  };
  const plataforma = () => (nativo() && C().getPlatform ? C().getPlatform() : 'web');
  const plugin = (n) => {
    if (!nativo()) return null;
    try {
      return (C().Plugins && C().Plugins[n]) || (C().registerPlugin && C().registerPlugin(n)) || null;
    } catch {
      return null;
    }
  };

  function statusBar(cor, escuro) {
    const sb = plugin('StatusBar');
    if (sb) {
      sb.setBackgroundColor({ color: cor }).catch(() => {});
      sb.setStyle({ style: escuro ? 'DARK' : 'LIGHT' }).catch(() => {});
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', cor);
  }

  // ---------- tela ligada ----------
  let wakeLock = null;
  async function telaLigada(ligar) {
    const ka = plugin('KeepAwake');
    try {
      if (ka) return ligar ? await ka.keepAwake() : await ka.allowSleep();
      if (ligar && 'wakeLock' in navigator) {
        if (!wakeLock || wakeLock.released) wakeLock = await navigator.wakeLock.request('screen');
      } else if (!ligar && wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch {
      /* sem suporte: ignora */
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && wakeLock && wakeLock.released && window.__telaLigadaDesejada) {
      telaLigada(true);
    }
  });

  // ---------- leitura em voz alta ----------
  const voz = {
    disponivel() {
      return !!plugin('TextToSpeech') || 'speechSynthesis' in window;
    },
    async falar(texto, { idioma = 'pt-BR', velocidade = 1 } = {}) {
      const tts = plugin('TextToSpeech');
      if (tts) {
        await tts.speak({ text: texto, lang: idioma, rate: velocidade, pitch: 1, volume: 1, category: 'playback' });
        return;
      }
      await new Promise((ok, erro) => {
        const u = new SpeechSynthesisUtterance(texto);
        u.lang = idioma;
        u.rate = velocidade;
        u.onend = ok;
        u.onerror = (e) => (e.error === 'interrupted' || e.error === 'canceled' ? ok() : erro(e));
        speechSynthesis.speak(u);
      });
    },
    async parar() {
      const tts = plugin('TextToSpeech');
      try {
        if (tts) await tts.stop();
        else if ('speechSynthesis' in window) speechSynthesis.cancel();
      } catch {
        /* nada a parar */
      }
    },
  };

  // ---------- arquivos ----------
  async function compartilharArquivo(nome, conteudo, { titulo = nome, mime = 'application/json' } = {}) {
    const fs = plugin('Filesystem');
    const sh = plugin('Share');
    if (fs && sh) {
      const r = await fs.writeFile({ path: nome, data: conteudo, directory: 'CACHE', encoding: 'utf8' });
      await sh.share({ title: titulo, url: r.uri, dialogTitle: titulo });
      return 'compartilhado';
    }
    const blob = new Blob([conteudo], { type: mime });
    const arquivo = typeof File !== 'undefined' ? new File([blob], nome, { type: mime }) : null;
    if (arquivo && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo], title: titulo });
        return 'compartilhado';
      } catch (e) {
        if (e && e.name === 'AbortError') return 'cancelado';
      }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1000);
    return 'baixado';
  }

  async function compartilharTexto(titulo, texto) {
    const sh = plugin('Share');
    try {
      if (sh) return await sh.share({ title: titulo, text: texto });
      if (navigator.share) return await navigator.share({ title: titulo, text: texto });
      await navigator.clipboard.writeText(texto);
      return 'copiado';
    } catch {
      return 'cancelado';
    }
  }

  function abrirExterno(url) {
    window.open(url, '_blank', 'noopener');
  }

  function aoVoltar(fn) {
    const app = plugin('App');
    if (app) app.addListener('backButton', fn);
  }

  window.NATIVO = {
    nativo,
    plataforma,
    plugin,
    statusBar,
    telaLigada,
    voz,
    compartilharArquivo,
    compartilharTexto,
    abrirExterno,
    aoVoltar,
  };
})();
