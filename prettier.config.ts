import type { Config } from "prettier";

export default {
  printWidth: 100,
  overrides: [
    {
      // 登记组件的文件，键是文件名，有的带连字符。同一组里统一加引号，不然有的加有的不加
      files: ["packages/*/catalog.ts", "registry/*/registry.ts"],
      options: { quoteProps: "consistent" },
    },
  ],
} satisfies Config;
