import { registerHooks } from "node:module";

/**
 * 加载移动端基础库里不依赖界面的一个文件，name 不带扩展名。
 * 只在文件之间有引用时用：源码的引用不写扩展名，Node 认不出来，这里补上
 */
export async function loadBase(name: string) {
  hooks ??= registerHooks({
    resolve(specifier, context, next) {
      const inBase = context.parentURL?.includes("/packages/base-native/src/");
      return next(inBase && specifier.startsWith(".") ? `${specifier}.ts` : specifier, context);
    },
  });
  return import(new URL(`../packages/base-native/src/${name}.ts`, import.meta.url).href);
}

let hooks: ReturnType<typeof registerHooks> | undefined;
