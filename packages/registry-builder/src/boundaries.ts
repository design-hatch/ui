// 守住基础库和组件库边界的检查。按语法树读源码，注释和说明文字里提到不算。
// 每个函数返回不合规的地方，写成“文件:行 是什么；怎么改”，空数组就是通过。
import { posix } from "node:path";
import ts from "typescript";

/** 行为基础库 */
export type Base = {
  /** 包名 */
  name: string;
  /** 从仓库根目录写起 */
  dir: string;
};

/** 移动端用的 */
export const NATIVE: Base = { name: "@ui/base-native", dir: "packages/base-native" };
/** 管理后台、网站、桌面端用的 */
export const WEB: Base = { name: "@ui/base-web", dir: "packages/base-web" };
export const BASES: readonly Base[] = [NATIVE, WEB];

/** 这个包用哪个基础库。基础库自己不用别的 */
export function baseOf(name: string): Base | undefined {
  if (BASES.some((base) => base.name === name) || name === "@ui/tokens") return undefined;
  return name === "@ui/mobile" ? NATIVE : WEB;
}

/** 键是相对仓库根目录的路径，用 / 分隔 */
type Files = ReadonlyMap<string, string>;

const parse = (path: string, content: string) =>
  ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);

const lineOf = (file: ts.SourceFile, node: ts.Node) =>
  file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;

function walk(node: ts.Node, visit: (node: ts.Node) => void) {
  visit(node);
  ts.forEachChild(node, (child) => walk(child, visit));
}

type Reference = { specifier: string; node: ts.Node; typeOnly: boolean };

/** 引用了哪些地方：import、export … from、import()、require() 和类型里的 import("…") */
function references(file: ts.SourceFile): Reference[] {
  const found: Reference[] = [];
  walk(file, (node) => {
    let specifier: ts.Node | undefined;
    let typeOnly = false;
    if (ts.isImportDeclaration(node)) {
      specifier = node.moduleSpecifier;
      typeOnly = node.importClause?.phaseModifier === ts.SyntaxKind.TypeKeyword;
    } else if (ts.isExportDeclaration(node)) {
      specifier = node.moduleSpecifier;
      typeOnly = node.isTypeOnly;
    } else if (
      ts.isCallExpression(node) &&
      (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === "require"))
    ) {
      specifier = node.arguments[0];
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
      specifier = node.argument.literal;
      typeOnly = true;
    }
    if (specifier && ts.isStringLiteralLike(specifier))
      found.push({ specifier: specifier.text, node: specifier, typeOnly });
  });
  return found;
}

/** 样式文件里的引用，注释不算 */
function cssReferences(content: string) {
  const bare = content.replace(/\/\*[\s\S]*?\*\//g, (part) => part.replace(/[^\n]/g, " "));
  return [
    ...bare.matchAll(/@(?:import|source|reference|plugin)\s+(?:not\s+)?["']([^"']+)["']/g),
  ].map(({ 1: specifier = "", index }) => ({
    specifier,
    line: bare.slice(0, index).split("\n").length,
  }));
}

/** 一个文件里的引用和所在的行 */
function referenceLines(path: string, content: string) {
  if (path.endsWith(".css")) return cssReferences(content);
  const file = parse(path, content);
  return references(file).map(({ specifier, node }) => ({
    specifier,
    line: lineOf(file, node),
  }));
}

const within = (specifier: string, name: string) =>
  specifier === name || specifier.startsWith(`${name}/`);

const DEPENDENCY_FIELDS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
];

/** package.json 里登记的依赖和所在的行 */
function declared(content: string) {
  const manifest = JSON.parse(content) as Record<string, Record<string, string> | undefined>;
  const lines = content.split("\n");
  return DEPENDENCY_FIELDS.flatMap((field) =>
    Object.keys(manifest[field] ?? {}).map((name) => ({
      name,
      field,
      line: lines.findIndex((text) => text.includes(`"${name}":`)) + 1,
    })),
  );
}

