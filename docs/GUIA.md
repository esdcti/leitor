# 📘 Guia passo a passo: do pedido à IA até a leitura no celular

Este guia foi escrito para quem **nunca usou GitHub nem programou**. Siga na ordem e não vai ter erro.

---

## 🗺️ Visão geral (como tudo se conecta)

```
 ┌──────────────┐     ┌───────────────────────┐     ┌──────────────────┐
 │ 1. Você pede │ ──► │ 2. A IA responde com  │ ──► │ 3. Você coloca o │
 │  um livro à  │     │  um texto em formato  │     │  texto no app    │
 │      IA      │     │      JSON             │     │  (2 jeitos)      │
 └──────────────┘     └───────────────────────┘     └──────────────────┘
                                                        │
                    ┌───────────────────────────────────┴──────────────────────┐
                    ▼                                                          ▼
     Jeito A — direto no celular                           Jeito B — pelo site do GitHub
     (copiar e colar no app)                               (fica salvo, chega em todos os
     ✔ mais fácil e rápido                                  seus aparelhos automaticamente)
```

**O que é JSON?** É só um texto organizado de um jeito que o app entende: título, capítulos, conteúdo… Você **não precisa entender** o formato; a IA escreve e você só copia e cola.

---

## 📱 Parte 0 — Instalar o app (só na primeira vez)

1. No celular Android, abra este link no navegador:
   **https://github.com/esdcti/leitor/releases/latest/download/Leitor.apk**
2. O download do arquivo `Leitor.apk` começa. Quando terminar, toque nele.
3. Se o Android avisar *"Por segurança, seu telefone não pode instalar apps desta fonte"*, toque em **Configurações** → ative **Permitir desta fonte** → volte e toque em **Instalar**.
4. Pronto! O app **Leitor** aparece na sua lista de apps.

**Para atualizar o app no futuro:** repita os mesmos passos. A versão nova instala **por cima** da antiga, e você **não perde** livros nem progresso.

> 💡 Você só precisa reinstalar quando o app ganhar funções novas (o próprio app mostra um aviso na biblioteca). **Livros novos NÃO exigem reinstalar.**

**No computador (ou iPhone), sem instalar nada:** abra **https://esdcti.github.io/leitor/** no navegador. É o mesmo app, com os mesmos livros. No Chrome/Edge aparece a opção **Instalar app** na barra de endereço; no iPhone, use **Compartilhar → Adicionar à Tela de Início**. Depois de aberto uma vez, funciona até sem internet.

---

## 🤖 Parte 1 — Pedir o livro à IA

Funciona com qualquer assistente: Claude, ChatGPT, Gemini, Copilot etc.

### Opção rápida: livro inteiro de uma vez

Copie o texto abaixo, **troque o que está entre `< >`** e envie para a IA:

````text
Escreva um livro em português do Brasil sobre: <TEMA>.
Público: <iniciante | intermediário | avançado>.
Tamanho: <6> capítulos de aproximadamente <1000> palavras cada.

Responda APENAS com um JSON válido, sem nenhum texto antes ou depois, neste formato:
{
  "id": "slug-curto-sem-acentos-e-com-hifens",
  "titulo": "...",
  "subtitulo": "...",
  "autor": "Gerado por IA",
  "tema": "<categoria curta: Tecnologia, Infraestrutura, História, Finanças...>",
  "tags": ["...", "..."],
  "descricao": "1 a 2 frases que despertem curiosidade",
  "cor": "<uma cor hexadecimal vibrante que combine com o tema, ex.: #22d3ee>",
  "versao": 1,
  "atualizado_em": "<data de hoje AAAA-MM-DD>",
  "capitulos": [
    { "numero": 1, "titulo": "...", "resumo": "1 frase", "conteudo": "<texto em markdown>" }
  ]
}

Regras para o campo "conteudo":
- Use markdown: seções com "##", listas, **negrito** nos conceitos-chave e exemplos concretos.
- Use citações (>) para destaques, tabelas para comparações e blocos de código quando fizer sentido.
- Não repita o título do capítulo no início do conteúdo.
- Termine cada capítulo conectando com o próximo.
- Escape corretamente as quebras de linha (\n) e as aspas dentro das strings do JSON.
````

### Opção caprichada: primeiro o sumário, depois o livro

Para livros melhores, converse em duas etapas:

**1º pedido — o sumário:**

```text
Quero um livro sobre <TEMA> para <PÚBLICO>. Antes de escrever, proponha um sumário
com <8> capítulos. Para cada capítulo, liste o título e os tópicos que serão tratados.
Não escreva o livro ainda.
```

Leia o sumário e peça ajustes à vontade ("junte os capítulos 3 e 4", "inclua um capítulo sobre segurança"…).

**2º pedido — o livro:** quando gostar do sumário, envie o prompt da *opção rápida* acima, trocando a primeira linha por:

