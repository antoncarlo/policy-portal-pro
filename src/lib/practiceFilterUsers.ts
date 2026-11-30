// Elenco del filtro «collaboratore» della pagina Pratiche per chi non e' amministratore. Viene dalla funzione
// get_hierarchical_user_ids (per un agente: se stesso e i suoi collaboratori diretti; per un collaboratore: solo se
// stesso). Prima il filtro chiedeva user_roles con i profili collegati, che il server rifiuta: tra le due tabelle non
// c'e' una relazione.

export interface FilterUser {
  id: string;
  full_name: string;
  email: string;
}

export interface HierarchyRow {
  user_id: string;
  full_name: string | null;
  role: string;
}

/** I collaboratori da mostrare nel filtro: tutti tranne chi guarda, in ordine alfabetico. */
export function collaboratorsForFilter(rows: HierarchyRow[] | null | undefined, selfId: string): FilterUser[] {
  return (rows ?? [])
    .filter((row) => row.user_id !== selfId)
    .map((row) => ({ id: row.user_id, full_name: row.full_name ?? "", email: "" }))
    .sort((a, b) => a.full_name.localeCompare(b.full_name, "it"));
}
