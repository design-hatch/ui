// 组件库的源码和展示应用要守的规则。每个函数返回不合规的地方，空数组就是通过。
import { posix } from "node:path";
import { allComponents, type Catalog } from "./config.ts";
import type { LibraryItem } from "./items.ts";

/** 引用同一个库里的文件时没写 .ts、.tsx 的地方：编译时只有写了的才会换成 .js */
export function bareImports(items: LibraryItem[]): string[] {
  return items.flatMap(({ path, content }) =>
    [...content.matchAll(/\b(?:from|import)\s*\(?\s*"(\.[^"]+)"/g)]
      .map(([, id = ""]) => id)
      .filter((id) => !/\.tsx?$/.test(id))
      .map((id) => `${path}: ${id}`),
  );
}

/** 类名开头对应主题里的哪一类变量；没列出的都是颜色 */
const THEME_PREFIXES: Record<string, string[]> = {
  rounded: ["radius"],
  shadow: ["shadow"],
  text: ["text", "color"],
  font: ["font", "font-weight"],
  leading: ["leading"],
  ease: ["ease"],
  duration: ["transition-duration"],
  h: ["height"],
  "min-h": ["height"],
  "max-h": ["height"],
  w: ["width", "container"],
  "min-w": ["container"],
  "max-w": ["container"],
  // 说明放在哪种底上，都是 @utility
  ground: [],
};

/**
 * 组件用到的颜色、圆角、字号、影子、高度、字重要在主题里，用到的 --ui- 变量要么在主题里，要么由组件自己给值。
 * css 是共用的主题加上这个端自己的 theme.css
 */
export function unknownThemeNames(items: LibraryItem[], css: string): string[] {
  const unknown: string[] = [];
  const sources = items.map(({ content }) => content).join("\n");
  /** 组件自己给值的：style 里的 "--ui-x"，类名里的 [--ui-x:…] */
  const isSet = (name: string) => new RegExp(`["'\`]${name}["'\`]|${name}:`).test(sources);
  for (const { name: item, content } of items) {
    for (const [, kind = "", name] of content.matchAll(
      // 中间可以带方向，例如 rounded-t-ui-3xl
      new RegExp(
        `\\b(bg|text|border|rounded|shadow|outline|ring|fill|stroke|divide|caret|font|leading|ease|duration|ground|(?:min-|max-)?[hw])(?:-[trblxyse]{1,2})?-ui-([a-z0-9-]+)`,
        "g",
      ),
    )) {
      const groups = THEME_PREFIXES[kind] ?? ["color"];
      const known =
        groups.some((group) => css.includes(`--${group}-ui-${name}:`)) ||
        // 移动端的 font-ui-semibold 这类，字体和字重一起换，是主题里的 @utility
        css.includes(`@utility ${kind}-ui-${name} {`);
      if (!known) unknown.push(`${item}: ${kind}-ui-${name}`);
    }
    // 任意值里直接写变量的，例如 shadow-[inset_0_0_0_2px_var(--color-ui-bg-surface)]
    for (const [, name] of content.matchAll(new RegExp(`var\\((--[a-z-]+-ui-[a-z0-9-]+)\\)`, "g")))
      if (!css.includes(`${name}:`)) unknown.push(`${item}: ${name}`);
    // 写成 bg-(--ui-field-bg) 的，错一个字母类名照样生成，只是没有颜色
    for (const [, name = ""] of content.matchAll(/\((--ui-[a-z0-9-]+)(?=[,)])/g))
      if (!css.includes(`${name}:`) && !isSet(name)) unknown.push(`${item}: ${name}`);
    for (const [, token] of content.matchAll(/useColor\("([a-z-]+)"\)/g))
      if (!css.includes(`--color-ui-${token}:`)) unknown.push(`${item}: ${token}`);
  }
  return unknown;
}

/** 颜色不能写死，登记了 officialColors 的除外 */
export function hardcodedColors(items: LibraryItem[], catalog: Catalog): string[] {
  const components = allComponents(catalog);
  return items
    .filter(({ name }) => !components[name]?.officialColors)
    .filter(({ content }) => /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(content))
    .map(({ name }) => name);
}

/**
 * motion.ts 里的时长和缓动要和设计变量一致。那里引用了 react-native-reanimated，Node 里加载不了，所以比对源码。
 * tokens 是 tokens.json 里的变量
 */
export function motionMismatches(
  source: string,
  tokens: Readonly<Record<string, { value: unknown }>>,
): string[] {
  return Object.entries(tokens).flatMap(([name, { value }]) => {
    const [, kind, key] = /^(duration|easing)-(.+)$/.exec(name) ?? [];
    if (!kind) return [];
    const expected =
      kind === "duration"
        ? `${key}: ${value}`
        : `${key}: ${String(value).replace("cubic-bezier", "Easing.bezier")}`;
    return source.includes(expected) ? [] : [`${name} 应为 ${value}`];
  });
}

/**
 * 对外的组件在展示应用里都要有示例，分类目录和文件名跟组件的一样；组件删掉了，示例也要删。
 * files 是示例目录里的文件，例如 basic/button.tsx
 */
export function demoMismatches(catalog: Catalog, files: readonly string[]): string[] {
  const expected = Object.entries(catalog.groups).flatMap(([group, { components }]) =>
    Object.keys(components).map((name) => `${group}/${name}.tsx`),
  );
  return [
    ...expected.filter((file) => !files.includes(file)).map((file) => `缺 ${file}`),
    ...files.filter((file) => !expected.includes(file)).map((file) => `多出 ${file}`),
  ];
}

/**
 * 展示应用不能引用只给组件内部用的部件；files 是展示应用的源码，键是路径。
 * 按组件库的包名和指到组件库目录里的相对路径两种写法查
 */
export function importedParts(files: ReadonlyMap<string, string>): string[] {
  return [...files].flatMap(([path, content]) =>
    [
      ...content.matchAll(/"(?:@ui\/[\w-]+|(?:\.\.\/)+packages\/[\w-]+\/src)\/(parts\/[^"]+)"/g),
    ].map(([, id]) => `${path}: ${id}`),
  );
}

