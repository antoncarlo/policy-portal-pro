# Test del portale

*Cosa si controlla a ogni modifica, come lanciarlo in locale e come aggiungere una prova.*

## SECTION 01 — Cosa gira in CI

| Controllo | Comando | Cosa copre |
|---|---|---|
| Lint, tipi (app e API), regressioni | `npm run lint` · `npm run typecheck` · `npm run test:checks` | stile, errori di tipo, script di sorveglianza su VIES, importazioni delle funzioni |
| Prove sul server | `npm test` (Vitest) | funzioni delle API con un database finto: notifiche email, flusso delle pratiche e callback della compagnia, consegne in uscita, account e recupero password, rate limit, firma dei webhook, registro email, avvisi, rinnovi, termini delle integrazioni, offboarding, monitoraggio |
| Prove nel browser | `npm run test:e2e` (Playwright) | pagine reali con la rete simulata: accesso e 2FA, sezioni del flusso, lotti, bozza e documenti da firmare, notifiche, offboarding, registro di audit, rinnovi, pagina di errore, adattamento a telefono/iPad/PC, sito pubblico (senza JavaScript, lingue, modulo contatti, cookie, blog, articoli e pagine per pubblico), sito aziendale (senza JavaScript, menu, lingue, cookie, homepage, modulo di preventivo, pagine legali, apertura animata e video) |
| Audit dipendenze, build | `node scripts/audit-gate.mjs` · `npx vite build` | vulnerabilità alte e critiche, compilazione |
| Sito pubblico generato (dopo la build) | `npm run test:public-site` | tutte le pagine pubbliche come HTML completo (homepage, pagine per pubblico, blog con otto articoli per lingua), feed e sitemap, guscio del portale separato e non indicizzabile, peso di script, immagini e video (`docs/public-site.md`) |
| Sito aziendale generato (dopo la sua build) | `npm run build:corp` · `npm run test:corp-site` | le pagine di `tecnomga.com` come HTML completo in `sites/tecnomga/dist/`, segnali di indicizzazione coerenti tra pagine e `robots.txt`, `version.json` con l'ora della build, nessun guscio del portale (`docs/corporate-site.md`) |
| Migrazioni da zero (a mano, come «Supabase Preview») | `scripts/check-migrations-fresh.sh` | applica `supabase/migrations/*.sql` in ordine di nome su un Postgres 16 locale vuoto (cluster in `/tmp/pgsim`, porta 54329) con gli schemi `auth`, `storage` e `cron` simulati; si ferma al primo file che fallisce |
| Lettura dei file di un lotto VIES (a mano, dopo il controllo delle migrazioni) | `scripts/check-vies-batch-files-owner.sh` | sullo stesso Postgres locale: un lotto caricato da un amministratore e passato a un utente; il proprietario legge i file del suo lotto, un altro utente no, l'amministratore tutti |
| Migrazioni da zero come l'anteprima Supabase (a mano, serve Docker) | `npx supabase@2.118.0 start -x realtime,imgproxy,kong,mailpit,postgrest,postgres-meta,studio,edge-runtime,logflare,vector,supavisor` poi `npx supabase@2.118.0 db reset --local` | stack Supabase reale (Postgres 17, Auth e Storage con le loro tabelle): applica le migrazioni con le stesse regole del check, compreso il controllo delle versioni uniche |

Le prove nel browser girano in CI su `ubuntu-24.04` (runner fissato in `.github/workflows/ci.yml`): Playwright 1.56 non installa Chromium su Ubuntu 26.04, l'immagine a cui punta oggi `ubuntu-latest`. Si torna a `ubuntu-latest` quando Playwright viene aggiornato a una versione che la supporta.

## SECTION 02 — In locale

```bash
npm test                                   # tutte le prove sul server (≈ 30 s)
npx vitest run tests/server/renewals       # una sola
npx playwright install chromium            # una volta
npm run test:e2e                           # tutti gli scenari nel browser (≈ 3 min)
npm run test:e2e -- renewals audit         # solo quelli il cui nome contiene queste parole
AUDIT=1 ONLY=clienti,utenti VIEWPORT=telefono-390 npm run test:e2e -- responsive   # solo alcune pagine/larghezze, con le schermate in e2e/artifacts/responsive/
```

Le prove nel browser avviano da sole il server di sviluppo sulla porta 5300 (`E2E_PORT` per cambiarla) e salvano le schermate in `e2e/artifacts/` (non versionata). Gli scenari il cui nome comincia con `corp-` avviano anche il server del sito aziendale sulla porta 5301.

## SECTION 03 — Scrivere una prova

- **Server, regola isolata**: un file `tests/server/<nome>.test.ts` con `describe/it` e il database finto `tests/helpers/fakedb.ts` (stessa interfaccia del client Supabase: `from/select/insert/update/eq/in/…`). Per le richieste HTTP: `tests/helpers/http.ts`. Per sostituire il client reale: `vi.mock("@supabase/supabase-js")`.
- **Server, scenario lungo** (casella di posta finta, porte, ordine dei passaggi): come `tests/server/*-flow.test.ts`; usano `tests/helpers/suite.ts`, che esegue i controlli in ordine e li espone come test separati.
- **Browser**: un file `e2e/<nome>.e2e.mjs`; copiare lo schema di uno esistente (sessione finta, risposte di Supabase e `/api` simulate, verifiche con `check(...)`). Il runner lo trova da solo.

## SECTION 04 — Limiti noti

- Le prove con il database finto non vedono i trigger, le policy RLS e le funzioni SQL: quelle si verificano sul database (blocchi `DO` annullati, vedi le note delle migrazioni).
- Le prove nel browser simulano il server: non provano la consegna reale delle email né il collegamento con Vercel.
