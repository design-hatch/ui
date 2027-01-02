import { AtSign, Paperclip, Plus, Search, Smile } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { Badge } from "@ui/desktop/badge";
import { Button } from "@ui/desktop/button";
import { ComboBox } from "@ui/desktop/combo-box";
import { DateField } from "@ui/desktop/date-field";
import { IconButton } from "@ui/desktop/icon-button";
import { Kbd } from "@ui/desktop/kbd";
import { Link } from "@ui/desktop/link";
import { NumberField } from "@ui/desktop/number-field";
import { SelectField } from "@ui/desktop/select-field";
import { Spinner } from "@ui/desktop/spinner";
import { Tag } from "@ui/desktop/tag";
import { TextArea } from "@ui/desktop/text-area";
import { TextField, type TextFieldProps } from "@ui/desktop/text-field";
import { Axis, Case, CHOICES, type Ground, GROUND_NAMES, Swatch } from "../matrix";

const STATES = [
  { value: "empty", label: "空" },
  { value: "filled", label: "已填" },
  { value: "error", label: "出错" },
  { value: "disabled", label: "禁用" },
  { value: "locked", label: "整组禁用" },
  { value: "readonly", label: "只读" },
] as const;
type State = (typeof STATES)[number]["value"];

const GROUNDS: readonly { value: Ground; label: string }[] = [
  { value: "surface", label: "白卡片" },
  { value: "page", label: "窗口底色" },
  { value: "sunken", label: "凹陷" },
];

const SIZES = [
  { value: "md", label: "高 32" },
  { value: "lg", label: "高 40" },
] as const;

/** 框里的前面 */
const LEADINGS: readonly { name: string; props: Pick<TextFieldProps, "icon" | "leading"> }[] = [
  { name: "前面不放", props: {} },
  { name: "前面放图标", props: { icon: Search } },
  { name: "前面放字", props: { leading: "https://" } },
  { name: "前面放头像", props: { leading: <Avatar name="张三" size="sm" /> } },
];

/** 框里的后面。放按钮时关掉清除图标，不然一写字按钮就让给它了 */
const TRAILINGS: readonly { name: string; node?: ReactNode; clearable?: false }[] = [
  { name: "后面不放" },
  { name: "单位", node: "毫米" },
  { name: "图标", node: <AtSign size={16} /> },
  { name: "键帽", node: <Kbd shortcut="mod+k" /> },
  { name: "标签", node: <Tag>标签</Tag> },
  { name: "徽标", node: <Badge tone="neutral" count={12} /> },
  { name: "转圈", node: <Spinner size={16} /> },
  {
    name: "图标按钮",
    clearable: false,
    node: <IconButton icon={Plus} label="添加" size="sm" className="-mr-2" />,
  },
  {
    name: "按钮",
    clearable: false,
    node: (
      <Button size="sm" variant="secondary" className="-mr-2">
        按钮
      </Button>
    ),
  },
];

const LONG = "写了很长很长很长很长很长很长很长很长很长很长很长";

/** 输入框标题、说明那几行也跟着状态走，别的种类放在一起对照 */
function Others({ state }: { state: State }) {
  const own = {
    disabled: state === "disabled",
    error: state === "error" ? "错在哪里" : undefined,
    description: "一句说明",
    labelTrailing: <Link href="#top">链接</Link>,
  };
  const filled = state !== "empty";
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] items-start gap-4">
      <SelectField
        {...own}
        label="选择框"
        options={CHOICES}
        defaultValue={filled ? "one" : null}
        placeholder="请选择"
      />
      <ComboBox
        {...own}
        label="组合框"
        multiple
        options={CHOICES}
        defaultValue={filled ? ["one", "two", "three"] : []}
        placeholder="请选择"
      />
      <NumberField
        {...own}
        label="数字框"
        prefix="宽"
        unit="毫米"
        readOnly={state === "readonly"}
        defaultValue={filled ? 1200 : null}
      />
      <DateField
        disabled={own.disabled}
        error={own.error}
        label="日期框"
        type="range"
        defaultValue={filled ? { from: "2026-12-20", to: "2026-12-26" } : null}
      />
      <TextArea
        {...own}
        label="多行文本"
        className="col-span-full"
        readOnly={state === "readonly"}
        defaultValue={filled ? LONG : ""}
        placeholder="占位文字"
        max={100}
        header={
          <div className="flex gap-2 p-2">
            <Tag>附件</Tag>
            <Tag tone="info">附件</Tag>
          </div>
        }
        footer={
          <div className="flex items-center gap-1 p-2">
            <IconButton icon={Paperclip} label="附件" />
            <IconButton icon={Smile} label="表情" />
            <Kbd shortcut="enter" className="ml-auto" />
            <Button variant="secondary">次要</Button>
            <Button>主要</Button>
          </div>
        }
      />
    </div>
  );
}

/** 框里前面四种、后面九种，再换状态、放在哪里和高矮。点进去写几个字，看清除图标出来时让不让位置 */
export function InFieldsMatrix() {
  const [state, setState] = useState<State>("empty");
  const [ground, setGround] = useState<Ground>("surface");
  const [size, setSize] = useState<"md" | "lg">("md");
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <Axis label="状态" options={STATES} value={state} onValueChange={setState} />
        <Axis label="放在" options={GROUNDS} value={ground} onValueChange={setGround} />
        <Axis label="高矮" options={SIZES} value={size} onValueChange={setSize} />
      </div>
      <fieldset key={state} disabled={state === "locked"} className="min-w-0">
        <Case label={GROUND_NAMES[ground]}>
          <Swatch ground={ground} className="flex flex-col gap-6">
            <div className="grid grid-cols-4 gap-x-4 gap-y-3">
              {LEADINGS.map(({ name }) => (
                <span key={name} className="text-ui-xs text-ui-text-secondary">
                  {name}
                </span>
              ))}
              {TRAILINGS.map(({ name, node, clearable }) =>
                LEADINGS.map((leading) => (
                  <TextField
                    key={`${leading.name}${name}`}
                    {...leading.props}
                    label={`${leading.name}，${name}`}
                    hideLabel
                    size={size}
                    trailing={node}
                    clearable={clearable}
                    placeholder={name}
                    defaultValue={state === "empty" ? "" : name === "后面不放" ? LONG : name}
                    disabled={state === "disabled"}
                    readOnly={state === "readonly"}
                    error={state === "error" && "错在哪里"}
                  />
                )),
              )}
            </div>
            <Others state={state} />
          </Swatch>
        </Case>
      </fieldset>
    </div>
  );
}
