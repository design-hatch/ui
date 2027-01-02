import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { after, before, test } from "node:test";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";
import { type ComponentType, createElement, type ReactNode } from "react";
import { renderToString } from "react-dom/server";
import { createServer, type ViteDevServer } from "vite";

// 不开浏览器，把示例和页面渲染成 HTML 来查，不用等有人点进那一页才发现问题

type Provider = ComponentType<{ platform: string; children: ReactNode }>;

const root = join(import.meta.dirname, "..");
const router = createRouter({ routeTree: createRootRoute(), history: createMemoryHistory() });

let vite: ViteDevServer;
let PlatformProvider: Provider;
before(async () => {
  vite = await createServer({
    root,
    // 不和开着的展示应用、别的测试共用缓存，免得互相清掉
    cacheDir: "node_modules/.vite-server-render",
    logLevel: "error",
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
  ({ PlatformProvider } = (await vite.ssrLoadModule("@ui/desktop/platform")) as {
    PlatformProvider: Provider;
  });
});
after(() => vite.close());

/** 写重了的 id。Base UI 起的不看：同一个字段里的几个控件先用同一个，到浏览器里才分开 */
const repeatedIn = (html: string) => {
  const ids = [...html.matchAll(/\sid="(?!base-ui-)([^"]+)"/g)].map(([, id]) => id);
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
};

/** 没有字也没有名称的按钮和链接，读屏念不出是做什么的 */
const namelessIn = (html: string) =>
  [...html.matchAll(/<(button|a)\b([^>]*)>([\s\S]*?)<\/\1>/g)]
    .filter(
      ([, , attributes = "", content = ""]) =>
        !/\s(?:aria-label|aria-labelledby|title)="[^"]/.test(attributes) &&
        !/\salt="[^"]/.test(content) &&
        !content.replace(/<[^>]*>/g, "").trim(),
    )
    .map(([whole]) => whole.slice(0, 160));

/** 两个平台各渲染一遍：标题栏、菜单和按钮的先后都不一样。返回哪里不对，一次列全 */
function check(name: string, Content: ComponentType, more?: (html: string) => string | false) {
  return ["mac", "windows"].flatMap((platform) => {
    const say = (problem: string) => `${name}（${platform}）：${problem}`;
    let html: string;
    try {
      const content = createElement(PlatformProvider, {
        platform,
        children: createElement(Content),
      });
      html = renderToString(createElement(RouterContextProvider, { router, children: content }));
    } catch (error) {
      return say(`渲染报错，${String(error)}`);
    }
    const own = more?.(html);
    return [
      ...(html ? [] : [say("是空的")]),
      ...repeatedIn(html).map((id) => say(`id 重复，${id}`)),
      ...namelessIn(html).map((button) => say(`没有名称，${button}`)),
      ...(own ? [say(own)] : []),
    ];
  });
}

test("每个组件、成品的示例都能渲染，id 不重复，按钮都有名称", async () => {
  const problems: string[] = [];
  for (const folder of ["src/demos", "src/combos/products", "src/combos/matrices"]) {
    const files = readdirSync(join(root, folder), { recursive: true, encoding: "utf8" });
    const demos = files.filter((file) => file.endsWith(".tsx"));
    assert.notDeepEqual(demos, []);
    for (const file of demos) {
      const [Demo] = Object.values(await vite.ssrLoadModule(`/${folder}/${file}`));
      problems.push(...check(file, Demo as ComponentType));
    }
  }
  assert.deepEqual(problems, []);
});

test("每一屏都能渲染，只有一个大标题，id 不重复，按钮都有名称", async () => {
  const { SCREENS } = (await vite.ssrLoadModule("/src/layouts/catalog.ts")) as {
    SCREENS: Record<string, ComponentType>;
  };
  const problems = Object.entries(SCREENS).flatMap(([name, Screen]) =>
    check(name, Screen, (html) => {
      const titles = html.match(/<h1[ >]/g)?.length ?? 0;
      // 桌面上放着另一屏的，标题在那一屏里
      const wanted = html.includes("<iframe") ? 0 : 1;
      return titles !== wanted && `有 ${titles} 个 h1`;
    }),
  );
  assert.deepEqual(problems, []);
});

test("登记的屏名都在目录里", async () => {
  const { SCREENS } = await vite.ssrLoadModule("/src/layouts/catalog.ts");
  const { SCREEN_NAMES } = await vite.ssrLoadModule("/src/layouts/names.ts");
  const unknown = Object.keys(SCREENS).filter((name) => !SCREEN_NAMES.includes(name));
  assert.deepEqual(unknown, []);
});

test("Windows 应用菜单里每一项都有访问键，同一个菜单里不重复", async () => {
  const { APP_MENUS, menuLabel } = (await vite.ssrLoadModule("/src/layouts/commands.tsx")) as {
    APP_MENUS: Record<string, { label: string; groups: string[][] }[]>;
    menuLabel: (id: string, platform: string) => string;
  };
  const problems = (APP_MENUS["windows"] ?? []).flatMap(({ label, groups }) => {
    const keys = groups.flat().map((id) => /\((.)\)…?$/.exec(menuLabel(id, "windows"))?.[1] ?? id);
    return keys
      .filter((key, index) => key.length > 1 || keys.indexOf(key) !== index)
      .map((key) => `${label}：${key}`);
  });
  assert.deepEqual(problems, []);
});
