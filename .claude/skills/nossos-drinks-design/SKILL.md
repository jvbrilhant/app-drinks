---
name: nossos-drinks-design
description: Design system do Nossos Drinks. Use sempre que for criar ou alterar qualquer interface do app — tela nova, componente novo, ajuste de estilo, revisão visual. Define os dois registros (Diário e Biblioteca), tokens, componentes e regras que não podem ser quebradas.
---

# Design system — Nossos Drinks

O sistema navegável, com prévias ao vivo de cada componente, está publicado como
artefato na conta do João. Este arquivo é a versão que agentes leem.

## Princípio

**Dois registros, uma identidade.** O app tem duas naturezas:

- **Diário** — avaliações, retrospectiva, Stories. Pessoal, pequeno, lido devagar.
- **Biblioteca** — catálogo, geladeira, aleatório. Consulta, densa, lida rápido.

Os dois **compartilham** paleta, tipografia e raios. O que muda entre eles é
**superfície, elevação e densidade** — nunca cor nem fonte.

Ao criar qualquer tela nova, a primeira pergunta é: isto é Diário ou Biblioteca?

| | Diário | Biblioteca |
|---|---|---|
| Fundo | `base`, `peach`, `mint`, `sky` | `base` com cards `card` |
| Elevação | `shadow-card`, difusa e leve | nenhuma; borda 1px `hairline` |
| Botão primário | `coral-profundo` | `ink` |
| Respiro entre blocos | 24 a 32 | 12 a 16 |
| Fonte dominante | display (Raleway) | texto (DM Sans) |

## Forma: tudo é múltiplo de 4

Espaçamento, raio e altura de linha são sempre múltiplos de 4. **Só o tamanho da
fonte é livre** — forçar 12, 16 e 20 deixaria a escala rígida demais.

Raios, cada degrau com um papel:

```
radius-8    chip de filtro, campo, miniatura
radius-12   botão (substituiu a pílula)
radius-16   card, nos dois registros
radius-24   topo da folha que sobe de baixo
```

**Não existe sombra sólida.** O botão com um pé mais escuro embaixo parecia de
duas cores e foi removido. Ficaram duas difusas:

```
shadow-card   0 4px 16px rgba(42,33,64,0.08)   só no Diário
shadow-folha  0 -8px 32px rgba(42,33,64,0.14)  só na folha inferior
```

Na Biblioteca a separação é **sempre** a borda `hairline`, nunca sombra.

A pílula totalmente arredondada sobrevive em um lugar só: as pílulas de nota do
card de avaliação, que são rótulos curtos e não elementos de estrutura.

## Tokens

### Cor

```
/* fundos */
--base:           #E6E6E6   /* cinza neutro, fundo padrão do app */
--card:           #FFFFFF
--surface:        #FAF8FE   /* campo, estado vazio, miniatura sem foto */
--peach:          #FFE9D9   /* seções pontuais do Diário */
--mint:           #DFF5EC   /* idem */
--sky:            #E4EEFD   /* idem */

/* acentos */
--coral:          #FF4D6D   /* NOTA DO GRUPO, nada mais */
--coral-profundo: #C9304F   /* botão primário do Diário. 5,2:1 */
--tangerine:      #FF9E1F   /* estrelas. Só preenchimento */
--turquoise:      #12BFA0   /* confirmação. Só preenchimento */
--violet:         #6C4BF6   /* autoria, selo do grupo, anel de foco */

/* texto */
--ink:            #2A2140   /* 13,6:1 sobre card */
--soft:           #6D6485   /* 5,6:1 sobre card */
--faint:          #9A93AE   /* 3,0:1 — abaixo do mínimo, ver acessibilidade */

/* estrutura */
--hairline:       #E6E1F2
```

**`coral` é reservado para a nota do grupo.** Não é fundo de botão nem enfeite.
Numa lista de cem cards, coral decorativo vira ruído e a nota deixa de saltar.
O botão primário do Diário usa `coral-profundo`: o coral claro dá 3,2:1 com texto
branco, abaixo do mínimo, e o profundo dá 5,2:1. Na Biblioteca o botão é `ink`.

**Sabor não tem cor.** Havia uma família de seis matizes; foi removida. Seis
cores lado a lado poluíam a lista, e a cor nunca carregava o significado sozinha.
Sabor é texto: no chip e na linha de metadado do card.

### Tipografia

- **Raleway** — display.
- **DM Sans** — texto.

| Uso | Fonte | Tamanho / linha | Peso |
|---|---|---|---|
| Título de tela (Diário) | display | 36 / 40 | 700 |
| Número de nota | display | 28 / 32 | 700 |
| Título de seção (Biblioteca) | display | 21 / 28 | 600 |
| Nome de drink | texto | 17 / 24 | 600 |
| Corpo | texto | 16 / 24 | 400 |
| Metadado | texto | 13 / 16 | 500 |
| Selo | texto | 11 / 16 | 600 |

A Biblioteca é predominantemente DM Sans. Display ali só em título de seção.

### Espaçamento

Escala de 4: `4 8 12 16 20 24 32 40 56`.
Diário: 24 a 32 entre blocos. Biblioteca: 12 a 16 entre itens, 20 a 24 entre seções.

### Movimento

