---
name: nossos-drinks-design
description: Design system do Nossos Drinks. Use sempre que for criar ou alterar qualquer interface do app — tela nova, componente novo, ajuste de estilo, revisão visual. Define os dois registros (Diário e Biblioteca), tokens, componentes e regras que não podem ser quebradas.
---

# Design system — Nossos Drinks

Versão de **03/12/2026**, escolhida pelo João em 10/12/2026. A referência
navegável é o artefato "Nossos Drinks" (design system, tokens Claro e Escuro) e
o arquivo no Figma. Este arquivo é a versão que agentes leem; os tokens estão
em `css/app.css`.

O app usa **só o tema Claro** da proposta. O Escuro existe nos tokens, mas não
entra no app por causa da regra 1.

## Princípio

**Dois registros, uma identidade.** O app tem duas naturezas:

- **Diário** — avaliações, retrospectiva, Stories. Pessoal, pequeno, lido devagar.
- **Biblioteca** — catálogo, geladeira, aleatório. Consulta, densa, lida rápido.

Os dois **compartilham** paleta, tipografia e raios. O que muda entre eles é
**superfície e densidade**, nunca cor nem fonte.

Ao criar qualquer tela nova, a primeira pergunta é: isto é Diário ou Biblioteca?

| | Diário | Biblioteca |
|---|---|---|
| Fundo | `bg`, com tintas `negroni-soft`, `margarita-soft`, `sky`, `butter` | `bg` com cards `surface` |
| Separação | troca de superfície | borda 1px `line` |
| Botão primário | `negroni` | `negroni` |
| Respiro entre blocos | 24 a 32 | 12 a 16 |

## Forma: tudo é múltiplo de 4

Espaçamento, raio e altura de linha são sempre múltiplos de 4. **Só o tamanho da
fonte é livre.**

```
radius-sm    8    chip de filtro, campo, miniatura, botão pequeno
radius-md    12   botão, item de lista
radius-lg    16   card, nos dois registros
radius-xl    24   folha que sobe de baixo, moldura do Stories
radius-pill  999  só pílula de nota, contador e avatar
```

**Não existe sombra.** Nem difusa, nem sólida deslocada. A separação vem da
borda `line` e da troca de superfície (`bg` → `surface` → `surface-2`).

## Tokens

### Cor (tema Claro)

```
/* superfícies */
--bg:             #FFF6EF   /* fundo do app */
--surface:        #FFFFFF   /* cards e folhas */
--surface-2:      #FDE8DC   /* campo, área selecionada, comentário, miniatura sem foto */

/* texto e estrutura */
--ink:            #2A1F1C   /* texto e ícones em qualquer fundo claro */
--ink-muted:      #6B5A54   /* secundário: rótulo, horário, metadado. ≥4,8:1 em todas as tintas */
--line:           #E6D2C6   /* borda fina e divisória */

/* acentos */
--negroni:        #C23A22   /* ação primária, marca, nota do grupo, foco. 5,3:1 com branco */
--negroni-soft:   #FFD8CC   /* tinta atrás de destaque negroni, filtro selecionado, nota do drink */
--margarita:      #7CC04A   /* estado positivo, progresso concluído. Só preenchimento */
--margarita-soft: #E4F5D3   /* tinta positiva, nota do lugar, painel da geladeira */
--sky:            #BFE3F5   /* tinta de categoria secundária (grupo de notas do drink) */
--butter:         #FFE7A3   /* destaque, o momento do sorteio */
--on-accent:      #FFFFFF   /* texto e ícone sobre negroni */
```

**`negroni` é a única cor de ação.** Botão primário, link, anel de foco, estrela
cheia e a nota do grupo. Não vira fundo decorativo.

**Sabor não tem cor.** Sabor é texto: no chip e na linha de metadado do card.

### Tipografia

Uma família: **Anybody** (variável em peso e em largura). Largura e peso fazem a
hierarquia; a cor fica com `ink` e `ink-muted`. Escala revisada em 31/12/2026 (eram
54 estilos soltos; agora estes, mais as variações de número):

| Estilo | Uso | Tamanho / linha | Peso · largura |
|---|---|---|---|
| `display` | nome do app na tela inicial | 36–48 / 1 | 900 · 150%, caixa alta |
| `score` | número de nota grande | 32 / 36 | 900 · 130% |
| `title` | título de folha | 24 / 28 | 800 · 115% |
| `title-bar` | título de tela, entre os dois botões da barra | 22 / 28 | 800 · 100% |
| `subtitle` | nome de drink, nome de lugar | 18 / 24 | 800 · 110% |
| `body` | corpo, campo, link de texto | 16 / 24 | 500 · 90% (link 700 · 100%) |
| `small` | metadado do card, dica, comentário | 14 / 20 | 500 · 90% |
| `caption` | crédito, rodapé | 12 / 16 | 500 · 90% |
| `label` | rótulo de campo e de seção, aba, seletor segmentado | 12 / 16 | 700 · 75%, caixa alta, 0,12em |
| `button` | botão | 16 / 24 (pequeno 14 / 20) | 800 · 100%, caixa alta, 0,03em |
| `selo` | pílula de selo | 12 / 16 | 700 · 90% |

