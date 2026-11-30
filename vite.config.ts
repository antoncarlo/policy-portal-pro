import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { publicSitePlugin } from "./vite/public-site-plugin";
import { versionFilePlugin } from "./vite/version-file-plugin";

// Identificativo univoco della build: viene incorporato nel bundle e scritto in
// /version.json, cosi' le schede aperte possono accorgersi di un nuovo deploy
// e proporre il ricaricamento (vedi src/components/UpdateNotifier.tsx).
const buildId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;


// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
  },
  define: {
    __BUILD_ID__: JSON.stringify(buildId),
    // Vercel Web Analytics solo nelle build fatte su Vercel: in locale e nelle prove lo script non esiste.
    __VERCEL_ANALYTICS__: JSON.stringify(process.env.VERCEL === "1"),
  },
  plugins: [react(), versionFilePlugin(buildId), publicSitePlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
