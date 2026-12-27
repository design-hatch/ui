import tailwindcss from "@tailwindcss/vite";
import { uiPaths } from "@ui/registry-builder/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const BASE_UI = [
  "accordion",
  "alert-dialog",
  "autocomplete",
  "avatar",
  "button",
  "checkbox",
  "collapsible",
  "combobox",
  "context-menu",
  "dialog",
  "field",
  "input",
  "listbox",
  "menu",
  "menubar",
  "merge-props",
  "number-field",
  "password-field",
  "popover",
  "radio",
  "radio-group",
  "scroll-area",
  "select",
  "slider",
  "switch",
  "tabs",
  "toast",
  "toolbar",
  "tooltip",
];

export default defineConfig({
  plugins: [uiPaths("desktop"), react(), tailwindcss()],
  // 一次备齐。不写的话，头一回用到某个包时会重新打包、整页刷新，正在操作的状态就没了
  optimizeDeps: {
    include: [
      ...BASE_UI.map((name) => `@base-ui/react/${name}`),
      "lucide-react",
      "react-day-picker",
      "@tiptap/react",
      "@tiptap/starter-kit",
    ],
  },
  // 5180、5190 给了管理后台和网站
  server: { port: 5200, strictPort: true },
});