// 一、基础库不带外观

/** 样式引擎 */
const STYLING = ["nativewind", "react-native-css", "tailwindcss"];
const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/i;
const COLOR_FUNCTION = /\b(?:rgb|hsl)a?\(/i;
/** 名字是颜色的属性和参数，例如 color、backgroundColor、tintColor */
const COLOR_NAME = /(?:^c|C)olor$|^(?:fill|stroke)$/;

/** 组件库的类名和变量名的前缀 */
const PREFIX = /(?<![a-zA-Z])ui-(?=[a-z0-9]|$)/;

/** files 是基础库的源码和 package.json */
export function appearanceInBase(files: Files): string[] {
  return [...files].flatMap(([path, content]) => {
    const found = new Set<string>();
    const report = (line: number, what: string, fix: string) =>
      found.add(`${path}:${line} ${what}；${fix}`);
    const noStyling = "基础库不带样式，类名和样式留在组件库里写";

    if (path.endsWith("package.json")) {
      for (const { name, line } of declared(content))
        if (STYLING.includes(name)) report(line, `依赖了 ${name}`, noStyling);
      return [...found];
    }
    if (path.endsWith(".css")) return [`${path}:1 基础库里有样式文件；挪到组件库的 src/ 里`];

    const file = parse(path, content);
    for (const { specifier, node } of references(file))
      if (STYLING.some((name) => within(specifier, name)))
        report(lineOf(file, node), `引用了 ${specifier}`, noStyling);

    const color = "颜色由组件库传进来，例如做成参数或插槽";
    walk(file, (node) => {
      if (ts.isIdentifier(node) || ts.isStringLiteralLike(node)) {
        const line = lineOf(file, node);
        if (/classnames?$/i.test(node.text))
          report(line, `出现了 ${node.text}`, "只返回状态和要展开的属性，类名由组件库写");
        if (/^(?:fontSize|font-size)$/.test(node.text))
          report(line, "写了字号", "文字由组件库画，基础库不定字号");
      }
      if (
        ts.isStringLiteralLike(node) ||
        ts.isTemplateHead(node) ||
        ts.isTemplateMiddle(node) ||
        ts.isTemplateTail(node)
      ) {
        const line = lineOf(file, node);
        if (HEX.test(node.text) || COLOR_FUNCTION.test(node.text))
          report(line, `写了颜色值 ${node.text}`, color);
        if (PREFIX.test(node.text))
          report(line, `出现了组件库的前缀：${node.text}`, "带前缀的类名和变量名只写在组件库里");
      }
      // 放在颜色属性里的字符串，例如 white、transparent，不靠格式也认得出是颜色值
      if (
        (ts.isPropertyAssignment(node) ||
          ts.isJsxAttribute(node) ||
          ts.isVariableDeclaration(node) ||
          ts.isParameter(node) ||
          ts.isBindingElement(node)) &&
        node.initializer &&
        (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) &&
        COLOR_NAME.test(node.name.text)
      )
        walk(node.initializer, (value) => {
          // color={mode === "dark" ? a : b} 里比较用的字符串不是颜色
          const compared =
            ts.isBinaryExpression(value.parent) &&
            /[=!]==?/.test(value.parent.operatorToken.getText(file));
          if (ts.isStringLiteralLike(value) && value.text !== "" && !compared)
            report(lineOf(file, value), `写了颜色值 ${value.text}`, color);
        });
    });
    return [...found];
  });
}

// 二、基础库不引用组件库

export type Package = {
  /** 从仓库根目录写起，例如 packages/mobile */
  dir: string;
  name: string;
};

/** files 是基础库的源码和 package.json，libraries 是组件库 */
export function librariesInBase(files: Files, libraries: readonly Package[]): string[] {
  const fix = "基础库不认识组件库，需要的东西让组件库当参数传进来";
  return [...files].flatMap(([path, content]) => {
    if (path.endsWith("package.json"))
      return declared(content)
        .filter(({ name }) => libraries.some((library) => library.name === name))
        .map(({ name, line }) => `${path}:${line} 依赖了 ${name}；${fix}`);
    return referenceLines(path, content)
      .filter(({ specifier }) => {
        const target = specifier.startsWith(".")
          ? posix.join(posix.dirname(path), specifier)
          : undefined;
        return libraries.some(({ name, dir }) =>
          target ? within(target, dir) : within(specifier, name),
        );
      })
      .map(({ specifier, line }) => `${path}:${line} 引用了 ${specifier}；${fix}`);
  });
}

// 三、组件不直接碰系统的弹层和键盘

/** 可以不经过基础库的文件，组件库的 src/ 里按文件名认，不带后缀。加进来要写明原因 */
export const NOT_THROUGH_BASE: readonly string[] = [
  // 弹出菜单前先收键盘，只调用一次 dismiss，没有要抹平的系统差异
  "use-long-press-menu",
  // 轻提示要让到键盘上面，听系统的弹出、收起事件拿键盘高度
  "toasts",
];

/** 不许直接用的东西：从哪个包来，换成基础库的什么 */
const RESTRICTED: Record<string, { from: string; instead: string }> = {
  Modal: { from: "react-native", instead: `${NATIVE.name}/overlay 的 Overlay` },
  Keyboard: { from: "react-native", instead: `${NATIVE.name}/keyboard` },
};

const RESTRICTED_FROM = new Set(Object.values(RESTRICTED).map(({ from }) => from));

/** 一个文件直接用到的受限名字和所在的行。改名引入、整个引入后再取用都算；只引类型不算 */
function restrictedUses(file: ts.SourceFile) {
  const uses: { name: string; line: number }[] = [];
  /** 整个引进来的包，键是本地的名字 */
  const namespaces = new Map<string, string>();
  const use = (name: string, from: string, node: ts.Node) => {
    if (RESTRICTED[name]?.from === from) uses.push({ name, line: lineOf(file, node) });
  };
  const required = (node: ts.Node | undefined) =>
    node &&
    ts.isCallExpression(node) &&
    ts.isIdentifier(node.expression) &&
    node.expression.text === "require" &&
    node.arguments[0] &&
    ts.isStringLiteral(node.arguments[0])
      ? node.arguments[0].text
      : undefined;

  walk(file, (node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const from = node.moduleSpecifier.text;
      const clause = node.importClause;
      if (!RESTRICTED_FROM.has(from) || clause?.phaseModifier === ts.SyntaxKind.TypeKeyword) return;
      if (clause?.name) namespaces.set(clause.name.text, from);
      const bindings = clause?.namedBindings;
      if (bindings && ts.isNamespaceImport(bindings)) namespaces.set(bindings.name.text, from);
      else
        for (const element of bindings?.elements ?? [])
          if (!element.isTypeOnly) use((element.propertyName ?? element.name).text, from, element);
    } else if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      !node.isTypeOnly
    ) {
      const from = node.moduleSpecifier.text;
      if (node.exportClause && ts.isNamedExports(node.exportClause))
        for (const element of node.exportClause.elements) {
          if (!element.isTypeOnly) use((element.propertyName ?? element.name).text, from, element);
        }
      else for (const name of Object.keys(RESTRICTED)) use(name, from, node);
    } else if (ts.isVariableDeclaration(node)) {
      const from = required(node.initializer);
      if (from && ts.isIdentifier(node.name)) namespaces.set(node.name.text, from);
    }
  });

  walk(file, (node) => {
    if (ts.isPropertyAccessExpression(node)) {
      const from = ts.isIdentifier(node.expression)
        ? namespaces.get(node.expression.text)
        : required(node.expression);
      if (from) use(node.name.text, from, node);
    } else if (ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name)) {
      // const { Modal } = require("react-native") 或者 = RN
      const from =
        required(node.initializer) ??
        (node.initializer && ts.isIdentifier(node.initializer)
          ? namespaces.get(node.initializer.text)
          : undefined);
      if (from)
        for (const element of node.name.elements)
          use((element.propertyName ?? element.name).getText(file), from, element);
    }
  });
  return uses;
}

