// Le pagine pubbliche del portale rimandano al sito aziendale tecnomga.com: e' il segnale, per chi legge e per i
// motori di ricerca, che i due siti sono della stessa societa' (il sito aziendale rimanda gia' al portale).
import { describe, expect, it } from "vitest";
import { COMPANY, LANGS, readSiteEnv } from "../../src/site/config";
import { contentFor } from "../../src/site/content";
import { renderPage } from "../../src/site/render";
import { listPages } from "../../src/site/routes";

const assets = { css: ["/assets/site-abc.css"], js: "/assets/site-abc.js" };
const env = readSiteEnv({});

describe("link from the portal's public pages to the company site", () => {
  it("every public page, in every language, links tecnomga.com in the footer with the name of the company", () => {
    expect(COMPANY.corporateSiteUrl).toBe("https://tecnomga.com/");
    for (const page of listPages()) {
      const html = renderPage(page.path, assets, env) as string;
      const footer = html.slice(html.indexOf("<footer"), html.indexOf("</footer>"));
      expect(footer, page.path).toContain(`<a href="https://tecnomga.com/">${contentFor(page.lang).footer.corporate}</a>`);
    }
  });

  it("names the company in each language", () => {
    expect(LANGS.map((lang) => contentFor(lang).footer.corporate)).toEqual(["Sito di Tecno Advance MGA Broker", "Tecno Advance MGA Broker website", "Tecno Advance MGA Broker 公司网站"]);
  });
});
