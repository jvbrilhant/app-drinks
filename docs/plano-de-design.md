# Plano de design: Nossos Drinks

Revisão de 10/12/2026, seguindo o fluxo do guia "9 Claude skills for websites"
(Joanna Stoffregen).

**Atualização de 10/12/2026:** o João ligou o GitHub Pages (o app está no ar em
https://jvbrilhant.github.io/app-drinks/) e escolheu a proposta de 03/12/2026.
Ela foi aplicada no tema Claro, e a skill `nossos-drinks-design` foi reescrita
para descrevê-la. O resto deste documento é a revisão como foi feita.

O app tem design system próprio (`.claude/skills/nossos-drinks-design`), então o
guia entra só em parte: revisão com Impeccable e as skills de movimento do Emil
para toque e celular. As skills de "direção visual" do guia (Frontend Design,
Taste, UI UX Pro Max) **não foram instaladas**, porque puxariam para uma
estética nova e brigariam com a skill do projeto.

## Antes do design: o app não está no ar

- https://jvbrilhant.github.io/app-drinks/ responde **404**. O GitHub Pages não
  está ligado neste repositório, e a branch padrão é
  `claude/jolly-bell-lhv13l`, não `main`.
- https://jvbrilhant.github.io/nossos-drinks/ continua servindo o **app antigo
  inteiro**, não um redirecionamento.

A seção 0 do `docs/HANDOFF.md` diz o contrário nos dois casos. Para corrigir
(só o João, nas configurações do GitHub): em `app-drinks`, Settings → Pages →
Deploy from branch → `main`, pasta raiz; em Settings → General, mudar a branch
padrão para `main`. Depois disso, trocar o `index.html` de `nossos-drinks` pelo
redirecionamento.

## O que a revisão encontrou

O ponto 2 de "Esperando o João" no HANDOFF fala em duas versões do design
system: a skill e a proposta de 03/12. Na verdade são **três**, porque o código
não segue a skill:

| | Skill (vale hoje) | Código (`css/app.css`, `index.html`) |
| --- | --- | --- |
| Fonte display | Raleway | Bricolage Grotesque (8 usos); Raleway só é carregada |
| Fundo | `--base` `#E6E6E6`, cinza | `--lilac` `#F1ECFB`; não existe `--base` |
| Botão primário do Diário | `coral-profundo` `#C9304F` | `.btn-coral` com `--coral` `#FF4D6D` |
| Sombra | "Não existe sombra sólida" | `.btn-coral` com `box-shadow: 0 6px 0 #D93356` |
| Raios | múltiplos de 4 (8, 12, 16, 24) | 5, 11, 13, 14, 18 e 20 px também |
| Borda | `--hairline` `#E6E1F2` | `--line` `rgba(42,33,64,.10)` |

O botão coral com texto branco dá 3,2:1 de contraste, abaixo do mínimo, como a
própria skill avisa.

O que já está bom: transições curtas (100 a 220 ms, `ease-out`), a ilustração
da home só flutua com `prefers-reduced-motion: no-preference`, e
`node --check js/app.js` passa.

## Plano

Este plano é a decisão que está pendente, não um redesenho:

1. **Escolher uma das três versões como a verdade.** Minha sugestão é a skill,
   porque ela tem os motivos escritos (tema claro travado por causa do
   navegador do Instagram, coral só para a nota do grupo). A proposta de 03/12
   contraria a regra 1 da skill.
2. **Alinhar o código à versão escolhida**, numa branch: fonte display, fundo,
   botão primário, raios e borda, conforme a tabela acima.
3. **Revisar com Impeccable** (`/impeccable audit`) a 390 px e passar
   `mobile-native` e `gestures` na folha que sobe de baixo e no cadastro.

**O momento especial** já existe: a nota do grupo em coral, a única coisa que
usa essa cor. A regra de coral exclusivo é o que mantém isso funcionando.

## Regras para a implementação

- Tudo em português brasileiro. O repositório é público: nada de PIN, nomes
  completos ou chave `service_role`.
- `js/app.js` continua script clássico (os `onclick` dependem disso).
- Antes de dar por pronto: `node --check js/app.js`, servidor local a 390 px,
  console sem erros, e teste final no celular.

## Para começar a próxima sessão

> Leia `docs/plano-de-design.md`. Decidi que vale a [skill / proposta de 03/12].
> Alinhe `css/app.css` e `index.html` a ela numa branch, item por item da
> tabela, e mostre capturas a 390 px antes do PR.
