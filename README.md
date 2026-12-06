# Nossos Drinks

Diário e portal de drinks de três amigos — Brilhante, LG e Rene. Cada um
registra o drink que bebeu, onde bebeu e dá as notas; o grupo reage, comenta,
posta nos Stories e, no fim do ano, gera a retrospectiva em PDF.

O plano é virar um portal com quatro áreas: **Avaliações** (já existe),
**Catálogo**, **Geladeira** e **Aleatório**. Detalhes em
[`docs/HANDOFF.md`](docs/HANDOFF.md).

No ar: https://jvbrilhant.github.io/app-drinks/
(o endereço antigo, `…/nossos-drinks/`, redireciona para cá)

## Como rodar

Não tem build. Na raiz do projeto:

```sh
python3 -m http.server 8000
```

e abra http://localhost:8000 (de preferência com a largura de um celular).

## Estrutura

```
index.html                 marcação do app
css/app.css                estilo
js/config.js               URL e chave pública do Supabase
js/app.js                  lógica (feed, cadastro, notas, Stories, retrospectiva)
img/                       ilustração da home
catalogo/                  ingredientes, lote 1 da IBA e cálculo de álcool
docs/HANDOFF.md            estado do projeto, decisões e próximos passos
docs/como-publicar.md      Supabase + GitHub Pages, passo a passo
.claude/skills/            design system e regras de domínio (lidos pelo Claude Code)
```

## Stack

HTML, CSS e JavaScript puro · Supabase (banco) · GitHub Pages (hospedagem) ·
OpenStreetMap/Nominatim (busca de bares) · jsPDF (retrospectiva).
