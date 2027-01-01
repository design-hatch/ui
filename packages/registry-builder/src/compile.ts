// 用应用打包时的 Babel 转换编译移动端各包的源码。有些错只在这一步出现，类型检查、测试和打包都看不出来：
// 例如手势配置里写展开，Worklets 的插件不认。
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { root } from "./items.ts";

/** 展示应用就是一个真正的应用：转换用它装的这一份。几个展示应用装的版本相同，取第一套的 */
export const APP = resolve(root, "apps/showcase-mobile-soft");
const app = createRequire(resolve(APP, "package.json"));

type Babel = {
  transformSync: (code: string, options: object) => unknown;
};

const PLATFORMS = ["ios", "android"];

/** 知道怎么改的错，补一句改法 */
const HINTS: [RegExp, string][] = [
  [
    /'SpreadElement' as to-be workletized argument/,
    "手势和动画 hook 的配置对象里不能用 ...，把属性逐个写出来，用不上的给 undefined",
  ],
];

/**
 * 编译一个文件，过得了返回 undefined，过不了返回“路径: 原因”。path 从仓库根目录写起。
 *
 * 应用没有自己的 Babel 配置时，Expo 用 babel-preset-expo，worklets 插件由它挂上。带 "worklet"
 * 或者手势、动画 hook 的文件，Expo 58 的新转换器也交回给它处理；别的文件走新转换器，这里查不到它
 */
export function compileError(path: string, content: string): string | undefined {
  const babel = app("@babel/core") as Babel;
  for (const platform of PLATFORMS) {
    try {
      babel.transformSync(content, {
        filename: resolve(root, path),
        babelrc: false,
        configFile: false,
        presets: [app.resolve("babel-preset-expo")],
        // Metro 调用时带的信息，预设按它决定转哪些
        caller: { name: "metro", bundler: "metro", engine: "hermes", platform },
      });
    } catch (error) {
      // Babel 的信息开头是绝对路径，后面可能跟着几屏源码
      const reason = (error as Error).message
        .split("\n")[0]
        ?.replace(`${resolve(root, path)}: `, "");
      const hint = HINTS.find(([pattern]) => pattern.test(reason ?? ""))?.[1];
      return `${path}: ${reason}${hint ? `；${hint}` : ""}（${platform}）`;
    }
  }
  return undefined;
}
