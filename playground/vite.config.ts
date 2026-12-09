import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

// 桌面壳（Wails 的 frontend:dev:serverUrl）要固定端口：strictPort 让端口被占时直接失败
export default defineConfig({
  plugins: [react(), tailwindcss()],
  clearScreen: false,
  server: { port: 1430, strictPort: true },
  build: { target: "es2022" },
  resolve: { alias: { "@": path.resolve(__dirname, "src") } }
});
