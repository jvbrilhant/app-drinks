# Nossos Drinks — handoff para o Claude Code

Documento de transferência. Leia isto primeiro, depois as duas skills em
`.claude/skills/`.
Última atualização: dezembro de 2026.

---

## 0. Estado atual (dezembro de 2026)

O projeto foi **reconstruído neste repositório** (`jvbrilhant/app-drinks`) a
partir do que estava publicado em `jvbrilhant/nossos-drinks` e do histórico da
conversa de 16/11/2026, depois que a pasta original no Mac se perdeu.

**Feito:**
- Supabase criado e ligado (tabela `entries`, RLS com as três políticas).
- Publicado no GitHub Pages: https://jvbrilhant.github.io/app-drinks/
  (branch `main` deste repositório, pasta raiz), ligado em 10/12/2026.
  O endereço antigo, https://jvbrilhant.github.io/nossos-drinks/, redireciona
  para o novo desde 20/12/2026 (mantém `?` e `#` do link).
- Design system de 03/12/2026 aplicado ao app (10/12/2026): DM Sans só,
  `negroni` como única cor de ação, sem sombra, raios 8/12/16/24. Só o tema
  Claro; o Escuro da proposta fica fora pela regra 1 da skill de design.
- Stories com escolha de modelo: "Postar no Instagram" → escolher entre
  Comanda (padrão), Elegante, Animado e Tipográfico → compartilhamento nativo.
  Sem "nossos drinks" nas imagens.
- Quadro de foto tracejado no cadastro; emojis decorativos trocados pela
  ilustração do João.
- Escalas de classificação definidas (seção 8 e skill de domínio).
- `index.html` dividido em HTML, CSS, JS e imagem (seção 3). Conferido: o app
  renderiza idêntico, pixel a pixel, à versão de arquivo único.
- Catálogo, lote 1: 20 drinks da IBA em `catalogo/`, com página de revisão.
  Lote 2: mais 65 (ver abaixo).
- Teste de usabilidade (20/12/2026), quatro correções:
  - "Salvar drink" trava enquanto grava ("Salvando…"): toque duplo não duplica mais.
  - Fechar o cadastro preenchido (X, Cancelar ou voltar) pergunta antes de descartar.
  - O voltar do celular fecha a janela ou tela de cima em vez de sair do app
    (cada tela e janela entra no histórico; ver "voltar do celular" em `js/app.js`).
  - Nota 0 continua aparecendo como 0 e entrando nas médias (decisão do João,
    20/12/2026). Notas na tela com vírgula: 3,5.
- Segunda rodada (20/12/2026):
  - **Meia estrela.** Tocar de novo na estrela que já é a nota alterna entre
    cheia e meia: 4 → 3,5 → 4. Notas vão de 0 a 5, de meia em meia.
  - Botões do cadastro presos ao pé da tela: "Salvar drink" aparece sem rolar.
  - Comentários: Enter envia, cada um mostra quando foi feito ("hoje, 21:30"),
    o autor pode apagar o seu (dois toques). Abaixo das reações, quem reagiu.
  - Stories: foto do drink; sem ela, a foto do lugar enviada pela pessoa (a do
    Google não entra, as regras dele não deixam). Os quatro modelos mostram o
    nome do bar.
  Ficaram para depois: notas fechadas no detalhe, datas no feed, PDF com as
  cores antigas, aviso técnico quando as bibliotecas não carregam, rótulos das
  estrelas encostando nelas em telas de 320 px.