Título de folha com mais de uma linha é aceito, mas o texto do app evita: "O que
você tem?", "Qual drink?". Nota pequena (card, acordeão) usa 14–18 em 900 · 130%.

Campo de texto com fonte 16 no mínimo: abaixo disso o iPhone dá zoom ao tocar.

As imagens de Stories e o PDF da retrospectiva têm paletas e fontes próprias
(Courier Prime, Playfair Display, Raleway), aprovadas à parte. Elas não seguem
esta seção.

### Espaçamento

Escala de 4: `4 8 12 16 24 32 48`.
Diário: 24 a 32 entre blocos. Biblioteca: 12 a 16 entre itens, 24 entre seções.

### Movimento

Transições de 160 a 200 ms, `ease-out`. Única exceção: a ilustração da home, com
flutuação lenta de 6 s. **Não animar lista longa.** `prefers-reduced-motion`
desliga a flutuação.

## Componentes

### Diário

- **Botão** — uma cor só. Primário: fundo `negroni`, texto `on-accent`,
  `radius-md`, altura 48. Secundário: transparente, texto `ink`, borda `line`.
  Pressionado = escala 0,98 em 160 ms.
- **Card de avaliação** — `surface`, borda `line`, `radius-lg`, padding 12.
  Quatro linhas: drink com a nota dele, lugar com a nota dele, autor, e por
  último as reações de fato (cada emoji com o número) e o balão de comentário
  com o número. Nota sem fundo: estrela de 12 em `ink-muted`, número em `ink`.
  Foto de 96 em `radius-md`, com o mesmo respiro de 12 à esquerda, em cima e
  embaixo.
- **Estrelas** — cheia em `negroni`; **vazia é estrela cheia em `ink` a 20%**,
  nunca contorno nem transparência.
- **Folha inferior** — sobe de baixo, `surface`, `radius-xl` no topo, sem sombra.
- **Notas no detalhe** — as duas notas (o drink, o lugar) são **abas**. A aba
  aberta e a lista de notas dela logo abaixo têm a mesma tinta (`negroni-soft`
  ou `margarita-soft`); a fechada fica em `surface` com borda `line`. Setas do
  teclado trocam de aba.
- **Compartilhar** — WhatsApp e Instagram são as marcas (Simple Icons, CC0, no
  sprite do `index.html`), em botões redondos de 56, lado a lado, ícone em
  `ink`. Cada um com `aria-label` dizendo a ação.
- **Campo** — `surface-2`, `radius-sm`, altura 48, foco com borda `negroni`.
- **Comentários** — sem fundo. Nome em cima, semibold (600); texto embaixo;
  linha `line` separando um comentário do outro, 12 de respiro. O campo de
  escrever comentário é a exceção ao campo padrão: `surface` com borda
  `negroni`.

### Biblioteca

- **Botão primário** — igual ao do Diário.
- **Card de drink** — `surface`, `radius-lg`, borda `line`.
  Miniatura 56 em `radius-sm`; sem foto, bloco `surface-2` com a inicial.
  Nome em `subtitle`; abaixo, **uma linha de metadado**: sabor · destilado ·
  técnica · tempo. Nota do grupo em `negroni` à direita. **Sem nota, não mostrar
  nada** — "sem avaliação" em noventa linhas polui a lista.
- **Chip de filtro** — altura 32, `radius-sm`. Inativo: `surface`, borda `line`,
  texto `ink-muted`. Ativo: fundo `negroni-soft`, texto `ink`. Sem cor por sabor.
  Rola na horizontal, nunca quebra linha. Alvo de toque esticado a 44.
- **Seletor segmentado** — para **complexidade**, que é filtro secundário e tem
  peso menor que sabor: `label`, dentro de uma moldura `surface-2` com `radius-sm`;
  o escolhido fica em `surface` com borda `line`. Ordenar o feed usa o mesmo
  componente, em 44 de altura e texto `small` 700. Alvo esticado a 44.
- **Seletor de ingrediente** — campo que só oferece o que existe; lista de 44 de
  altura com caixa de seleção. Criar ingrediente novo é a **última** linha, com
  rótulo explícito. Precisa **aceitar itens já marcados vindos de fora**.
