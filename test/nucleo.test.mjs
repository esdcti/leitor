import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const N = createRequire(import.meta.url)('../www/js/nucleo.js');

const livroBruto = (caps, extra = {}) => ({
  id: 'teste',
  titulo: 'Teste',
  capitulos: caps.map((n) => ({ numero: n, titulo: `C${n}`, conteudo: `texto ${n} `.repeat(50) })),
  ...extra,
});

test('normalizar: campos padrão, slug e minutos', () => {
  const l = N.normalizar({ titulo: 'Olá Mundo!', capitulos: [{ titulo: 'A', conteudo: 'um dois três' }] }, 'importado');
  assert.equal(l.id, 'ola-mundo');
  assert.equal(l.tema, 'Geral');
  assert.equal(l.capitulos[0].numero, 1);
  assert.equal(l.capitulos[0].palavras, 3);
  assert.equal(l.capitulos[0].minutos, 1);
  assert.equal(l.origem, 'importado');
});

test('normalizar: rejeita livro sem título ou capítulos', () => {
  assert.throws(() => N.normalizar({ capitulos: [{ titulo: 'a', conteudo: 'b' }] }), /titulo/);
  assert.throws(() => N.normalizar({ titulo: 'x', capitulos: [] }), /capitulos/);
  assert.throws(() => N.normalizar([1, 2]), /objeto/);
});

test('normalizar: conteúdo em lista vira parágrafos; capa só https/data', () => {
  const l = N.normalizar({
    titulo: 'x',
    capa: 'javascript:alert(1)',
    capitulos: [{ titulo: 'a', conteudo: ['p1', 'p2'] }],
  });
  assert.equal(l.capitulos[0].conteudo, 'p1\n\np2');
  assert.equal(l.capa, '');
  assert.equal(
    N.normalizar({ titulo: 'x', capa: 'https://a/b.png', capitulos: [{ titulo: 'a', conteudo: 'b' }] }).capa,
    'https://a/b.png'
  );
});

test('parseJSON aceita bloco ```json e BOM', () => {
  assert.deepEqual(N.parseJSON('\uFEFF```json\n{"a":1}\n```'), { a: 1 });
});

test('extrair: objeto, lista e {livros}; backup não é desmontado', () => {
  assert.equal(N.extrair({ titulo: 'a' }).length, 1);
  assert.equal(N.extrair([{}, {}]).length, 2);
  assert.equal(N.extrair({ livros: [{}, {}, {}] }).length, 3);
  assert.equal(N.extrair({ app: 'leitor', livros: [{}] }).length, 1);
});

test('partes: capítulos unidos por número, fora de ordem, com aviso de lacunas', () => {
  const p2 = N.normalizar(livroBruto([3, 4]), 'repo');
  const p1 = N.normalizar(livroBruto([1, 2], { subtitulo: 'base' }), 'repo');
  let r = N.aplicarParte(null, p2, 'arquivo:p2.json');
  assert.equal(r.resultado, 'novo');
  let livro = N.compor('teste', r.partes);
  r = N.aplicarParte(livro, p1, 'arquivo:p1.json');
  assert.equal(r.resultado, 'atualizado');
  livro = N.compor('teste', r.partes);
  assert.deepEqual(
    livro.capitulos.map((c) => c.numero),
    [1, 2, 3, 4]
  );
  assert.equal(livro.subtitulo, 'base', 'metadados vêm da parte com o menor capítulo');
  assert.equal(N.aplicarParte(livro, p1, 'arquivo:p1.json').resultado, 'igual');
});

test('partes: embutido não sobrescreve versão mais nova do repositório', () => {
  const repo = N.normalizar(livroBruto([1], { versao: 2 }), 'repo');
  const emb = N.normalizar(
    { ...livroBruto([1], { versao: 1 }), capitulos: [{ numero: 1, titulo: 'velho', conteudo: 'x' }] },
    'embutido'
  );
  const livro = N.compor('teste', N.aplicarParte(null, repo, 'arquivo:a.json').partes);
  assert.equal(N.aplicarParte(livro, emb, 'arquivo:a.json').resultado, 'igual');
});

