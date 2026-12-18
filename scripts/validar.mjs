// Validação dos arquivos de livro (mesmas regras de docs/livro.schema.json, sem dependências).
const tipo = (v) => (Array.isArray(v) ? 'array' : v === null ? 'null' : typeof v);

export function validarLivro(l, onde) {
  const erros = [];
  const err = (m) => erros.push(`${onde}: ${m}`);
  if (tipo(l) !== 'object') return [`${onde}: não é um objeto`];
  if (!String(l.titulo || '').trim()) err('falta "titulo"');
  for (const k of ['id', 'subtitulo', 'autor', 'tema', 'descricao', 'cor', 'capa', 'icone', 'idioma', 'atualizado_em'])
    if (l[k] != null && tipo(l[k]) !== 'string') err(`"${k}" deve ser texto`);
  if (l.tags != null && (tipo(l.tags) !== 'array' || l.tags.some((x) => tipo(x) !== 'string')))
    err('"tags" deve ser uma lista de textos');
  if (l.versao != null && !(Number(l.versao) > 0)) err('"versao" deve ser um número positivo');
  if (l.cor && !/^#[0-9a-f]{6}$/i.test(l.cor)) err('"cor" deve estar no formato #rrggbb');
  if (l.capa && !/^(https:\/\/|data:image\/)/i.test(l.capa)) err('"capa" deve ser uma URL https:// ou data:image/…');
  if (!Array.isArray(l.capitulos) || !l.capitulos.length) {
    err('"capitulos" vazio ou ausente');
    return erros;
  }
  const vistos = new Set();
  l.capitulos.forEach((c, i) => {
    const n = `capítulo ${i + 1}`;
    if (tipo(c) !== 'object') return err(`${n} não é um objeto`);
    const txt = Array.isArray(c.conteudo) ? c.conteudo.join('') : c.conteudo;
    if (!String(c.titulo || '').trim()) err(`${n} sem "titulo"`);
    if (!String(txt || '').trim()) err(`${n} sem "conteudo"`);
    if (c.numero != null) {
      if (!Number.isInteger(Number(c.numero)) || Number(c.numero) < 1) err(`${n}: "numero" deve ser inteiro ≥ 1`);
      else if (vistos.has(Number(c.numero))) err(`${n}: "numero" ${c.numero} repetido`);
      vistos.add(Number(c.numero));
    }
  });
  return erros;
}

export function validarLivros(dados, arq) {
  const livros = Array.isArray(dados) ? dados : Array.isArray(dados?.livros) ? dados.livros : [dados];
  const erros = livros.flatMap((l, i) => validarLivro(l, livros.length > 1 ? `${arq} [livro ${i + 1}]` : arq));
  return { livros: livros.length, erros };
}
