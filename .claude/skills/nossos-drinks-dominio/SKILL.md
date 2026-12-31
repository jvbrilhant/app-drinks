---
name: nossos-drinks-dominio
description: Regras de domínio do Nossos Drinks — modelo do catálogo, escalas de classificação, vocabulário de ingredientes, permissões e regras de tradução para português brasileiro. Use ao mexer no catálogo, na geladeira, no sorteio, na importação de dados ou em qualquer texto do app.
---

# Domínio — Nossos Drinks

## O que é

Portal de drinks para um grupo fechado de amigos, com quatro áreas:
avaliações, catálogo, geladeira e aleatório.

**A peça que amarra tudo:** o nome do drink não é texto livre, aponta para o
catálogo. Com isso cada drink acumula a nota do grupo, a geladeira prioriza o
que o grupo aprovou, e o sorteio pode excluir o que já foi provado.

---

## Pessoas e permissões

- **Fundadores:** Brilhante (João), LG e Rene.
  Entram com um **PIN de 4 dígitos**, o mesmo para os três. O valor não fica
  neste repositório, que é público: pergunte ao João ao implementar.
- **Convidados:** até 10–15 no total. Entram só tocando no nome, sem PIN.
- Só fundador **convida** e só fundador **arquiva** drink.
- Convidado faz todo o resto, **inclusive adicionar drink ao catálogo, sem
  aprovação**.

A lista de pessoas mora no Supabase, não no código.

O PIN vai ficar legível no código publicado. João está ciente e aceita.

---

## Modelo do drink

| Campo | Regra |
|---|---|
| nome | obrigatório |
| ingredientes | lista controlada, com quantidade em ml |
| preparo | **obrigatório** em drink criado no app |
| sabor | **principal obrigatório + secundário opcional**, dentre: cítrico, amargo, doce, herbal, frutado, cremoso. O filtro acha o drink pelos dois |
| complexidade | fácil, média, difícil — **só técnica** |
| doçura | seco, equilibrado, doce |
| álcool | sem álcool, leve, médio, forte — **calculado** a partir dos ingredientes, com ajuste manual |
| destilado base | gin, vodka, rum, whisky, tequila, cachaça, outro, nenhum |
| técnica | batido, mexido, montado no copo, macerado — **uma ou mais** (Mojito: macerado + montado; Ramos: batido + montado) |
| tempo de preparo | minutos |
| foto | opcional |
| origem | importado ou criado no app |
| autor e data | só se criado no app |
| variação de | vínculo opcional a outro drink |
| categoria IBA | The Unforgettables, Contemporary Classics, New Era Drinks |

**Classificação é obrigatória.** Drink sem sabor, complexidade, doçura e álcool
some de todos os filtros, o que equivale a não existir.

**Complexidade é só técnica.** Dificuldade de achar ingrediente foi descartada
de propósito: as pessoas moram em países diferentes, então isso é propriedade
da pessoa, não do drink. Quem resolve esse eixo é a geladeira.

### Critérios de classificação

Aprovados por João em 16/11/2026. Classificar sempre por estes critérios, não
por impressão; os exemplos são a régua.

**Complexidade — só técnica**

| Nível | Critério | Exemplos |
|---|---|---|
| fácil | Montado no copo ou mexido no próprio copo. Sem coar, sem medida fina. | Cuba Libre, Americano, Negroni |
| média | Coqueteleira ou mixing glass, medidas precisas, coar. | Daiquiri, Margarita, Manhattan, Martini |
| difícil | Uma técnica a mais: clara de ovo com dry shake, camadas, rinse, fogo, xarope ou infusão caseiros. | Ramos Gin Fizz, Sazerac, B-52, Whiskey Sour com clara |

**Doçura — como chega à boca, não quanto açúcar leva**

