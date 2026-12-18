# 📖 Leitor

App Android (APK) para ler livros e capítulos que você pede pra uma IA gerar.
O APK é compilado no **GitHub Actions** a cada push na `main`.

> 👉 **Primeira vez? Leia o [Guia passo a passo](docs/GUIA.md)**: como pedir um livro à IA, subir no GitHub (sem programar) e ler no celular.

## 📱 Instalar

Baixe no celular: **https://github.com/esdcti/leitor/releases/latest/download/Leitor.apk**

Na primeira vez o Android pede para permitir "instalar apps desconhecidos" — é normal para APKs fora da Play Store.
Versões novas instalam **por cima** da anterior (mesma assinatura), sem perder o progresso.

## ➕ Três formas de colocar livros no app

| Forma | Como | Precisa de novo APK? |
|---|---|---|
| **Sincronizar do repo** | Faça commit do `.json` na pasta [`conteudo/`](conteudo/) e toque em ⟳ no app (ou só abra o app — sincroniza sozinho) | Não |
| **Importar / colar** | No app: botão ⤓ → *Importar arquivo* ou *Colar JSON* (dá pra colar direto o que a IA respondeu, até com ```json) | Não |
| **Embutido** | Todo `.json` em `conteudo/` também vai dentro do próximo APK gerado (funciona offline desde a instalação) | Sim |

> Pushes que mudam só `conteudo/` ou `.md` **não** geram APK novo (não precisa). Para forçar: aba *Actions* → *Build APK* → *Run workflow*.
> Esses pushes disparam o workflow **Validar conteúdo**, que fica ✅/❌ e aponta o erro se algum JSON estiver quebrado.

**Livros em partes:** vários arquivos com o **mesmo `id`** viram um livro só. Os capítulos são unidos pelo `numero`, e se o mesmo número aparecer em mais de um arquivo, vale o mais recente. Útil quando a IA corta respostas longas: peça "capítulos 1 a 3", depois "4 a 6" e salve cada resposta num arquivo.

## 🧩 Formato do JSON

Um arquivo = um livro. Exemplos completos: [`conteudo/como-funcionam-os-llms.json`](conteudo/como-funcionam-os-llms.json) e [`conteudo/hyper-v-na-pratica.json`](conteudo/hyper-v-na-pratica.json) (8 capítulos).

```json
{
  "id": "computacao-quantica",
  "titulo": "Computação Quântica sem Mistério",
  "subtitulo": "Qubits, superposição e o que vem por aí",
  "autor": "Gerado por IA",
  "tema": "Tecnologia",
  "tags": ["quântica", "física", "computação"],
  "descricao": "Uma introdução *acessível* à computação quântica.",
  "cor": "#a78bfa",
  "versao": 1,
  "atualizado_em": "2026-12-18",
  "capitulos": [
    {
      "numero": 1,
      "titulo": "O que é um qubit",
      "resumo": "Bits clássicos vs. qubits e a ideia de superposição.",
      "conteudo": "Texto do capítulo em **Markdown**...\n\n## Uma seção\n\nMais texto."
    }
  ]
}
```

| Campo | Obrigatório | Descrição |
|---|:---:|---|
| `titulo` | ✅ | Título do livro |
| `capitulos` | ✅ | Lista de capítulos (cada um com `titulo` e `conteudo`) |
| `capitulos[].conteudo` | ✅ | Texto em Markdown (string, ou lista de parágrafos) |
| `id` | — | Identificador único. **Mantenha igual** para atualizar um livro existente (o progresso é preservado). Se faltar, é gerado do título |
| `capitulos[].resumo` | — | Aparece na lista de capítulos e no topo do capítulo |
| `capitulos[].numero` | — | Número exibido (padrão: posição na lista) |
| `capitulos[].tempo_leitura_min` | — | Se faltar, é calculado (~200 palavras/min) |
| `subtitulo`, `autor`, `descricao` | — | Exibidos na página do livro (`descricao` aceita Markdown inline) |
| `tema` | — | Agrupa os livros em filtros na biblioteca |
| `tags` | — | Usadas na busca |
| `cor` | — | Cor da capa em hex (`#22d3ee`). Se faltar, é gerada a partir do id |
| `versao`, `atualizado_em` | — | Informativos (aparecem no rodapé do livro) |

**Markdown suportado:** `##` títulos, **negrito**, *itálico*, ~~riscado~~, `código`, blocos de código com linguagem, citações `>`, listas (inclusive aninhadas e checklists `- [x]`), tabelas, links e `---`.

Também é aceito um arquivo com vários livros: `[ {livro}, {livro} ]` ou `{ "livros": [ ... ] }`.

## 🤖 Prompt para pedir um livro à IA

Copie, troque o tema e cole no seu assistente de IA:

````text
Escreva um livro em português do Brasil sobre: <TEMA AQUI>.
Público: <iniciante | intermediário | avançado>. Tamanho: <N> capítulos de ~1200 palavras cada.

Responda APENAS com um JSON válido (sem texto antes ou depois), neste formato:
{
  "id": "slug-curto-sem-acentos",
  "titulo": "...",
  "subtitulo": "...",
  "autor": "Gerado por IA",
  "tema": "<categoria curta, ex.: Tecnologia, História, Finanças>",
  "tags": ["...", "..."],
  "descricao": "1 a 2 frases que despertem curiosidade",
  "cor": "<uma cor hex vibrante que combine com o tema>",
  "versao": 1,
  "atualizado_em": "<AAAA-MM-DD>",
  "capitulos": [
    { "numero": 1, "titulo": "...", "resumo": "1 frase", "conteudo": "<markdown>" }
  ]
}

Regras para "conteudo":
- Markdown, com seções "##", listas, **negritos** nos conceitos-chave e exemplos concretos.
- Use citações (>) para insights, tabelas para comparações e blocos de código só se fizer sentido.
- Não repita o título do capítulo no início do conteúdo.
- Termine cada capítulo conectando com o próximo.
- Escape corretamente quebras de linha (\n) e aspas dentro das strings JSON.
````

Para livros longos, peça em partes ("gere os capítulos 1 a 3", depois "4 a 6" com o mesmo `id`) e salve cada resposta num arquivo separado. O app junta tudo. Mais prompts (sumário primeiro, partes) no [Guia](docs/GUIA.md#-parte-1--pedir-o-livro-à-ia).

## 🛠️ Desenvolvimento

- App web puro em [`www/`](www/) (HTML/CSS/JS, sem framework), empacotado com **Capacitor 6**.
- `npm run dev` → valida o conteúdo e serve o app em http://localhost:8080 para testar no navegador.
- O projeto `android/` **não** fica no repo: é gerado no CI (`npx cap add android`).
- Ícone e splash: [`assets/`](assets/) (gerados por `@capacitor/assets` no build).

### Assinatura do APK

O APK é assinado com `keystore/leitor.p12` (senha `leitor-apk`), versionada no repo para que todo build tenha a mesma assinatura e as atualizações instalem por cima.
Como o repo é público, qualquer pessoa poderia assinar um APK "compatível". Para uso pessoal isso é aceitável; se quiser fechar isso,
crie os secrets `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD` e `KEYSTORE_ALIAS` no repositório — o workflow passa a usá-los automaticamente
(trocar a chave exige desinstalar o app uma vez).
