import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const MD = createRequire(import.meta.url)('../www/js/markdown.js');

test('escapa HTML do conteúdo', () => {
  const h = MD.render('<script>alert(1)</script> <img src=x onerror=alert(1)>');
  assert.ok(!h.includes('<script>'));
  assert.ok(!h.includes('<img src=x'));
});

test('menor título vira h2', () => {
  assert.match(MD.render('## A\n### B'), /<h2>A<\/h2>\n<h3>B<\/h3>/);
  assert.match(MD.render('# A\n## B'), /<h2>A<\/h2>\n<h3>B<\/h3>/);
});

test('listas aninhadas, tipos diferentes e checklists', () => {
  assert.equal(
    MD.render('- a\n  - b\n- c\n\n1. x'),
    '<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul>\n<ol><li>x</li></ol>'
  );
  assert.match(MD.render('- [x] feito\n- [ ] pendente'), /class="tarefa feita">feito<\/li><li class="tarefa">pendente/);
});

test('tabela com alinhamento', () => {
  const h = MD.render('| a | b |\n|---|--:|\n| 1 | 2 |');
  assert.match(h, /<th style="text-align:right">b<\/th>/);
  assert.match(h, /<td>1<\/td>/);
});

test('caixas de destaque', () => {
  const h = MD.render('> [!DICA]\n> Use **SET**.');
  assert.match(h, /class="callout callout-dica"/);
  assert.match(h, /<strong>SET<\/strong>/);
  assert.match(MD.render('> [!WARNING] Cuidado extra\n> texto'), /callout-atencao[\s\S]*Cuidado extra/);
  assert.match(MD.render('> citação comum'), /^<blockquote>/);
});

test('imagens: figura isolada, só https/data', () => {
  assert.match(
    MD.render('![Diagrama](https://ex.com/a.png "Legenda")'),
    /<figure><img src="https:\/\/ex.com\/a.png" alt="Diagrama" loading="lazy" title="Legenda"><figcaption>Legenda<\/figcaption><\/figure>/
  );
  assert.ok(!MD.render('![x](javascript:alert(1))').includes('<img'));
});

test('fórmulas inline e em bloco; R$ não vira fórmula', () => {
  assert.match(MD.render('Energia $E=mc^2$ ok'), /<span class="math" data-tex="E=mc\^2">/);
  assert.match(MD.render('$$\n\\sum_{i=1}^n i\n$$'), /<div class="math math-bloco" data-tex="\\sum_\{i=1\}\^n i">/);
  assert.ok(!MD.render('custa R$ 10 e R$ 20').includes('math'));
});

test('mermaid vira bloco de diagrama; código mantém linguagem', () => {
  assert.match(MD.render('```mermaid\ngraph TD; A-->B\n```'), /class="mermaid-bloco" data-src="graph TD; A--&gt;B"/);
  assert.match(MD.render('```powershell\nGet-VM\n```'), /<code class="language-powershell">Get-VM<\/code>/);
});

test('inline: código protege formatação; links só http(s)', () => {
  assert.equal(MD.inline('`**x**` e **y**'), '<code>**x**</code> e <strong>y</strong>');
  assert.match(MD.inline('[a](https://b.c)'), /<a href="https:\/\/b.c" target="_blank"/);
  assert.ok(!MD.inline('[a](javascript:x)').includes('<a'));
  assert.equal(MD.inline('snake_case_var'), 'snake_case_var');
});
