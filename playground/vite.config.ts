import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

// Tauri 项目里通常还会固定端口：server: { port: 1420, strictPort: true }
export default defineConfig({
  plugins: [react(), tailwindcss()],
  clearScreen: false,
  server: { port: 1430, strictPort: true },
  build: { target: "es2022" },
  resolve: { alias: { "@": path.resolve(__dirname, "src") } }
});