test('progresso: porcentagem ponderada por palavras e minutos restantes', () => {
  const l = N.normalizar(livroBruto([1, 2]), 'x');
  assert.equal(N.pctLivro(l, { caps: { 1: { lido: true } } }), 0.5);
  assert.equal(N.pctLivro(l, { caps: { 1: { lido: true }, 2: { pct: 0.5 } } }), 0.75);
  assert.equal(N.minutosRestantes(l, { caps: { 1: { lido: true } } }), l.capitulos[1].minutos);
});

test('mesclarProgresso: lido nunca regride e retomada vem do mais recente', () => {
  const a = { liv: { caps: { 1: { pct: 1, lido: true, em: 1 } }, ultimo: 1, em: 10 } };
  const b = { liv: { caps: { 1: { pct: 0.2, lido: false, em: 5 }, 2: { pct: 0.4, em: 20 } }, ultimo: 2, em: 20 } };
  const m = N.mesclarProgresso(a, b);
  assert.equal(m.liv.caps[1].lido, true);
  assert.equal(m.liv.caps[2].pct, 0.4);
  assert.equal(m.liv.ultimo, 2);
  assert.equal(m.liv.em, 20);
});

test('mesclarDestaques: união, edição mais recente e exclusões', () => {
  const a = {
    liv: [
      { id: 'x', cap: 1, texto: 'a', em: 1 },
      { id: 'y', cap: 2, texto: 'b', em: 1 },
    ],
  };
  const b = {
    liv: [
      { id: 'x', cap: 1, texto: 'a', nota: 'nova', em: 1, editado: 9 },
      { id: 'z', cap: 1, texto: 'c', em: 2 },
    ],
  };
  const { destaques } = N.mesclarDestaques(a, b, {}, { y: 5 });
  assert.deepEqual(destaques.liv.map((d) => d.id).sort(), ['x', 'z']);
  assert.equal(destaques.liv.find((d) => d.id === 'x').nota, 'nova');
});

test('estatísticas: soma de aparelhos e sequência de dias', () => {
  const hoje = new Date('2026-12-18T12:00:00');
  const d = (n) => {
    const x = new Date(hoje);
    x.setDate(x.getDate() - n);
    return N.diaISO(x);
  };
  const stats = { disp: { a: { dias: { [d(0)]: 30, [d(1)]: 120 } }, b: { dias: { [d(0)]: 40, [d(2)]: 90 } } } };
  const dias = N.somarDias(stats);
  assert.equal(dias[d(0)], 70);
  assert.equal(N.sequencia(dias, hoje), 3);
  assert.equal(N.sequencia({ [d(1)]: 100 }, hoje), 1, 'conta até ontem se ainda não leu hoje');
  assert.equal(N.sequencia({}, hoje), 0);
});

test('mesclarStats mantém os dados do próprio aparelho', () => {
  const m = N.mesclarStats(
    { disp: { eu: { dias: { x: 5 } } } },
    { disp: { eu: { dias: { x: 1 } }, outro: { dias: { y: 2 } } } },
    'eu'
  );
  assert.equal(m.disp.eu.dias.x, 5);
  assert.equal(m.disp.outro.dias.y, 2);
});

test('versaoMaior', () => {
  assert.equal(N.versaoMaior('v1.0.10', '1.0.9'), true);
  assert.equal(N.versaoMaior('v1.0.3', '1.0.3'), false);
  assert.equal(N.versaoMaior('v1.0.2', 'dev'), false);
});

test('buscarNoLivro ignora acentos e caixa', () => {
  const l = N.normalizar({
    titulo: 'x',
    capitulos: [{ titulo: 'a', conteudo: 'A **Virtualização** é ótima. virtualizacao!' }],
  });
  const r = N.buscarNoLivro(l, 'VIRTUALIZACAO');
  assert.equal(r.length, 2);
  assert.equal(r[0].achado, 'Virtualização');
});