/** files 是组件库 src/ 里的源码，除了 except 里的都查 */
export function bypassedBase(files: Files, except: readonly string[] = NOT_THROUGH_BASE): string[] {
  const name = (path: string) => posix.basename(path).replace(/\.tsx?$/, "");
  return [...files]
    .filter(([path]) => /\.tsx?$/.test(path) && !except.includes(name(path)))
    .flatMap(([path, content]) =>
      restrictedUses(parse(path, content)).map(
        ({ name: used, line }) =>
          `${path}:${line} 直接用了 ${used}；改用 ${RESTRICTED[used]?.instead}`,
      ),
    );
}

// 四、名字不带业务

/**
 * 组件库的名字里不许出现的业务词：说的是某一类应用里的内容，不是位置和长相。带这些词的是成品，
 * 由应用在自己的 components/ 里拼，见 docs/structure.md 的“什么能进组件库”。
 * 按词比，不按字母比：place 不会查出 placeholder；带连字符的要连着出现，例如 sign-in 对 SignIn、signIn。
 * order、share、follow 这类另有通用意思的没列
 */
export const BUSINESS_WORDS: readonly string[] = [
  "upload",
  "comment",
  "chat",
  "conversation",
  "permission",
  "scan",
  "qr",
  "map",
  "marker",
  "place",
  "location",
  "locate",
  "payment",
  "pay",
  "checkout",
  "cart",
  "product",
  "goods",
  "price",
  "pricing",
  "coupon",
  "login",
  "sign-in",
  "sign-up",
  "social",
  "wechat",
  "alipay",
  "user",
  "person",
  "people",
  "account",
  "org",
  "organization",
  "profile",
  "member",
  "vip",
  "unread",
  "online",
  "like",
  "favorite",
  "photo",
  "kanban",
  "activity",
  "inbox",
  "mail",
  "testimonial",
  "newsletter",
  "subscribe",
  "cookie",
];

