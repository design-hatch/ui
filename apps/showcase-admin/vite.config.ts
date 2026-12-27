import tailwindcss from "@tailwindcss/vite";
import { uiPaths } from "@ui/registry-builder/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [uiPaths("admin"), react(), tailwindcss()],
  // 5173 是 Vite 的默认端口，别的项目常用
  server: { port: 5180, strictPort: true },
});
