# 🗺️ Roadmap

Ideias e próximos passos do **Leitor**. Nada aqui tem prazo prometido: é uma lista viva, ordenada por valor e esforço.
Sugestões são bem-vindas via *Issues* ou *Pull Requests*.

Legenda: 🟢 pequeno · 🟡 médio · 🔴 grande

---

## ✅ Já entregue

### Base (v1.0)
- [x] APK Android gerado e assinado no GitHub Actions, publicado em *Releases* com link fixo
- [x] Biblioteca com busca, filtro por tema e "continuar lendo"
- [x] Leitor com temas, fontes, tamanho e espaçamento ajustáveis
- [x] Progresso por capítulo, retomando de onde parou
- [x] Três origens de conteúdo: embutido no APK, sincronizado do repositório e importado/colado
- [x] Livros em partes (mesmo `id` em vários arquivos)
- [x] Validação automática dos JSONs (workflow *Validar conteúdo*)
- [x] Renderizador Markdown próprio (tabelas, código, citações, checklists)
- [x] Transições e microanimações na interface
- [x] Guia passo a passo para leigos ([docs/GUIA.md](docs/GUIA.md))
- [x] **Manual completo do app** ([docs/MANUAL.md](docs/MANUAL.md)), também disponível como livro dentro do app

### Experiência de leitura
- [x] **Destaques (marca-texto)** em 4 cores: selecione um trecho e salve; lista de destaques por livro
- [x] **Anotações** nos destaques, que podem ser copiadas e compartilhadas
- [x] **Busca dentro do livro**, sem diferenciar acentos, que abre o capítulo já no trecho encontrado
- [x] **Modo páginas**: virar com toque nas laterais, deslizando o dedo ou pelas setas do teclado
- [x] **Leitura em voz alta (TTS)**: destaque do parágrafo atual, velocidade ajustável, avança sozinha para o próximo capítulo
- [x] **Tela ligada** durante a leitura (opcional)
- [x] **Tema automático** (claro de dia, escuro à noite) e tema **AMOLED**
- [x] **Tempo restante** no capítulo e no livro
- [x] **Modo foco**: esconde a barra superior e deixa só o texto

### Biblioteca
- [x] Ordenação: recentes, título, tema, progresso
- [x] **Estantes** personalizadas e **favoritos**
- [x] Seção **"Concluídos"** separada
- [x] **Estatísticas de leitura**: minutos por dia (gráfico de 14 dias), sequência de dias 🔥, tempo total, concluídos

### Dados
- [x] **Exportar e restaurar backup** (livros, progresso, destaques, estantes e estatísticas) num arquivo só
- [x] **Progresso sincronizado entre aparelhos** via GitHub Gist secreto (token do próprio usuário)
- [x] Remover do app os livros apagados do repositório (opcional, com confirmação)

### Conteúdo mais rico
- [x] **Diagramas** Mermaid
- [x] **Fórmulas** matemáticas (KaTeX)
- [x] **Realce de sintaxe** nos blocos de código (highlight.js, com PowerShell)
- [x] **Caixas de destaque**: `> [!NOTA]`, `[!DICA]`, `[!IMPORTANTE]`, `[!ATENÇÃO]`, `[!CUIDADO]`
- [x] **Imagens** (URLs `https://` ou embutidas em `data:image/…`), com zoom ao tocar
- [x] Texto marcado no próprio conteúdo com `==marca-texto==`
- [x] **Capas personalizadas** (`capa` com imagem ou `icone` com emoji)
- [x] **JSON Schema** do formato ([docs/livro.schema.json](docs/livro.schema.json)) para validação em editores
- [x] Livro de demonstração: *Tour pelos recursos do Leitor*

### Plataforma e infraestrutura
- [x] **Versão web (PWA)** no GitHub Pages: instalável e funciona offline
- [x] **Repositórios privados** (token salvo só no aparelho)
- [x] **Várias fontes de conteúdo** ao mesmo tempo (vários repositórios, branches e pastas)
- [x] Aviso no app quando houver **nova versão do APK**
- [x] **Testes automatizados** (Markdown, partes, progresso, estatísticas, traduções, validação) no CI
- [x] **Lint e formatação** automáticos (ESLint e Prettier) no CI
- [x] **Build para iOS** no CI: IPA **sem assinatura** (experimental), para assinar com a própria conta Apple
- [x] **Interface em português, inglês e espanhol** (automático pelo idioma do aparelho)
- [x] **Acessibilidade**: rótulos para leitor de tela, foco visível, link para pular ao conteúdo, painéis como diálogos, respeito ao "reduzir movimento"
- [x] Botão **Voltar** do Android integrado (fecha painéis, volta de tela e sai do app na biblioteca)

---

## 🤖 IA dentro do app (próximo grande passo)

O coração da ideia: **leitura assistida por IA** sem sair do app.

- [ ] 🔴 **Gerar livros pelo app**: o usuário informa tema, público e tamanho; o app chama uma API de IA (ex.: Claude) com a chave do próprio usuário e salva o livro direto na biblioteca
- [ ] 🟡 **Sumário interativo antes de gerar**: a IA propõe o sumário, o usuário edita e só então os capítulos são escritos
- [ ] 🟡 **"Pergunte sobre este trecho"**: selecionar um parágrafo e pedir explicação, exemplo ou tradução
- [ ] 🟡 **Quiz e flashcards** ao final de cada capítulo para fixar o conteúdo
- [ ] 🟡 **Resumo do capítulo** e "o que eu preciso lembrar" antes de retomar uma leitura parada
- [ ] 🟡 **Continuar o livro**: pedir novos capítulos a partir do que já existe
- [ ] 🟢 Níveis de leitura: reescrever um capítulo de forma mais simples ou mais técnica
- [ ] 🟢 Prompts e modelos de livro salvos (templates)
- [ ] 🟡 Leitura sincronizada com áudio gerado por IA (audiobook)

> A chave de API ficaria guardada **só no aparelho**, sem nenhum servidor intermediário.

---

## 📦 Distribuição

- [ ] 🟡 Publicar no **F-Droid** (exige build reprodutível e metadados)
- [ ] 🟡 Publicar na **Google Play** (exige keystore privada e conta de desenvolvedor)
- [ ] 🟡 IPA **assinado** / TestFlight (exige conta Apple Developer)

---

## 💡 Ideias soltas (avaliar)

- Modo "trilha de estudos": sequência de livros com pré-requisitos
- Compartilhar um livro com outra pessoa por link ou QR code
- Widget na tela inicial com o livro atual
- Exportar destaques e anotações para Markdown, Notion ou Obsidian
- Revisão espaçada dos destaques ("relembre o que você marcou")

---

Quer ajudar? Faça um fork, escolha um item e abra um Pull Request. 🚀