/**
 * 只在参数名和取值里不许出现的：说的是放进去的内容。位置按位置起名（leading、header、badge），
 * 放头像还是放图由应用定。组件自己可以叫 Avatar
 */
export const CONTENT_WORDS: readonly string[] = ["avatar", "thumbnail", "cover", "logo"];

/** catalog.ts 的标题里不许出现的 */
export const BUSINESS_TITLES: readonly string[] = [
  "上传",
  "评论",
  "聊天",
  "会话",
  "消息",
  "权限",
  "扫码",
  "地图",
  "地点",
  "定位",
  "支付",
  "购物",
  "商品",
  "订单",
  "价格",
  "优惠",
  "登录",
  "注册",
  "未读",
  "在线",
  "点赞",
  "收藏",
  "关注",
  "图文",
  "看板",
  "组织",
  "成员",
  "账号",
  "评价",
  "订阅",
];

/** 一个名字拆成小写的词：PhotoCard、photo-card、photoCard 都是 photo、card */
const wordsOf = (name: string) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/** 名字里的第一个业务词。复数也算 */
function wordIn(name: string, list: readonly string[]) {
  const words = wordsOf(name).map((word) => word.replace(/s$/, ""));
  return list.find((entry) => {
    const parts = entry.split("-");
    return words.some((_, at) => parts.every((part, index) => words[at + index] === part));
  });
}

const isExported = (node: ts.Node) =>
  ts.canHaveModifiers(node) &&
  (ts.getModifiers(node) ?? []).some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword);

type Named = { kind: "文件名" | "导出的名字" | "参数名" | "取值"; name: string; line: number };

