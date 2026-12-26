import { CodeBlock, type CodePart } from "@/components/ui/code-block";

const keyword = (text: string): CodePart => ({ kind: "keyword", text });
const string = (text: string): CodePart => ({ kind: "string", text });
const comment = (text: string): CodePart => ({ kind: "comment", text });

const SAMPLE: CodePart[][] = [
  [keyword("import "), "{ createClient } ", keyword("from "), string('"example-sdk"')],
  [],
  [keyword("const "), "client = createClient({"],
  ["  token: ", string('"YOUR_TOKEN"'), ",  ", comment("// 在设置页获取")],
  ["})"],
];

const LONG = `curl https://api.example.com/v1/members/invite --header "Authorization: Bearer YOUR_TOKEN" --data '{"emails": ["a@example.com", "b@example.com"], "role": "editor"}'
# 一行很长时不换行，在块里横向滚动`;

export function CodeBlockDemo() {
  return (
    <div className="flex max-w-180 flex-col gap-5">
      <CodeBlock filename="index.js" code={SAMPLE} />
      <CodeBlock filename="终端" code={LONG} />
      <CodeBlock variant="single" code="npm install example-sdk" />
      <CodeBlock
        variant="single"
        code="npx example-cli init my-project --template website --language zh-CN --package-manager pnpm --with-examples"
      />
    </div>
  );
}
