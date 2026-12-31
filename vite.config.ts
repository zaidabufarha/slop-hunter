import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // HarfBuzz starts its WebAssembly with a top-level await.
  build: { target: "es2022" },
  optimizeDeps: { exclude: ["harfbuzzjs"] },
});