- **Lista de compras da Geladeira** — card `surface` com borda `line`, uma linha
  por ingrediente: nome em `subtitle`, "Libera N drinks: …" em `small`
  `ink-muted`, botão secundário pequeno "Tenho" à direita. Três à vista; o
  resto atrás de um link. Fica entre o painel e "Você faz agora".
- **Linha da geladeira** — igual ao card de drink, mais indicador à direita.
  Dois grupos: "Você faz agora" e "Falta 1 ingrediente", este último com o que
  falta em `negroni` abaixo do nome. O painel usa `margarita-soft`.
  (Na paleta menta atual: o que falta em `action`, painel em `surface-2`, e o
  selo "Você faz" em `mint` nos cards da lista de Receitas.)
- **Sorteio** — o momento do Aleatório usa `butter`.
- **Selo do grupo** — pílula `caption`, fundo `negroni-soft`, texto `ink`.
- **Medidor de escala** — complexidade, doçura e álcool: traços de 24×4,
  preenchidos em `ink`, vazios em `ink` a 15%, **sempre com rótulo ao lado**.
  Nunca estrela: estrela é da avaliação, e misturar confunde descrição com nota.
- **Estado vazio** — `surface`, `radius-lg`, borda `line`, texto `ink-muted`
  centralizado, **uma** ação. Sem ilustração. O texto diz o que fazer, não
  lamenta: "Marque o que você tem em casa", nunca "Nenhum resultado encontrado".

## Hierarquia na Biblioteca

Nem todo filtro vale o mesmo. **Sabor** é o eixo principal, em chips, no topo.
**Complexidade** é secundário, em seletor segmentado menor, sob rótulo discreto.
Dar o mesmo peso aos dois faz a tela pedir duas decisões quando só uma importa.

## Home

**Decidido em 31/12/2026:** as áreas ficam em **abas fixas no pé da tela**
(Avaliações primeiro, depois Receitas), não em cards na home. A aba aberta tem
o rótulo em `action` e o ícone preenchido em `mint`, para a cor não carregar o
sentido sozinha. A Geladeira entrou como terceira aba em 31/12/2026; o
Aleatório, quando vier, entra como aba nova (até cinco). A home é a tela de Avaliações: ilustração, saudação, "Adicionar
drink" e "Ver os avaliados". A retrospectiva é link discreto no rodapé: é de
uso anual. A ilustração cede altura em tela baixa para os botões caberem sem
rolar acima das abas.

## Regras que não podem ser quebradas

1. **Não destravar o tema claro.** `color-scheme: only light`, as metas de
   color-scheme e theme-color e o override do media query de dark mode estão ali
   de propósito: o navegador interno do Instagram invertia a página para preto e
   destruía o contraste. Por isso o tema Escuro da proposta fica fora do app.
2. **Nunca `prompt()` ou `await` antes de `window.open()`.** Quebra a cadeia de
   gesto do usuário e o navegador bloqueia o popup silenciosamente.
   Compartilhar é `navigator.share()`, depois `wa.me`, depois área de transferência.
3. **Campo de ingrediente nunca aceita texto solto.** Ver skill de domínio.
4. **Estrela vazia não é transparente nem contorno.**
5. **Foto de drink nunca em preto e branco.** A apresentação faz parte do drink.
6. **Não recriar a ilustração da home em SVG.** Já foi tentado duas vezes e
   rejeitado. É a imagem do próprio João, em `img/`.
7. **Sem sombra.** Separação é borda `line` ou troca de superfície.
8. **Testar no celular.** Largura de referência: 390.

## Acessibilidade

- Contraste mínimo 4,5:1 em texto, conferido em cada tinta: `ink-muted` dá 4,8:1
  sobre `sky`, o pior caso. `margarita` é só preenchimento, nunca texto.
- Borda de controle (quadro de foto tracejado) com 3:1 sobre o fundo.
- Alvo de toque mínimo 44×44, conferido em toda a lista e no detalhe a 320, 360
  e 390 px. Em telas de até 375, a estrela do cadastro tem 40 de largura e 44
  de altura.
- Ícones são desenhos do sprite do `index.html` (fechar, voltar, mais,
  estrela, WhatsApp, Instagram), nunca caracteres como ✕, ← ou +.
- Toda tela que carrega dados diz que está carregando, e erro de carga mostra
  um card com "Tentar de novo", nunca só um aviso que some.
- Foco visível em tudo que recebe teclado: anel `negroni` de 2px, offset 2.
- **Cor nunca é o único portador de significado**: chip de sabor tem texto,
  medidor de escala tem rótulo.