Transições de 160 a 200 ms, `ease-out`. Única exceção: a ilustração da home, com
flutuação lenta de 6 s. **Não animar lista longa.** `prefers-reduced-motion`
desliga a flutuação.

## Componentes

### Diário

- **Botão primário** — `coral-profundo`, texto branco, `radius-12`, altura 48.
  Uma cor só. Pressionado = escurecimento em 160 ms, sem deslocamento.
  Secundário: branco, texto `ink`, borda `hairline`.
- **Card de avaliação** — `card`, `radius-16`, padding 20, `shadow-card`.
  Miniatura 72 em `radius-12`. Nome, autor em `violet`, pílulas de nota.
- **Estrelas** — cheia em `tangerine`; **vazia é estrela cheia em `ink` a 20%**,
  nunca contorno nem transparência.
- **Folha inferior** — sobe de baixo, `radius-24` no topo, `shadow-folha`.
- **Campo** — branco, borda `hairline`, `radius-8`, altura 44, foco violeta.

### Biblioteca

- **Botão primário** — igual ao do Diário, mas fundo `ink`.
- **Card de drink** — `card`, `radius-16`, borda `hairline`, **sem sombra**.
  Miniatura 56 em `radius-8`; sem foto, bloco `surface` com a inicial em display.
  Nome 17/24; abaixo, **uma linha de metadado**: sabor · destilado · técnica ·
  tempo. Nota do grupo em `coral` à direita. **Sem nota, não mostrar nada** —
  "sem avaliação" em noventa linhas polui a lista.
- **Chip de filtro** — altura 32, `radius-8`. Inativo: branco, borda `hairline`,
  texto `soft`. Ativo: preenchido em `ink`, texto branco. Sem cor por sabor.
  Rola na horizontal, nunca quebra linha. Alvo de toque esticado a 44.
- **Seletor segmentado** — para **complexidade**, que é filtro secundário e tem
  peso menor que sabor: 13px, dentro de uma moldura `surface` com `radius-8`.
- **Seletor de ingrediente** — campo que só oferece o que existe; lista de 44 de
  altura com caixa de seleção. Criar ingrediente novo é a **última** linha, com
  rótulo explícito. Precisa **aceitar itens já marcados vindos de fora**.
- **Linha da geladeira** — igual ao card de drink, mais indicador à direita.
  Dois grupos: "Você faz agora" e "Falta 1 ingrediente", este último com o que
  falta em `coral-profundo` abaixo do nome.
- **Selo do grupo** — pílula 11px, fundo em 10% de `violet`, texto `violet`.
- **Medidor de escala** — complexidade, doçura e álcool: traços de 24×4,
  preenchidos em `ink`, vazios em `ink` a 15%, **sempre com rótulo ao lado**.
  Nunca estrela: estrela é da avaliação, e misturar confunde descrição com nota.
- **Estado vazio** — `surface`, `radius-16`, borda `hairline`, texto `soft`
  centralizado, **uma** ação. Sem ilustração. O texto diz o que fazer, não
  lamenta: "Marque o que você tem em casa", nunca "Nenhum resultado encontrado".

## Hierarquia na Biblioteca

Nem todo filtro vale o mesmo. **Sabor** é o eixo principal, em chips, no topo.
**Complexidade** é secundário, em seletor segmentado menor, sob rótulo discreto.
Dar o mesmo peso aos dois faz a tela pedir duas decisões quando só uma importa.

## Home

Passa de três botões a quatro áreas. Ilustração e saudação no topo; abaixo, as
quatro áreas em cards de mesmo peso, avaliações primeiro. A retrospectiva deixa
de ser botão de mesmo nível e vira link discreto no rodapé: é de uso anual.

## Regras que não podem ser quebradas

1. **Não destravar o tema claro.** `color-scheme: only light`, as metas de
   color-scheme e theme-color e o override do media query de dark mode estão ali
   de propósito: o navegador interno do Instagram invertia a página para preto e
   destruía o contraste. Por isso o sistema tem um tema só.
2. **Nunca `prompt()` ou `await` antes de `window.open()`.** Quebra a cadeia de
   gesto do usuário e o navegador bloqueia o popup silenciosamente.
   Compartilhar é `navigator.share()`, depois `wa.me`, depois área de transferência.
3. **Campo de ingrediente nunca aceita texto solto.** Ver skill de domínio.
4. **Estrela vazia não é transparente nem contorno.**
5. **Foto de drink nunca em preto e branco.** A apresentação faz parte do drink.
6. **Não recriar a ilustração da home em SVG.** Já foi tentado duas vezes e
   rejeitado. É o PNG do próprio João, em WebP base64.
7. **Testar no celular.** Largura de referência: 380.

## Acessibilidade

- Contraste mínimo 4,5:1 em texto, com duas exceções herdadas e anotadas:
  `faint` (3,0:1), restrito a texto de 24px ou mais e nunca a informação
  essencial; `tangerine` e `turquoise`, que são cores de preenchimento e nunca
  de texto.
- Alvo de toque mínimo 44×44.
- Foco visível em tudo que recebe teclado: anel `violet` de 2px, offset 2.
- **Cor nunca é o único portador de significado**: chip de sabor tem texto,
  medidor de escala tem rótulo.

