import { Inbox, Search } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Badge } from "@ui/web/badge";
import { Button } from "@ui/web/button";
import { Card } from "@ui/web/card";
import { IconButton } from "@ui/web/icon-button";
import { Link } from "@ui/web/link";
import { PasswordField } from "@ui/web/password-field";
import { SearchField } from "@ui/web/search-field";
import { SelectField } from "@ui/web/select-field";
import { Spinner } from "@ui/web/spinner";
import { StatusIcon } from "@ui/web/status-icon";
import { Tag } from "@ui/web/tag";
import { TextArea } from "@ui/web/text-area";
import { TextField } from "@ui/web/text-field";
import { Axis, Case, NOWHERE } from "../matrix";

const STATES = [
  { value: "empty", label: "空" },
  { value: "filled", label: "已填" },
  { value: "error", label: "出错" },
  { value: "readonly", label: "只读" },
  { value: "disabled", label: "禁用" },
] as const;

type State = (typeof STATES)[number]["value"];

const PLACES = [
  { value: "page", label: "页面上" },
  { value: "card", label: "卡片里" },
] as const;

const LEADINGS: { name: string; icon?: ReactNode; leading?: ReactNode }[] = [
  { name: "前面不放" },
  { name: "前面放图标", icon: <Inbox /> },
  { name: "前面放文字", leading: "+00" },
];

const TRAILINGS: { name: string; node?: ReactNode }[] = [
  { name: "后面不放" },
  { name: "单位", node: "单位" },
  {
    name: "文字按钮",
    node: (
      <Button variant="ghost" size="md" className="-mr-3">
        文字
      </Button>
    ),
  },
  {
    name: "次要按钮",
    node: (
      <Button variant="secondary" size="md" className="-mr-3">
        次要
      </Button>
    ),
  },
  { name: "图标按钮", node: <IconButton size="sm" icon={<Search />} label="图标按钮" /> },
  {
    name: "链接",
    node: (
      <Link href={NOWHERE} className="shrink-0">
        链接
      </Link>
    ),
  },
  { name: "转圈", node: <Spinner /> },
  { name: "状态图标", node: <StatusIcon tone="success" /> },
  { name: "标签", node: <Tag tone="success">标签</Tag> },
  { name: "徽标", node: <Badge count={3} /> },
];

const LONG = "填好的内容很长很长很长很长很长很长很长很长很长很长";
const OPTIONS = [
  { value: "a", label: "选项一" },
  { value: "b", label: "选项的名字很长很长很长很长很长很长很长很长很长很长很长" },
];

/** 换状态时传给输入框的：出错时带一句说明 */
const propsOf = (state: State) => ({
  defaultValue: state === "empty" ? undefined : LONG,
  error: state === "error" && "出错时的说明",
  readOnly: state === "readonly",
  disabled: state === "disabled",
});

const Fields = ({ state }: { state: State }) => (
  <div className="grid grid-cols-1 gap-x-8 gap-y-10 ui-tablet:grid-cols-2 ui-desktop:grid-cols-3">
    {LEADINGS.map(({ name, ...front }) => (
      <Case key={name} label={name} className="gap-5">
        {TRAILINGS.map((back) => (
          <TextField
            key={back.name}
            label={back.name}
            placeholder="提示文字"
            {...front}
            trailing={back.node}
            {...propsOf(state)}
          />
        ))}
      </Case>
    ))}
    <Case label="正在输入时自己出现清除" className="gap-5">
      <TextField label="文本框" placeholder="提示文字" clearable {...propsOf(state)} />
      <TextField
        label="文本框，后面还有单位"
        placeholder="提示文字"
        clearable
        trailing="单位"
        {...propsOf(state)}
      />
    </Case>
    <Case label="搜索框" className="gap-5">
      {(["lg", "xl"] as const).map((size) => (
        <SearchField
          key={size}
          size={size}
          placeholder="提示文字很长很长很长很长很长很长很长"
          defaultValue={propsOf(state).defaultValue}
          readOnly={state === "readonly"}
          disabled={state === "disabled"}
          trailing={
            size === "xl" && (
              <Button type="submit" size="md">
                按钮
              </Button>
            )
          }
        />
      ))}
    </Case>
    <Case label="别的输入" className="gap-5">
      <PasswordField label="密码框" placeholder="提示文字" {...propsOf(state)} />
      <SelectField
        label="下拉选择"
        options={OPTIONS}
        error={propsOf(state).error}
        disabled={state === "disabled"}
        defaultValue={state === "empty" ? undefined : "b"}
      />
      <TextArea label="多行文本" placeholder="提示文字" max={100} {...propsOf(state)} />
    </Case>
  </div>
);

/**
 * 文本框前面三种、后面十种一样样换，再看搜索框、密码框这些。换状态、换放在哪里。
 * 禁用时前后放的按钮、链接一起禁用；只读时还能点，例如复制
 */
export function InFieldsMatrix() {
  const [state, setState] = useState<State>("empty");
  const [place, setPlace] = useState<(typeof PLACES)[number]["value"]>("page");
  // 换状态时重新来过，手动输入的不留着
  const fields = <Fields key={state} state={state} />;
  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <Axis label="状态" options={STATES} value={state} onValueChange={setState} />
        <Axis label="位置" options={PLACES} value={place} onValueChange={setPlace} />
      </div>
      {place === "card" ? <Card>{fields}</Card> : fields}
    </div>
  );
}
