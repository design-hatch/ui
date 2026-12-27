import tailwindcss from "@tailwindcss/vite";
import { uiPaths } from "@ui/registry-builder/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [uiPaths("web"), react(), tailwindcss()],
  // 5180 是管理后台的展示应用
  server: { port: 5190, strictPort: true },
});
