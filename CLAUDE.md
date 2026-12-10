# Nossos Drinks

Antes de qualquer mudança, leia `docs/HANDOFF.md` (seção 0 tem o estado atual
e o que está esperando decisão do João).

- Interface: siga `.claude/skills/nossos-drinks-design/SKILL.md`. Existe uma
  proposta de design system mais nova (dez/2026) que ainda **não** foi aprovada;
  até lá vale a skill.
- Catálogo, ingredientes, escalas, tradução: `.claude/skills/nossos-drinks-dominio/SKILL.md`.
- Todo texto do app em português brasileiro.
- Este repositório é **público**: não versionar o PIN dos fundadores, nomes
  completos, nem chaves `service_role`/`secret` do Supabase. A chave em
  `js/config.js` é a pública (*publishable*), feita para ficar no site.
- `js/app.js` é script clássico com funções globais: os `onclick` do
  `index.html` dependem disso. Não transformar em módulo sem trocar os handlers.
- Skills de terceiros em `.claude/skills/` (origem em `TERCEIROS.md`):
  `impeccable` para revisar no fim de toda mudança visual; `mobile-native`,
  `gestures`, `review-animations`, `break-ui` e `fix-layout-shift` para toque,
  movimento e casos extremos. Se alguma delas contrariar
  `nossos-drinks-design`, vale a skill do projeto. Plano em
  `docs/plano-de-design.md`.
- Antes de dar uma mudança por pronta: `node --check js/app.js`, abrir num
  servidor local (`python3 -m http.server`) a 390 px de largura e conferir que
  o console não tem erros. O teste final é no celular.
