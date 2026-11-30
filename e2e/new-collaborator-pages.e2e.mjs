// Un collaboratore appena creato apre ogni pagina riservata del portale senza che cada («Something went wrong»)
// e senza richieste che il server rifiuta.
// Caso reale del 30/11/2026: collaboratore (ruolo agente, senza responsabile) con prodotti VIES e fideiussioni, lingua
// inglese, nessuna pratica; «Carica pratica» cadeva perche' il tipo "vies" non e' tra quelli del modulo. Le risposte
// delle funzioni del database sono quelle reali del server per un collaboratore senza pratiche.
//
//   npm run test:e2e -- new-collaborator-pages
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.env.E2E_BASE ?? "http://127.0.0.1:5300";
const SHOTS = new URL("./artifacts/responsive/", import.meta.url).pathname;
const AUDIT = process.env.AUDIT === "1";
mkdirSync(SHOTS, { recursive: true });
const REF = "nesblhtjqiavdfsrtfom";
const SUPA = `https://${REF}.supabase.co`;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const UID = "00000000-0000-4000-8000-000000000001";
const mkJwt = () => `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: UID, role: "authenticated", aud: "authenticated", email: "t@example.com", aal: "aal2", amr: [], session_id: "s1", exp: 4102444800 })}.firma123`;
const user = { id: UID, aud: "authenticated", role: "authenticated", email: "t@example.com", app_metadata: {}, user_metadata: { full_name: "Mario Admin" }, created_at: "2026-01-01T00:00:00Z", factors: [] };
const session = { access_token: mkJwt(), refresh_token: "r-1", expires_at: 4102444800, expires_in: 3600, token_type: "bearer", user };
const results = [];
const check = (name, ok, extra = "") => { results.push({ name, ok }); console.log(`${ok ? "OK  " : "FAIL"} ${name} ${ok ? "" : extra}`); };


// Collaboratore appena creato, come Ricky Fang il 30/11/2026: ruolo agente senza responsabile, prodotti VIES e
// fideiussioni, lingua inglese, nessuna pratica. Le risposte delle funzioni sono quelle reali del server per lui.
const PROFILES = [{ id: UID, email: "t@example.com", full_name: "Ricky Fang", phone: null, avatar_url: null, language: "en", theme: "light", timezone: "Europe/Rome", date_format: "DD/MM/YYYY", address: null, company_name: null, commission_bonus_tiers: [], default_commission_percentage: null, email_notifications: {}, must_change_password: false, created_at: "2026-11-30T10:00:51Z", updated_at: "2026-11-30T13:25:42Z" }];
const TABLES = {
  practices: [], clients: [], profiles: PROFILES,
  user_roles: [{ id: "r1", user_id: UID, role: "agente", parent_agent_id: null, created_at: "2026-11-30T10:00:51Z", created_by: null }],
  user_product_permissions: [{ id: "p1", user_id: UID, practice_type: "vies", created_at: "2026-11-30T10:00:51Z", created_by: null }, { id: "p2", user_id: UID, practice_type: "fidejussioni", created_at: "2026-11-30T10:00:51Z", created_by: null }],
  vies_batches: [], vies_fiscal_representatives: [], api_keys: [], system_settings: [], practice_events: [], practice_documents: [], practice_workflow: [], notifications: [], user_notification_settings: [], agent_settings: [],
  vies_jobs: [], vies_intake_lots: [], vies_batch_documents: [], outbound_deliveries: [], integration_events: [], api_logs: [], api_key_user_mapping: [], audit_log: [],
};
const RPCS = {
  get_dashboard_kpis: [{ current_period_practices: 0, current_period_premium: 0, current_period_commission: 0, previous_period_practices: 0, previous_period_premium: 0, previous_period_commission: 0, growth_practices: 0, growth_premium: 0, growth_commission: 0, avg_premium: 0, conversion_rate: 0, active_agents: 0, expiring_soon: 0 }],
  get_production_stats: [{ total_practices: 0, total_premium: 0, total_commission: 0, avg_premium: 0, practices_by_type: {}, practices_by_status: {}, practices_by_month: [], top_agents: [] }],
  get_hierarchical_financial_summary: [{ total_practices: 0, total_premium_amount: 0, total_commission_amount: 0, non_incassate_count: 0, non_incassate_amount: 0, incassate_count: 0, incassate_commission: 0, provvigioni_ricevute_count: 0, provvigioni_ricevute_amount: 0 }],
  get_renewal_stats: { expired: 0, upcoming: 0, expired_renewed: 0, upcoming_renewed: 0 },
  get_hierarchical_user_ids: [{ user_id: UID, full_name: "Ricky Fang", role: "agente" }],
  get_hierarchical_practices: [], get_practice_lots: [], get_upcoming_expiries: [], get_production_details: [], get_effective_commission_percentage: null,
};
const ids = ["00000000-0000-4000-8000-000000000401"]; const CLIENTS = [{ id: "x" }, { id: "00000000-0000-4000-8000-000000000502" }];
const ROUTES = [
  ["home", "/", false], ["blog", "/blog/", false], ["articolo", "/blog/garanzia-rappresentante-fiscale-e-garanzia-vies/", false], ["rappresentanti-fiscali", "/rappresentanti-fiscali/", false], ["accesso", "/auth", false], ["password-dimenticata", "/forgot-password", false], ["nuova-password", "/reset-password", false],
  ["cambio-password", "/change-password", true], ["dashboard", "/dashboard", true], ["carica-pratica", "/upload", true], ["pratiche", "/practices", true], ["pratiche-per-lotto", "/practices?stage=da_lavorare", true],
  ["dettaglio-pratica", `/practices/${ids[0]}`, true], ["clienti", "/clients", true], ["dettaglio-cliente", `/clients/${CLIENTS[1].id}`, true], ["impostazioni", "/settings", true], ["utenti", "/user-management", true],
  ["amministrazione", "/administration", true], ["scadenzario", "/expiry", true], ["report", "/reports", true], ["questionari", "/questionnaires", true], ["vies", "/vies", true], ["api-docs", "/api-docs", false], ["non-trovata", "/pagina-che-non-esiste", false],
];

