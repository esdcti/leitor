// Gera conteudo/manual-do-leitor.json a partir de docs/MANUAL.md (fonte única do manual).
// Cada seção "## N. Título" vira um capítulo. Uso: node scripts/gerar-manual.mjs [--verificar]
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ARQ_MD = join(raiz, 'docs', 'MANUAL.md');
export const ARQ_JSON = join(raiz, 'conteudo', 'manual-do-leitor.json');

export function manualParaLivro(md) {
  const linhas = md.replace(/\r\n/g, '\n').split('\n');
  const capitulos = [];
  let atual = null;
  let emCodigo = false;
  for (const linha of linhas) {
    if (/^\s*```/.test(linha)) emCodigo = !emCodigo;
    const m = !emCodigo && linha.match(/^## (?:(\d+)\.\s*)?(.+)$/);
    if (m) {
      atual = { numero: capitulos.length + 1, titulo: m[2].trim(), linhas: [] };
      capitulos.push(atual);
    } else if (atual) atual.linhas.push(linha);
  }
  return {
    $schema: 'https://raw.githubusercontent.com/esdcti/leitor/main/docs/livro.schema.json',
    id: 'manual-do-leitor',
    titulo: 'Manual do Leitor',
    subtitulo: 'Tudo o que o app faz, em Android, web e iPhone',
    autor: 'Equipe Leitor',
    tema: 'Leitor',
    icone: '📗',
    tags: ['manual', 'ajuda', 'tutorial', 'android', 'ios', 'web'],
    descricao:
      'O guia completo do app: instalação em cada plataforma, biblioteca, leitura, **destaques**, **voz**, estatísticas, backup, sincronização e solução de problemas.',
    cor: '#22d3ee',
    idioma: 'pt-BR',
    versao: 1,
    capitulos: capitulos.map((c) => {
      let texto = c.linhas.join('\n');
      // <!-- resumo: ... --> logo após o título vira o resumo do capítulo (o GitHub não exibe comentários)
      const r = texto.match(/<!--\s*resumo:\s*([\s\S]*?)-->/);
      texto = texto.replace(/<!--[\s\S]*?-->\n?/g, '');
      return { numero: c.numero, titulo: c.titulo, ...(r ? { resumo: r[1].trim() } : {}), conteudo: texto.trim() };
    }),
  };
}

export const serializar = (livro) => JSON.stringify(livro, null, 2) + '\n';

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const esperado = serializar(manualParaLivro(await readFile(ARQ_MD, 'utf8')));
  if (process.argv.includes('--verificar')) {
    const atual = await readFile(ARQ_JSON, 'utf8').catch(() => '');
    if (atual !== esperado) {
      console.error('conteudo/manual-do-leitor.json desatualizado: rode "npm run manual".');
      process.exit(1);
    }
    console.log('Manual em dia.');
  } else {
    await writeFile(ARQ_JSON, esperado);
    console.log(`✓ ${ARQ_JSON} (${JSON.parse(esperado).capitulos.length} capítulos)`);
  }
}
