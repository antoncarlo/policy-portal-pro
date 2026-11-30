// Filtro «collaboratore» della pagina Pratiche, per chi non e' amministratore: l'elenco viene dalla funzione
// get_hierarchical_user_ids (per un agente: se stesso e i suoi collaboratori diretti). Prima il filtro chiedeva
// user_roles con i profili collegati, che il server rifiuta (400: tra le due tabelle non c'e' una relazione), e
// l'elenco restava sempre vuoto.
import { describe, expect, it } from "vitest";
import { collaboratorsForFilter } from "../../src/lib/practiceFilterUsers";

const SELF = "11111111-1111-4111-8111-111111111111";

describe("collaboratorsForFilter", () => {
  it("lists the collaborators of the agent, without the agent, in alphabetical order", () => {
    const rows = [
      { user_id: SELF, full_name: "Ricky Fang", role: "agente" },
      { user_id: "c2", full_name: "Zeno Bianchi", role: "collaboratore" },
      { user_id: "c1", full_name: "Anna Rossi", role: "collaboratore" },
    ];
    expect(collaboratorsForFilter(rows, SELF)).toEqual([
      { id: "c1", full_name: "Anna Rossi", email: "" },
      { id: "c2", full_name: "Zeno Bianchi", email: "" },
    ]);
  });

  it("is empty for an agent without collaborators and for a collaborator, who only sees themselves", () => {
    expect(collaboratorsForFilter([{ user_id: SELF, full_name: "Ricky Fang", role: "agente" }], SELF)).toEqual([]);
    expect(collaboratorsForFilter([], SELF)).toEqual([]);
    expect(collaboratorsForFilter(null, SELF)).toEqual([]);
  });

  it("keeps a collaborator without a name, so that the filter can still show them", () => {
    expect(collaboratorsForFilter([{ user_id: "c3", full_name: null, role: "collaboratore" }], SELF)).toEqual([{ id: "c3", full_name: "", email: "" }]);
  });
});