// E2E_CHROMIUM: percorso di un Chromium gia' installato, se quello di Playwright non c'e'.
const browser = await chromium.launch(process.env.E2E_CHROMIUM ? { executablePath: process.env.E2E_CHROMIUM } : {});
const crashes = [];
// Richieste che il server rifiuta (400): user_roles non ha una relazione con profiles. Nessuna pagina deve farle.
const rejected = [];
for (const [name, path, signedIn] of ROUTES) {
  if (!signedIn) continue;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "en-GB" });
  const hdr = { "access-control-allow-origin": BASE, "access-control-allow-headers": "*", "access-control-allow-methods": "*", "access-control-expose-headers": "content-range" };
  await ctx.route(`${SUPA}/**`, async (route) => {
    const req = route.request(); const url = new URL(req.url()); const method = req.method(); const p = url.pathname;
    const json = (body, status = 200, extra = {}) => route.fulfill({ status, contentType: "application/json", headers: { ...hdr, ...extra }, body: JSON.stringify(body) });
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers: hdr });
    if (p.startsWith("/auth/v1/token")) return json(session);
    if (p.startsWith("/auth/v1/user")) return json(user);
    if (p.startsWith("/auth/v1/factors") || p.includes("/mfa")) return json([]);
    if (p.includes("/rpc/")) {
      const fn = p.split("/rpc/")[1];
      let body = {}; try { body = JSON.parse(req.postData() || "{}"); } catch {}
      if (fn === "has_role") return json(body._role === "agente");
      if (fn === "mfa_satisfied") return json(true);
      if (fn === "is_admin_or_service") return json(false);
      if (fn in RPCS) return json(RPCS[fn]);
      return json([]);
    }
    if (p.startsWith("/storage/")) return json({ error: "not found" }, 400);
    if (!p.startsWith("/rest/v1/")) return json({});
    const table = p.replace("/rest/v1/", "");
    if (table === "user_roles" && (url.searchParams.get("select") || "").includes("profiles(")) {
      rejected.push(`${name}: ${url.search}`);
      return json({ code: "PGRST200", message: "Could not find a relationship between 'user_roles' and 'profiles'" }, 400);
    }
    if (method !== "GET" && method !== "HEAD") return json([]);
    const wantsObject = (req.headers()["accept"] || "").includes("vnd.pgrst.object");
    let rows = [...(TABLES[table] ?? [])];
    for (const [k, v] of url.searchParams.entries()) {
      if (["select", "order", "limit", "offset", "or", "and"].includes(k)) continue;
      if (v.startsWith("eq.")) rows = rows.filter((row) => String(row[k]) === v.slice(3));
      else if (v.startsWith("in.(")) rows = rows.filter((row) => v.slice(4, -1).split(",").includes(String(row[k])));
    }
    const countHeader = (req.headers()["prefer"] || "").includes("count=exact") ? { "content-range": `${rows.length ? `0-${rows.length - 1}` : "*"}/${rows.length}` } : {};
    if (method === "HEAD") return route.fulfill({ status: 200, headers: { ...hdr, ...countHeader } });
    if (wantsObject) return rows.length ? json(rows[0], 200, countHeader) : json({ code: "PGRST116", message: "no rows" }, 406);
    return json(rows, 200, countHeader);
  });
  await ctx.route(`${BASE}/api/**`, (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, portals: [], keys: [], items: [], logs: [] }) }));
  await ctx.addInitScript(({ key, value }) => { try { localStorage.setItem("portal-language", "en"); localStorage.setItem(key, value); } catch {} }, { key: `sb-${REF}-auth-token`, value: JSON.stringify(session) });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
  page.on("console", (m) => { if (m.type() === "error") errors.push("console: " + m.text().slice(0, 400)); });
  try { await page.goto(`${BASE}${path}`, { waitUntil: "networkidle", timeout: 20000 }); await page.waitForTimeout(800); } catch (e) { errors.push("goto: " + String(e).slice(0, 120)); }
  const crashed = await page.evaluate(() => /Something went wrong|Qualcosa è andato storto|出错了/.test(document.body.innerText));
  console.log(`${crashed ? "CRASH" : "ok   "} ${name} ${path}`);
  if (crashed) { crashes.push(name); for (const e of errors.filter((x) => !x.includes("Failed to load resource")).slice(0, 4)) console.log("      " + e.replace(/\n/g, "\n      ")); }
  await ctx.close();
}
await browser.close();
console.log(`\npagine rotte: ${crashes.length ? crashes.join(", ") : "nessuna"}`);
if (rejected.length) console.log(`richieste rifiutate dal server: ${rejected.join(" | ")}`);
if (crashes.length || rejected.length) process.exit(1);
