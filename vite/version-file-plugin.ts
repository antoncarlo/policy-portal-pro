// Scrive /version.json con l'identificativo e l'ora della build. Il portale lo usa per proporre il ricaricamento
// alle schede aperte dopo un nuovo deploy (src/components/UpdateNotifier.tsx); entrambi i siti lo usano per IndexNow:
// scripts/site/indexnow.mjs invia le pagine solo quando online c'e' la build che contiene la modifica.
import type { Plugin } from "vite";

export const versionFilePlugin = (buildId: string): Plugin => ({
  name: "policy-portal-version-file",
  apply: "build",
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "version.json",
      source: JSON.stringify({ buildId, builtAt: new Date().toISOString() }),
    });
  },
});
