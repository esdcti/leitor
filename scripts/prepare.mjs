// Valida os JSONs de conteudo/ e copia para www/conteudo/ (embutidos no APK).
// Falha o build se algum JSON estiver inválido, com mensagem clara.
import { readdir, readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const origem = join(raiz, 'conteudo');
const destino = join(raiz, 'www', 'conteudo');

function validar(dados, arq) {
  const livros = Array.isArray(dados) ? dados : Array.isArray(dados?.livros) ? dados.livros : [dados];
  const erros = [];
  livros.forEach((l, n) => {
    const onde = livros.length > 1 ? `${arq} [livro ${n + 1}]` : arq;
    if (!l || typeof l !== 'object') return erros.push(`${onde}: não é um objeto`);
    if (!String(l.titulo || '').trim()) erros.push(`${onde}: falta "titulo"`);
    if (!Array.isArray(l.capitulos) || !l.capitulos.length) return erros.push(`${onde}: "capitulos" vazio ou ausente`);
    l.capitulos.forEach((c, i) => {
      const txt = Array.isArray(c?.conteudo) ? c.conteudo.join('') : c?.conteudo;
      if (!String(c?.titulo || '').trim()) erros.push(`${onde}: capítulo ${i + 1} sem "titulo"`);
      if (!String(txt || '').trim()) erros.push(`${onde}: capítulo ${i + 1} sem "conteudo"`);
    });
  });
  return { livros: livros.length, erros };
}

await rm(destino, { recursive: true, force: true });
await mkdir(destino, { recursive: true });

let arquivos = [];
try {
  arquivos = (await readdir(origem)).filter((f) => f.toLowerCase().endsWith('.json') && f !== 'index.json').sort();
} catch {
  console.warn('Pasta conteudo/ não encontrada — APK sairá sem livros embutidos.');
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
  const { livros, erros } = validar(dados, arq);
  if (erros.length) {
    falhas.push(...erros);
    continue;
  }
  await writeFile(join(destino, arq), txt);
  ok.push(arq);
  console.log(`✓ ${arq} (${livros} livro${livros > 1 ? 's' : ''})`);
}

await writeFile(join(destino, 'index.json'), JSON.stringify({ arquivos: ok }, null, 2));
const versao = process.env.APP_VERSAO || 'dev';
await writeFile(join(raiz, 'www', 'js', 'versao.js'), `window.APP_VERSAO = ${JSON.stringify(versao)};\n`);

if (falhas.length) {
  console.error('\nConteúdo com problemas:\n  - ' + falhas.join('\n  - '));
  process.exit(1);
}
console.log(`\n${ok.length} arquivo(s) embutido(s). Versão: ${versao}`);
