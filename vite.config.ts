import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { pathToFileURL } from "url";
import { componentTagger } from "lovable-tagger";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/supabase/vite";

// [n73] Nova's pages (public/n3d/play.html): after the build each page's code is put into one file with a fingerprint in its name,
// so a page starts with few requests and old and new files never mix while a new version goes live. See tools/n3d/ready73/README.md.
// If it fails, the pages are published as they are in public/ and still work.
const novaPacks = () => {
  let out = "dist";
  return {
    name: "nova-packs",
    apply: "build" as const,
    configResolved(c: { root: string; build: { outDir: string } }) { out = path.resolve(c.root, c.build.outDir); },
    async closeBundle() {
      try {
        const m = await import(pathToFileURL(path.resolve(__dirname, "tools/n3d/ready73/pack.mjs")).href);
        await m.pack(path.join(out, "n3d"));
      } catch (e) {
        console.error("[packs] not made, the pages are published as they are:", e);
      }
    },
  };
};

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger(), mcpPlugin(), novaPacks()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
