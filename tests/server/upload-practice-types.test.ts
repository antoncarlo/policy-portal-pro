// «Carica pratica» mostra a chi non e' amministratore solo i prodotti abilitati nel suo profilo. Le pratiche VIES non
// si caricano da li' (arrivano dalla pagina VIES, con Excel e ZIP): un collaboratore con VIES tra i prodotti apriva la
// pagina e la vedeva cadere («Something went wrong», 30/11/2026), perche' il tipo "vies" non e' tra quelli del modulo.
import { describe, expect, it } from "vitest";
import { PRACTICE_TYPE_MAPPING, mapPracticeTypeToEnum, uploadPracticeTypes } from "../../src/utils/practiceTypeMapping";

describe("uploadPracticeTypes: the products a user may upload from «Carica pratica»", () => {
  it("keeps only the types the upload form knows, without VIES, and every one of them can be converted back", () => {
    const types = uploadPracticeTypes(["vies", "fidejussioni"]);
    expect(types).toEqual(["Fidejussioni"]);
    for (const type of types) expect(() => mapPracticeTypeToEnum(type)).not.toThrow();
  });

  it("a user with VIES only has nothing to upload from this page", () => {
    expect(uploadPracticeTypes(["vies"])).toEqual([]);
  });

  it("drops values the form does not handle, keeps the order and lists each type once", () => {
    expect(uploadPracticeTypes(["pet", "auto", "responsabilita_civile", "pet", "casa"])).toEqual(["Pet", "RC", "Casa"]);
  });

  it("covers every product the form can upload", () => {
    const all = [...new Set(Object.values(PRACTICE_TYPE_MAPPING))];
    expect(uploadPracticeTypes(all)).toHaveLength(all.length);
  });
});
