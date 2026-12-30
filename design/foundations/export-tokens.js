// 把变量导出成 JSON，供 packages/tokens 生成代码主题。结果写在打开的那份设计稿旁边。
// 共用变量：在 Pencil MCP 的 execute 里对 foundations.pen 运行 eval(ReadAsset("export-tokens.js"))，写成 tokens.json。
// 移动端每套组件库：对 mobile-<风格名>.lib.pen 运行，把整个文件的内容贴进 input，先改好下面的 style，写成 tokens-<风格名>.json。
(() => {
  // 移动端组件库的风格名，例如 soft、dense；导出共用变量时留空
  const style = "";
  const source = style ? `mobile-${style}.lib.pen` : "foundations.pen";
  const file = style ? `tokens-${style}.json` : "tokens.json";
  const { variables } = GetVariables();
  const ref = (v) => (typeof v === "string" && v.startsWith("$") ? `{${v.slice(1)}}` : v);
  const tokens = {};
  for (const name of Object.keys(variables).sort()) {
    const { type, value } = variables[name];
    if (!Array.isArray(value)) {
      tokens[name] = { type, value: ref(value) };
      continue;
    }
    const byMode = {};
    for (const entry of value) byMode[entry.theme.mode] = ref(entry.value);
    if (!("light" in byMode) || !("dark" in byMode)) throw new Error(`${name} 缺少浅色或深色的值`);
    tokens[name] = { type, value: { light: byMode.light, dark: byMode.dark } };
  }
  WriteAsset(file, JSON.stringify({ source, tokens }, null, 2) + "\n");
  Print(file, "tokens:", Object.keys(tokens).length);
})();
