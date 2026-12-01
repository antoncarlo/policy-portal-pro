// Tecno Advance MGA Broker ha una sola sede, legale e operativa: Viale Parioli 74, 00197 Roma (decisione del titolare,
// 1/12/2026). Le sedi precedenti (Via Po 102, 00198 Roma; Via Michele Mercati 18, 00197 Roma) non devono restare in
// nessun testo: siti, informativa privacy, MUP, estratti conto, guida VIES, documentazione.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOTS = ["src", "scripts", "api", "e2e", "tests", "docs"];
const SKIP = [/^docs[\\/]superpowers[\\/]/, /company-seat\.test\.ts$/];
const TEXT = /\.(ts|tsx|mjs|js|json|md|html|css|sql|txt)$/;

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : TEXT.test(name) ? [path] : [];
  });

describe("una sola sede per Tecno Advance MGA Broker", () => {
  it("nessun testo indica ancora Via Po 102 o Via Michele Mercati 18", () => {
    const found = ROOTS.flatMap(files)
      .filter((path) => !SKIP.some((pattern) => pattern.test(path)))
      .filter((path) => /Via Po,? 102|Michele Mercati/i.test(readFileSync(path, "utf8")));
    expect(found).toEqual([]);
  });
});
