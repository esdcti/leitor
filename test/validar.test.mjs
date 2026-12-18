import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { validarLivros } from '../scripts/validar.mjs';

test('todos os livros de conteudo/ são válidos', () => {
  for (const f of readdirSync('conteudo').filter((n) => n.endsWith('.json'))) {
    const { erros } = validarLivros(JSON.parse(readFileSync(`conteudo/${f}`, 'utf8')), f);
    assert.deepEqual(erros, [], f);
  }
});

test('aponta erros comuns', () => {
  const { erros } = validarLivros(
    {
      titulo: '',
      cor: 'azul',
      capitulos: [
        { numero: 1, titulo: 'a', conteudo: '' },
        { numero: 1, titulo: 'b', conteudo: 'x' },
      ],
    },
    'x.json'
  );
  assert.ok(erros.some((e) => e.includes('titulo')));
  assert.ok(erros.some((e) => e.includes('#rrggbb')));
  assert.ok(erros.some((e) => e.includes('sem "conteudo"')));
  assert.ok(erros.some((e) => e.includes('repetido')));
});
