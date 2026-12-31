# Revisão de interface — 31/12/2026

Pedido do João: substituições na Geladeira, hierarquia de todos os textos,
revisão de UX/UI, polimento, teste de pior caso e comparação com o mercado.
O app foi visto renderizado, a 390 (iPhone 13), a 375/320 (iPhone SE) e a
1280 px de largura, com o banco falso do harness de testes; nada foi gravado no
Supabase real.

Legenda: ✅ feito neste pacote · ⏳ esperando decisão do João.

---

## 1. Substituições na Geladeira ✅

Quando a pessoa tem um ingrediente equivalente, o drink entra na lista com um
texto simples no card e um selo:

- Card: "Limão no lugar de limão siciliano" (várias trocas separadas por ";").
- Selo: "Com substituição" na Geladeira; "Você faz com substituição" na lista
  de Receitas.
- O que vale por quê está em `TROCAS` (`js/geladeira.js`): limão ↔ limão
  siciliano, whiskies americanos e escoceses entre si, rum branco ↔
  envelhecido/escuro, tequila ↔ mezcal, ginger beer ↔ ginger ale, groselha ↔
  granadina, Peychaud's ↔ Angostura, licores de frutas vermelhas entre si,
  agave → mel ou açúcar, Lillet → vermute seco, vinho branco → espumante,
  creme de leite → leite.
- Fica de fora de propósito: rum por cachaça (a Caipiríssima virava
  "cachaça no lugar de rum", que é outro drink).
- Na lista, os drinks com receita exata vêm antes dos com substituição.

---

## 2. Hierarquia dos textos

### Como estava

Foram medidos todos os textos visíveis de 17 telas: eram **54 combinações
diferentes** de tamanho, peso, largura e caixa. Problemas que apareciam:

- o mesmo papel com estilos diferentes: metadado do card em 14/400/100% e dica
  em 14/500/90%; seletor de complexidade em 85% e 0,06em, e os outros rótulos
  em 75% e 0,12em; links de texto em 14 e em 16;
- iniciais sem foto em 32/700/90% no feed e 24/900/120% nas receitas;
- "Anotado" em 24/700/90%, fora do padrão dos outros títulos de folha;
- campos e botões do rodapé sem herdar a fonte (400/100%).

### Como ficou (escala aplicada, também na skill de design)

| Estilo | Onde | Tamanho / linha | Peso · largura |
|---|---|---|---|
| display | "NOSSOS DRINKS" na tela inicial | 36–48 / 1 | 900 · 150%, caixa alta |
| score | nota grande (detalhe, retrospectiva) | 32 / 36 | 900 · 130% |
| title | título de folha | 24 / 28 | 800 · 115% |
| title-bar | título de tela (entre os dois botões) | 22 / 28 | 800 · 100% |
| subtitle | nome do drink e do lugar | 18 / 24 | 800 · 110% |
| body | corpo, campo, link de texto | 16 / 24 | 500 · 90% (link 700 · 100%) |
| small | metadado, dica, comentário | 14 / 20 | 500 · 90% |
| caption | crédito, rodapé | 12 / 16 | 500 · 90% |
| label | rótulo de campo e seção, abas, segmentado | 12 / 16 | 700 · 75%, caixa alta, 0,12em |
| button | botão | 16 / 24 (pequeno 14 / 20) | 800 · 100%, caixa alta |
| selo | pílula | 12 / 16 | 700 · 90% |

Depois da mudança, a mesma medição dá **33 combinações**, e quase todas as
que sobram são variações legítimas de número (nota em 14, 16, 18, 24 e 32).

### Cada texto precisa estar lá?

