# Manual do Leitor

Tudo o que o app faz, tela por tela, em todas as plataformas: **Android**, **navegador (PC, Mac, tablet)** e **iPhone/iPad**.

> [!NOTE]
> Este manual também está **dentro do app**, como o livro *"Manual do Leitor"*. Para abri-lo, toque no ícone **?** da biblioteca ou em **Ajustes → Manual do app**.
> O texto original fica em `docs/MANUAL.md`, no repositório. O livro do app é gerado a partir dele.

## 1. O que é o Leitor

<!-- resumo: O que o app faz, onde seus dados ficam e as três plataformas. -->

O **Leitor** é um app de **leitura assistida por IA**. Você pede a uma inteligência artificial (ChatGPT, Claude, Gemini…) um livro sobre qualquer assunto, no formato JSON que o app entende, e lê com conforto, como num leitor de livros digitais feito para estudar.

### O que dá para fazer

- **Montar uma biblioteca** com livros gerados por IA: colando o texto no app, importando arquivos ou sincronizando de um repositório no GitHub.
- **Ler com conforto:** 5 temas de cor, 3 fontes, tamanho e espaçamento ajustáveis, rolagem contínua ou páginas, modo foco.
- **Estudar:** destacar trechos em 4 cores, escrever anotações, buscar palavras no livro inteiro.
- **Ouvir:** o app lê os capítulos em voz alta e segue sozinho para o próximo.
- **Acompanhar o ritmo:** minutos lidos por dia, sequência de dias seguidos 🔥, livros concluídos.
- **Organizar:** favoritos, estantes personalizadas, filtros e ordenação.
- **Guardar e levar seus dados:** backup num arquivo e sincronização do progresso entre celular, tablet e computador.
- Ler conteúdos ricos: tabelas, código com cores, **fórmulas matemáticas**, **diagramas**, imagens e caixas de dica e alerta.
- Usar em **português, inglês ou espanhol**.

### Onde seus dados ficam

Tudo fica **no próprio aparelho**: livros, progresso, destaques e preferências. O app não tem servidor nem conta, e ninguém mais vê o que você lê. A única exceção é a sincronização entre aparelhos, se você ativar. Nesse caso os dados vão para um Gist **secreto** da **sua** conta GitHub (veja o capítulo 11).

### As três plataformas

| | Android | Navegador (PC/Mac/tablet) | iPhone / iPad |
|---|---|---|---|
| Como obter | Arquivo `Leitor.apk` | Endereço web | Pelo Safari (recomendado) ou IPA sem assinatura |
| Funciona offline | Sim | Sim, depois da primeira visita | Sim |
| Voz | Voz do Android | Voz do sistema/navegador | Voz do iOS |
| Compartilhar | Menu de compartilhar do Android | Menu do sistema ou download do arquivo | Menu de compartilhar do iOS |
| Atualização | Baixar o APK novo (o app avisa) | Automática | Automática (web) |

As funções são **as mesmas** em todas as plataformas. As diferenças estão no capítulo 2 e no capítulo 13.

## 2. Instalação em cada plataforma

<!-- resumo: Android (APK), navegador/PC (PWA) e iPhone/iPad, passo a passo. -->

### Android (celular e tablet)

1. No celular, abra no navegador: **https://github.com/esdcti/leitor/releases/latest/download/Leitor.apk**
2. Quando o download terminar, toque no arquivo `Leitor.apk`.
3. Se aparecer *"Por segurança, seu telefone não pode instalar apps desta fonte"*, toque em **Configurações**, ative **Permitir desta fonte**, volte e toque em **Instalar**.
4. O ícone **Leitor** aparece na lista de apps.

> [!TIP]
> Esse aviso é normal para apps instalados fora da Play Store. Ele aparece só na primeira vez, para o navegador que fez o download.

**Atualizar:** quando sai uma versão nova, o app mostra uma faixa **"Nova versão disponível"** na biblioteca. Toque em **Baixar** e instale por cima, com os mesmos passos. Você **não perde** livros, progresso nem destaques.

**Requisitos:** Android 5.1 ou mais novo.

### Navegador: computador, Mac, Chromebook, tablet

