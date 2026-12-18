# 📖 Leitor

**Um app de leitura assistida por IA.** Você pede a uma IA um livro sobre o tema que quiser e lê no celular, num leitor feito para estudar com conforto.

App para **Android**, **web (PWA)** e **iOS** (experimental) que lê livros e capítulos gerados por IA.
Tudo é compilado no **GitHub Actions** a cada push na `main`.

**Destaques do app:** marca-texto e anotações · leitura em voz alta · modo páginas ou rolagem · busca no livro ·
estantes e favoritos · estatísticas e sequência de dias 🔥 · diagramas, fórmulas, código colorido e imagens ·
backup e progresso sincronizado entre aparelhos · interface em português, inglês e espanhol.

> 👉 **Primeira vez? Leia o [Guia passo a passo](docs/GUIA.md)**: como pedir um livro à IA, subir no GitHub (sem programar) e ler no celular.
>
> 📗 **[Manual do app](docs/MANUAL.md)**: todas as funções, tela por tela, no Android, no navegador e no iPhone. Ele também vem dentro do app (ícone **?** na biblioteca).

## 📱 Instalar

Baixe no celular: **https://github.com/esdcti/leitor/releases/latest/download/Leitor.apk**

Na primeira vez o Android pede para permitir "instalar apps desconhecidos" — é normal para APKs fora da Play Store.
Versões novas instalam **por cima** da anterior (mesma assinatura), sem perder o progresso. O próprio app avisa quando sai uma versão nova.

