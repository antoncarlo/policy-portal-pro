// Indirizzi letti dall'Excel VIES: via, civico, CAP, citta', provincia, nazione, colonna per colonna. L'intestazione
// della via nel modello del portale (public/vies/VIES_modello.xlsx) e' «indirizzo/via-piazza etc etc »: fino
// all'1/12/2026 non era riconosciuta e la via si perdeva (sede del contraente e indirizzo del beneficiario senza via
// in tutti i lotti fatti con il modello).
import * as XLSX from "xlsx";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { composeCompanyAddress, readCompanyAddress } from "../../src/lib/viesExcelFields";

const row = (street: string, streetValue: string) => ({
  [street]: streetValue,
  "numero civico": "91",
  "città": "Milano",
  cap: "20149",
  provincia: "MI",
  "nazione ": "Italia",
});

describe("indirizzi dall'Excel VIES", () => {
  it("legge la via con l'intestazione del modello del portale", () => {
    const address = readCompanyAddress(row("indirizzo/via-piazza etc etc ", "VIA MONTE ROSA"));
    expect(address.via).toBe("VIA MONTE ROSA");
    expect(composeCompanyAddress(address)).toBe("VIA MONTE ROSA 91, 20149 Milano (MI), Italia");
  });

  it("l'intestazione e' davvero quella del modello scaricabile dal portale", () => {
    const book = XLSX.read(readFileSync("public/vies/VIES_modello.xlsx"));
    for (const sheet of book.SheetNames) {
      const headers = XLSX.utils.sheet_to_json<string[]>(book.Sheets[sheet], { header: 1, defval: "" }).find((cells) => cells.some((cell) => /^tipo anagrafica$/i.test(String(cell).trim())));
      const street = headers?.find((cell) => /^indirizzo/i.test(String(cell).trim()));
      expect(street, sheet).toBeDefined();
      expect(readCompanyAddress(row(String(street), "PIAZZA CARLO STUPARICH")).via, sheet).toBe("PIAZZA CARLO STUPARICH");
    }
  });

  it("continua a leggere le altre intestazioni usate: «Indirizzo (via/piazza)», «indirizzo/via-piazza», «indirizzo»", () => {
    for (const header of ["Indirizzo (via/piazza)", "indirizzo/via-piazza", "indirizzo", "Via"]) {
      expect(readCompanyAddress(row(header, "VIA CASSIA")).via, header).toBe("VIA CASSIA");
    }
  });

  it("senza via compone comunque il resto, e senza nulla resta vuoto", () => {
    expect(composeCompanyAddress(readCompanyAddress(row("altro", "")))).toBe("91, 20149 Milano (MI), Italia");
    expect(composeCompanyAddress(readCompanyAddress({}))).toBe("");
  });
});