1. Abra **https://esdcti.github.io/leitor/** no Chrome, Edge, Firefox ou Safari.
2. Pronto, já dá para usar.
3. **Para instalar como aplicativo** (abre em janela própria, com ícone):
   - **Chrome / Edge:** clique no ícone de instalar (um monitor com seta) na barra de endereço, ou abra o menu **⋮ → Instalar Leitor** (no Edge: **Aplicativos → Instalar este site como aplicativo**).
   - **Android (Chrome):** menu **⋮ → Adicionar à tela inicial / Instalar app**.
   - **Safari no Mac:** menu **Arquivo → Adicionar ao Dock**.

Depois da primeira visita, a versão web **funciona sem internet**. As atualizações chegam sozinhas: basta abrir de novo.

> [!WARNING]
> Na versão web, os dados ficam guardados **no navegador**. Se você usar "limpar dados de navegação" ou "limpar dados do site", os livros e o progresso somem. Faça **backup** antes (capítulo 10). Cada navegador e cada perfil tem a sua própria biblioteca.

### iPhone e iPad

**Opção recomendada: pelo Safari (sem instalar nada)**

1. Abra **https://esdcti.github.io/leitor/** no **Safari**.
2. Toque em **Compartilhar** (quadrado com seta para cima) → **Adicionar à Tela de Início** → **Adicionar**.
3. O ícone **Leitor** aparece na tela inicial e abre em tela cheia, como um app.

**Opção avançada: IPA sem assinatura**

