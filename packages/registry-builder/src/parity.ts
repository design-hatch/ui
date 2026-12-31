// 同一个端的几套组件库，同名的对外组件参数和 classNames 的部位要一致，换一套风格时页面代码不用改。
// 只比属性名和是否可选，不比类型。返回不合规的地方，写成“哪个组件的什么；怎么改”，空数组就是通过。
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import ts from "typescript";
import { allComponents } from "./config.ts";
import { root } from "./items.ts";
import type { Library } from "./libraries.ts";
import { COMMON, listSources } from "./sources.ts";

export type Prop = {
  optional: boolean;
  /** 声明在本仓库的 packages/ 里。两套都不是的属性来自 react-native 等，不比 */
  own: boolean;
};

export type Props = ReadonlyMap<string, Prop>;

export type Shape = {
  props: Props;
  /** 没有 classNames 参数的组件不带 */
  parts?: Props;
};

/** 一套库里的组件，键是组件名 */
export type Table = ReadonlyMap<string, Shape>;

export type Side = { name: string; table: Table };

/** name 是参数名；部位写成 classNames.部位名 */
export type Exception = { component: string; name: string; reason: string } & (
  { /** 哪一套没有 */ lacking: string } | { /** 哪一套是必填，别的套可选 */ requiredIn: string }
);

export const EXCEPTIONS: readonly Exception[] = [
  {
    component: "Button",
    name: "tight",
    lacking: "mobile-dense",
    reason: "第二套按钮按文字定宽、尺寸另定，设计里没有收窄的写法",
  },
  {
    component: "Divider",
    name: "inset",
    lacking: "mobile-dense",
    reason: "第二套列表左右铺满，分割线一律不缩进",
  },
  {
    component: "Divider",
    name: "label",
    lacking: "mobile-dense",
    reason: "第二套的设计里分割线只有一种，没有中间带文字的",
  },
  {
    component: "ListGroup",
    name: "divider",
    lacking: "mobile-dense",
    reason: "第二套分割线不缩进，没有起点可选",
  },
  {
    component: "ListGroup",
    name: "sunken",
    lacking: "mobile-dense",
    reason: "第二套列表分组不是卡片，不用换凹陷底色",
  },
  {
    component: "ListGroup",
    name: "classNames.shape",
    lacking: "mobile-dense",
    reason: "第二套列表分组左右铺满、没有圆角",
  },
  {
    component: "Spinner",
    name: "onSolid",
    lacking: "mobile-dense",
    reason: "第二套加载图标没有轨道，实色底上只换 color 就够",
  },
  {
    component: "TextField",
    name: "sunken",
    lacking: "mobile-dense",
    reason: "第二套文本框靠描边区分边界，不用换凹陷底色",
  },
];

type Difference = { component: string; name: string } & (
  { lacking: string; having: string } | { requiredIn: string; optionalIn: string }
);

function differences(first: Side, second: Side): Difference[] {
  const found: Difference[] = [];
  const compare = (component: string, prefix: string, a: Props, b: Props) => {
    for (const key of [...new Set([...a.keys(), ...b.keys()])].sort()) {
      const left = a.get(key);
      const right = b.get(key);
      if (!left?.own && !right?.own) continue;
      const name = `${prefix}${key}`;
      if (!left) found.push({ component, name, lacking: first.name, having: second.name });
      else if (!right) found.push({ component, name, lacking: second.name, having: first.name });
      else if (left.optional !== right.optional) {
        const [requiredIn, optionalIn] = left.optional
          ? [second.name, first.name]
          : [first.name, second.name];
        found.push({ component, name, requiredIn, optionalIn });
      }
    }
  };
  for (const component of [...first.table.keys()].sort()) {
    const a = first.table.get(component) as Shape;
    const b = second.table.get(component);
    if (!b) continue;
    compare(component, "", a.props, b.props);
    // 整个 classNames 缺了的，上面已经报过，不再逐个部位报
    if (a.parts && b.parts) compare(component, "classNames.", a.parts, b.parts);
  }
  return found;
}

const covers = (exception: Exception, difference: Difference) =>
  exception.component === difference.component &&
  exception.name === difference.name &&
  ("lacking" in exception
    ? "lacking" in difference && exception.lacking === difference.lacking
    : "requiredIn" in difference && exception.requiredIn === difference.requiredIn);

const label = (name: string) =>
  name.startsWith("classNames.")
    ? `部位 ${name.slice("classNames.".length)}（classNames）`
    : `参数 ${name}`;