- **Duas áreas, Avaliações e Receitas** (31/12/2026, pedido do João):
  - Abas fixas no pé da tela (escolha do João, em vez dos cards na home).
    Avaliações é a home de antes; a retrospectiva virou link no rodapé dela.
  - Receitas (`js/receitas.js`): lista com busca por drink ou ingrediente
    (apelidos incluídos), chips de sabor e seletor de complexidade; ficha com
    ingredientes, preparo, copo, guarnição, medidores de complexidade, doçura e
    álcool, e as notas que o grupo já deu para aquele drink (pelo nome).
    "Avaliar este drink" abre o cadastro de avaliação com o nome preenchido.
  - Começa com as 20 do lote 1 (escolha do João: já, sem esperar a revisão).
  - Criar e editar já nesta versão: o cadastro começa pela busca ("É um
    destes?"); ingrediente só da lista, criar novo é a última linha; sabor
    principal, complexidade, doçura, técnica e destilado obrigatórios; álcool
    calculado no app com a mesma regra do `catalogo/alcool.py` (conferido nos
    20), com ajuste à mão. Variação de outro drink, observações e foto
    opcionais. Selo "Do grupo", quem criou e quem editou por último.
  - Não existe excluir: fundador arquiva (dois toques); arquivadas ficam num
    link no fim da lista. Botão "Exportar todas as receitas" (JSON).
  - Banco: tabela nova `catalogo` (SQL em `docs/catalogo.sql`). Sem ela, a
    lista funciona com as 20 do arquivo e salvar avisa que falta a tabela.
  - O `boot()` agora roda no `DOMContentLoaded`, depois de todos os scripts.

- **Lote 2: mais 65 receitas** (31/12/2026, pedido do João: "pelo menos uns
  50", principalmente clássicos e brasileiros). Total no app: 85.
  - 49 clássicos da IBA, do `ahcombs/iba-cocktails` (versão do site da IBA,
    licença MIT). Ficaram de fora o Zombie (pede um xarope caseiro de toranja e
    canela) e Yellow Bird, Golden Dream e Barracuda (saíram da lista da IBA).
  - 5 variações, ligadas ao drink de origem: White Russian e Kir Royal
    (registradas pela IBA), Negroni Sbagliato, Caipiroska e Caipiríssima.
  - 11 brasileiros e populares, com a fonte de cada um na ficha: Batida de
    coco, Batida de maracujá, Leite de onça, Bombeirinho, Caju Amigo,
    Macunaíma, Meia de seda, Jorge Amado, Quentão, Gin tônica e Hi-Fi. Não
    existe medida oficial para a maioria: escolhi a versão de bar mais citada,
    em dose individual. Nenhum texto copiado; preparo reescrito.
  - Sabor ficou em branco onde nenhuma das seis opções serve (Bloody Mary,
    Champagne Cocktail, Dark 'n' Stormy, Horse's Neck), como o João autorizou.
    Esses só somem do filtro de sabor; editar a receita pede o sabor.
  - 52 ingredientes novos na lista controlada. Teor da cachaça Gabriela (30%)
    é estimativa: o rótulo não apareceu em nenhuma fonte.
  - Ainda sem revisão do João; a classificação seguiu os critérios da skill.
  - Gerado por script; os dados ficam em `catalogo/drinks-lote-02.json`, e o
    app lê a lista `LOTES` em `js/receitas.js`.

- **Geladeira, terceira aba** (31/12/2026, pedido do João: "escolher os
  ingredientes que eu tenho e ele me dá a lista de drinks"). `js/geladeira.js`.
  - A pessoa marca o que tem (só ingredientes que aparecem em alguma receita,
    agrupados por tipo, com busca por apelido). A tela mostra "Você faz agora"
    e "Falta 1 ingrediente", com o que falta em destaque no card, e a dica de
    qual ingrediente comprado libera mais drinks.
  - Regras do que conta: água sempre; açúcar vale pelo xarope simples;
    ingrediente opcional não conta; alternativa (bourbon ou rye) basta uma.
  - É o armário de cada pessoa: fica no aparelho e, com a tabela `catalogo`
    criada, também no banco (linha `armario:<pessoa>`), para valer em outro
    aparelho. Sem a tabela, funciona só no aparelho, sem aviso.
  - A lista de Receitas marca "Você faz" nos drinks que a pessoa já consegue
    fazer.
  - A folha de marcar aceita lista pré-marcada vinda de fora
    (`openCasaPick(lista)`): é o encaixe para a foto da geladeira, que segue
    fora (seção 10).

  - Substituições (31/12/2026): ingrediente equivalente conta e aparece como
    texto no card ("Limão no lugar de limão siciliano") e no selo "Com
    substituição". A tabela `TROCAS` em `js/geladeira.js` diz o que vale por
    quê; rum por cachaça ficou de fora de propósito.
- **Revisão de interface e polimento** (31/12/2026). Relatório completo em
  `docs/revisao-interface.md`: hierarquia de texto, revisão de UX/UI, polimento,
  pior caso e comparação com o mercado. Aplicado:
  - uma escala de texto (54 estilos viraram 33, quase todos variações de número),
    registrada na skill de design;
  - alvos de 44 nos links "abrir", "fonte", crédito da foto, rodapé da tela
    inicial e seletores segmentados;
  - ordenar o feed usa o mesmo seletor segmentado da complexidade;
  - "Atualizar" virou ícone na barra do feed;
  - detalhe da avaliação: o nome do drink só no título, lugar e autor logo
    abaixo, e os acordeões "Drink" e "Lugar" mostram a nota fechados;
  - borda dos campos de busca com 3:1 (`--line-strong`);
  - metadado das receitas em minúscula no meio da linha (cognac, rum branco),
    marca continua com maiúscula (Campari);
  - títulos que quebravam em duas linhas: "Qual drink?" e "O que você tem?".
  - O pior caso (break-ui) achou dez problemas, todos corrigidos: nome sem
    espaço quebrando a tela, link colado saindo da caixa, inicial de nome com
    emoji, foto quebrada, drink sem lugar, "1 lugares", ingrediente apagado
    com código cru, campos sem limite (`maxlength`; no banco ainda não),
    retrospectiva vazia com botões ativos, título longo (20 px acima de 30 letras).
  - Filtro **"Você faz"** na lista de Receitas, da comparação com o mercado.
- **Lista de compras na Geladeira** (31/12/2026, pedido do João). Bloco "Para
  comprar" entre o painel e "Você faz agora", no lugar da dica única. Sai do
  "Falta 1": cada ingrediente que falta, com quantos e quais drinks libera, os
  que liberam mais primeiro. Três à vista, "Ver a lista toda (N)" mostra o
  resto. "Tenho" marca o ingrediente na geladeira e a tela recalcula. "Mandar a
  lista" abre o compartilhamento do celular com o texto pronto. Não é uma lista
  à parte: ela se refaz sozinha a partir do que está marcado.
- **Lote 3: 34 receitas brasileiras e 53 ingredientes** (31/12/2026, pedido do
  João: "pelo menos 30 brasileiras", de fontes variadas, inclusive caseiras e
  de influenciadores). Em `catalogo/drinks-lote-03.json`; total de 119
  receitas. Batidas (amendoim, morango, doce de leite), boteco e festa (Samba
  em Berlim, Capeta, Espanhola, Vinho quente, Raspadinha de melancia, Pinga com
  mel, Limonada suíça com cachaça, Ponche, Clericot), 10 caipirinhas de fruta, 4
  caipisaquês, gin tônicas de maracujá, goiaba e cupuaçu, e os de adega e rede
  social (Copão, Gin com melancia, Gela Crânio, Drink de uva verde). Cada ficha
  guarda a fonte: Reddit, Instagram, TikTok, Facebook, X, TudoGostoso,
  Receiteria, Guia da Semana. Medidas de jarra reduzidas para um copo, preparo
  reescrito. Revisar como os outros lotes.
  - Ingredientes novos: sucos e frutas (goiaba, morango, melancia, manga, uva,
    maçã, tangerina, acerola, cajá, cupuaçu, açaí, graviola, jabuticaba,
    pitanga, tamarindo, umbu, frutas vermelhas e outras), saquê, vinho tinto e
    rosé, guaraná, energético, refrigerante de limão, água de coco, chá-mate,
    rapadura, açúcar mascavo, doce de leite, paçoca, amendoim, ervas e
    pimentas. A fruta vale pela fruta e pelo suco ("suco de goiaba" é apelido
    de Goiaba).
  - **A Geladeira agora mostra todos os ingredientes da lista**, não só os que
    alguma receita usa: quem tem suco de goiaba marca já. Grupos com nome de
    gente ("Frutas e sucos", "Refrigerantes e misturadores"…), via `catNome()`.
  - Unidades novas: `g` e `colher de sopa`. O cálculo de álcool passou a contar
    o suco de fruta macerada (morango, maracujá, kiwi…), senão toda caipifruta
    saía "forte".
- **Avaliações fora do menu** (31/12/2026, pedido do João: festa hoje e a área
  não está pronta). `AVALIACOES_ON=false` em `js/app.js`: a aba some, o app
  abre em Receitas e "Avaliar este drink" sai da ficha. Nada foi apagado; a
  conta continua pedindo o nome. Para voltar, `true` e publicar.
- **Para quantas pessoas** na ficha: − e + ao lado de "Ingredientes"
  multiplicam as medidas na tela (as receitas são de uma dose). Acima de 100 ml
  arredonda de 5 em 5; 6 colheres de chá ou mais viram colheres de sopa. Não
  salva nada; volta a 1 ao abrir outra receita.
- **Procurar na internet** (31/12/2026, pedido do João: achar ingrediente ou
  receita que não está no app). Primeiro a base gratuita, o TheCocktailDB
  (`js/internet.js`); a busca com IA e o "Ajustar receita" ("mais doce",
  "para 6") ficam para depois, na mesma folha. Aparece em três lugares: busca
  de receitas sem resultado ("Procurar na internet"), o link "Procurar mais na
  internet" embaixo de uma busca com resultado, e a Geladeira quando o
  ingrediente não está na lista.
  - Tocar numa receita abre "Nova receita" preenchido: ingredientes ligados à
    nossa lista (medidas em oz e cl viram ml), copo traduzido, técnica
    adivinhada pelo preparo, foto e fonte. O preparo vem em inglês e um aviso
    pede para reescrever; o que não está na lista aparece no aviso.
  - **Limite da chave grátis:** a busca por ingrediente do site devolve um
    drink só. Por isso o app baixa a base inteira uma vez pela busca por letra
    (441 drinks, 25 por letra, 1,2 MB na rede), guarda enxuta no aparelho (163
    KB, 30 dias) e procura ali. A busca por nome vai ao site, que acha mais.
  - É em inglês e tem quase nada brasileiro: "jambu" não acha nada. A busca
    traduz português→inglês pelos apelidos da lista e por um dicionário curto
    (`PT_EN`).

**Esperando o João:**
0. ~~Rodar `docs/catalogo.sql` no Supabase~~ — feito pelo João em 31/12/2026;
   a tabela responde. O armário marcado antes disso sobe sozinho na próxima
   vez que o app abre.
1. **Revisar o lote 1** (`catalogo/revisao-lote-01.html`, também publicado como
   artefato "Catálogo · Lote 1"): cinco decisões que valem para o catálogo
   inteiro e doze drinks com dúvida marcada. As correções viram a régua para
   os outros 82. O lote 2 (65 drinks) já entrou no app sem essa revisão, a
   pedido do João; vale revisar os dois juntos.
2. ~~Design system~~ — decidido em 10/12/2026: vale a proposta de 03/12/2026,
   só no tema Claro. A skill de design foi reescrita com ela.
3. As reações (🔥 😍 👏 🤤 😬) continuam emoji. Falta dizer se viram ilustração.
4. Confirmar no iPhone que o Instagram aparece no compartilhamento dos Stories.
5. **Revisão de interface:** sobram os textos da parte 2 marcados ⏳ e os
   itens 2, 4 e 5 do mercado ("quero provar", falta 2, sugestão pelas notas)
   em `docs/revisao-interface.md`.
6. **Novos modelos de Stories.** O João não está 100% satisfeito com os quatro
   atuais. Prompt para outra IA desenhar as referências em
   `docs/prompt-modelos-stories.md`; depois, redesenhar no canvas.
7. **Retrospectiva no estilo Spotify Wrapped** — apresentação em telas, para
   depois.

**Publicação:** o site sai do `main` deste repositório desde dezembro de
2026. Mudança no `main` vai ao ar em 1 a 2 minutos.

---

## 1. O que é hoje

App web estático (HTML, CSS e JS puro, sem build) onde três amigos
— **Brilhante** (João), **LG** e **Rene** —
registram e avaliam os drinks que bebem. Nasceu de uma noite de bar walk em
Lisboa (Jobim, Foxtrot, Cinco Lounge).

Toda a interface é em **português brasileiro**.

## 2. Para onde vai

Deixa de ser um app de avaliação e passa a ser um **portal de drinks** com
quatro áreas:

1. **Avaliações** — o que já existe hoje.
2. **Catálogo** — acervo de drinks com filtros.
3. **Geladeira** — a pessoa marca o que tem em casa, o app sugere o que dá para fazer.
4. **Aleatório** — sorteia um drink para a pessoa preparar.

A peça que amarra tudo: **o nome do drink deixa de ser texto livre e passa a
apontar para o catálogo**. Com isso cada drink do acervo acumula a nota do
grupo, a Geladeira passa a priorizar o que o grupo aprovou, e o Aleatório pode
sortear só entre os que ninguém provou. É isso que faz virar portal em vez de
três apps colados.

---

## 3. Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Marcação do app. Nome obrigatório para o GitHub Pages. |
| `css/app.css` | Todo o estilo. |
| `js/config.js` | `SUPABASE_URL` e `SUPABASE_KEY` (chave pública, feita para ficar no site). |
| `js/app.js` | Toda a lógica: cadastro, feed, notas, Stories em canvas, retrospectiva em PDF. Script clássico, funções globais (os `onclick` do HTML dependem disso). |
| `img/negroni-margarita.webp` | A ilustração do João (home e tela "Anotado"). |
| `catalogo/ingredientes.json` | Lista controlada de ingredientes, com apelidos e teor alcoólico. |
| `catalogo/drinks-lote-01.json` | Lote 1: 20 drinks da IBA, traduzidos e classificados. |
| `catalogo/drinks-lote-02.json` | Lote 2: 49 da IBA, 5 variações e 11 brasileiros e populares. |
| `catalogo/alcool.py` | Cálculo do teor alcoólico e da faixa. `python3 catalogo/alcool.py catalogo/drinks-lote-01.json` |
| `catalogo/revisao-lote-01.html` | Página de revisão do lote 1. |
| `docs/como-publicar.md` | Guia de publicação (Supabase + GitHub Pages), escrito para leigo. |
| `.claude/skills/nossos-drinks-design/SKILL.md` | Design system em formato de skill. Leia antes de mexer em interface. |
| `.claude/skills/nossos-drinks-dominio/SKILL.md` | Regras de domínio: catálogo, escalas, ingredientes, fontes, tradução. |

Perdidos com a pasta do Mac (não estão em lugar nenhum): os mockups PNG dos
Stories e das referências, e o script `gerar-modelos-stories.py`. Os modelos
já estão implementados em `js/app.js`, então nada disso bloqueia.

---|---|
| `index.html` | O app atual: HTML + CSS + JS + imagem base64. ~270 KB. Nome obrigatório para o GitHub Pages. |
| `como-publicar.md` | Guia de publicação (Supabase + GitHub Pages), escrito para leigo. |
| `gerar-modelos-stories.py` | Script que gerou os mockups dos modelos de Stories. Só protótipo visual; a implementação real é em canvas, dentro do app. |
| `modelo-elegante.png`, `modelo-animado.png`, `modelo-tipografico.png`, `modelo-digitado.png` | Mockups aprovados, 1080×1920. |
| `modelos-stories.png` | Os quatro lado a lado. |
| `skills/nossos-drinks-design/SKILL.md` | Design system em formato de skill. Leia antes de mexer em interface. |
| `skills/nossos-drinks-dominio/SKILL.md` | Regras de domínio: catálogo, ingredientes, fontes, tradução. |
| `nossos-drinks.html`, `bar-walk.html` | Versões antigas, superadas. Descartar. |

---

## 4. Stack

- Zero build, zero framework, JS puro, em poucos arquivos (seção 3).
- **Supabase** como banco. Config em `js/config.js`: `SUPABASE_URL` e
  `SUPABASE_KEY` (chave *publishable*; nunca a `service_role`/`secret`).
- No plano gratuito o Supabase pausa o projeto após 7 dias sem uso; basta
  entrar no painel e clicar em *Restore*. Pausado, o endereço do projeto some
  da rede e o app não salva nem carrega. Desde 22/12/2026 a tarefa
  `.github/workflows/manter-banco-acordado.yml` lê uma linha do banco a cada
  3 dias para evitar a pausa (grátis em repositório público). O GitHub desliga
  tarefas agendadas depois de 60 dias sem commit no repositório e avisa por
  e-mail: religar em Actions → "Manter o banco acordado" → *Enable workflow*.
- Erro de rede diz se o aparelho está sem internet ou se o banco não respondeu
  (`falhaRede` em `js/app.js`).
- Identidade em `localStorage`, chave `nossosdrinks-user`.
- Busca de bares via **OpenStreetMap / Nominatim** (debounce de 600 ms a partir
  de 3 caracteres). Escolhido em vez do Google Places porque o Google exige
  cartão cadastrado e a chave ficaria exposta no arquivo publicado. Ao escolher
  um resultado, o link é preenchido com uma URL de busca do Google Maps.
- Fotos redimensionadas no cliente para 900 px, JPEG q0.72, em base64.
- PDF da retrospectiva com jsPDF.

### Tabela `entries` (atual)

```sql
create table entries (
  id text primary key,
  venue_name text not null,
  venue_link text,
  venue_address text,
  venue_photo text,
  drink_name text not null,
  drink_photo text,
  author text not null,
  ratings jsonb,
  notes text,
  reactions jsonb,
  comments jsonb,
  ts bigint not null
);
```

RLS ligada com três políticas permissivas (select / insert / update, todas
`true`). Sem login. A anon key é pública: quem tiver o link pode editar.
Aceitável para um grupo de amigos; não é segurança de verdade.

Migração, se a tabela for anterior à coluna de endereço:
`alter table entries add column venue_address text;`

---

## 5. Design system

**Há um design system completo e navegável**, publicado como artefato, e duas
skills (`skills/nossos-drinks-design` e `skills/nossos-drinks-dominio`) que são a
versão que agentes leem. **Leia a skill de design antes de tocar em qualquer
interface** — o resumo abaixo é só orientação.

**Dois registros, uma identidade.** Diário (avaliações, retrospectiva, Stories)
é pessoal e lido devagar; Biblioteca (catálogo, geladeira, aleatório) é consulta
densa. Compartilham paleta, tipografia e raios; mudam superfície, elevação e
densidade.

- Fundo `base` **#E6E6E6**, cinza neutro. Cards brancos. `surface` #FAF8FE.
  `peach`, `mint` e `sky` só em seções pontuais do Diário.
- `coral` #FF4D6D é **reservado à nota do grupo**. Botão primário do Diário usa
  `coral-profundo` #C9304F (5,2:1); na Biblioteca o botão é `ink` #2A2140.
- **Sabor não tem cor.** A família de seis matizes foi removida por poluir a
  lista. Sabor é texto, no chip e na linha de metadado.
- Fontes: **Raleway** no display, **DM Sans** no texto.
- **Tudo é múltiplo de 4** — espaçamento, raio e altura de linha. Só o tamanho
  da fonte é livre. Raios: 8 em chip e campo, 12 em botão, 16 em card, 24 na
  folha inferior.
- **Não existe sombra sólida.** Foi removida: o botão parecia de duas cores.
  Restam `shadow-card`, leve e só no Diário, e `shadow-folha`. Na Biblioteca a
  separação é a borda `hairline` #E6E1F2, nunca sombra.
- Complexidade tem peso visual menor que sabor: seletor segmentado, não chip.

## 6. Armadilhas já resolvidas (não repetir)

- Compartilhamento usa `navigator.share()`, com fallback `https://wa.me/?text=`
  e, por último, cópia para a área de transferência. **Nunca** colocar `prompt()`
  ou `await` antes do `window.open()`: quebra a cadeia de gesto do usuário e o
  navegador bloqueia o popup silenciosamente.
- A ilustração da home é o PNG de referência do próprio João, recortado,
  redimensionado para 760 px e convertido em WebP base64. Duas tentativas de
  recriar aquilo em SVG foram rejeitadas — não tentar de novo.

---

## 7. Pendente: participantes expansíveis

Decidido, não implementado.

- Tirar os nomes do código e guardar a lista de pessoas no Supabase.
- Começa com Brilhante, LG e Rene marcados como **fundadores**.
- Teto prático: 10 a 15 pessoas.
- **PIN de 4 dígitos**, o mesmo para os três fundadores, pedido ao entrar com
  um desses perfis. O valor não fica neste repositório público; o João sabe. Convidados entram só tocando no nome, sem PIN.
  João está ciente de que o PIN fica legível no código e aceita isso.
- Fundador pode: convidar gente nova e arquivar drink do catálogo.
- Convidado pode tudo o mais, inclusive **adicionar drinks ao catálogo sem
  aprovação**.

---

## 8. Pendente: o catálogo

É a peça central. As três telas novas são três interfaces para a mesma base:
Catálogo é navegar nela, Geladeira é filtrar por ingrediente, Aleatório é
sortear dentro dela.

### Campos do drink

- nome
- ingredientes (**lista controlada**, ver abaixo) com quantidades
- preparo em texto
- sabor: cítrico | amargo | doce | herbal | frutado | cremoso
- complexidade técnica (3 ou 5 níveis — escala ainda a definir)
- doçura (escala própria, separada do sabor)
- nível alcoólico em faixas; **sem álcool é um valor desse campo**, não um
  filtro à parte
- destilado base: gin, vodka, rum, whisky, tequila, cachaça…
- técnica: batido, mexido, montado no copo
- tempo de preparo
- foto
- origem: importado ou criado no app
- autor e data, se criado no app
- vínculo opcional de variação (ex.: Negroni com mezcal → variação de Negroni)
- categoria IBA, quando houver: The Unforgettables, Contemporary Classics,
  New Era Drinks

**Complexidade é só técnica.** Dificuldade de conseguir ingrediente foi
descartada de propósito: as pessoas moram em países diferentes, então isso é
propriedade da pessoa, não do drink. Quem resolve esse eixo é a Geladeira.

As escalas de complexidade, doçura e álcool precisam ser definidas **antes** da
importação, senão a classificação é feita duas vezes.
**Definidas em 16/11/2026** — critérios e exemplos em
`.claude/skills/nossos-drinks-dominio/SKILL.md`. Também decidido: sabor
principal + secundário opcional; técnica aceita mais de uma e ganhou
"macerado"; álcool é calculado a partir dos ingredientes.

**Descoberta sobre a fonte:** o `ahcombs/iba-cocktails` é de 2023 e tem 90
drinks. A lista oficial da IBA tem 102 hoje: entraram 15 (entre eles o
**Rabo de Galo**) e saíram 3 (Yellow Bird, Golden Dream, Barracuda). Por isso
as quantidades do lote 1 vêm do site atual da IBA, e a Wikipédia serviu só de
apoio para o preparo, que é reescrito de qualquer forma.

### Ingredientes: o ponto onde a funcionalidade morre se for mal feito

O campo de ingrediente **nunca** aceita texto solto. Ele busca na lista de
ingredientes existentes e só oferece o que está lá. Quando o ingrediente
realmente não existe, a pessoa pode criar, mas isso é um gesto deliberado
("não achei, quer criar um ingrediente novo?"), não o caminho padrão.

Cada ingrediente tem **apelidos**, para que "limão" e "suco de limão" apontem
para o mesmo registro. Sem isso a Geladeira não acha nada.

### Regras de cadastro e edição

- Classificação nos eixos é **obrigatória**. Drink sem classificação some de
  todos os filtros, o que equivale a não existir.
- **Preparo em texto é obrigatório** para qualquer drink criado dentro do app,
  por qualquer pessoa. Os importados já vêm com preparo.
- Foto é opcional; pode ser completada depois.
- O cadastro **começa pela busca**: a pessoa digita o nome, o app mostra o que
  já existe e pergunta se é um desses antes de abrir o formulário.
- Edição aberta a todos, inclusive dos importados (a tradução vai errar e quem
  souber corrigir deve poder). Registrar quem alterou por último.
- **Não existe excluir.** Existe arquivar, que tira da lista e dos sorteios mas
  mantém o histórico, e é restrito a fundadores. Drink já avaliado não pode
  sumir, senão as avaliações ficam órfãs.
- Drink criado pelo grupo ganha selo, com quem criou e quando.

### Exportação

Com catálogo editável, o acervo deixa de ser reimportável. Um botão de exportar
tudo deixa de ser capricho e vira necessidade.

---

## 9. Pendente: fontes de dados

### O que usar

**IBA (International Bartenders Association) — espinha dorsal.**
Lista oficial com 102 coquetéis em três categorias. Dado estruturado, livre,
e do tamanho certo para o acervo inicial. Dois repositórios servem:

- `github.com/ahcombs/iba-cocktails` — CSV e JSON, com duas versões: a do site
  oficial da IBA e a da Wikipédia. **Usar a da Wikipédia como padrão**: as
  receitas são mais fáceis de seguir.
- `github.com/teijo/iba-cocktails` — mais antigo, 77 drinks, pensado para ser
  embarcado em aplicações.

**TheCocktailDB — complemento.**
Entra para o que a IBA não tem: imagem em três tamanhos (200, 350, 500 px, com
licença de uso), categoria, tipo de copo e marcação de alcoólico. Cruzar pelo
nome do drink. O que não casar fica sem foto — a foto chega quando alguém
avaliar o drink.

A chave de teste é `1`. **Não é preciso pagar.** A limitação de 100 itens vale
para os endpoints de listagem e filtro; a busca por primeira letra é gratuita e
devolve o drink completo, então percorrer de A a Z baixa o banco inteiro. O que
a chave paga compra de útil é o filtro por vários ingredientes, que não será
usado — a Geladeira roda sobre o catálogo no Supabase, não sobre a API deles.

**Decisão: começar só com os 102 da IBA.** Fora dos clássicos a qualidade da
TheCocktailDB cai bastante. Catálogo menor e confiável, crescendo com o uso, é
melhor que acervo inchado e não revisado.

### O que NÃO usar

**Difford's Guide e Liquor.com: autorização pedida e negada.**
Não raspar, não importar, não usar texto dessas fontes. Servem apenas como
**consulta durante a classificação** — olhar para decidir sabor e doçura é
pesquisa, não cópia.

Observação sobre o limite: lista de ingredientes com quantidades é informação
funcional e não é protegida. O que é protegido é o texto em volta — descrição,
história, notas de degustação, modo de preparo redigido.

Datasets do Kaggle: a maioria é reupload da TheCocktailDB ou raspagem da
Difford's, sem procedência declarada. Evitar.

### Tradução e localização

**Tradução localizada para o português brasileiro, não tradução literal.**

- O texto de preparo deve ser **reescrito**, não traduzido ao pé da letra.
  Receita traduzida palavra a palavra do inglês fica travada, e o preparo é o
  campo que define se o app serve para fazer o drink em casa.
- Usar o vocabulário de bar brasileiro: dose, medida, bater na coqueteleira,
  mexer no mixing glass, completar com, raspa de limão, açúcar demerara.
- Nomes próprios de drinks clássicos **não se traduzem**: Old Fashioned é Old
  Fashioned, não "Moda Antiga". Traduzir o nome de um clássico é pior que
  deixar em inglês.
- Ingredientes vão para o nome brasileiro usual, com o original como apelido:
  "simple syrup" vira xarope simples, "lime" vira limão, "lemon" vira limão
  siciliano (essa distinção importa e é um erro comum).
- Medidas em ml, que é o padrão brasileiro. A IBA já usa ml.

**Revisão obrigatória por João**, que foi bartender. Processar em lotes e
revisar os **primeiros 20 com calma antes de soltar o resto** — as correções
dele viram o critério para o restante. Nome mal traduzido num app de drinks é
pior que nome em inglês.

---

## 10. Geladeira (seleção manual feita em 31/12/2026; foto pendente)

Ordem de construção: **seleção manual primeiro, foto depois.**

### Seleção manual

A pessoa marca os ingredientes que tem. O app compara com a lista de cada drink
e ordena por quantos combinam. Duas listas, não uma:

- "você consegue fazer N drinks agora"
- "faltando só um ingrediente, mais N" ← esta é a parte mais viciante

### Armário da pessoa

Se a Geladeira guardar o que cada um costuma ter em casa, isso vira o armário
daquela pessoa. Aí o app pode marcar "esse você faz hoje" na própria lista do
catálogo, sem precisar entrar na Geladeira. Como cada um tem o seu, o mesmo
drink aparece disponível para o LG e indisponível para o Rene — que é a
resposta correta.

### Foto: porta aberta, não implementar agora

Reconhecer ingredientes em foto exige modelo de visão, que exige chave de API.
A chave não pode ficar no arquivo publicado, então obriga a criar uma Edge
Function no Supabase que guarda a chave e intermedeia a chamada. É a única peça
de infraestrutura nova que o projeto inteiro precisaria.

**Custo de desenho, não de código:** a tela de selecionar ingredientes precisa
**nascer preparada para receber uma lista pré-marcada vinda de fora**, em vez
de só caixas vazias. Se nascer assim, acrescentar a foto depois é encaixar uma
peça; se nascer sem, vira retrabalho.

Quando for implementada: a foto **não decide nada**, só pré-marca. O app mostra
"achei gin, limão, açúcar, vermute" com as caixas marcadas e a pessoa confirma
ou corrige antes de ver qualquer sugestão. Isso transforma erro de
reconhecimento em um clique, não em receita errada. Foto de geladeira é cenário
difícil (garrafa de lado, rótulo cortado, coisa atrás de coisa) e vai errar.

---

## 11. Pendente: Aleatório

A mais barata das três, desde que o catálogo exista. A pessoa pode restringir
por ingrediente e por sabor, mas o resultado é sorteado.

O que faz valer a pena é o que vem junto: não repetir o que já saiu, e emendar
com o resto do app. Sorteou, fez, e o botão seguinte é "avaliar esse drink",
que cai direto no fluxo que já existe.

---

## 12. Feito: imagem de Stories com escolha de modelo

Implementado em canvas em `js/app.js` (16/11/2026). O botão se chama
**"Postar no Instagram"**. Ao tocar em compartilhar no Instagram,
mostrar os modelos em miniatura, deixar escolher, pré-visualizar e gerar.

Conteúdo de todos: foto do drink (sem ela, a do lugar), nome do drink, **nome
do bar** e **as cinco notas** (geral + aparência, aroma, sabor, equilíbrio),
com meia estrela. Notas de ambiente ficam de fora de propósito.

**Modelo padrão: a comanda (`modelo-digitado.png`).**

- **Digitado / comanda** — papel, fonte mono, foto **colorida**, notas em
  asteriscos, total em vermelho. É o padrão.
- **Elegante** — fundo escuro em ameixa, foto em card claro, nome em serifa
  itálica, estrelas coral, sem linha sob o nome.
- **Animado** — pastel, formas coloridas, foto em polaroid inclinada, nome e
  nota geral em pílulas de mesma altura, notas em linhas brancas.
- **Tipográfico** — nome gigante quebrado em duas linhas, foto abaixo, notas
  como números grandes.

Regras que valem para todos:

- A foto do drink **nunca** em preto e branco — a apresentação faz parte do drink.
- Estrelas vazias **não** podem ser transparentes nem contorno: estrela cheia na
  cor escura do texto, com opacidade baixa (~20%).
- Espaçamento confortável; rodapé longe do último bloco de texto.

---

## 13. Publicação

- Feito em 16/11/2026: Supabase ligado e site no ar em
  https://jvbrilhant.github.io/nossos-drinks/. Em dezembro de 2026 passou para
  https://jvbrilhant.github.io/app-drinks/ (este repositório). Guia em `docs/como-publicar.md`.
- Opcional: SQL para renomear autores legados de "João" para "Brilhante".
- Opcional: autenticação de verdade, caso o link vaze.

---

## 14. Ordem de construção recomendada

Antes de qualquer passo: ler as duas skills.

1. Catálogo e Lista com filtros — sustenta tudo.
2. Ligação do catálogo com as avaliações — barata e muda o valor do app.
3. Participantes expansíveis com PIN.
4. Geladeira manual (com a tela preparada para receber lista pré-marcada).
5. Aleatório — a essa altura é quase só uma tela.
6. Modelos de Stories.
7. Foto da geladeira — última, porque é a única com infraestrutura nova e pode
   ser cortada sem perda.

---

## 15. Como trabalhar no arquivo

O app já está dividido em arquivos. Antes de considerar uma mudança pronta:
`node --check js/app.js`, abrir o app num servidor local
(`python3 -m http.server`) e conferir no navegador sem erros no console.

Depois de qualquer mudança, testar no celular — é onde o app vai ser usado.

