import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Link previews need full addresses. Vercel tells the build what the site's address is. */
function linkPreviewAddress(): Plugin {
  const host = process.env["VERCEL_PROJECT_PRODUCTION_URL"];
  return {
    name: "link-preview-address",
    transformIndexHtml: () =>
      host === undefined
        ? []
        : [
            { tag: "meta", attrs: { property: "og:url", content: `https://${host}/` } },
            {
              tag: "meta",
              attrs: { property: "og:image", content: `https://${host}/preview.png` },
            },
          ],
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), linkPreviewAddress()],
  // HarfBuzz starts its WebAssembly with a top-level await.
  build: { target: "es2022" },
  optimizeDeps: { exclude: ["harfbuzzjs"] },
});
