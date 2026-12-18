// Prepara www/ para o build:
//  1. valida os JSONs de conteudo/ (falha o build com mensagem clara se algum estiver inválido);
//  2. copia-os para www/conteudo/ (livros embutidos no APK/PWA) e gera o índice;
//  3. copia as bibliotecas de conteúdo rico (highlight.js, KaTeX, Mermaid) para www/vendor/;
//  4. grava www/js/versao.js.
import { readdir, readFile, writeFile, mkdir, rm, cp, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validarLivros } from './validar.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const origem = join(raiz, 'conteudo');
const www = join(raiz, 'www');
const destino = join(www, 'conteudo');

// ---------- conteúdo ----------
await rm(destino, { recursive: true, force: true });
await mkdir(destino, { recursive: true });

let arquivos = [];
try {
  arquivos = (await readdir(origem)).filter((f) => f.toLowerCase().endsWith('.json') && f !== 'index.json').sort();
} catch {
  console.warn('Pasta conteudo/ não encontrada — sairá sem livros embutidos.');
}

const falhas = [];
const ok = [];
for (const arq of arquivos) {
  const txt = (await readFile(join(origem, arq), 'utf8')).replace(/^\uFEFF/, '');
  let dados;
  try {
    dados = JSON.parse(txt);
  } catch (e) {
    falhas.push(`${arq}: JSON inválido — ${e.message}`);
    continue;
  }
  const { livros, erros } = validarLivros(dados, arq);
  if (erros.length) {
    falhas.push(...erros);
    continue;
  }
  await writeFile(join(destino, arq), txt);
  ok.push(arq);
  console.log(`✓ ${arq} (${livros} livro${livros > 1 ? 's' : ''})`);
}
await writeFile(join(destino, 'index.json'), JSON.stringify({ arquivos: ok }, null, 2));

// ---------- bibliotecas ----------
const nm = join(raiz, 'node_modules');
const existe = (p) =>
  access(p).then(
    () => true,
    () => false
  );
const vendor = join(www, 'vendor');
const copias = [
  ['@highlightjs/cdn-assets/highlight.min.js', 'hljs/highlight.min.js'],
  ['@highlightjs/cdn-assets/languages/powershell.min.js', 'hljs/powershell.min.js'],
  ['katex/dist/katex.min.js', 'katex/katex.min.js'],
  ['katex/dist/katex.min.css', 'katex/katex.min.css'],
  ['katex/dist/fonts', 'katex/fonts'],
  ['mermaid/dist/mermaid.min.js', 'mermaid/mermaid.min.js'],
];
let libs = 0;
for (const [de, para] of copias) {
  if (!(await existe(join(nm, de)))) {
    console.warn(`(aviso) ${de} não encontrado — rode "npm install" para conteúdo rico completo.`);
    continue;
  }
  await mkdir(dirname(join(vendor, para)), { recursive: true });
  await cp(join(nm, de), join(vendor, para), { recursive: true });
  libs++;
}

// ---------- versão ----------
const versao = process.env.APP_VERSAO || 'dev';
await writeFile(join(www, 'js', 'versao.js'), `self.APP_VERSAO = ${JSON.stringify(versao)};\n`);

if (falhas.length) {
  console.error('\nConteúdo com problemas:\n  - ' + falhas.join('\n  - '));
  process.exit(1);
}
console.log(`\n${ok.length} arquivo(s) embutido(s) · ${libs}/${copias.length} bibliotecas · versão ${versao}`);
