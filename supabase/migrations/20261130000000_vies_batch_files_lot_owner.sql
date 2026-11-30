-- Il proprietario di un lotto VIES legge i file del suo lotto anche quando li ha caricati un altro utente.
--
-- I file di un lotto stanno nell'archivio vies-batch-files sotto <id di chi ha caricato>/<id del lotto>/... (Excel,
-- zip-nominativi/, visura-rappresentante/, Excel dei legali rappresentanti). Finora li leggevano solo chi li aveva
-- caricati (la prima cartella e' il suo id) e gli amministratori. Quando un amministratore carica un lotto per conto
-- di un utente e poi il lotto passa a quell'utente (vies_batches.user_id), l'utente deve poter aprire i file del suo
-- lotto, compreso lo ZIP che e' il documento principale di ogni pratica.
--
-- Si aggiunge solo la lettura: caricare, sostituire e cancellare restano a chi ha caricato e agli amministratori.
-- objects.name va scritto per esteso: anche vies_batches ha una colonna name (il nome del lotto).

drop policy if exists "Lot owners can view their VIES batch files" on storage.objects;
create policy "Lot owners can view their VIES batch files"
on storage.objects for select
using (
  bucket_id = 'vies-batch-files'
  and exists (
    select 1
    from public.vies_batches b
    where b.id::text = split_part(objects.name, '/', 2)
      and b.user_id = (select auth.uid())
  )
);
