export type CodeError = {
  /** 第几行，从 1 开始，这一行会标红。说不清是哪一行时不写 */
  line?: number;
  /** 写在编辑器下面，一句话说全，例如“第 4 行末尾缺少逗号” */
  message: string;
};

type Token = { text: string; line: number };

// 代码编辑用的 JSON 检查和格式化。浏览器报的错是英文，又只给第几个字符，所以自己找原因

/** 拆成一个个词：字符串（可能没有写完）、括号和标点、其他。空白不要，全角空格这类 JSON 不认的留着 */
function split(source: string): Token[] {
  const tokens: Token[] = [];
  let line = 1;
  for (const [text] of source.matchAll(/\n|"(?:[^"\\\n]|\\.)*"?|[{}[\]:,]|[^ \t\r\n{}[\]:,"]+/g))
    if (text === "\n") line += 1;
    else tokens.push({ text, line });
  return tokens;
}

/** 找到第一处错误就停 */
class Stop extends Error {
  readonly found: CodeError;
  constructor(line: number, message: string) {
    super(message);
    this.found = { line, message: `第 ${line} 行${message}` };
  }
}

const isMark = (text: string) => /^[{}[\]:,]$/.test(text);

/** 这个词本身有没有写错 */
function checkWord({ text, line }: Token) {
  if (isMark(text)) return;
  if (text.startsWith('"')) {
    try {
      JSON.parse(text);
    } catch {
      throw new Stop(
        line,
        /^"(?:[^"\\]|\\.)*"$/.test(text) ? "的引号里有写错的反斜杠或制表符" : "的引号没有成对",
      );
    }
    return;
  }
  if (/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)$/.test(text)) return;
  if (/[\s\u200b-\u200d\u2060\ufeff]/.test(text))
    throw new Stop(line, "有全角空格或看不见的字符，删掉它");
  if (/^\/[/*]/.test(text)) throw new Stop(line, "是注释，JSON 里不能写");
  if (/[“”‘’]/.test(text)) throw new Stop(line, "用了中文引号，换成英文的双引号");
  if (/[，：｛｝【】]/.test(text)) throw new Stop(line, "用了中文标点，换成英文的");
  if (text.startsWith("'")) throw new Stop(line, "用了单引号，换成双引号");
  if (/^[-+.\d]/.test(text)) throw new Stop(line, "的数字写得不对");
  throw new Stop(line, "的文字要加双引号");
}

const UNKNOWN: CodeError = { message: "这不是完整的 JSON" };

function explain(source: string): CodeError {
  const tokens = split(source);
  let index = 0;
  const peek = () => tokens[index];
  const lastLine = () => tokens[index - 1]?.line ?? 1;

  const value = () => {
    const token = peek();
    if (!token || /^[,:}\]]$/.test(token.text)) throw new Stop(lastLine(), "后面缺少内容");
    checkWord(token);
    index += 1;
    if (token.text === "{" || token.text === "[") group(token);
  };

  const group = (open: Token) => {
    const close = open.text === "{" ? "}" : "]";
    let comma: Token | undefined;
    for (;;) {
      const token = peek();
      if (!token) throw new Stop(open.line, `的 ${open.text} 后面缺少对应的 ${close}`);
      if (token.text === close) {
        if (comma) throw new Stop(comma.line, "末尾多了一个逗号");
        index += 1;
        return;
      }
      if (token.text === ",") throw new Stop(token.line, "多了一个逗号");
      if (close === "}") {
        checkWord(token);
        if (!token.text.startsWith('"')) throw new Stop(token.line, "的名称要加双引号");
        index += 1;
        const colon = peek();
        if (colon) checkWord(colon);
        if (colon?.text !== ":") throw new Stop(token.line, "的名称后面缺少冒号");
        index += 1;
      }
      value();

      const next = peek();
      if (!next || next.text === close) {
        comma = undefined;
        continue;
      }
      if (next.text === ",") {
        comma = next;
        index += 1;
        continue;
      }
      checkWord(next);
      if (/^[}\]]$/.test(next.text))
        throw new Stop(next.line, `的 ${next.text} 和第 ${open.line} 行的 ${open.text} 对不上`);
      throw new Stop(lastLine(), next.line === lastLine() ? "中间缺少逗号" : "末尾缺少逗号");
    }
  };

  try {
    value();
    const extra = peek();
    if (extra) {
      checkWord(extra);
      throw new Stop(extra.line, "多了内容，最外层只能有一个 { } 或 [ ]");
    }
  } catch (problem) {
    if (problem instanceof Stop) return problem.found;
    throw problem;
  }
  return UNKNOWN;
}

/** 找出 JSON 里第一处写错的地方。没有错、还没写内容时是 undefined。提交前也可以用它检查 */
export function findJsonError(source: string): CodeError | undefined {
  if (source.trim() === "") return undefined;
  try {
    JSON.parse(source);
    return undefined;
  } catch {
    try {
      return explain(source);
    } catch {
      // 套了几千层，或者一个字符串有几百万字，自己找不动了
      return UNKNOWN;
    }
  }
}

/** 重新排好缩进。只动空白，不经过 JSON.parse：那样会改掉很长的数字和 1.0 这样的写法 */
export function formatJson(source: string): string {
  const tokens = split(source);
  let depth = 0;
  const line = () => `\n${"  ".repeat(depth)}`;
  return tokens
    .map(({ text }, index) => {
      if (/^[{[]$/.test(text)) {
        if (/^[}\]]$/.test(tokens[index + 1]?.text ?? "")) return text;
        depth += 1;
        return text + line();
      }
      if (/^[}\]]$/.test(text)) {
        if (/^[{[]$/.test(tokens[index - 1]?.text ?? "")) return text;
        depth -= 1;
        return line() + text;
      }
      if (text === ",") return text + line();
      return text === ":" ? ": " : text;
    })
    .join("");
}