```text
Agora escreva o livro completo seguindo exatamente o sumário que combinamos.
```

### E se a resposta da IA for cortada no meio? (livros grandes)

As IAs têm um limite de tamanho por resposta. Se o texto parar no meio, **peça o livro em partes**. O app junta as partes sozinho, desde que todas tenham **o mesmo `id`**.

```text
Gere somente os capítulos 1 a 3, no mesmo formato JSON, com "id": "<o-id-do-livro>".
```

Depois, numa nova mensagem:

```text
Agora gere somente os capítulos 4 a 6, no mesmo formato JSON e com o mesmo "id".
Mantenha a numeração dos capítulos ("numero": 4, 5, 6).
```

Cada resposta vira **um arquivo separado** (ou uma colagem separada no app). Exemplo:
`hyper-v-parte1.json`, `hyper-v-parte2.json`. Se faltar alguma parte, a página do livro avisa: *"⚠ capítulos ainda não recebidos: 4, 5"*.

### Antes de copiar, confira

- ✅ A resposta começa com `{` e termina com `}`. Tudo bem se vier dentro de uma "caixa de código" (` ```json `); o app entende.
- ✅ A IA não escreveu "Aqui está seu livro!" antes do `{`. Se escreveu, não copie essa parte.
- ✅ O final não foi cortado (o último caractere deve ser `}`).

> 💡 Na maioria dos chats de IA, a caixa de código tem um botão **Copiar** no canto. Use-o: ele copia o texto inteiro, sem erro.

---

## 📥 Parte 2 — Colocar o livro no app

Escolha **um** dos jeitos.

### Jeito A — Direto no celular (mais fácil) ⭐

Ideal para ler logo, sem mexer no GitHub.

1. No celular, peça o livro à IA (pelo app ou pelo site da IA).
2. Toque em **Copiar** na resposta.
3. Abra o **Leitor** e toque no ícone **⤓** (seta para baixo, no topo).
4. Escolha **Colar JSON**.
5. Toque em **Da área de transferência** (ou segure o dedo na caixa e escolha *Colar*).
6. Toque em **Importar**. Aparece *"1 novo(s)"* e o livro já está na biblioteca. 🎉

**Variação com arquivo:** se a IA gerou um arquivo `.json` para baixar, salve-o no celular e, no passo 4, escolha **Importar arquivo .json**.

> ⚠️ No Jeito A, o livro fica **só naquele celular**. Se você trocar de aparelho ou apagar o app, ele se perde. Para guardar para sempre, use o Jeito B.

### Jeito B — Pelo site do GitHub (fica salvo e sincroniza) ⭐⭐

O livro fica guardado no repositório (a "pasta na nuvem" do projeto) e **qualquer celular com o app** recebe sozinho. Dá para fazer pelo **computador ou pelo navegador do celular**.

**Pré-requisito:** ter uma conta no GitHub com permissão de escrita no repositório `esdcti/leitor`.

#### Passo a passo (criando o arquivo colando o texto)

1. Acesse **https://github.com/esdcti/leitor** e faça login (botão *Sign in*, no canto superior direito).
2. Clique na pasta **`conteudo`**.
3. Clique no botão **Add file** (canto superior direito da lista de arquivos) → **Create new file**.
   *No celular, o botão pode aparecer como **"…"** ou **"+"**.*
4. No campo do nome (no topo, ao lado de `conteudo /`), digite o nome do arquivo, **terminando em `.json`**:
   - Use letras minúsculas, sem acentos e sem espaços, com hífens: `hyper-v-na-pratica.json` ✅
   - Evite: `Meu Livro Novo.JSON` ❌
5. Clique na área grande de texto e **cole** o JSON que a IA gerou.
   - Se ele veio dentro de ` ```json ` e ` ``` `, **apague essas duas linhas** (a primeira e a última). Aqui o arquivo precisa começar com `{` e terminar com `}`.
6. Clique no botão verde **Commit changes…** (canto superior direito).
7. Na janela que abrir, deixe marcado **Commit directly to the `main` branch** e clique em **Commit changes**.

Pronto, o livro está salvo no GitHub! ✅

#### Alternativa: enviar um arquivo pronto

Se você já tem o arquivo `.json` no computador (por exemplo, baixado da IA):

1. Entre na pasta **`conteudo`** do repositório.
2. **Add file** → **Upload files**.
3. Arraste o arquivo para a página (ou clique em *choose your files*).
4. Clique em **Commit changes**.

#### Passo 3 — Confirme que o JSON está correto (30 segundos)

Assim que você salva, o GitHub confere o arquivo automaticamente:

1. Na página do repositório, clique na aba **Actions** (no topo).
2. Procure a execução **"Validar conteúdo"** mais recente:
   - 🟡 bolinha amarela: ainda verificando, espere alguns segundos;
   - ✅ **verde**: tudo certo;
   - ❌ **vermelho**: o JSON tem algum erro. Clique na execução → **validar** → **Validar JSONs** para ver a mensagem. Ela diz qual arquivo e qual problema (por exemplo, *"capítulo 3 sem conteudo"* ou *"JSON inválido"*). Corrija (veja a seção *"Problemas comuns"*) ou peça para a IA gerar de novo.

#### Passo 4 — Receber no celular

- **Abra o app.** Ele sincroniza sozinho ao abrir (se tiver internet), e uma mensagem mostra *"1 novo(s)"*.
- Ou toque no ícone **⟳** no topo da biblioteca para sincronizar na hora.

> ⏱️ Se o livro não aparecer logo, espere **até 5 minutos** e toque em ⟳ de novo. O GitHub guarda uma cópia temporária dos arquivos e às vezes demora um pouco para mostrar a versão nova.

### Jeito C — Pelo git, no computador (para quem já usa git)

```bash
git clone https://github.com/esdcti/leitor.git
cd leitor
# salve o arquivo do livro em conteudo/meu-livro.json
git add conteudo/meu-livro.json
git commit -m "Livro: Meu Livro"
git push
```

---

## ❓ "Se eu só fizer o push de um JSON na pasta conteudo, o que acontece?"

| O que acontece | Sim / Não |
|---|---|
| O GitHub verifica se o JSON está correto (aba **Actions** → *Validar conteúdo*) | ✅ Sim, automático |
| O app recebe o livro ao abrir ou ao tocar em ⟳ | ✅ Sim, sem reinstalar nada |
| Um APK novo é gerado | ❌ Não, e não precisa |
| O livro também vai **dentro** do próximo APK, quando o app for atualizado | ✅ Sim (assim ele funciona offline já na instalação) |

Ou seja: **subiu o JSON → abriu o app → está lá.** O APK só é refeito quando o código do app muda. Se mesmo assim quiser gerar um APK novo: aba **Actions** → **Build APK** → **Run workflow** → **Run workflow**.

---

## ✏️ Atualizar, corrigir ou remover um livro

### Corrigir um livro que já está no app

- **Pelo GitHub:** abra o arquivo em `conteudo/`, clique no ícone de **lápis** (✏️ *Edit this file*), faça a correção e clique em **Commit changes**. No app, toque em ⟳.
- **Pelo celular:** cole de novo o JSON corrigido em **⤓ → Colar JSON**.

O que importa é **manter o mesmo `id`**: assim o app entende que é o mesmo livro, atualiza o texto e **preserva o seu progresso de leitura**.

> ⚠️ **Cada livro precisa de um `id` único.** Se dois livros diferentes tiverem o mesmo `id`, o app vai misturar os capítulos dos dois.

### Adicionar capítulos novos a um livro

Peça à IA os capítulos novos com o **mesmo `id`** e a numeração seguinte (ex.: `"numero": 9`). Salve como um arquivo novo (`meu-livro-parte3.json`) ou cole no app. Eles entram no fim do livro.

### Remover um livro

- **Do celular:** abra o livro → role até o final → **remover**.
- **Do GitHub:** abra o arquivo → menu **"…"** → **Delete file** → **Commit changes**.

> Apagar do GitHub **não apaga** dos celulares que já baixaram o livro (para você não perder nada sem querer). Para sumir do app, use também o botão **remover** no celular, ou ative em **Ajustes** a opção *"Remover do app livros apagados do repositório"*: na próxima sincronização o app pergunta se pode remover.

---

## 🧯 Problemas comuns

| Problema | O que fazer |
|---|---|
| **"JSON inválido"** ao colar ou na verificação do GitHub | Quase sempre a resposta da IA foi **cortada** (não termina com `}`) ou tem texto antes do `{`. Peça de novo, em partes menores. Também dá para pedir à IA: *"Valide e corrija este JSON, devolvendo apenas o JSON"* e colar o texto. |
| **"Campo titulo ausente"** ou **"capitulos vazia"** | A IA não seguiu o formato. Reenvie o prompt e reforce: *"siga exatamente o formato JSON"*. |
| O livro **não aparece** depois de subir no GitHub | 1) Confira se o arquivo está **dentro da pasta `conteudo`** e termina em **`.json`**. 2) Espere 5 minutos e toque em ⟳. 3) Veja se a aba **Actions** mostra ✅. 4) Em **Ajustes** (⚙️), confira se o repositório é `esdcti/leitor`, a branch é `main` e a pasta é `conteudo`. |
| **"Limite da API do GitHub atingido"** | O GitHub limita a ~60 consultas por hora em cada rede. Espere alguns minutos e tente de novo. |
| Mudei o livro no GitHub, mas o app mostra o texto antigo | Toque em ⟳. Se não resolver, vá em **Ajustes → Baixar tudo de novo**. |
| Os capítulos aparecem **fora de ordem** ou faltando | Confira o campo `"numero"` de cada capítulo. Em livros em partes, cada parte deve continuar a numeração da anterior. |
| O celular **não instala** o APK | Ative *"Permitir desta fonte"* para o navegador que fez o download. Se aparecer *"conflito com pacote existente"*, desinstale a versão antiga uma vez e instale de novo. |
| A leitura em voz alta não fala nada | No Android, confira em *Configurações → Acessibilidade → Saída de conversão de texto em voz* se há um mecanismo de voz instalado (ex.: *Speech Services by Google*) e baixe a voz em português. |
| Troquei de celular e quero meus destaques e progresso | Antes, no celular antigo: **Ajustes → Backup → Exportar backup** e guarde o arquivo. No novo: **Restaurar backup**. Ou use a sincronização entre aparelhos (abaixo). |
| A sincronização ao abrir é lenta ou não quero que aconteça | **Ajustes → desmarque "Sincronizar ao abrir o app"**. Você ainda pode usar o ⟳ quando quiser. |

---

## 📖 Usando o app no dia a dia

> 🧭 O app já vem com o livro **"Tour pelos recursos do Leitor"**: abra-o para ver e testar tudo o que está abaixo.
> 📗 Para a descrição completa de cada tela e opção, veja o **[Manual do app](MANUAL.md)**, que também está dentro do app (ícone **?** na biblioteca).

### Biblioteca
- **Busca**, **ordenação** (recentes, título, tema, progresso) e **filtros**: favoritos, em andamento, concluídos, por estante e por tema.
- O card **"Continuar lendo"** leva direto ao ponto onde você parou. Livros terminados vão para a seção **Concluídos**.
- O ícone de **gráfico** abre as **estatísticas**: minutos lidos por dia, sequência de dias seguidos 🔥, tempo total e livros concluídos.

### Página do livro
- **♥ Favoritar**, **Estantes** (crie as suas, como "Estudar" ou "Trabalho") e **Compartilhar** o livro como arquivo.
- Abas **Capítulos**, **Destaques** (tudo o que você marcou) e **Buscar** (procura em todos os capítulos, sem se importar com acentos).
- Mostra quanto falta para terminar o livro, em minutos.

### Na leitura
- **Aa** (canto superior direito): tema (Auto, Noite, AMOLED, Sépia, Claro), modo **Rolagem** ou **Páginas**, fonte, tamanho, espaçamento, **modo foco** e **tela ligada**.
- **Modo páginas:** toque na **direita** para avançar, na **esquerda** para voltar, ou deslize o dedo.
- **🎧 Ouvir:** o app lê o capítulo em voz alta, destacando o parágrafo atual. Dá para pausar, pular e mudar a velocidade; no fim, segue para o próximo capítulo.
- **Destacar e anotar:** selecione um trecho (toque e segure) → **Destacar** ou **Nota**. Toque num destaque para trocar a cor, editar a nota, copiar ou apagar.
- **☰**: lista de capítulos. A barra fina no topo mostra quanto você já leu, e ao lado aparece o tempo que falta no capítulo.
- Imagens podem ser ampliadas com um toque. O botão **Voltar** do Android fecha painéis e volta de tela.

### Seus dados (Ajustes ⚙️)
- **Backup:** *Exportar backup* gera um arquivo com livros, progresso, destaques, estantes e estatísticas. *Restaurar backup* traz tudo de volta.
- **Sincronizar progresso entre aparelhos:** crie um token no GitHub com a permissão **gist** (o botão *Criar token* já abre a página certa), cole no app e use **o mesmo token** em todos os aparelhos (celular, tablet, versão web). Os dados ficam num Gist **secreto** da sua conta.
- **Fontes de conteúdo:** dá para ler de **vários repositórios** ao mesmo tempo, inclusive **privados** (informando um token de leitura).
- **Idioma:** português, inglês ou espanhol (o padrão segue o idioma do aparelho).

---

## 📚 Glossário rápido

| Termo | Significado |
|---|---|
| **JSON** | Formato de texto organizado que o app lê. A IA escreve para você. |
| **Repositório (repo)** | A pasta do projeto guardada no GitHub: `github.com/esdcti/leitor`. |
| **Commit** | "Salvar" uma alteração no GitHub, com uma descrição. |
| **Push** | Enviar para o GitHub os commits feitos no computador (só no Jeito C). |
| **Branch `main`** | A versão principal do repositório. É dela que o app lê os livros. |
| **Actions** | Robôs do GitHub que verificam os JSONs e geram o APK automaticamente. |
| **APK** | O arquivo de instalação de apps Android. |
| **`id`** | O "RG" do livro. Mesmo `id` = mesmo livro (atualiza ou junta partes). |