/** 一个文件对外的名字：导出的函数、常量和类型，类型里的参数名和字符串取值 */
function publicNames(file: ts.SourceFile): Named[] {
  const found: Named[] = [];
  const add = (kind: Named["kind"], node: ts.Node, name: string) =>
    found.push({ kind, name, line: lineOf(file, node) });
  for (const statement of file.statements) {
    if (!isExported(statement)) continue;
    if (ts.isFunctionDeclaration(statement) && statement.name)
      add("导出的名字", statement.name, statement.name.text);
    else if (ts.isVariableStatement(statement)) {
      for (const { name } of statement.declarationList.declarations)
        if (ts.isIdentifier(name)) add("导出的名字", name, name.text);
    } else if (ts.isTypeAliasDeclaration(statement) || ts.isInterfaceDeclaration(statement)) {
      add("导出的名字", statement.name, statement.name.text);
      walk(statement, (node) => {
        if (
          ts.isPropertySignature(node) &&
          (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name))
        )
          add("参数名", node.name, node.name.text);
        else if (ts.isLiteralTypeNode(node) && ts.isStringLiteral(node.literal))
          add("取值", node.literal, node.literal.text);
      });
    }
  }
  return found;
}

/** 图标按画的是什么起名（MapPinIcon、UploadIcon），不算业务词 */
const ICON_FILES = /(^|\/)icons\.tsx?$/;

/**
 * files 是组件库的 src/ 和 catalog.ts。查文件名、导出的名字、参数名和取值，还有 catalog.ts 里登记的名字和标题
 */
export function businessNames(files: Files): string[] {
  const fix = "成品由应用在自己的 components/ 里拼，组件库里的名字只说位置和长相";
  const found: string[] = [];
  for (const [path, content] of files) {
    if (!/\.tsx?$/.test(path)) continue;
    const file = parse(path, content);
    if (posix.basename(path) === "catalog.ts") {
      walk(file, (node) => {
        // 登记的名字是键，标题是值
        const text = ts.isStringLiteralLike(node)
          ? node.text
          : ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)
            ? node.name.text
            : undefined;
        if (text === undefined) return;
        const word =
          wordIn(text, BUSINESS_WORDS) ?? BUSINESS_TITLES.find((title) => text.includes(title));
        if (word)
          found.push(`${path}:${lineOf(file, node)} 登记的 ${text} 里有业务词 ${word}；${fix}`);
      });
      continue;
    }
    if (!/(^|\/)src\//.test(path) || ICON_FILES.test(path)) continue;
    const base = posix.basename(path).replace(/\.tsx?$/, "");
    const names: Named[] = [{ kind: "文件名", name: base, line: 1 }, ...publicNames(file)];
    for (const { kind, name, line } of names) {
      const word =
        wordIn(name, BUSINESS_WORDS) ??
        (kind === "参数名" || kind === "取值" ? wordIn(name, CONTENT_WORDS) : undefined);
      if (word) found.push(`${path}:${line} ${kind} ${name} 里有业务词 ${word}；${fix}`);
    }
  }
  return found;
}

// 五、打好的包

/** 短于这个长度的函数不比：太短的写法两边各写一份也会一样 */
const MIN_BODY = 120;

/**
 * 顶层函数的参数和函数体，和名字无关。两边都先按同样的选项转一遍，
 * 源码和编译结果、类型和 JSX 的写法就不影响比较
 */
