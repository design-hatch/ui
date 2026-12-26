import { Callout } from "@/components/ui/callout";
import { CodeBlock, type CodePart } from "@/components/ui/code-block";
import type { SideNavGroup } from "@/components/ui/side-nav";
import { Table } from "@/components/ui/table";
import type { DocsProps } from "../../layouts/docs";

const code = (kind: "keyword" | "string" | "comment", text: string): CodePart => ({ kind, text });

const CONNECT: CodePart[][] = [
  [
    code("keyword", "import "),
    "{ createClient } ",
    code("keyword", "from "),
    code("string", '"example-sdk"'),
  ],
  [],
  [code("keyword", "const "), "client = createClient({"],
  ["  token: ", code("string", '"YOUR_TOKEN"'), ",  ", code("comment", "// 在设置页获取")],
  ["})"],
];

export const DOCS_GROUPS: SideNavGroup[] = [
  {
    title: "开始使用",
    items: [
      { label: "快速上手", href: "/docs/quick-start" },
      {
        label: "安装和登录",
        items: [
          { label: "电脑端", href: "/docs/desktop" },
          { label: "手机端", href: "/docs/mobile" },
        ],
      },
      { label: "邀请成员", href: "/docs", current: true },
    ],
  },
  {
    title: "常用功能",
    items: [
      { label: "文档", href: "/docs/documents" },
      { label: "日程", href: "/docs/calendar" },
      { label: "报表", href: "/docs/reports" },
    ],
  },
];

// 文档里的一页，照抄设计稿 web-layouts.pen
export const INVITE_DOC: Pick<
  DocsProps,
  "path" | "title" | "description" | "toc" | "body" | "prev" | "next"
> = {
  path: [
    { label: "文档", href: "/docs/home" },
    { label: "使用指南", href: "/docs/guide" },
    { label: "开始使用", href: "/docs/start" },
    { label: "邀请成员" },
  ],
  title: "邀请成员",
  description: "把同事拉进团队，之后就能一起编辑、分配待办。大约需要 2 分钟。",
  toc: [
    { id: "link", label: "用链接邀请" },
    { id: "code", label: "用代码批量邀请" },
    { id: "limits", label: "能邀请多少人" },
  ],
  body: (
    <>
      <Callout title="开始之前">需要先有一个账号，并且是所在团队的管理员。</Callout>
      <h2 id="link">用链接邀请</h2>
      <p>适合一次邀请很多人，比如把链接发到群里。</p>
      <ol>
        <li>打开“设置”，选择“成员”。</li>
        <li>点“复制邀请链接”，发给要加入的人。</li>
        <li>对方点开链接并登录，就会出现在成员列表里。</li>
      </ol>
      <h2 id="code">用代码批量邀请</h2>
      <p>人数多的时候，可以在自己的系统里调用接口。先按下面的写法建立连接。</p>
      <CodeBlock filename="index.js" code={CONNECT} />
      <h2 id="limits">每种套餐能邀请多少人</h2>
      <p>超出上限时，新成员会先排队，升级后自动加入。</p>
      <Table
        label="各套餐的用量上限"
        columns={[
          { title: "套餐" },
          { title: "成员上限", align: "end" },
          { title: "存储空间", align: "end" },
          { title: "历史记录", align: "end" },
        ]}
        rows={[
          ["免费版", "5 人", "2 GB", "30 天"],
          ["团队版", "50 人", "200 GB", "1 年"],
          ["企业版", "不限", "按需", "不限"],
        ]}
      />
    </>
  ),
  prev: { title: "安装和登录", href: "/docs/desktop" },
  next: { title: "写第一份文档", href: "/docs/first-document" },
};