/** 展示应用里一类文件能引用什么。路径都相对 src/，以 / 结尾的是整个目录，包名照原样写 */
export type DirectionRule = {
  /** 管哪些文件，例如 layouts/ */
  from: string;
  /** 其中不管的，例如 layouts/screens/ */
  except?: readonly string[];
  /** 相对路径只能引用这些，不写就不限 */
  only?: readonly string[];
  /** 不能引用的目录、文件或包 */
  not?: readonly string[];
};

const within = (target: string, pattern: string) =>
  pattern.endsWith("/")
    ? target.startsWith(pattern)
    : target === pattern || target.startsWith(`${pattern}/`);

/**
 * 展示应用里的引用方向，例如页面不引用示例数据和路由；files 是展示应用的源码，键是相对 src/ 的路径。
 * 返回不合规的引用，写成“文件 → 引用的东西”
 */
export function wrongDirections(
  files: ReadonlyMap<string, string>,
  rules: readonly DirectionRule[],
): string[] {
  return [...files].flatMap(([path, content]) => {
    const applied = rules.filter(
      ({ from, except = [] }) =>
        within(path, from) && !except.some((skipped) => within(path, skipped)),
    );
    if (applied.length === 0) return [];
    const ids = [...content.matchAll(/(?:from |require\(|^import )"([^"]+)"/gm)].map(
      ([, id = ""]) => id,
    );
    return [...new Set(ids)].flatMap((id) => {
      const relative = id.startsWith(".");
      // 不带扩展名，例如 samples/data；跑到 src/ 外面的以 ../ 开头
      const target = relative ? posix.join(posix.dirname(path), id) : id;
      const wrong = applied.some(
        ({ only, not = [] }) =>
          not.some((pattern) => within(target, pattern)) ||
          (relative && only !== undefined && !only.some((pattern) => within(target, pattern))),
      );
      return wrong ? [`${path} → ${target}`] : [];
    });
  });
}

// 下面的查源码里容易出错、又看不出来的写法，每处写成“文件:行 是什么”。

/** 字符串，或者括号和 >。找配对的括号时整段跳过字符串 */
const PARTS = /"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`|[()[\]{}>]/g;

/** 从 start 读到外层的第一个 end，里面成对的括号和字符串整个跳过 */
function readTo(source: string, start: number, end: ")" | "}" | ">"): string {
  let depth = 0;
  for (const { 0: part, index } of source.slice(start).matchAll(PARTS)) {
    if (depth === 0 && part === end) return source.slice(start, start + index);
    if ("([{".includes(part)) depth++;
    else if (")]}".includes(part)) depth--;
  }
  return source.slice(start);
}

