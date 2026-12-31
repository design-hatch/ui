import { globSync } from "node:fs";
import { registerHooks } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const source = join(import.meta.dirname, "../packages/base-native/src");

/**
 * 加载移动端基础库里不依赖界面的一个文件。name 是文件名，不带目录和扩展名：文件名在 src/ 里不重复。
 * 只在文件之间有引用时用：源码的引用不写扩展名，Node 认不出来，这里补上
 */
export async function loadBase(name: string) {
  hooks ??= registerHooks({
    resolve(specifier, context, next) {
      const inBase = context.parentURL?.startsWith(pathToFileURL(source).href);
      return next(inBase && specifier.startsWith(".") ? `${specifier}.ts` : specifier, context);
    },
  });
  const [file] = globSync(`**/${name}.ts`, { cwd: source });
  if (!file) throw new Error(`基础库的 src/ 里没有 ${name}.ts`);
  return import(pathToFileURL(join(source, file)).href);
}

let hooks: ReturnType<typeof registerHooks> | undefined;