| Nível | Critério | Exemplos |
|---|---|---|
| seco | Sem açúcar perceptível; dominam destilado, amargor ou acidez. | Dry Martini, Americano |
| equilibrado | O açúcar existe para compensar ácido ou amargo. | Daiquiri, Margarita, Negroni, Old Fashioned |
| doce | O açúcar sobressai. | Piña Colada, Grasshopper, Espresso Martini |

**Álcool — teor aproximado no copo, já diluído**

| Nível | Faixa | Exemplos |
|---|---|---|
| sem álcool | 0% | — |
| leve | até ~10%: longos, completados com refrigerante, espumante ou suco | Mojito, Aperol Spritz, Cuba Libre |
| médio | ~10–20%: sours batidos | Daiquiri, Margarita, Whiskey Sour |
| forte | acima de ~20%: só destilado e vermute, mexidos | Martini, Manhattan, Old Fashioned |

O álcool é **calculado**: cada ingrediente guarda seu teor alcoólico; o app soma
o álcool da receita, aplica a diluição típica da técnica e escolhe a faixa.
Quem discordar corrige à mão, e a correção prevalece sobre o cálculo.
O cálculo está em `catalogo/alcool.py`. No lote 1 os cortes que fizeram todos
os exemplos acima caírem na faixa certa foram **11% e 22%** — proposta ainda
em revisão pelo João (decisões do lote 1).

---

## Ingredientes: onde a funcionalidade morre se for mal feita

O campo de ingrediente **nunca aceita texto solto**. Busca na lista existente e
só oferece o que está lá.

Criar ingrediente novo é possível, mas é **gesto deliberado**: última linha da
lista, rótulo explícito, nunca o caminho padrão.

Cada ingrediente tem **apelidos**, para que "limão", "suco de limão" e "lime"
apontem para o mesmo registro. Sem isso a geladeira não acha nada, e em duas
semanas o acervo tem cinco limões diferentes.

---

## Cadastro, edição e exclusão

- O cadastro **começa pela busca**: digita o nome, o app mostra o que já existe
  e pergunta se é um desses antes de abrir o formulário.
- Variação não é duplicata. Negroni com mezcal é variação de Negroni, com
  vínculo. A ficha do Negroni mostra "2 variações feitas pelo grupo".
- **Edição aberta a todos**, inclusive dos importados — a tradução vai errar e
  quem souber corrigir deve poder. Registrar quem alterou por último.
- **Não existe excluir.** Existe arquivar: sai da lista e do sorteio, mantém o
  histórico, restrito a fundador. Drink já avaliado não pode sumir, senão as
  avaliações ficam órfãs.
- Drink criado pelo grupo ganha selo com quem criou e quando.

---

## Geladeira

Ordem: **seleção manual primeiro, foto depois.**

A tela de marcar mostra **todos os ingredientes da lista**, não só os usados
pelas receitas: a pessoa marca o que tem, e a receita que chegar depois já
conta. Fruta e suco são o mesmo ingrediente.

Duas listas, não uma:
- "Você faz agora"
- "Falta 1 ingrediente" ← é a parte mais viciante

**Armário da pessoa:** o que cada um costuma ter fica guardado por pessoa. Aí o
catálogo pode marcar "você faz hoje" sem a pessoa entrar na geladeira. O mesmo
drink aparece disponível para um e indisponível para outro — é a resposta certa.

**Foto — porta aberta, não implementar agora.** Exige modelo de visão, que exige
chave de API, que não pode ficar no arquivo publicado: obriga uma Edge Function
no Supabase. É a única infraestrutura nova do projeto inteiro.

Custo de desenho, não de código: a tela de selecionar ingredientes precisa
**nascer aceitando uma lista pré-marcada vinda de fora**, em vez de só caixas
vazias. Nascendo assim, a foto depois é encaixe; sem isso, é retrabalho.

Quando existir, a foto **não decide nada**, só pré-marca. A pessoa confirma ou
corrige antes de ver qualquer sugestão. Foto de geladeira erra muito.

---

## Aleatório

