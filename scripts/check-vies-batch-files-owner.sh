#!/usr/bin/env bash
# Prova sul Postgres locale di scripts/check-migrations-fresh.sh (cluster in /tmp/pgsim, porta 54329, database gia'
# migrato, di norma «sim»): chi puo' leggere i file di un lotto VIES nell'archivio vies-batch-files.
# Lotto caricato da un amministratore (file sotto <amministratore>/<lotto>/...) e poi passato a un utente:
# l'utente proprietario del lotto li legge, un altro utente no; i file di un altro lotto restano chiusi.
set -u
DB=${1:-sim}
PSQL="psql -h /tmp/pgsim -p 54329 -U postgres -d $DB -v ON_ERROR_STOP=1 -qtA"
EXPECTED="altro=0 amministratore=3 proprietario=2"
RESULT=$($PSQL <<'SQL' | tail -1
begin;
-- Lo stub dell'archivio apre tutto a tutti: qui contano solo le regole delle migrazioni.
drop policy if exists "Service role full access" on storage.objects;
insert into storage.buckets (id, name) values ('vies-batch-files', 'vies-batch-files') on conflict do nothing;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@example.test'),
  ('00000000-0000-0000-0000-0000000000b2', 'owner@example.test'),
  ('00000000-0000-0000-0000-0000000000c3', 'other@example.test');
insert into public.user_roles (user_id, role) values ('00000000-0000-0000-0000-0000000000a1', 'admin') on conflict do nothing;
insert into public.vies_batches (id, user_id, name) values
  ('00000000-0000-0000-0000-00000000aaaa', '00000000-0000-0000-0000-0000000000b2', 'Excel Lotto 1 · prova'),
  ('00000000-0000-0000-0000-00000000bbbb', '00000000-0000-0000-0000-0000000000a1', 'Excel Lotto 2 · amministratore');
insert into storage.objects (bucket_id, name) values
  ('vies-batch-files', '00000000-0000-0000-0000-0000000000a1/00000000-0000-0000-0000-00000000aaaa/zip-nominativi/1.zip'),
  ('vies-batch-files', '00000000-0000-0000-0000-0000000000a1/00000000-0000-0000-0000-00000000aaaa/visura-rappresentante/visura.pdf'),
  ('vies-batch-files', '00000000-0000-0000-0000-0000000000a1/00000000-0000-0000-0000-00000000bbbb/zip-nominativi/1.zip');
create temp table esito (chi text, visti int);
grant all on esito to authenticated;
set local role authenticated;
select null from set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000b2","role":"authenticated"}', true);
insert into esito select 'proprietario', count(*) from storage.objects where bucket_id = 'vies-batch-files';
select null from set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000c3","role":"authenticated"}', true);
insert into esito select 'altro', count(*) from storage.objects where bucket_id = 'vies-batch-files';
select null from set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-0000000000a1","role":"authenticated"}', true);
insert into esito select 'amministratore', count(*) from storage.objects where bucket_id = 'vies-batch-files';
reset role;
select string_agg(chi || '=' || visti, ' ' order by chi) from esito;
rollback;
SQL
)
if [ "$RESULT" = "$EXPECTED" ]; then echo "OK: $RESULT"; else echo "ATTESO: $EXPECTED"; echo "OTTENUTO: $RESULT"; exit 1; fi
