import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: command === "build" || isPreview ? "/noexitrooms/" : "/",
  server: { port: 5173 },
  build: { chunkSizeWarningLimit: 700 },
}));
