/* Persistência: livros no IndexedDB, preferências/progresso no localStorage. */
window.DB = (() => {
  let dbp;
  function open() {
    if (!dbp) {
      dbp = new Promise((res, rej) => {
        const r = indexedDB.open('leitor', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('livros', { keyPath: 'id' });
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
    }
    return dbp;
  }
  async function tx(mode, fn) {
    const db = await open();
    return new Promise((res, rej) => {
      const t = db.transaction('livros', mode);
      const req = fn(t.objectStore('livros'));
      let out;
      if (req) req.onsuccess = () => (out = req.result);
      t.oncomplete = () => res(out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error);
    });
  }
  return {
    all: () => tx('readonly', (s) => s.getAll()),
    get: (id) => tx('readonly', (s) => s.get(id)),
    put: (livro) => tx('readwrite', (s) => s.put(livro)),
    del: (id) => tx('readwrite', (s) => s.delete(id)),
  };
})();

window.LS = {
  get(k, def) {
    try {
      const v = localStorage.getItem('leitor.' + k);
      return v == null ? def : JSON.parse(v);
    } catch {
      return def;
    }
  },
  set(k, v) {
    localStorage.setItem('leitor.' + k, JSON.stringify(v));
  },
};