A pessoa pode restringir por ingrediente e sabor, mas o resultado é sorteado.
Não repetir o que já saiu. Depois do sorteio, o botão seguinte é "avaliar esse
drink", caindo no fluxo que já existe.

---

## Fontes de dados

### Usar

**IBA — espinha dorsal.** 102 clássicos em três categorias, dado estruturado e
livre. Repositório preferido: `github.com/ahcombs/iba-cocktails`, usando a
**versão da Wikipédia**, cujas receitas são mais fáceis de seguir. Alternativa:
`github.com/teijo/iba-cocktails`, mais antigo, 77 drinks.

**TheCocktailDB — complemento.** Entra só para imagem (200/350/500 px, com
licença), categoria, tipo de copo e marcação de alcoólico. Cruzar pelo nome.
O que não casar fica sem foto; a foto chega quando alguém avaliar.

Chave de teste `1`, **não precisa pagar**: a limitação de 100 itens vale para
listagem e filtro, mas a busca por primeira letra é gratuita e devolve o drink
completo. O recurso pago é o filtro por vários ingredientes, que não será usado
— a geladeira roda sobre o Supabase.

**Começar só com os 102 da IBA.** Fora dos clássicos a qualidade cai muito.
Acervo menor e confiável, crescendo com o uso, é melhor que acervo inchado.

**Atualização de 31/12/2026:** o João pediu clássicos *e* drinks brasileiros
já no app. O lote 2 trouxe 49 da IBA e 11 brasileiros e populares (Batida,
Leite de onça, Macunaíma, Jorge Amado…). Para os de fora da IBA: escolher a
versão de bar mais citada, em dose individual, guardar a fonte na ficha e
reescrever o preparo. Sabor pode ficar em branco quando nenhuma das seis
opções serve.

O lote 3 (31/12/2026) trouxe 34 brasileiros de fontes caseiras e de rede
social (Reddit, Instagram, TikTok, Facebook, X, sites de receita), a pedido do
João. Mesma regra: ingrediente e medida são informação funcional; o texto é
nosso. Receita de jarra vira dose de um copo, e a medida de jarra vai para as
observações. Fruta que é decoração ou "a que tiver" entra como opcional, senão
a geladeira nunca libera o drink.

### Não usar

**Difford's Guide e Liquor.com: autorização pedida e negada.** Não raspar, não
importar, não usar texto. Servem só como consulta durante a classificação —
olhar para decidir sabor e doçura é pesquisa, não cópia.

Lista de ingredientes com quantidades é informação funcional e não é protegida.
O protegido é o texto em volta: descrição, história, notas de degustação, modo
de preparo redigido.

Datasets do Kaggle: em geral reupload da TheCocktailDB ou raspagem da Difford's,
sem procedência. Evitar.

---

## Tradução: localizada, não literal

Todo o app é em **português brasileiro**.

- **Reescrever o preparo, não traduzir palavra a palavra.** Receita traduzida ao
  pé da letra fica travada, e o preparo é o campo que define se o app serve para
  fazer o drink em casa.
- Vocabulário de bar brasileiro: dose, medida, bater na coqueteleira, mexer no
  mixing glass, completar com, raspa de limão, açúcar demerara.
- **Nome de clássico não se traduz.** Old Fashioned é Old Fashioned, não "Moda
  Antiga". Traduzir nome de clássico é pior que deixar em inglês.
- Ingrediente vai para o nome brasileiro usual, com o original como apelido:
  *simple syrup* → xarope simples; *lime* → limão; ***lemon* → limão siciliano**.
  Essa distinção importa e é o erro mais comum de tradução automática — trocar
  os dois estraga a receita.
- Medidas em ml. A IBA já usa ml.

**Revisão obrigatória por João**, que foi bartender. Processar em lotes e parar
nos **primeiros 20 para ele revisar antes de soltar o resto** — as correções
dele viram o critério do restante.

---

## Exportação

Com catálogo editável, o acervo deixa de ser reimportável: se o Supabase sumir,
some junto com as avaliações. Botão de exportar tudo não é capricho.

