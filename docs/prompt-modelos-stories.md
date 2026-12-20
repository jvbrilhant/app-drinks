# Prompt para criar os modelos de Stories

Para colar numa IA de imagem (ChatGPT, Midjourney, Gemini, Ideogram etc.).
O resultado volta para cá como referência, e os modelos são redesenhados no
código (`drawComanda`, `drawElegante`, `drawAnimado`, `drawTipografico` em
`js/app.js`).

---

Crie 4 modelos diferentes de Stories do Instagram (1080 × 1920 px, vertical)
para um app em que amigos avaliam os drinks que tomam em bares.

Cada imagem mostra, nesta ordem de importância:
1. A foto do drink (ou, se não houver, a foto do bar). É o centro da imagem.
2. O nome do drink.
3. O nome do bar.
4. A nota geral do drink, de 0 a 5, com meia estrela (ex.: 3,5).
5. Quatro notas menores, também de 0 a 5 com meia estrela: Aparência, Aroma,
   Sabor, Equilíbrio.

Use estes dados de exemplo: drink "Negroni Sbagliato", bar "Foxtrot", nota
geral 4,5; Aparência 4, Aroma 3,5, Sabor 5, Equilíbrio 4.

Regras:
- Todo texto em português do Brasil.
- Deixe livres os 250 px de cima e os 340 px de baixo: o Instagram cobre essas
  faixas com a barra e o campo de resposta.
- O layout precisa aguentar nome longo de drink e de bar (até 40 letras, como
  "Caipirinha de limão com cachaça envelhecida") sem cortar com reticências.
- Precisa funcionar sem foto nenhuma: mostre como fica nesse caso.
- Não escreva o nome do app nem logotipo.
- Nada de preto e branco na foto do drink.
- Cada modelo com uma personalidade diferente (por exemplo: comanda de bar,
  elegante, divertido, só tipografia), mas todos fáceis de ler no celular.

Entregue, para cada modelo: a imagem, o nome das fontes (Google Fonts) e as
cores em hexadecimal.
