import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
const I18N = createRequire(import.meta.url)('../www/js/i18n.js');

test('toda frase t("…") da interface tem tradução em inglês e espanhol', () => {
  const faltando = [];
  for (const f of readdirSync('www/js').filter((n) => n.startsWith('app'))) {
    const src = readFileSync(`www/js/${f}`, 'utf8');
    for (const m of src.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) {
      const chave = m[1].replace(/\\n/g, '\n').replace(/\\'/g, "'");
      const tr = I18N._T[chave];
      if (!tr || !tr[0] || !tr[1]) faltando.push(`${f}: ${chave}`);
    }
  }
  assert.deepEqual([...new Set(faltando)], []);
});

test('interpolação e troca de idioma', () => {
  I18N.definir('en');
  assert.equal(I18N.t('{n} palavras', { n: 5 }), '5 words');
  I18N.definir('es');
  assert.equal(I18N.t('Biblioteca vazia'), 'Biblioteca vacía');
  I18N.definir('pt');
  assert.equal(I18N.t('{n} palavras', { n: 5 }), '5 palavras');
});
