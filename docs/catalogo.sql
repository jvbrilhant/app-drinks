-- Nossos Drinks: tabela das receitas e ingredientes criados ou corrigidos pelo grupo.
-- Rodar UMA vez no Supabase: SQL Editor > New query > colar tudo > Run.
-- Deve aparecer "Success. No rows returned".
--
-- As 20 receitas do lote 1 moram no próprio site (catalogo/*.json). Esta tabela
-- guarda só o que o grupo cria ou edita; uma linha com o mesmo id de uma receita
-- do arquivo vale por cima dela.

create table if not exists catalogo (
  id    text primary key,                 -- 'drink:negroni', 'ingrediente:agua-tonica'
  tipo  text not null check (tipo in ('drink', 'ingrediente')),
  dados jsonb not null,                   -- a receita ou o ingrediente inteiro
  autor text,                             -- quem gravou por último
  ts    bigint                            -- quando, em milissegundos
);

alter table catalogo enable row level security;

create policy "todos podem ler o catálogo"
  on catalogo for select using (true);

create policy "todos podem criar no catálogo"
  on catalogo for insert with check (true);

create policy "todos podem editar o catálogo"
  on catalogo for update using (true);

-- Sem política de apagar, de propósito: no catálogo não existe excluir, só
-- arquivar (que é uma edição). Drink já avaliado não pode sumir.

grant select, insert, update on catalogo to anon, authenticated;