/** sides 是同一个端的几套库，两两比较 */
export function parityProblems(
  sides: readonly Side[],
  exceptions: readonly Exception[] = EXCEPTIONS,
): string[] {
  const found = sides.flatMap((first, index) =>
    sides.slice(index + 1).flatMap((second) => differences(first, second)),
  );
  const unexplained = found
    .filter((difference) => !exceptions.some((exception) => covers(exception, difference)))
    .map((difference) => {
      const what = `${difference.component} 的${label(difference.name)}`;
      const note = "或写进 parity.ts 的 EXCEPTIONS 并说明原因";
      return "lacking" in difference
        ? `${what}：${difference.having} 有，${difference.lacking} 没有；在 ${difference.lacking} 补上，${note}`
        : `${what}：${difference.requiredIn} 必填，${difference.optionalIn} 可选；两套改成一样，${note}`;
    });
  const expired = exceptions
    .filter((exception) => !found.some((difference) => covers(exception, difference)))
    .map((exception) => {
      const was =
        "lacking" in exception
          ? `${exception.lacking} 没有`
          : `${exception.requiredIn} 必填、别的套可选`;
      return `例外过期：${exception.component} 的${label(exception.name)}已经不是“${was}”；从 parity.ts 的 EXCEPTIONS 里删掉`;
    });
  return [...unexplained, ...expired];
}

// 从源码读出组件的参数

const packagesDir = `${resolve(root, "packages")}${sep}`;

const isOwn = (symbol: ts.Symbol) =>
  // Record<"a" | "b", …> 这类算出来的键没有声明，只会来自我们自己的类型
  symbol.declarations?.some((declaration) => {
    const file = resolve(declaration.getSourceFile().fileName);
    return file.startsWith(packagesDir) && !file.includes(`${sep}node_modules${sep}`);
  }) ?? true;

/** 联合类型取各分支属性的并集，有分支没有这个属性就算可选 */
function propertiesOf(checker: ts.TypeChecker, types: readonly ts.Type[]) {
  const branches = types.flatMap((type) => {
    const present = checker.getNonNullableType(type);
    return present.isUnion() ? present.types : [present];
  });
  const found = new Map<string, ts.Symbol[]>();
  for (const branch of branches)
    for (const symbol of checker.getPropertiesOfType(branch))
      found.set(symbol.name, [...(found.get(symbol.name) ?? []), symbol]);
  const props: Props = new Map(
    [...found].map(([name, symbols]) => [
      name,
      {
        optional:
          symbols.length < branches.length ||
          symbols.some((symbol) => symbol.flags & ts.SymbolFlags.Optional),
        own: symbols.some(isOwn),
      },
    ]),
  );
  return { props, symbols: found };
}

/** 文件里导出的首字母大写的函数 */
function componentsOf(checker: ts.TypeChecker, file: ts.SourceFile) {
  const table = new Map<string, Shape>();
  const module = checker.getSymbolAtLocation(file);
  for (const exported of module ? checker.getExportsOfModule(module) : []) {
    if (!/^[A-Z]/.test(exported.name)) continue;
    const symbol =
      exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    if (!(symbol.flags & ts.SymbolFlags.Value)) continue;
    const signatures = checker.getTypeOfSymbol(symbol).getCallSignatures();
    if (signatures.length === 0) continue;
    const parameters = signatures.flatMap((signature) => {
      const [first] = signature.getParameters();
      return first ? [checker.getTypeOfSymbol(first)] : [];
    });
    // 引用解析不出来时类型是 any，一个属性也没有，会被当成一致
    if (parameters.some((type) => type.flags & ts.TypeFlags.Any))
      throw new Error(`读不出 ${file.fileName} 里 ${exported.name} 的参数类型`);
    const { props, symbols } = propertiesOf(checker, parameters);
    const classNames = symbols.get("classNames");
    const parts =
      classNames &&
      propertiesOf(
        checker,
        classNames.map((entry) => checker.getTypeOfSymbol(entry)),
      ).props;
    table.set(exported.name, { props, ...(parts && { parts }) });
  }
  return table;
}

/** 要比的文件：几套都登记的组件，加上 common/ 里同名的 .tsx。键是文件名，值是各套里的路径 */
function sharedFiles(libraries: readonly Library[]) {
  const listed = libraries.map(({ dir, catalog }) => {
    const components = allComponents(catalog);
    return new Map(
      [...listSources(resolve(dir, "src")).values()]
        .filter(({ name, group, path }) =>
          group === COMMON ? path.endsWith(".tsx") : components[name],
        )
        .map(({ name, path }) => [name, path]),
    );
  });
  const [first = new Map<string, string>()] = listed;
  return [...first.keys()]
    .filter((name) => listed.every((files) => files.has(name)))
    .map((name) => listed.map((files) => files.get(name) as string));
}

function compilerOptions(dir: string) {
  const path = resolve(dir, "tsconfig.json");
  if (!existsSync(path)) throw new Error(`没有 ${path}`);
  const { config } = ts.readConfigFile(path, ts.sys.readFile);
  return ts.parseJsonConfigFileContent(config, ts.sys, dir, undefined, path).options;
}

/** libraries 是同一个端的几套库。编译选项照第一套 soft 的 tsconfig.json */
export function readSides(libraries: readonly Library[]): Side[] {
  const files = sharedFiles(libraries);
  const base = libraries.find(({ style }) => style === "soft") ?? (libraries[0] as Library);
  const options = compilerOptions(base.dir);
  const program = ts.createProgram(files.flat(), options);
  const checker = program.getTypeChecker();
  return libraries.map(({ name }, index) => ({
    name,
    table: new Map(
      files.flatMap((paths) => [
        ...componentsOf(checker, program.getSourceFile(paths[index] as string) as ts.SourceFile),
      ]),
    ),
  }));
}
