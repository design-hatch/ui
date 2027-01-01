import type { Config } from "prettier";

export default {
  printWidth: 100,
  overrides: [
    {
      // 登记组件的文件，键是文件名，有的带连字符。同一组里统一加引号，不然有的加有的不加
      files: ["packages/*/catalog.ts", "registry/*/registry.ts"],
      options: { quoteProps: "consistent" },
    },
    {
      // 按钮按类型查样式的表，键里有 danger-solid 这样带连字符的，同样整张表加引号
      files: ["packages/*/src/basic/button.tsx", "registry/*/ui/basic/button.tsx"],
      options: { quoteProps: "consistent" },
    },
  ],
} satisfies Config;
