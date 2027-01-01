// 把变量导出成 JSON，供 packages/tokens 生成代码主题。结果写在打开的那份设计稿旁边。
// 共用变量：在 Pencil MCP 的 execute 里对 foundations.pen 运行 eval(ReadAsset("export-tokens.js"))，写成 tokens.json。
// 移动端：对 mobile.lib.pen 运行，把整个文件的内容贴进 input，先把下面的 source 改成 mobile.lib.pen，写成移动端的 tokens.json。
(() => {
  // 打开的是哪一份设计稿，移动端改成 mobile.lib.pen
  const source = "foundations.pen";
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
  WriteAsset("tokens.json", JSON.stringify({ source, tokens }, null, 2) + "\n");
  Print(source, "tokens:", Object.keys(tokens).length);
})();
