import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // 组件源码里写的是装进项目以后的路径
    alias: { "@/components/ui": resolve(import.meta.dirname, "../../registry/admin/ui") },
  },
  // 5173 是 Vite 的默认端口，别的项目常用
  server: { port: 5180, strictPort: true },
});
