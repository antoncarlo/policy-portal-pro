// Archivio vies-batch-files: il proprietario di un lotto legge i file del suo lotto anche quando li ha caricati un
// altro utente (un amministratore che carica per suo conto). La prova sul database vero e' scripts/check-vies-batch-
// files-owner.sh (Postgres locale); qui si controlla in CI la parte che si sbaglia facilmente: dentro la sottoquery su
// vies_batches, che ha anche lei una colonna name, il nome del file va scritto objects.name.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync("supabase/migrations/20261130000000_vies_batch_files_lot_owner.sql", "utf8")
  .split("\n")
  .filter((line) => !line.trim().startsWith("--"))
  .join("\n");

describe("vies-batch-files: lettura per il proprietario del lotto", () => {
  it("aggiunge solo una regola di lettura sull'archivio dei lotti VIES", () => {
    expect(sql).toMatch(/create policy "Lot owners can view their VIES batch files"\s+on storage\.objects for select/);
    expect(sql).toContain("bucket_id = 'vies-batch-files'");
    expect(sql).not.toMatch(/for (insert|update|delete|all)\b/i);
  });

  it("collega il file al lotto con la seconda cartella del percorso e al proprietario con l'utente collegato", () => {
    expect(sql).toContain("b.id::text = split_part(objects.name, '/', 2)");
    expect(sql).toContain("b.user_id = (select auth.uid())");
    expect(sql).not.toMatch(/split_part\(\s*name\b/);
  });
});