| Tela | Texto | Veredito |
|---|---|---|
| Início | "Oi, LG" | Fica: confirma quem está usando. |
| Início | "Cada copo que a gente toma vira nota, foto e história. Adicione o seu." | Fica por ora; é a única frase que diz para que serve o app. ⏳ Pode sumir depois da primeira avaliação da pessoa. |
| Início | Rodapé "Retrospectiva do ano · Não é você? Trocar de pessoa" | ⏳ Duas coisas sem relação em letra 12. Recomendo levar a Retrospectiva para o topo de "Os avaliados" e deixar só "Trocar de pessoa" no rodapé. |
| Cadastro | Título "O que você bebeu?" | ✅ Virou "Qual drink?" (quebrava em duas linhas); o campo virou "Nome do drink", em par com "Nome do lugar". |
| Cadastro | "Digite e espere um instante — eu procuro o endereço." | Fica: explica uma espera que, sem aviso, parece defeito. |
| Stories | "Toque num modelo para compartilhar a imagem." | ⏳ Pode sair: os modelos já parecem tocáveis. |
| Feed | "ORDENAR POR" | Fica (rótulo do grupo para leitor de tela e para quem chega pela primeira vez). |
| Feed | "abrir" ao lado do lugar | ⏳ Vago. Recomendo "mapa". |
| Feed | Botão "ATUALIZAR" | ✅ Virou ícone: era um botão cheio competindo com o título. |
| Detalhe | Título com o nome do drink + acordeão com o mesmo nome | ✅ O nome fica só no título; embaixo, "Lugar · por Pessoa". Os acordeões viraram "Drink" e "Lugar" e mostram a nota fechados. |
| Detalhe | Linha "QUEM AVALIOU" | ✅ Saiu: foi para a linha sob o título. |
| Detalhe | "Link: abrir" | ⏳ Recomendo "Ver no mapa". |
| Retrospectiva | "O WhatsApp abre com o texto já escrito — você confere e toca em enviar. As fotos não vão no texto; elas ficam no PDF." | ⏳ Longo para o que diz. Recomendo: "As fotos só vão no PDF." |
| Receitas | "85 RECEITAS", "COMPLEXIDADE" | Ficam. |
| Nova receita | "Toque em 'Adicionar ingrediente' e escolha da lista." | ⏳ Repete o botão logo abaixo. Pode sair. |
| Geladeira | "Água já conta. Marcando açúcar, o xarope simples também conta." | Fica: é a única pista das regras. |
| Geladeira | Título "O que tem em casa?" | ✅ Virou "O que você tem?" (quebrava em duas linhas a 390). |

---

## 3. Revisão de UX/UI (skill ui-review)

**O que já funciona:** uma cor de ação só; abas com ícone que muda de forma,
não só de cor; a Geladeira responde na hora e explica o que falta; os cards
seguram bem nomes longos (cortam com reticências e mostram o nome inteiro no
detalhe); 1.000 avaliações renderizam em 42 ms.

### Precisa corrigir
1. ✅ **Alvos de toque abaixo de 44.** "abrir" (41×38), "fonte" (29×13), crédito
   da foto (54×13), rodapé da tela inicial (41 de altura), seletores
   segmentados (36 e 40).
2. ✅ **Campos de busca sem contorno visível.** Borda `line` sobre branco tem
   1,5:1 (o mínimo para contorno de campo é 3:1). Novo token
   `--line-strong` (3,7:1).
3. ✅ **Nome de lugar sem espaço empurrava a tela para o lado** (parte 5, nº 1).

### Deveria corrigir
4. ✅ Dois desenhos diferentes para o mesmo controle (ordenar o feed × complexidade).
5. ✅ "Atualizar" cheio no feed disputava com o título e com o +.
6. ✅ Detalhe repetia o nome e escondia a nota atrás do acordeão.
7. ✅ Metadado com caixa misturada: "Cremoso · Cognac" × "Cítrico · gin".
8. ✅ 54 estilos de texto (parte 2).
9. ✅ Títulos de folha quebrando em duas linhas no celular.
10. ✅ Iniciais sem foto com peso e largura diferentes entre feed e receitas.
11. ⏳ Links "abrir" sem dizer para onde vão.
12. ⏳ Retrospectiva só se acha no rodapé, em letra 12.

### Seria bom
13. ✅ Títulos muito longos (nome de drink com 50+ letras) ocupam 4 a 6 linhas
    no topo da folha. Ver parte 5, decisões.
14. ⏳ Textos de apoio que repetem o que a tela já mostra (parte 2).

Conferido e descartado: o + (FAB) não cobre o último card no fim da lista; a
lista tem folga suficiente embaixo.

---

## 4. Polimento (skill ui-polish) ✅

Tudo o que está marcado ✅ nas partes 2 e 3, conferido em captura de tela a
390, 375 e 320 px, sem erro no console. Os testes automáticos antigos
(cadastro, offline, comentários, receitas, Geladeira) continuam passando. No
iPhone SE a tela inicial agora cabe sem rolar (rolava 6 px).