| Plataforma | Como usar |
|---|---|
| 🤖 **Android** | [`Leitor.apk`](https://github.com/esdcti/leitor/releases/latest/download/Leitor.apk) |
| 🌐 **Web / PC** | **https://esdcti.github.io/leitor/**: abra no navegador e use *Instalar app* para tê-lo como aplicativo (funciona offline) |
| 🍎 **iOS** | `Leitor-unsigned.ipa` em [Releases](https://github.com/esdcti/leitor/releases/latest): build **sem assinatura**, para assinar com a sua conta Apple (Sideloadly, AltStore…). Experimental |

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

Um arquivo = um livro. Exemplos completos: [`conteudo/como-funcionam-os-llms.json`](conteudo/como-funcionam-os-llms.json), [`conteudo/hyper-v-na-pratica.json`](conteudo/hyper-v-na-pratica.json) (8 capítulos) e [`conteudo/tour-pelos-recursos-do-leitor.json`](conteudo/tour-pelos-recursos-do-leitor.json) (mostra **todos** os recursos de formatação).

O formato também está publicado como **JSON Schema** em [`docs/livro.schema.json`](docs/livro.schema.json): coloque `"$schema": "https://raw.githubusercontent.com/esdcti/leitor/main/docs/livro.schema.json"` no arquivo e editores como o VS Code passam a validar e autocompletar os campos.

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
| `capa` | — | Imagem de capa: URL `https://…` ou `data:image/…` |
| `icone` | — | Emoji exibido na capa (ex.: `"🧠"`) |
| `idioma` | — | Idioma do texto (`pt-BR`, `en-US`…), usado na voz da leitura em voz alta |
| `versao`, `atualizado_em` | — | Informativos (aparecem no rodapé do livro) |

**Markdown suportado:**

- `##` títulos, **negrito**, *itálico*, ~~riscado~~, `==marca-texto==`, `código`, links e `---`
- listas (inclusive aninhadas e checklists `- [x]`), tabelas com alinhamento, citações `>`
- blocos de código com **realce de sintaxe** (` ```powershell `, ` ```python `, ` ```bash `…)
- **caixas de destaque**: `> [!NOTA]`, `> [!DICA]`, `> [!IMPORTANTE]`, `> [!ATENÇÃO]`, `> [!CUIDADO]` (também em inglês: `TIP`, `WARNING`…), com título opcional na mesma linha
- **fórmulas**: `$E=mc^2$` no meio do texto e `$$ … $$` em destaque (KaTeX)
- **diagramas**: blocos ` ```mermaid ` (fluxogramas, sequência, etc.)
- **imagens**: `![descrição](https://… "legenda")` ou `data:image/…` (toque para ampliar)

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
- Use caixas "> [!DICA]" e "> [!ATENÇÃO]" para dicas e alertas, tabelas para comparações,
  blocos de código com a linguagem (```bash) e diagramas ```mermaid quando ajudarem a explicar.
- Fórmulas em LaTeX entre $...$ (no texto) ou $$...$$ (em destaque), se o tema pedir.
- Não repita o título do capítulo no início do conteúdo.
- Termine cada capítulo conectando com o próximo.
- Escape corretamente quebras de linha (\n) e aspas dentro das strings JSON.
````

Para livros longos, peça em partes ("gere os capítulos 1 a 3", depois "4 a 6" com o mesmo `id`) e salve cada resposta num arquivo separado. O app junta tudo. Mais prompts (sumário primeiro, partes) no [Guia](docs/GUIA.md#-parte-1--pedir-o-livro-à-ia).

## 🌍 Projeto aberto: faça o seu fork

Este projeto é **aberto** ([licença MIT](LICENSE)). Se quiser, **faça um fork** e use da forma que for melhor para você: sua própria biblioteca de estudos, um app para a sua equipe ou turma, um ponto de partida para outro projeto…

**Para ter a sua versão em 5 minutos:**

1. Clique em **Fork** no topo desta página (precisa de uma conta no GitHub).
2. No seu fork, abra a aba **Actions** e clique em **I understand my workflows, go ahead and enable them**.
3. Ainda em **Actions**, rode **Build APK → Run workflow**. Em poucos minutos o APK aparece em **Releases** no seu fork.
4. No app, vá em **Ajustes (⚙️) → Fontes de conteúdo** e troque para `seu-usuario/leitor`. Ou, para já vir configurado no APK, altere `APP_REPO` e `FONTE_PADRAO` no início de [`www/js/app-base.js`](www/js/app-base.js) (o `APP_REPO` também é usado no aviso de nova versão).
   Para a versão web, ative **Settings → Pages → Branch `gh-pages`** no seu fork.
5. Coloque os seus livros em `conteudo/` e boa leitura!

> 🔐 No seu fork, troque a chave de assinatura (veja [Assinatura do APK](#assinatura-do-apk)): a chave deste repositório é pública.

## 💾 Seus dados

- Tudo fica **no aparelho** (IndexedDB e localStorage). Nenhum servidor do projeto recebe seus dados.
- **Backup:** *Ajustes → Backup → Exportar* gera um `.json` com livros, progresso, destaques, estantes e estatísticas. Para restaurar, use *Restaurar backup* ou importe o arquivo como se fosse um livro.
- **Vários aparelhos:** em *Ajustes → Sincronizar progresso entre aparelhos*, informe um [token do GitHub](https://github.com/settings/tokens/new?scopes=gist&description=Leitor) com a permissão **gist**. O app guarda progresso, destaques, estantes e estatísticas num Gist **secreto** da sua conta e une os dados de todos os aparelhos que usarem o mesmo token.
- **Repositórios privados e várias fontes:** em *Ajustes → Fontes de conteúdo* você pode adicionar vários repositórios, branches e pastas. Para repositório privado, informe um token com leitura de conteúdo (*fine-grained*, permissão *Contents: Read*). Os tokens ficam salvos só no aparelho.

Contribuições também são bem-vindas: veja o [ROADMAP](ROADMAP.md) com as próximas ideias e abra uma *Issue* ou um *Pull Request*.

## 🛠️ Desenvolvimento

- App web puro em [`www/`](www/) (HTML/CSS/JS, sem framework), empacotado com **Capacitor 6**.
- Sem bundler: cada arquivo de [`www/js/`](www/js/) é carregado direto pelo `index.html`.
  - `nucleo.js`: regras puras (partes, progresso, estatísticas, busca), testadas no Node
  - `markdown.js`: renderizador seguro; `extras.js` carrega sob demanda highlight.js, KaTeX e Mermaid
  - `app-base.js` (estado, sincronização, backup, Gist), `app-telas.js` (biblioteca, livro, ajustes, estatísticas), `app-leitor.js` (leitor, destaques, páginas, voz), `app.js` (rotas e início)
  - `i18n.js` (traduções), `nativo.js` (ponte com plugins Capacitor, com alternativa web)
- `npm install`, depois `npm run dev` → valida o conteúdo, copia as bibliotecas para `www/vendor/` e serve o app em http://localhost:8080.
- `npm test` roda os testes (`node --test`); `npm run lint` roda ESLint e Prettier; `npm run format` formata o código.
- O workflow **Build APK / IPA** roda testes e lint antes de compilar; o **Publicar versão web** atualiza o GitHub Pages.
- Os projetos `android/` e `ios/` **não** ficam no repo: são gerados no CI (`npx cap add …`).
- O manual tem uma fonte só, [`docs/MANUAL.md`](docs/MANUAL.md). Depois de editá-lo, rode `npm run manual` para regenerar o livro `conteudo/manual-do-leitor.json` (um teste falha se você esquecer).
- Texto novo na interface? Envolva com `t('…')` e adicione a tradução em [`www/js/i18n.js`](www/js/i18n.js). Um teste falha se faltar.
- Ícone e splash: [`assets/`](assets/) (gerados por `@capacitor/assets` no build).

### Assinatura do APK

O APK é assinado com `keystore/leitor.p12` (senha `leitor-apk`), versionada no repo para que todo build tenha a mesma assinatura e as atualizações instalem por cima.
Como o repo é público, qualquer pessoa poderia assinar um APK "compatível". Para uso pessoal isso é aceitável; se quiser fechar isso,
crie os secrets `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD` e `KEYSTORE_ALIAS` no repositório — o workflow passa a usá-los automaticamente
(trocar a chave exige desinstalar o app uma vez).
