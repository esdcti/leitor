# 🗺️ Roadmap

Ideias e próximos passos do **Leitor**. Nada aqui é promessa de prazo: é uma lista viva, ordenada por valor e esforço.
Sugestões são bem-vindas via *Issues* ou *Pull Requests*.

Legenda: 🟢 pequeno · 🟡 médio · 🔴 grande

---

## ✅ Já entregue

- [x] APK Android gerado e assinado no GitHub Actions, publicado em *Releases* com link fixo
- [x] Biblioteca com busca, filtro por tema e "continuar lendo"
- [x] Leitor com 4 temas, 3 fontes, tamanho e espaçamento ajustáveis
- [x] Progresso por capítulo, retomando de onde parou
- [x] Três fontes de conteúdo: embutido no APK, sincronizado do repositório, importado/colado
- [x] Livros em partes (mesmo `id` em vários arquivos)
- [x] Validação automática dos JSONs (workflow *Validar conteúdo*)
- [x] Renderizador Markdown próprio (tabelas, código, citações, checklists)
- [x] Transições e microanimações na interface
- [x] Guia passo a passo para leigos ([docs/GUIA.md](docs/GUIA.md))

---

## 🎯 Próximas versões (curto prazo)

### Experiência de leitura
- [ ] 🟢 **Destaques (marca-texto)**: selecionar um trecho e salvar, com lista de destaques por livro
- [ ] 🟢 **Anotações** em trechos destacados
- [ ] 🟢 **Busca dentro do livro**, com resultados por capítulo
- [ ] 🟡 **Modo paginado** (virar páginas com toque nas laterais), como alternativa à rolagem
- [ ] 🟡 **Leitura em voz alta (TTS)** com o sintetizador de voz do Android, velocidade ajustável e destaque da frase atual
- [ ] 🟢 Manter a **tela ligada** durante a leitura (opcional)
- [ ] 🟢 Tema **automático** (claro de dia, escuro à noite)
- [ ] 🟢 Tempo restante estimado no capítulo e no livro

### Biblioteca
- [ ] 🟢 Ordenação: recentes, título, tema, progresso
- [ ] 🟢 **Coleções/estantes** personalizadas e livros favoritos
- [ ] 🟢 Seção "Concluídos" separada
- [ ] 🟡 **Estatísticas de leitura**: minutos por dia, sequência de dias (*streak*), livros concluídos

### Dados
- [ ] 🟢 **Exportar/importar backup** (livros + progresso + destaques) em um arquivo
- [ ] 🟡 **Sincronizar o progresso entre aparelhos** (ex.: via GitHub Gist ou arquivo no repositório)
- [ ] 🟢 Remover do app os livros apagados do repositório (opcional, com confirmação)

---

## 🤖 IA dentro do app (médio prazo)

O coração da ideia: **leitura assistida por IA**, sem precisar sair do app.

- [ ] 🔴 **Gerar livros pelo app**: o usuário informa tema, público e tamanho; o app chama uma API de IA (ex.: Claude) com a chave do próprio usuário e salva o livro direto na biblioteca
- [ ] 🟡 **Sumário interativo antes de gerar**: a IA propõe o sumário, o usuário edita e só então os capítulos são escritos
- [ ] 🟡 **"Pergunte sobre este trecho"**: selecionar um parágrafo e pedir explicação, exemplo ou tradução
- [ ] 🟡 **Quiz e flashcards** gerados ao final de cada capítulo para fixar o conteúdo
- [ ] 🟡 **Resumo do capítulo** e "o que eu preciso lembrar" antes de retomar uma leitura parada
- [ ] 🟡 **Continuar o livro**: pedir novos capítulos a partir do que já existe
- [ ] 🟢 Níveis de leitura: reescrever um capítulo de forma mais simples ou mais técnica
- [ ] 🟢 Prompts e modelos de livro salvos (templates)

> A chave de API ficaria guardada **só no aparelho**. Nenhum servidor intermediário.

---

## 🧩 Conteúdo mais rico

- [ ] 🟡 **Diagramas** em Mermaid (fluxogramas, sequências)
- [ ] 🟡 **Fórmulas** matemáticas (KaTeX)
- [ ] 🟢 **Realce de sintaxe** nos blocos de código
- [ ] 🟢 Caixas de destaque (`> [!DICA]`, `> [!ATENÇÃO]`)
- [ ] 🟡 **Imagens** (URLs ou embutidas no JSON)
- [ ] 🟢 Capas personalizadas (imagem ou ícone por livro)
- [ ] 🟢 Publicar o formato como **JSON Schema** para validação em editores e pela própria IA

---

## 🏗️ Plataforma e infraestrutura

- [ ] 🟢 **Versão web (PWA) no GitHub Pages**: o mesmo app lido no navegador do PC, instalável
- [ ] 🟡 **Repositórios privados** (com token de acesso pessoal salvo no aparelho)
- [ ] 🟡 Várias fontes de conteúdo ao mesmo tempo (vários repositórios/pastas)
- [ ] 🟢 Aviso no app quando houver **nova versão do APK** disponível
- [ ] 🟡 **Testes automatizados** (renderizador Markdown, mesclagem de partes, progresso) no CI
- [ ] 🟢 Lint e formatação automáticos (ESLint/Prettier)
- [ ] 🟡 Distribuição via **F-Droid** ou **Google Play** (exige keystore privada)
- [ ] 🔴 Build para **iOS** (Capacitor suporta; exige conta Apple Developer)
- [ ] 🟢 Internacionalização (interface em inglês e espanhol)
- [ ] 🟢 Acessibilidade: revisão com leitor de tela (TalkBack) e contraste

---

## 💡 Ideias soltas (avaliar)

- Modo "trilha de estudos": sequência de livros com pré-requisitos
- Compartilhar um livro com outra pessoa por link ou QR code
- Widget na tela inicial com o livro atual
- Modo foco: esconde tudo, só o texto
- Leitura sincronizada com áudio gerado por IA (audiobook)

---

Quer ajudar? Faça um fork, escolha um item e abra um Pull Request. 🚀