---

## 5. Pior caso (skill break-ui) ✅

Dados usados (todos plausíveis): lugar com nome longo ("Bar Brahma — esquina
da Ipiranga com a São João"), perfil do Instagram como nome de lugar
("@barzinhodoze_oficial_lisboa"), drink de uma letra ("X"), drink começando
com emoji ("🍹 Mai Tai da casa"), drink sem lugar, foto corrompida, nota com
três parágrafos, link do Instagram nos comentários e nas notas, 12
comentários, todas as reações, nota 0 em tudo, meias-notas, receita do grupo
com 10 ingredientes e um ingrediente apagado, Geladeira com os 85
ingredientes, e também zero, um e mil itens.

**Corrigidos os dez em 31/12/2026, a pedido do João**, e conferidos de novo
com os mesmos dados a 390, 320 e 1280 px: nenhuma caixa passa da tela e o
console fica sem erro. A decisão do título longo seguiu a recomendação (20 px
acima de 30 letras). O limite no banco (nº 9) ainda não existe: só os campos
do app limitam.

| # | Gravidade | Onde | Valor | O que acontece | Correção |
|---|---|---|---|---|---|
| 1 | Quebrado | nome do lugar no grupo do feed | `@barzinhodoze_oficial_lisboa` | A 320 px a página fica com 385 de largura e rola para o lado; a 390 o nome passa por baixo do contador | `.venue-title h3{min-width:0;overflow-wrap:anywhere}` (`css/app.css`, regra `.venue-title h3`) |
| 2 | Quebrado | nota da avaliação | link do Instagram sem espaço | O texto sai da caixa e da folha (508 px numa caixa de 326) | `overflow-wrap:anywhere` em `.quote` |
| 3 | Feio | comentário | "kkkkkkkk…" (36 letras) | A linha empurra o "Apagar" 12 px para fora | `overflow-wrap:anywhere` em `.cm .tx` |
| 4 | Feio | inicial sem foto | "🍹 Mai Tai da casa" | Aparece "�" no lugar da inicial | `initialOf()` em `js/app.js`: pegar a primeira letra (`\p{L}`), não o primeiro código |
| 5 | Feio | foto do drink | imagem corrompida | Ícone de imagem quebrada no card | `onerror` na `<img>` do card trocando pela inicial (`renderFeed`, `js/app.js`) |
| 6 | Dado errado | drink sem lugar | lugar vazio | O card mostra "★ 0" de nota do lugar, e a retrospectiva escreve "Espresso Martini ·" com o ponto sobrando | Esconder a nota do lugar sem lugar; filtrar vazios no `join` da retrospectiva |
| 7 | Feio | retrospectiva | 1 lugar, 1 drink | "1 LUGARES", "1 DRINKS" (também no texto do WhatsApp e no PDF) | Singular quando for 1 |
| 8 | Feio | ficha da receita | ingrediente apagado do catálogo | Mostra o código cru "ingrediente-apagado" | Mostrar o código legível ("Ingrediente apagado") ou "ingrediente removido" |
| 9 | Frágil | todos os campos de texto | — | Nenhum campo tem limite de tamanho (nome, lugar, notas, comentário, receita) | `maxlength` nos campos (sugestão: nomes 80, notas 1.000, comentário 500) e o mesmo limite no banco |
| 10 | Feio | retrospectiva vazia | nenhuma avaliação no ano | "Mandar resumo no WhatsApp" e "Baixar PDF" continuam ativos, mandando "0 lugares, 0 drinks" | Esconder os dois botões quando não houver nada |

### Decisões para o João
- **Nome de drink muito longo no título da folha** (4 a 6 linhas): deixar
  quebrar (hoje) ou reduzir o título para 20 px acima de ~30 letras.
  Recomendo reduzir: o nome é o que identifica, então não deve cortar.
- **Nome cortado no card** ("Caipirinha de …"): hoje corta e mostra inteiro
  no detalhe. Recomendo manter.

### O que aguentou
Nomes longos nos cards (cortam certo), 85 ingredientes no painel da Geladeira
("… e mais 77"), mil avaliações (42 ms, sem travar), lista vazia (estado vazio
com uma ação), nota 0 e meias-notas, 12 comentários, todas as reações,
receita com 10 ingredientes (quantidades e "opcional" alinhados), desktop a
1280 px, Geladeira com só um ingrediente (explica o que falta e oferece marcar
mais).

---

## 6. Mercado (skill ui-compare) ⏳

**Limite desta comparação:** o UXKIN não conectou (proxy recusou) e o Mobbin
pede plano pago; nenhuma tela foi aberta. O que segue vem das páginas das lojas
de apps e da descrição dos próprios desenvolvedores, não de uso real.

| Produto | Ingredientes em casa | Falta 1 | O que comprar | Substituição | Favoritos / quero provar | Avaliar e seguir amigos |
|---|---|---|---|---|---|---|
| **Nossos Drinks** | sim | sim | 1 dica ("Com X, você faz mais N") | sim, com texto | não | sim, no grupo, com nota do drink **e** do lugar |
| Mixel | sim | — | lista de compras e "o que libera mais receitas" | — | sim | — |
| Tipsy | sim | sim | quantos drinks cada compra libera | — | — | registro de drinks |
| Jigger | sim | "Missing 1" | lista de compras a partir do que falta | — | — | — |
| Pocket Barman | sim | falta 1 ou 2 | lista de compras por categoria, em um toque | — | — | — |
| Vector Bar | sim | "Almost Ready" | "What to Buy Next" | — | — | — |
| Alchemy, BarBack | sim | — | — | sim | — | — |
| Untappd (cerveja) | — | — | — | — | listas | check-in com nota, foto e notas; feed de amigos com brinde e comentário |
| Vivino (vinho) | — | — | — | — | wishlist | nota e feed de amigos |
| Distiller (destilados) | — | — | — | — | wishlist e listas | resenhas e feed de quem você segue |

**O que quase todos fazem:** depois de mostrar o que falta, os apps de
coquetel transformam isso numa **lista de compras** que diz quantos drinks
cada garrafa libera. Os apps de avaliação têm uma **lista de "quero provar"**.

**Onde o Nossos Drinks é diferente, e isso ajuda:** avalia o drink e o lugar
juntos (nenhum dos apps de bebida avalia o bar), é fechado para o grupo, tem
os clássicos brasileiros e diz em texto qual substituição está fazendo, coisa
que os outros só prometem.

**O que mudar, mais importante primeiro:**
1. ✅ **Lista de compras na Geladeira** (feita em 31/12/2026: bloco "Para comprar", com "Tenho" e "Mandar a lista"): em vez de uma dica só, as três garrafas
   que mais liberam drinks ("Rum branco · +3", "Vodka · +2"…), com um toque
   para marcar quando comprar. É o padrão de quase todos e o próximo passo
   natural do "Falta 1".
2. **"Quero provar"** na ficha da receita e na avaliação de um amigo: uma
   lista por pessoa, que pode virar sugestão na Geladeira ("dá para fazer um
   que você quer provar").
3. ✅ **Filtro "Você faz"** na lista de Receitas (feito em 31/12/2026): chip
   antes dos sabores, só aparece com algo marcado na Geladeira, combina com
   sabor e complexidade, e inclui os que saem com substituição. Sem nenhum
   resultado, leva para a Geladeira.
4. **Falta 2** como terceira seção recolhida da Geladeira (Pocket Barman faz
   1 ou 2), útil para quem tem pouca coisa em casa.
5. Mais adiante: sugestão a partir das notas do grupo ("vocês gostam de
   amargo: provem o Boulevardier"), que Untappd e Vivino usam.

Fontes: [Mixel](https://apps.apple.com/US/app/id1280464759) ·
[Tipsy](https://apps.apple.com/ca/app/id6584513153) ·
[Jigger](https://apps.apple.com/app/id6759573682) ·
[Pocket Barman](https://apps.apple.com/app/id6751594151) ·
[Vector Bar](https://apps.apple.com/us/app/id6443992705) ·
[Alchemy Cocktails](https://apps.apple.com/app/id6758226121) ·
[BarBack](https://play.google.com/store/apps/details?id=jlink.barback) ·
[coctl](https://apps.apple.com/app/id6797241933) ·
[Untappd](https://apps.apple.com/us/app/-/id449141888) ·
[Vivino](https://vivino.com/app) ·
[Distiller](https://apps.apple.com/app/id784925833)
