// 守住移动端基础库和组件库边界的几条检查。按语法树读源码，注释和说明文字里提到不算。
// 每个函数返回不合规的地方，写成“文件:行 是什么；怎么改”，空数组就是通过。
import { posix } from "node:path";
import ts from "typescript";

/** 基础库的包名和目录 */
export const BASE = "@ui/base-native";
export const BASE_DIR = "packages/base-native";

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

/** NativeWind 和它底下的样式引擎 */
const STYLING = ["nativewind", "react-native-css"];
const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/i;
const COLOR_FUNCTION = /\b(?:rgb|hsl)a?\(/i;
/** 名字是颜色的属性和参数，例如 color、backgroundColor、tintColor */
const COLOR_NAME = /(?:^c|C)olor$|^(?:fill|stroke)$/;

/**
 * files 是基础库的源码和 package.json，styles 是各套组件库的风格名（soft、dense）
 */
export function appearanceInBase(files: Files, styles: readonly string[]): string[] {
  const prefix = new RegExp(`(?<![a-zA-Z])(?:${styles.join("|")})-(?=[a-z0-9]|$)`);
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
        if (prefix.test(node.text))
          report(
            line,
            `出现了组件库的前缀：${node.text}`,
            "带前缀的类名和变量名只写在那套组件库里",
          );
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

// 二、基础库不引用组件库，组件库之间不互相引用

export type Package = {
  /** 从仓库根目录写起，例如 packages/mobile-soft */
  dir: string;
  name: string;
};

/**
 * packages 是基础库和全部组件库，files 是它们的源码、样式和 package.json
 */
export function crossReferences(files: Files, packages: readonly Package[]): string[] {
  const libraries = packages.filter(({ name }) => name !== BASE);
  return [...files].flatMap(([path, content]) => {
    const own = packages.find(({ dir }) => path.startsWith(`${dir}/`));
    if (!own) return [];
    const others = libraries.filter((library) => library !== own);
    const fix =
      own.name === BASE
        ? "基础库不认识任何组件库，需要的东西让组件库当参数传进来"
        : "组件库之间不互相引用，两套都要的行为挪进基础库，外观各写各的";
    if (path.endsWith("package.json"))
      return declared(content)
        .filter(({ name }) => others.some((other) => other.name === name))
        .map(({ name, line }) => `${path}:${line} 依赖了 ${name}；${fix}`);
    return referenceLines(path, content)
      .filter(({ specifier }) => {
        const target = specifier.startsWith(".")
          ? posix.join(posix.dirname(path), specifier)
          : undefined;
        return others.some(({ name, dir }) =>
          target ? within(target, dir) : within(specifier, name),
        );
      })
      .map(({ specifier, line }) => `${path}:${line} 引用了 ${specifier}；${fix}`);
  });
}

// 三、组件不直接碰弹层、键盘和手势

/** 要经过基础库的组件。阶段 6 改完其余组件后换成 "all"，整个组件库的源码都查 */
export const THROUGH_BASE: readonly string[] | "all" = [
  "button",
  "text-field",
  "list",
  "dialog",
  "bottom-sheet",
];

/** 不许直接用的东西：从哪个包来，换成基础库的什么 */
const RESTRICTED: Record<string, { from: string; instead: string }> = {
  Modal: { from: "react-native", instead: `${BASE}/overlay 的 Overlay` },
  Keyboard: { from: "react-native", instead: `${BASE}/keyboard` },
  usePanGesture: {
    from: "react-native-gesture-handler",
    instead: `${BASE}/sheet-drag 的 useSheetDrag，别的手势先在基础库里加`,
  },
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

/**
 * files 是一套组件库 src/ 里的源码。从 components 里的组件出发，顺着库里的相对引用一起查：
 * 经过 common/、parts/ 绕一道，用的还是库里自己的那份行为
 */
export function bypassedBase(
  files: Files,
  components: readonly string[] | "all" = THROUGH_BASE,
): string[] {
  const name = (path: string) => posix.basename(path).replace(/\.tsx?$/, "");
  const scripts = [...files].filter(([path]) => /\.tsx?$/.test(path));
  const sources = new Map(scripts.map(([path, content]) => [path, parse(path, content)]));
  const starts = [...sources.keys()].filter(
    (path) => components === "all" || components.includes(name(path)),
  );

  /** 文件 → 哪些组件引到了它 */
  const reached = new Map<string, Set<string>>();
  for (const start of starts) {
    const todo = [start];
    while (todo.length > 0) {
      const path = todo.pop() as string;
      const seen = reached.get(path) ?? new Set();
      if (seen.has(name(start))) continue;
      reached.set(path, seen.add(name(start)));
      for (const { specifier, typeOnly } of references(sources.get(path) as ts.SourceFile)) {
        if (typeOnly || !specifier.startsWith(".")) continue;
        const base = posix.join(posix.dirname(path), specifier);
        const target = [base, `${base}.ts`, `${base}.tsx`].find((file) => sources.has(file));
        if (target) todo.push(target);
      }
    }
  }

  return [...reached].sort().flatMap(([path, by]) =>
    restrictedUses(sources.get(path) as ts.SourceFile).map(({ name: used, line }) => {
      const via = [...by].filter((component) => component !== name(path)).sort();
      const note = via.length > 0 && components !== "all" ? `（${via.join("、")} 引到了这里）` : "";
      return `${path}:${line} 直接用了 ${used}${note}；改用 ${RESTRICTED[used]?.instead}`;
    }),
  );
}

// 四、打好的包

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
  /** 基础库的源码，打基础库自己时传空的 */
  base: Files;
};

/** 解开的包里不能有 "@/" 开头的引用，组件库的包里不能带着基础库 */
export function packedProblems({ name, manifest, files, paths, base }: Packed): string[] {
  const problems: string[] = [];
  const isLibrary = name !== BASE;
  const install = `基础库由应用安装，写进 peerDependencies，按 ${BASE}/… 引用`;
  const copied = new Map(
    isLibrary
      ? [...base]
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
      if (!isLibrary) continue;
      if (within(specifier, BASE)) importsBase = true;
      const outside =
        specifier.startsWith(".") && posix.join(posix.dirname(path), specifier).startsWith("../");
      if (outside || specifier.includes("base-native/"))
        if (!within(specifier, BASE))
          problems.push(`${path}:${line} 引用了 ${specifier}，指到了包外面的源码；${install}`);
    }
    if (isLibrary && path.endsWith(".js"))
      for (const { name: inside, body } of functionBodies(path, content)) {
        const from = copied.get(body);
        if (from)
          problems.push(`${path} 的 ${inside} 和基础库 ${from} 一样，基础库被打进来了；${install}`);
      }
  }

  if (isLibrary) {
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
      if (names.includes(BASE)) problems.push(`package.json 的 ${field} 里有 ${BASE}；${install}`);
    }
    const peers = (fields["peerDependencies"] ?? {}) as Record<string, string>;
    if (importsBase && !peers[BASE])
      problems.push(`引用了 ${BASE}，package.json 的 peerDependencies 里却没有；${install}`);
  }
  return [...new Set(problems)];
}
