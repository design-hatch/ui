import { globSync } from "node:fs";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** 基础库的源码，和组件库里只给组件内部用的 parts/ */
const sources = ["../packages/base-native/src", "../packages/mobile/src/parts"].map((dir) =>
  join(import.meta.dirname, dir),
);

/**
 * 加载移动端不依赖界面的一个文件。name 是文件名，不带目录和扩展名：文件名在这两处不重复。
 * 只在文件之间有引用时用：源码的引用不写扩展名，Node 认不出来，这里补上
 */
export async function loadNative(name: string) {
  hooks ??= registerHooks({
    resolve(specifier, context, next) {
      const inside = sources.some((dir) => context.parentURL?.startsWith(pathToFileURL(dir).href));
      return next(inside && specifier.startsWith(".") ? `${specifier}.ts` : specifier, context);
    },
  });
  const [file] = sources.flatMap((dir) =>
    globSync(`**/${name}.ts`, { cwd: dir }).map((found) => join(dir, found)),
  );
  if (!file) throw new Error(`基础库的 src/ 和组件库的 parts/ 里没有 ${name}.ts`);
  return import(pathToFileURL(file).href);
}

let hooks: ReturnType<typeof registerHooks> | undefined;
