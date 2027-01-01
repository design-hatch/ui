// 守住移动端基础库和组件库注释规范的检查，规范见 docs/mobile/conventions.md 的“注释”。
// 每个函数返回不合规的地方，写成“文件:行 是什么；怎么改”，空数组就是通过。只看有没有写，写得对不对靠人看。
import ts from "typescript";

/** 键是相对仓库根目录的路径，用 / 分隔 */
type Files = ReadonlyMap<string, string>;

const parse = (path: string, content: string) =>
  ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);

const lineAt = (file: ts.SourceFile, position: number) =>
  file.getLineAndCharacterOfPosition(position).line + 1;

const sources = (files: Files) => [...files].filter(([path]) => /\.tsx?$/.test(path));

/** 是不是写死的一个值，例如 "lg"、16 */
const isValue = (type: ts.TypeNode) =>
  ts.isLiteralTypeNode(type) && type.literal.kind !== ts.SyntaxKind.NullKeyword;

type Aliases = ReadonlyMap<string, ts.TypeNode>;

const aliasesIn = (files: Files): Aliases =>
  new Map(
    sources(files).flatMap(([path, content]) =>
      parse(path, content)
        .statements.filter(ts.isTypeAliasDeclaration)
        .map((node) => [node.name.text, node.type] as const),
    ),
  );

/** 类型里列出的几个值，引用的是别的类型就跟过去找；不是这种类型就是空的 */
function valuesOf(type: ts.TypeNode, scopes: readonly Aliases[]): string[] {
  if (ts.isTypeReferenceNode(type) && !type.typeArguments) {
    const at = scopes.findIndex((scope) => scope.has(type.typeName.getText()));
    const target = scopes[at]?.get(type.typeName.getText());
    // 组件库里的类型可以和它引用的基础库类型同名，所以跟过去以后还从这一层找起
    return target && target !== type ? valuesOf(target, scopes.slice(at)) : [];
  }
  if (!ts.isUnionTypeNode(type) || !type.types.some(isValue)) return [];
  return type.types.flatMap((each) => {
    if (each.kind === ts.SyntaxKind.BooleanKeyword) return ["true", "false"];
    if (!isValue(each)) return [];
    return [each.getText().replace(/^["']|["']$/g, "")];
  });
}

/**
 * 没写注释的字段和取值。字段是类型里的每一项，写在参数后面的也算。取值要列在类型最外面那条注释里，
 * 写代码时的提示只显示那一条，写在每个值上面的看不到；直接写在字段上的几个值列在字段的注释里，
 * 字段引用有名字的类型时不用再列。base 是组件库引用的基础库，用来找那边的类型。
 * 函数里面临时用的类型、Pick 和 Omit 里列的属性名不算
 */
export function missingComments(files: Files, base: Files = new Map()): string[] {
  const found: string[] = [];
  const scopes = [aliasesIn(files), aliasesIn(base)];
  for (const [path, content] of sources(files)) {
    const file = parse(path, content);
    const visit = (node: ts.Node) => {
      if (ts.isBlock(node)) return;
      const comment = ts.getJSDocCommentsAndTags(node).filter(ts.isJSDoc).at(-1)?.getText(file);
      const isField = ts.isPropertySignature(node) || ts.isMethodSignature(node);
      if (isField && comment === undefined)
        found.push(
          `${path}:${lineAt(file, node.getStart(file))} 字段 ${node.name.getText(file)} 没有注释；在它上面用 /** */ 写清楚是什么、什么时候用`,
        );
      // 不导出的别名只在文件里用，由它指向的类型说明
      const listsValues =
        (ts.isPropertySignature(node) && node.type && ts.isUnionTypeNode(node.type)) ||
        (ts.isTypeAliasDeclaration(node) &&
          (ts.isUnionTypeNode(node.type) ||
            node.modifiers?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword)));
      if (listsValues && node.type)
        for (const value of valuesOf(node.type, scopes))
          if (!comment?.includes(`- \`${value}\`：`))
            found.push(
              `${path}:${lineAt(file, node.getStart(file))} ${node.name.getText(file)} 的取值 ${value} 没有说明；在它最外面的注释里加一行“- \`${value}\`：……”`,
            );
      ts.forEachChild(node, visit);
    };
    visit(file);
  }
  return found;
}

/** 整个文件的说明写错了地方或写法：要用多行注释写在 import 上面，空一行 */
export function misplacedHeaders(files: Files): string[] {
  const found: string[] = [];
  const fix = "整个文件的说明用 /* */ 写在最上面，和 import 隔一行";
  for (const [path, content] of sources(files)) {
    const file = parse(path, content);
    const report = (position: number, what: string) =>
      found.push(`${path}:${lineAt(file, position)} ${what}；${fix}`);

    if (content.startsWith("//")) report(0, "文件开头用了单行注释");
    if (content.startsWith("/*")) {
      const end = content.indexOf("*/") + 2;
      const apart = /^\r?\n\r?\n/.test(content.slice(end));
      // 紧挨着下面的是那个类型或函数自己的注释，不是文件的说明
      if (apart && content.startsWith("/**")) report(0, "文件的说明写成了 /** */");
      if (!apart && ts.isImportDeclaration(file.statements[0] ?? file))
        report(0, "文件的说明和 import 之间没有空行");
    }

    const last = file.statements.findLast(ts.isImportDeclaration);
    const below = last && /^\s*?\n\s*(?:\/\/[^\n]*\n)+\s*\n/.exec(content.slice(last.end));
    if (below) report(content.indexOf("//", last.end), "文件的说明写在 import 下面");
  }
  return found;
}