/** 在每个文件里找一种写法。find 收到的源码去掉了注释，行数不变 */
function findIn(
  items: LibraryItem[],
  find: (source: string) => Iterable<{ index: number; what: string }>,
): string[] {
  return items.flatMap(({ path, content }) => {
    const source = content.replace(
      /"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`|\/\*[\s\S]*?\*\/|\/\/.*/g,
      (part) => (part.startsWith("/") ? part.replace(/[^\n]/g, " ") : part),
    );
    const line = (index: number) => source.slice(0, index).split("\n").length;
    return [...find(source)].map(({ index, what }) => `${path}:${line(index)} ${what}`);
  });
}

/** 一处类名：className 的值、单独写的 cx(…)，或者存成常量的一串 */
function* classLists(source: string) {
  let end = 0;
  for (const { 0: opening, index } of source.matchAll(/\bclassName=\{|\bcx\(|"[^"\n]*"|`[^`]*`/g)) {
    // className={cx("…")} 里面的已经算在外面那处
    if (index < end) continue;
    const isWhole = !/[{(]$/.test(opening);
    end = index + opening.length;
    const text = isWhole ? opening : readTo(source, end, opening.endsWith("{") ? "}" : ")");
    if (!isWhole) end += text.length;
    yield { index, text };
  }
}

/** 名字是 tag 的标签：开头里写的参数，和里面的内容 */
function* elements(source: string, tag: RegExp) {
  for (const { 0: opening, 1: name = "", index } of source.matchAll(tag)) {
    const start = index + opening.length;
    const props = readTo(source, start, ">");
    const rest = source.slice(start + props.length + 1);
    const isClosed = props.endsWith("/") || !rest.includes(`</${name}>`);
    yield { index, name, props, body: isClosed ? "" : rest.slice(0, rest.indexOf(`</${name}>`)) };
  }
}

/** 类型写成 ReactNode 的参数里，直接放进 body 的那几个：{label}、{error ?? hint}、{open && note} */
function nodesIn(source: string, body: string): string[] {
  const nodes = new Set([...source.matchAll(/\b(\w+)\??:\s*ReactNode\b/g)].map(([, name]) => name));
  return [...body.matchAll(/\{/g)].flatMap(({ index }) =>
    [
      ...readTo(body, index + 1, "}").matchAll(
        /(?:^|\?\??|&&|\|\||:)\s*(\w+)\s*(?=$|\?\?|\|\||:)/g,
      ),
    ].flatMap(([, name = ""]) => (nodes.has(name) ? [name] : [])),
  );
}

/**
 * outline-none 和描边不能写在同一处。Tailwind 的 outline-none 会把描边的样式整个设成 none，
 * 后面的 focus-visible:outline-2 只有粗细，什么也画不出来。真的要一起用，再写一个 focus-visible:outline-solid；
 * 条件更宽的也行，例如 forced-colors:outline-solid 管得到 forced-colors:focus-visible:outline-2。
 * 画在 ::before、::after 或者里面的元素上的不受影响
 */
export function cancelledOutlines(items: LibraryItem[]): string[] {
  return findIn(items, function* (source) {
    for (const { index, text } of classLists(source)) {
      if (!/(?<![\w:-])outline-none(?![\w-])/.test(text)) continue;
      // 每条描边写在哪些条件下：forced-colors:focus-visible:outline-2 是 ["forced-colors", "focus-visible"]
      const outlines = [
        ...text.matchAll(/(?<![^\s"`])((?:[^\s"`:]+:)*)outline(-\d+|-solid)?(?![\w-])/g),
      ]
        .filter(([, when = ""]) => !/(?:before|after|\*):|\[&/.test(when))
        .map(([, when = "", kind]) => ({
          when: when.split(":").filter(Boolean),
          solid: kind === "-solid",
        }));
      const isSolid = (when: string[]) =>
        outlines.some((one) => one.solid && one.when.every((name) => when.includes(name)));
      if (
        outlines.some(({ when }) => !isSolid(when)) ||
        /\bfocus(?:Outer|Inner|Ring|Edge)\b/.test(text)
      )
        yield { index, what: "outline-none 会让描边画不出来" };
    }
  });
}

/** 一直在页面里的滚动区（sticky）不写 overscroll-contain：滚轮停在它上面时，整页就滚不动了 */
export function trappedWheels(items: LibraryItem[]): string[] {
  return findIn(items, function* (source) {
    for (const { index, text } of classLists(source))
      if (
        /(?<![\w-])sticky(?![\w-])/.test(text) &&
        /(?<![\w-])overscroll-(?:y-)?contain/.test(text)
      )
        yield { index, what: "sticky 的滚动区写了 overscroll-contain" };
  });
}

/** useImperativeHandle 要写依赖，不然每次渲染都换一个新的对象，外面拿它当依赖的 effect 会跟着重跑 */
export function handlesWithoutDeps(items: LibraryItem[]): string[] {
  return findIn(items, function* (source) {
    for (const { 0: opening, index } of source.matchAll(/\buseImperativeHandle\(/g))
      if (!/\]\s*,?\s*$/.test(readTo(source, index + opening.length, ")")))
        yield { index, what: "useImperativeHandle 没有写依赖" };
  });
}

/**
 * 能放任意内容的参数外面不能是 <p>：传进来一个 <ul> 或 <div>，浏览器会在它前面把 <p> 收掉，样子和层级都乱了。
 * Base UI 的 .Description 默认也是 <p>，放这样的参数时要写 render={<div />}
 */
export function nodesInParagraphs(items: LibraryItem[]): string[] {
  return findIn(items, function* (source) {
    for (const { index, name, props, body } of elements(source, /<(p|\w+\.Description)(?=[\s>])/g))
      if (!/\brender=/.test(props))
        for (const node of nodesIn(source, body)) yield { index, what: `<${name}> 里放了 ${node}` };
  });
}

/** <button> 要写 type：默认是 submit，放进表单里点一下就把表单交了 */
export function untypedButtons(items: LibraryItem[]): string[] {
  return findIn(items, function* (source) {
    for (const { index, props } of elements(source, /<(button)(?=[\s>])/g))
      if (!/\btype=/.test(props)) yield { index, what: "<button> 没有写 type" };
  });
}

/** 细线用 border 或 outline 画。1px 的色块和影子在 Windows 125%、150% 缩放下落不到整个像素上，会发虚 */
export function blurryLines(items: LibraryItem[]): string[] {
  return findIn(items, function* (source) {
    for (const { index, text } of classLists(source))
      for (const [, name = ""] of text.matchAll(
        /(?<![\w-])((?:[hw]|size)-px|(?:inset-)?ring-1)(?![\w-])/g,
      ))
        yield { index, what: `细线用了 ${name}` };
  });
}

/** 弹层要写 container，挂进窗口框里。不写就挂到 body 上，超出窗口的圆角，也收不到窗口的平台和焦点 */
export function loosePortals(items: LibraryItem[]): string[] {
  return findIn(items, function* (source) {
    for (const { index, name, props } of elements(source, /<(\w+\.Portal)(?=[\s/>])/g))
      if (!/\bcontainer=/.test(props)) yield { index, what: `${name} 没有写 container` };
  });
}

/**
 * 快捷键走 common/shortcut.ts，不自己拿 event.key 比字母：开着大写锁定是 “K”，macOS 按着 Option 是 “˚”，
 * 俄语键盘上是 “л”，都认不出来。Enter、Escape、方向键不受影响，可以直接比
 */
export function comparedLetters(items: LibraryItem[]): string[] {
  return findIn(items, function* (source) {
    const key = String.raw`\bkey(?:\.to(?:Lower|Upper)Case\(\))?`;
    for (const { 0: what, index } of source.matchAll(
      new RegExp(`${key}\\s*[!=]==?\\s*"[a-z0-9]"`, "gi"),
    ))
      yield { index, what };
    for (const { 0: opening, index } of source.matchAll(
      new RegExp(`\\bswitch \\((?:\\w+\\.)*${key}\\) \\{`, "g"),
    ))
      for (const [what] of readTo(source, index + opening.length, "}").matchAll(
        /case "[a-z0-9]"/gi,
      ))
        yield { index, what };
  });
}

/**
 * 位置和大小相对窗口框，不相对浏览器：不写 fixed、h-screen、100vh。窗口框比浏览器小，写了就会跑到框外面。
 * 三种除外：拖动时盖住整个屏幕、只为了光标不变的那一层；没有窗口框时才用 fixed 的；压在最底下、给拖动拍图用的
 */
export function viewportSizes(items: LibraryItem[]): string[] {
  return findIn(items, function* (source) {
    for (const { index, text } of classLists(source)) {
      if (
        /(?<![\w-])fixed(?![\w-])/.test(text) &&
        !/\bcursor(?!-(?:default|pointer))|(?<![\w-])(?:absolute(?![\w-])|-z-)/.test(text)
      )
        yield { index, what: "用了 fixed" };
      for (const [name] of text.matchAll(
        /(?<![\w-])(?:(?:min-|max-)?[hw]-|size-)(?:screen|[dls]?v[hw])(?![\w-])|\b\d+[dls]?vh\b/g,
      ))
        yield { index, what: `用了 ${name}` };
    }
  });
}
