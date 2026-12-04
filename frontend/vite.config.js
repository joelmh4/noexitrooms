import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En GitHub Pages la web está en https://joelmh4.github.io/noexitrooms/
// así que la versión compilada (build y preview) usa la base /noexitrooms/
// y con npm run dev se abre en http://localhost:5173/
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: command === "build" || isPreview ? "/noexitrooms/" : "/",
  server: { port: 5173 },
  build: { chunkSizeWarningLimit: 700 },
}));
