import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { manualParaLivro, serializar, ARQ_MD, ARQ_JSON } from '../scripts/gerar-manual.mjs';
import { validarLivros } from '../scripts/validar.mjs';

const livro = manualParaLivro(readFileSync(ARQ_MD, 'utf8'));

test('manual-do-leitor.json está em dia com docs/MANUAL.md (rode "npm run manual")', () => {
  assert.equal(readFileSync(ARQ_JSON, 'utf8'), serializar(livro));
});

test('manual: um capítulo por seção, numerados em ordem, com resumo e sem comentários', () => {
  assert.ok(livro.capitulos.length >= 10);
  livro.capitulos.forEach((c, i) => {
    assert.equal(c.numero, i + 1);
    assert.ok(c.resumo, `capítulo ${c.numero} sem resumo`);
    assert.ok(!c.conteudo.includes('<!--'));
  });
  assert.deepEqual(validarLivros(livro, 'manual').erros, []);
});

test('manual: referências "capítulo N" apontam para capítulos que existem', () => {
  const n = livro.capitulos.length;
  for (const m of readFileSync(ARQ_MD, 'utf8').matchAll(/capítulo (\d+)/g)) assert.ok(Number(m[1]) <= n, m[0]);
});