function functionBodies(path: string, content: string) {
  const code = ts.transpileModule(content, {
    fileName: path,
    compilerOptions: {
      target: ts.ScriptTarget.ESNext,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
      removeComments: true,
    },
  }).outputText;
  const file = parse(path.replace(/\.tsx?$/, ".js"), code);
  const printer = ts.createPrinter();
  const print = (node: ts.Node) => printer.printNode(ts.EmitHint.Unspecified, node, file);
  return file.statements.flatMap((statement) => {
    const functions = ts.isFunctionDeclaration(statement)
      ? [{ name: statement.name?.text, node: statement }]
      : ts.isVariableStatement(statement)
        ? statement.declarationList.declarations.flatMap(({ name, initializer }) =>
            initializer && (ts.isArrowFunction(initializer) || ts.isFunctionExpression(initializer))
              ? [{ name: name.getText(file), node: initializer }]
              : [],
          )
        : [];
    return functions.flatMap(({ name = "default", node }) => {
      if (!node.body) return [];
      const body = [...node.parameters.map(print), print(node.body)].join("\n");
      return body.length < MIN_BODY ? [] : [{ name, body }];
    });
  });
}

export type Packed = {
  name: string;
  /** 包里的 package.json */
  manifest: object;
  /** 包里的脚本、类型声明和样式，键是相对包根目录的路径 */
  files: Files;
  /** 包里全部的文件 */
  paths: readonly string[];
  /** 它用的基础库的包名和源码，打基础库自己时不传 */
  base?: { name: string; files: Files };
};

/** 解开的包里不能有 "@/" 开头的引用，也不能引用源码的 .ts，组件库的包里不能带着基础库 */
export function packedProblems({ manifest, files, paths, base }: Packed): string[] {
  const problems: string[] = [];
  const install = `基础库由应用安装，写进 peerDependencies，按 ${base?.name}/… 引用`;
  const copied = new Map(
    base
      ? [...base.files]
          .filter(([path]) => /(?<!\.d)\.tsx?$/.test(path))
          .flatMap(([path, content]) =>
            functionBodies(path, content).map(
              ({ name: inside, body }) => [body, `${path} 的 ${inside}`] as const,
            ),
          )
      : [],
  );

  let importsBase = false;
  for (const [path, content] of files) {
    for (const { specifier, line } of referenceLines(path, content)) {
      // "@/" 在应用里指向应用自己的目录
      if (specifier.startsWith("@/"))
        problems.push(`${path}:${line} 引用了 ${specifier}；包里不能有 "@/"，改成相对路径`);
      // 包里只有编译后的 .js 和 .d.ts
      if (!path.endsWith(".css") && /^\..*\.tsx?$/.test(specifier))
        problems.push(`${path}:${line} 引用了 ${specifier}；包里没有这个文件，要换成 .js`);
      if (!base) continue;
      if (within(specifier, base.name)) importsBase = true;
      const outside =
        specifier.startsWith(".") && posix.join(posix.dirname(path), specifier).startsWith("../");
      if (outside || specifier.includes(`${base.name.replace("@ui/", "")}/`))
        if (!within(specifier, base.name))
          problems.push(`${path}:${line} 引用了 ${specifier}，指到了包外面的源码；${install}`);
    }
    if (base && path.endsWith(".js"))
      for (const { name: inside, body } of functionBodies(path, content)) {
        const from = copied.get(body);
        if (from)
          problems.push(`${path} 的 ${inside} 和基础库 ${from} 一样，基础库被打进来了；${install}`);
      }
  }

  if (base) {
    for (const path of paths)
      if (/(^|\/)node_modules\//.test(path)) problems.push(`${path} 打进了包里；${install}`);
    const fields = manifest as Record<string, unknown>;
    for (const field of [
      "dependencies",
      "optionalDependencies",
      "bundleDependencies",
      "bundledDependencies",
    ]) {
      const value = fields[field];
      const names = Array.isArray(value) ? value : Object.keys((value ?? {}) as object);
      if (names.includes(base.name))
        problems.push(`package.json 的 ${field} 里有 ${base.name}；${install}`);
    }
    const peers = (fields["peerDependencies"] ?? {}) as Record<string, string>;
    if (importsBase && !peers[base.name])
      problems.push(`引用了 ${base.name}，package.json 的 peerDependencies 里却没有；${install}`);
  }
  return [...new Set(problems)];
}