Toda versão publicada traz o arquivo `Leitor-unsigned.ipa` em *Releases* (https://github.com/esdcti/leitor/releases/latest). Ele é o app nativo de iOS, mas **sem assinatura da Apple**. Para instalar, você precisa assiná-lo com o seu Apple ID, usando ferramentas como **Sideloadly** ou **AltStore** no computador.

> [!IMPORTANT]
> Com um Apple ID gratuito, a assinatura vale **7 dias** e precisa ser renovada (o AltStore faz isso sozinho). Esse caminho é experimental. Para a maioria das pessoas, a versão pelo Safari é mais simples e tem as mesmas funções.

## 3. A biblioteca (tela inicial)

<!-- resumo: Barra superior, continuar lendo, busca, ordenação, filtros e capas. -->

É a primeira tela do app. Mostra todos os seus livros em forma de capas.

### Barra superior

| Ícone | Função |
|---|---|
| ⟳ **Sincronizar** | Busca livros novos ou atualizados nos repositórios do GitHub configurados (capítulo 9) |
| ⤓ **Adicionar conteúdo** | Abre as opções para importar um arquivo, colar um JSON ou sincronizar |
| 📊 **Estatísticas** | Abre o seu ritmo de leitura (capítulo 8) |
| ⚙️ **Ajustes** | Configurações, backup, sincronização entre aparelhos e idioma (capítulo 12) |
| **?** **Manual** | Abre este manual |

### Faixas de aviso

- **"Nova versão disponível"**: só no app Android e no iOS nativo. **Baixar** abre a página da versão nova; **✕** esconde o aviso até a próxima versão.
- **🔥 N dias seguidos**: aparece no topo quando você está numa sequência de dias de leitura.

### Continuar lendo

Um cartão em destaque com o **último livro que você abriu**: mostra o capítulo, a porcentagem lida e uma barra de progresso. Toque para voltar exatamente ao ponto onde parou.

### Busca, ordenação e filtros

- **Campo de busca:** procura por título, subtítulo, tema, descrição e tags, à medida que você digita, sem diferenciar acentos.
- **Ordenar por:**
  - **Recentes**: os lidos ou adicionados por último primeiro;
  - **Título**: ordem alfabética;
  - **Progresso**: os mais adiantados primeiro;
  - **Tema**: agrupados por categoria.
- **Filtros (chips):**
  - **todos**;
  - **♥ favoritos**;
  - **em andamento**: começados e não terminados;
  - **concluídos**;
  - **▤ cada estante** que você criou;
  - **cada tema** dos livros, como *Infraestrutura* ou *Inteligência Artificial*.

  O número ao lado de cada chip mostra quantos livros ele tem.

### As capas

Cada capa mostra o título, o tema e uma barra de progresso. Indicadores:

- **♥** no canto: livro favorito;
- **novo**: livro que você ainda não abriu;
- **✓ concluído**: todos os capítulos lidos.

A cor, a imagem de capa e o emoji vêm do próprio arquivo do livro.

Os livros terminados ficam numa seção própria, **Concluídos**, abaixo da biblioteca principal.

> [!TIP]
> Biblioteca vazia? Toque em **Importar** para colar o JSON que a IA gerou, ou em ⟳ para baixar os livros do repositório.

## 4. A página do livro

<!-- resumo: Ações, abas Capítulos, Destaques e Buscar, e o rodapé do livro. -->

Toque numa capa para abrir a página do livro.

### Cabeçalho

Capa grande, título, subtítulo, autor, descrição, tema e tags. Logo abaixo:

- número de **capítulos**, total de **minutos de leitura** e quanto **falta** para terminar;
- a **barra de progresso** do livro;
- o botão principal: **Começar a ler**, **Continuar · cap. N** ou **Ler novamente**.

### Ações

| Botão | O que faz |
|---|---|
| ♥ **Favoritar** | Marca ou desmarca o livro como favorito (filtro *favoritos* na biblioteca) |
| ▤ **Estantes** | Coloca o livro em uma ou mais estantes. Também cria e apaga estantes |
| ↗ **Compartilhar** | Envia o arquivo `.json` do livro (WhatsApp, e-mail, Drive…). No computador, o arquivo é baixado |

### Aba Capítulos

Lista todos os capítulos com número, título, resumo, tempo de leitura e situação:

- **✓** capítulo lido;
- barra parcial para capítulo começado.

Toque num capítulo para abri-lo.

Se o livro chegou **em partes** e falta algum capítulo, aparece o aviso **"capítulos ainda não recebidos: 3, 4"**.

### Aba Destaques

Todos os trechos que você destacou neste livro, na ordem dos capítulos, com a cor e a anotação de cada um.

- **Toque num destaque** para abrir o capítulo já naquele trecho, que pisca para você achá-lo.
- **Compartilhar destaques** envia todos os destaques e notas do livro como texto, pronto para colar num resumo ou mensagem.

### Aba Buscar

Procura uma palavra ou expressão em **todos os capítulos** do livro.

- Digite pelo menos **2 letras**.
- A busca **não diferencia acentos nem maiúsculas**: `virtualizacao` encontra *Virtualização*.
- Cada resultado mostra o capítulo e o trecho com a palavra marcada. Tocar abre o capítulo com todas as ocorrências marcadas, rolando até a primeira.

### Rodapé do livro

- **origem**: embutido no app, sincronizado do repositório ou importado, e em quantas **partes** o livro chegou;
- **versão** e data de atualização, quando o arquivo informa;
- **zerar progresso**: marca todos os capítulos como não lidos (pede confirmação);
- **remover**: tira o livro do aparelho (pede confirmação). Se ele vier de um repositório, volta na próxima sincronização.

## 5. Lendo um capítulo

<!-- resumo: Progresso automático, modo rolagem, modo páginas, índice e conteúdo rico. -->

### A tela de leitura

No topo ficam:

- **←** volta para a página do livro;
- o número do capítulo e o **tempo restante** (⏱);
- o título do livro;
- 🎧 **Ouvir**, ☰ **Capítulos** e **Aa** **Aparência**.

Uma linha fina colorida mostra quanto do capítulo você já leu.

O texto vem com o número do capítulo, o título, tempo de leitura, número de palavras e o resumo.

### Progresso automático

- O app guarda **onde você parou** em cada capítulo. Ao voltar, ele retoma do mesmo ponto.
- Ao chegar ao **final do capítulo**, ele é marcado como **lido ✓**.
- Capítulos curtos, que cabem numa tela só, contam como lidos ao abrir.
- Quando o último capítulo pendente é lido, aparece **"Livro concluído!"** e o livro vai para a seção **Concluídos**.

### Fim do capítulo

No final do texto aparecem quanto falta para terminar o livro e os botões **← anterior** e **próximo →**. No último capítulo aparece **Voltar ao livro**.

### Modo rolagem (padrão)

Role o texto normalmente. A barra superior **some ao rolar para baixo** e **volta ao rolar para cima**, para sobrar mais espaço para o texto.

### Modo páginas

Ative em **Aa → modo de leitura → Páginas**. O texto passa a ser dividido em páginas, como num leitor de livros digitais:

| Ação | Como |
|---|---|
| Avançar página | Toque no **terço direito** da tela, ou deslize o dedo para a **esquerda** |
| Voltar página | Toque no **terço esquerdo**, ou deslize para a **direita** |
| No teclado (computador) | **→**, **Page Down** ou **Espaço** avançam; **←** e **Page Up** voltam |

O rodapé mostra **"pág. X de Y"**. Ao passar da última página, use os botões de capítulo do final.

> [!TIP]
> O modo páginas fica ótimo em tablets e no computador, com letra maior. Ao mudar o tamanho da letra, as páginas são recalculadas.

### Índice (☰)

Abre a lista de capítulos, com o atual marcado e os lidos com ✓. Toque num capítulo para pular para ele.

### Imagens, fórmulas, diagramas e código

- **Imagens:** toque para **ampliar** em tela cheia; toque de novo, ou **Voltar**, para fechar.
- **Tabelas** e **diagramas** largos rolam para o lado dentro do próprio quadro.
- **Blocos de código** aparecem com cores por linguagem (PowerShell, Python, Bash, JavaScript, SQL…). Eles também rolam para o lado.
- **Fórmulas** matemáticas aparecem formatadas, como num livro técnico.

## 6. Aparência e conforto (botão Aa)

<!-- resumo: Temas, fontes, tamanho, espaçamento, modo foco e tela ligada. -->

### Temas

| Tema | Quando usar |
|---|---|
| **Auto (dia/noite)** | Claro das 6h às 18h e Noite no resto do tempo, trocando sozinho |
| **Noite** | Escuro azulado, o padrão |
| **AMOLED** | Preto puro: economiza bateria em telas OLED/AMOLED e é ótimo no escuro total |
| **Sépia** | Tom de papel, cansa menos a vista em leituras longas |
| **Claro** | Fundo branco, para ambientes iluminados ou ao sol |

### Texto

- **fonte:** *Serifada* (clássica, de livro), *Sem serifa* (moderna) ou *Mono* (de máquina de escrever);
- **tamanho:** botões **A−** e **A+**, de 14 a 30;
- **espaçamento** entre linhas: *Compacto*, *Normal* ou *Amplo*.

### Opções

- **Modo foco:** esconde a barra superior para deixar só o texto. Toque no texto para mostrar a barra de novo.
- **Manter a tela ligada:** a tela não apaga enquanto um capítulo estiver aberto. Desliga sozinho ao sair da leitura.

As preferências valem para todos os livros e ficam salvas no aparelho.

## 7. Destaques, anotações e voz

<!-- resumo: Marca-texto em 4 cores, anotações e leitura em voz alta. -->

### Destacar um trecho

1. **Selecione** o trecho como faria para copiar:
   - no celular, **toque e segure** numa palavra e arraste as alças;
   - no computador, **clique e arraste**.
2. Aparece uma barra com quatro botões:
   - **Destacar**: marca o trecho em amarelo;
   - **Nota**: marca e já abre o campo para escrever uma anotação;
   - **Copiar**: copia o trecho;
   - **Compartilhar**: envia o trecho com o nome do livro e o capítulo.

### Editar um destaque

**Toque num trecho destacado** para abrir o painel **Editar destaque**. Nele você pode:

- trocar a **cor**: amarelo, verde, azul ou rosa. Uma ideia é usar uma cor para cada tipo de informação, como conceito, exemplo, dúvida ou "revisar depois";
- escrever ou editar a **anotação**. Trechos com nota ficam com um sublinhado pontilhado;
- **Copiar** o trecho com a nota;
- **Apagar** o destaque.

Todos os destaques aparecem na aba **Destaques** da página do livro (capítulo 4) e entram no backup e na sincronização entre aparelhos.

> [!NOTE]
> O destaque fica preso ao **texto**. Se o livro for atualizado e aquele trecho mudar muito, o app tenta achá-lo pelo contexto. Se não encontrar, o destaque continua na lista do livro, mas não aparece marcado no capítulo.

### Ouvir o capítulo (leitura em voz alta)

Toque em 🎧 no topo da leitura. Surge um player na parte de baixo da tela:

| Botão | Função |
|---|---|
| ⏮ | Volta um parágrafo |
| ▶ / ⏸ | Reproduz ou pausa |
| ⏭ | Avança um parágrafo |
| **1×** | Muda a velocidade: 0,8× → 1× → 1,25× → 1,5× → 2× |
| ✕ | Fecha o player e para a voz |

- O parágrafo sendo lido fica **marcado** e a tela acompanha.
- A voz começa do primeiro parágrafo visível na tela, e o player mostra em qual parágrafo está (ex.: *12/40*).
- Ao terminar o capítulo, o app **abre o próximo e continua lendo**.
- A voz usa o idioma do livro (campo `idioma`) ou, se ele não informar, o idioma do app.

> [!WARNING]
> **A voz não fala nada?**
> - **Android:** abra *Configurações → Acessibilidade → Saída de conversão de texto em voz* (o nome varia por fabricante), escolha um mecanismo (ex.: *Serviços de fala do Google*) e baixe a voz em português.
> - **Computador:** a voz depende do sistema. O Windows e o macOS já trazem vozes em português; no Linux, instale um sintetizador (ex.: `speech-dispatcher`).
> - **iPhone:** *Ajustes → Acessibilidade → Conteúdo Falado → Vozes*.

## 8. Estatísticas de leitura

<!-- resumo: Minutos por dia, sequência de dias e como o tempo é contado. -->

Toque em 📊 na biblioteca.

### O que é mostrado

- **hoje:** minutos lidos hoje;
- **dias seguidos:** a sequência atual 🔥;
- **no total:** todo o tempo de leitura registrado;
- **concluídos:** quantos livros você terminou;
- **Últimos 14 dias:** gráfico de barras com os minutos de cada dia (hoje fica destacado);
- **melhor sequência**, **dias com leitura** e total de **destaques**;
- **Livros em que você mais leu:** ranking por tempo, com barra de progresso;
- **Concluídos:** lista dos livros terminados.

### Como o tempo é contado

- Só conta com **um capítulo aberto na tela** e você **interagindo**: rolando, virando páginas ou ouvindo.
- Se você deixar o app aberto e for embora, a contagem para em cerca de 2 minutos.
- Um dia entra na **sequência** quando tem **pelo menos 1 minuto** de leitura.
- Se você ainda não leu hoje, a sequência de ontem continua valendo até o fim do dia.
- Com a sincronização entre aparelhos ligada, o tempo de **todos os aparelhos é somado**.

## 9. Como colocar livros no app

<!-- resumo: Colar, importar, sincronizar do GitHub, livros em partes e atualizações. -->

Há quatro jeitos. Todos aceitam o JSON exatamente como a IA respondeu, até com a cerca ` ```json ` em volta.

### 1) Colar o JSON

**⤓ Adicionar conteúdo → Colar JSON** (ou **Ajustes → Importar**). Cole o texto e toque em **Importar**. O botão **Da área de transferência** cola sozinho, se o aparelho permitir.

É o jeito mais rápido: copie a resposta da IA e cole aqui.

### 2) Importar arquivo

**⤓ → Importar arquivo .json**. Escolha um ou **vários arquivos** de uma vez. Servem livros, **partes** de livros e arquivos de **backup**.

### 3) Sincronizar do GitHub

Os livros colocados na pasta `conteudo/` do repositório chegam ao app:

- automaticamente **ao abrir o app**, se a opção *Sincronizar ao abrir o app* estiver ligada;
- ou quando você toca em **⟳**.

O app só baixa o que é novo ou mudou. Ao terminar, mostra um resumo: *"2 novo(s), 1 atualizado(s)"* ou *"Biblioteca em dia"*.

### 4) Embutidos no app

Os livros que estavam no repositório quando a versão foi gerada já vêm dentro do APK e da versão web. Eles funcionam offline desde a instalação.

### Livros em partes

Respostas longas da IA costumam ser cortadas. Por isso dá para mandar um livro **em vários arquivos com o mesmo `id`**: por exemplo, "capítulos 1 a 3" num arquivo e "4 a 6" em outro. O app:

- **junta** tudo num livro só, ordenando os capítulos pelo `numero`;
- se o mesmo capítulo vier em dois arquivos, fica o **mais recente**;
- mostra na página do livro quais capítulos **ainda não chegaram**.

### Atualizar um livro

Importe ou sincronize um arquivo com o **mesmo `id`**. O conteúdo é substituído e **o progresso e os destaques são mantidos**. Se nada mudou, o app avisa *"Nada novo — conteúdo idêntico ao já salvo"*.

> [!TIP]
> O jeito de pedir livros à IA, o prompt pronto e o passo a passo para subir no GitHub estão no **Guia**: https://github.com/esdcti/leitor/blob/main/docs/GUIA.md

## 10. Backup e restauração

<!-- resumo: Exportar e restaurar todos os seus dados num arquivo. -->

Em **Ajustes → Backup**.

### Exportar

**Exportar backup** gera um único arquivo `leitor-backup-AAAA-MM-DD.json` com:

- todos os **livros** (inclusive os colados e importados, que não existem em outro lugar);
- o **progresso** de cada capítulo;
- **destaques e anotações**;
- **favoritos e estantes**;
- **estatísticas**;
- **preferências** de leitura.

O que acontece com o arquivo depende da plataforma:

- **Android/iOS:** abre o menu de compartilhar, para salvar no Drive, enviar por e-mail, WhatsApp etc.;
- **Computador:** o arquivo vai para a pasta de downloads.

### Restaurar

**Restaurar backup**, ou **Importar arquivo** com o backup escolhido, traz tudo de volta. A restauração **soma** ao que já está no aparelho, sem apagar livros que não estejam no backup.

> [!IMPORTANT]
> Faça um backup antes de: trocar de celular, desinstalar o app, limpar os dados do navegador ou reinstalar o sistema. Na versão web, o backup é a única proteção contra a limpeza do navegador.

## 11. Sincronizar entre aparelhos

<!-- resumo: Progresso e destaques iguais no celular, tablet e computador. -->

Quer começar no celular e continuar no computador? Ative em **Ajustes → Sincronizar progresso entre aparelhos**.

### O que é sincronizado

Progresso, destaques e anotações, favoritos, estantes e estatísticas.

Os **livros não** são sincronizados por aqui. Eles chegam pelo repositório, ou você importa o mesmo arquivo nos dois aparelhos.

### Como ativar (uma vez só)

1. Toque em **Criar token**. Abre a página do GitHub já com a permissão **gist** marcada (é preciso ter uma conta GitHub, que é gratuita).
2. Dê um nome (ex.: *Leitor*), escolha a validade e clique em **Generate token**.
3. Copie o token (começa com `ghp_`), cole no campo **Token do GitHub (permissão gist)** e toque em **Salvar e sincronizar agora**.
4. Repita nos outros aparelhos com **o mesmo token**.

### Como funciona

- O app cria na sua conta um **Gist secreto** chamado `leitor-sync.json` e guarda os dados lá.
- A sincronização acontece ao abrir o app, ao sair de um capítulo e cerca de 20 segundos depois de qualquer mudança.
- Os dados de todos os aparelhos são **unidos**, sem perder nada:
  - um capítulo lido continua lido;
  - destaques feitos em aparelhos diferentes se somam;
  - um destaque apagado some em todos;
  - o tempo de leitura de cada aparelho é somado.
- **Desconectar** para de sincronizar neste aparelho. Os dados continuam no aparelho e no Gist.

> [!CAUTION]
> O token dá acesso aos Gists da sua conta. Ele fica salvo **só no aparelho**, mas não o compartilhe. Se perder um aparelho, apague o token no GitHub (*Settings → Developer settings → Personal access tokens*) e crie outro.

## 12. Ajustes

<!-- resumo: Cada opção da tela de ajustes, seção por seção. -->

Toque em ⚙️ na biblioteca. As seções:

### 01 · Fontes de conteúdo (GitHub)

De onde vêm os livros sincronizados. A **fonte principal** já vem configurada (`esdcti/leitor`, branch `main`, pasta `conteudo`).

- **Repositório:** `dono/nome` (ex.: `seu-usuario/meus-livros`);
- **Branch** e **Pasta** onde ficam os `.json`;
- **Token (só para repositório privado):** para ler um repositório **privado**, crie um token *fine-grained* no GitHub com a permissão **Contents: Read-only** para aquele repositório;
- **Adicionar outra fonte:** leia de **vários repositórios ou pastas** ao mesmo tempo, como os seus livros e os de um colega ou da sua turma;
- **Remover fonte:** tira uma fonte da lista;
- **Sincronizar ao abrir o app:** liga ou desliga a sincronização automática;
- **Remover do app livros apagados do repositório (pergunta antes):** quando um arquivo some do repositório, o app pergunta se deve removê-lo também do aparelho. Desligado, nada é apagado sem você pedir;
- **Salvar e sincronizar:** aplica as mudanças;
- **Baixar tudo de novo:** ignora o que já foi baixado e busca todos os arquivos outra vez. Útil se algo parecer desatualizado.

Também aparece a hora da **última sync**.

### 02 · Importar

**Escolher arquivo** ou **Colar JSON**, igual ao botão ⤓ da biblioteca.

### 03 · Backup

**Exportar backup** e **Restaurar backup** (capítulo 10).

### 04 · Sincronizar progresso entre aparelhos

Token do GitHub, **Criar token**, **Salvar e sincronizar agora** e **Desconectar** (capítulo 11).

### 05 · Preferências

- **Idioma:** *Automático* (segue o idioma do aparelho), Português, English ou Español;
- **Manter a tela ligada durante a leitura**;
- **Avisar quando houver nova versão do app**: só no app nativo.

### 06 · Dados

- **Zerar todo o progresso:** marca todos os capítulos de todos os livros como não lidos;
- **Apagar biblioteca:** remove **todos os livros** do aparelho. O repositório não é afetado, e os livros de lá voltam na próxima sincronização.

Ambos pedem confirmação. **Faça backup antes.**

No rodapé aparecem a **versão** do app e o link **Manual do app**.

## 13. Diferenças entre as plataformas

<!-- resumo: O que muda entre Android, navegador e iPhone. -->

| Recurso | Android | Navegador | iPhone/iPad |
|---|---|---|---|
| Botão **Voltar** | Fecha painel ou zoom, volta de tela; na biblioteca, sai do app | Botão voltar do navegador | Gesto de voltar do navegador (web) |
| Tecla **Esc** | — | Fecha painéis e a imagem ampliada | Teclado externo: igual ao navegador |
| Atalhos de página | — | ← → Espaço PgUp PgDn | Teclado externo |
| Compartilhar livro e backup | Menu do Android | Menu do sistema, se houver; senão, **download** | Menu do iOS |
| Tela ligada | Plugin nativo | Recurso do navegador (Chrome, Edge, Safari recente) | Safari recente |
| Voz | Mecanismo de voz do Android | Voz do sistema | Voz do iOS |
| Aviso de nova versão | Sim | Não precisa (atualiza sozinho) | Só no IPA |
| Onde ficam os dados | No app | No navegador (cada perfil separado) | No app ou no Safari |
| Funciona offline | Sim | Sim, após a 1ª visita | Sim |
| Barra de status | Acompanha o tema | — | Acompanha o tema |

## 14. Para quem cria conteúdo

<!-- resumo: Formato do JSON, formatação disponível e validação automática. -->

### Formato do arquivo

Um livro é um JSON com `titulo` e `capitulos`. Cada capítulo tem `titulo` e `conteudo` em Markdown. Campos opcionais:

| Campo | Para quê |
|---|---|
| `id` | Identificador. **Mesmo id = mesmo livro** (atualiza ou junta partes) |
| `subtitulo`, `autor`, `descricao` | Exibidos na página do livro |
| `tema`, `tags` | Filtros e busca da biblioteca |
| `cor` | Cor da capa (`#22d3ee`) |
| `capa` | Imagem de capa (`https://…` ou `data:image/…`) |
| `icone` | Emoji na capa (`🧠`) |
| `idioma` | Idioma da voz (`pt-BR`, `en-US`…) |
| `versao`, `atualizado_em` | Exibidos no rodapé do livro |
| `capitulos[].numero` | Ordem e junção de partes |
| `capitulos[].resumo` | Linha de resumo na lista e no topo do capítulo |
| `capitulos[].tempo_leitura_min` | Se faltar, é calculado (~200 palavras/min) |

O esquema completo (JSON Schema) está em `docs/livro.schema.json`, no repositório. Com ele, editores como o VS Code validam e completam os campos.

### Formatação disponível no texto

- `## Títulos` e `### subtítulos`;
- **negrito**, *itálico*, ~~riscado~~, ==marca-texto== e `código`;
- listas, listas numeradas, listas dentro de listas e checklists (`- [x]`);
- tabelas com alinhamento, citações (`>`) e links;
- blocos de código com linguagem, para ter cores (` ```powershell `);
- caixas: `> [!DICA]`, `> [!NOTA]`, `> [!IMPORTANTE]`, `> [!ATENÇÃO]`, `> [!CUIDADO]` (ou `TIP`, `NOTE`, `IMPORTANT`, `WARNING`, `CAUTION`);
- fórmulas: `$E=mc^2$` no meio do texto e `$$ … $$` em destaque;
- diagramas: bloco ` ```mermaid `;
- imagens: `![descrição](https://… "legenda")`.

> [!TIP]
> O livro **"Tour pelos recursos do Leitor"**, que vem no app, mostra cada um desses recursos funcionando. Peça à IA para usá-los: o resultado fica muito mais didático.

### Validação automática

Ao subir um `.json` para o repositório, o GitHub roda a verificação **Validar conteúdo**: ✅ significa que o arquivo está certo; ❌ significa que tem erro, e o log diz qual arquivo e qual campo.

## 15. Problemas comuns

<!-- resumo: Soluções para os problemas mais frequentes. -->

| Problema | Solução |
|---|---|
| **"JSON inválido"** ao colar | Quase sempre a resposta da IA foi cortada (não termina com `}`) ou tem texto antes do `{`. Peça em partes menores, ou peça à IA: *"valide e corrija este JSON"* |
| O livro do repositório **não aparece** | Confira se o arquivo está em `conteudo/` e termina em `.json`; toque em ⟳; veja se o *Validar conteúdo* ficou ✅; confira as **Fontes de conteúdo** nos Ajustes |
| **"Limite da API do GitHub atingido"** | O GitHub permite ~60 consultas por hora sem token. Espere alguns minutos. Com token de repositório privado o limite é bem maior |
| **"Token inválido ou expirado"** | Crie um token novo no GitHub e cole nos Ajustes |
| Texto antigo depois de atualizar no GitHub | ⟳, e se não resolver, **Ajustes → Baixar tudo de novo** |
| Capítulos fora de ordem ou faltando | Confira o `numero` de cada capítulo; em livros em partes, a numeração continua de uma parte para a outra |
| Um destaque sumiu do texto | O trecho mudou numa atualização do livro. O destaque continua na aba **Destaques** |
| A voz não fala | Veja a caixa de alerta do capítulo 7 |
| As páginas cortam uma tabela ou imagem grande | Use o modo **Rolagem** para esse capítulo, ou diminua o tamanho da letra |
| O celular não instala o APK | Ative *Permitir desta fonte*. Em *"conflito com pacote existente"*, desinstale a versão antiga **depois de fazer backup** e instale de novo |
| Perdi tudo na versão web | Os dados do navegador foram limpos. Restaure um **backup**, ou ative a **sincronização entre aparelhos** para não depender disso |
| A sincronização entre aparelhos falha | Confira se o token tem a permissão **gist** e não expirou |

## 16. Privacidade, código aberto e glossário

<!-- resumo: O que o app acessa, como fazer seu fork e os termos usados. -->

### Privacidade

- O app **não tem servidor**, conta, anúncios nem rastreamento.
- Ele só acessa a internet para:
  - baixar livros dos repositórios que **você** configurou;
  - verificar se há nova versão (só no app nativo, no máximo a cada 6 horas);
  - sincronizar com o **seu** Gist, se você ativar.
- Os tokens ficam guardados só no aparelho.

### Código aberto

O Leitor é **aberto** (licença MIT): https://github.com/esdcti/leitor. Qualquer pessoa pode fazer um **fork** e ter a sua própria versão, com os seus livros, para uso pessoal, para uma equipe ou para uma turma. O passo a passo está no README do repositório. Sugestões e melhorias são bem-vindas por *Issues* e *Pull Requests*. Os próximos passos estão no ROADMAP.

### Glossário

| Termo | Significado |
|---|---|
| **JSON** | Formato de texto estruturado em que os livros são escritos |
| **Markdown** | Jeito simples de formatar texto: `**negrito**`, `## título`… |
| **Repositório (repo)** | Pasta de projeto guardada no GitHub |
| **Sincronizar** | Buscar no repositório os livros novos ou alterados |
| **Parte** | Um arquivo com alguns capítulos de um livro maior (mesmo `id`) |
| **Destaque** | Trecho marcado com marca-texto, opcionalmente com anotação |
| **Gist** | Arquivo guardado na sua conta GitHub; o secreto só é visto por quem tem o link |
| **Token** | Senha de acesso gerada no GitHub para um uso específico |
| **PWA** | Site que pode ser instalado e usado como aplicativo |
| **APK / IPA** | Arquivos de instalação de apps no Android / iOS |

Boa leitura! 📖
