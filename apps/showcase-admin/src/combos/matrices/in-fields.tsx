import { CircleQuestionMark, Copy, Mail } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Badge } from "@ui/admin/badge";
import { Button } from "@ui/admin/button";
import { Card } from "@ui/admin/card";
import { Checkbox } from "@ui/admin/checkbox";
import { ColorField } from "@ui/admin/color-field";
import { DateField } from "@ui/admin/date-field";
import { Field } from "@ui/admin/field";
import { IconButton } from "@ui/admin/icon-button";
import { Kbd } from "@ui/admin/kbd";
import { Link } from "@ui/admin/link";
import { MultiSelect } from "@ui/admin/multi-select";
import { NumberField } from "@ui/admin/number-field";
import { PasswordField } from "@ui/admin/password-field";
import { Radio, RadioGroup } from "@ui/admin/radio";
import { SegmentedControl } from "@ui/admin/segmented-control";
import { SelectField } from "@ui/admin/select-field";
import { Slider } from "@ui/admin/slider";
import { Spinner } from "@ui/admin/spinner";
import { StatusIcon } from "@ui/admin/status-icon";
import { Switch } from "@ui/admin/switch";
import { Tag } from "@ui/admin/tag";
import { TagInput } from "@ui/admin/tag-input";
import { TextArea } from "@ui/admin/text-area";
import { TextField } from "@ui/admin/text-field";
import { Axis, Case, nothing } from "../matrix";

const STATES = [
  { value: "empty", label: "空" },
  { value: "filled", label: "已填" },
  { value: "error", label: "出错" },
  { value: "disabled", label: "禁用" },
] as const;
type State = (typeof STATES)[number]["value"];

const SIZES = [
  { value: "sm", label: "小" },
  { value: "md", label: "中" },
  { value: "lg", label: "大" },
] as const;
type Size = (typeof SIZES)[number]["value"];

const PLACES = [
  { value: "surface", label: "白板上" },
  { value: "card", label: "卡片里" },
  { value: "page", label: "页面上" },
] as const;
type Where = (typeof PLACES)[number]["value"];

const OPTIONS = [
  { value: "a", label: "选项一" },
  { value: "b", label: "选项二" },
] as const;

const LEADINGS: { name: string; node?: ReactNode }[] = [
  { name: "前面不放" },
  { name: "前面放图标", node: <Mail size={16} /> },
  { name: "前面放字", node: "https://" },
  { name: "前面放标签", node: <Tag size="sm">标签</Tag> },
];

const TRAILINGS: { name: string; node?: ReactNode }[] = [
  { name: "后面不放" },
  { name: "后面放字", node: "元" },
  { name: "后面放图标按钮", node: <IconButton size="sm" icon={Copy} label="复制" /> },
  {
    name: "后面放按钮",
    node: (
      <Button size="sm" variant="ghost">
        发送
      </Button>
    ),
  },
  { name: "后面放链接", node: <Link onClick={nothing}>查看</Link> },
  { name: "后面放快捷键", node: <Kbd keys="mod+k" /> },
  { name: "后面放徽标", node: <Badge count={12} tone="neutral" /> },
  { name: "后面放转圈", node: <Spinner size={16} /> },
  { name: "后面放状态图标", node: <StatusIcon tone="success" size={16} /> },
];

const grid = "grid items-start gap-x-4 gap-y-3 md:grid-cols-2 xl:grid-cols-4";

/** 输入框：前面四种 × 后面九种。状态由外面的表单项告诉它 */
function Boxes({ state, size }: { state: State; size: Size }) {
  return LEADINGS.map(({ name, node }) => (
    <Case key={name} label={name}>
      <div className={grid}>
        {TRAILINGS.map((trailing) => (
          <Field
            key={trailing.name}
            hideLabel
            label={trailing.name}
            disabled={state === "disabled"}
            error={state === "error" ? "说明怎么改" : undefined}
          >
            <TextField
              key={state}
              size={size}
              leading={node}
              trailing={trailing.node}
              placeholder={trailing.name}
              defaultValue={state === "empty" ? "" : "填好的内容"}
            />
          </Field>
        ))}
      </div>
    </Case>
  ));
}

/** 每一种控件放进表单项：标题、说明、错误，和禁用有没有传进去 */
function Controls({ state }: { state: State }) {
  const filled = state !== "empty";
  const [tags, setTags] = useState(["标签一", "标签二"]);
  const text = filled ? "填好的内容" : "";
  const controls: [string, ReactNode][] = [
    [
      "多行文本",
      <TextArea key={state} placeholder="请输入" value={text} onValueChange={nothing} />,
    ],
    [
      "选择框",
      <SelectField
        key={state}
        icon={Mail}
        options={OPTIONS}
        value={filled ? "a" : null}
        onValueChange={nothing}
      />,
    ],
    [
      "多选",
      <MultiSelect
        key={state}
        options={OPTIONS}
        value={filled ? ["a", "b"] : []}
        onValueChange={nothing}
      />,
    ],
    [
      "数字框",
      <NumberField
        key={state}
        leading="¥"
        trailing="元"
        value={filled ? 1284 : null}
        onValueChange={nothing}
      />,
    ],
    [
      "左右加减",
      <NumberField key={state} variant="inline" value={filled ? 2 : 0} onValueChange={nothing} />,
    ],
    [
      "日期框",
      <DateField key={state} value={filled ? "2026-12-26" : null} onValueChange={nothing} />,
    ],
    ["密码框", <PasswordField key={state} placeholder="请输入" defaultValue={text} />],
    [
      "标签输入",
      <TagInput
        key={state}
        placeholder="按回车添加"
        value={filled ? tags : []}
        onValueChange={setTags}
      />,
    ],
    ["颜色框", <ColorField key={state} value="#2f6bff" onValueChange={nothing} />],
    [
      "分段控件",
      <SegmentedControl key={state} options={OPTIONS} value="a" onValueChange={nothing} />,
    ],
    [
      "单选",
      <RadioGroup
        key={state}
        layout="horizontal"
        value={filled ? "a" : null}
        onValueChange={nothing}
      >
        <Radio value="a">选项一</Radio>
        <Radio value="b">选项二</Radio>
      </RadioGroup>,
    ],
    [
      "复选",
      <Checkbox key={state} checked={filled} onCheckedChange={nothing}>
        选项一
      </Checkbox>,
    ],
    ["开关", <Switch key={state} checked={filled} onCheckedChange={nothing} />],
    ["滑块", <Slider key={state} value={40} onValueChange={nothing} />],
  ];
  return (
    <Case label="放进表单项，标题右边和说明也放东西">
      <div className="grid items-start gap-x-4 gap-y-5 md:grid-cols-2 xl:grid-cols-4">
        {controls.map(([name, control], index) => (
          <Field
            key={name}
            label={name}
            required={index % 2 === 0}
            optional={index % 2 === 1}
            help={index % 3 === 0 ? "解释这一项" : undefined}
            trailing={
              index % 4 === 0 ? (
                <Link onClick={nothing}>链接</Link>
              ) : index % 4 === 1 ? (
                <IconButton size="sm" icon={CircleQuestionMark} label="帮助" />
              ) : undefined
            }
            description="一句说明"
            disabled={state === "disabled"}
            error={state === "error" ? "说明怎么改" : undefined}
          >
            {control}
          </Field>
        ))}
      </div>
    </Case>
  );
}

/**
 * 输入框的前面和后面一样样换，再把每一种控件放进表单项。
 * 出错和禁用只告诉表单项，里面的控件、输入框里放的按钮都跟着变
 */
export function InFieldsMatrix() {
  const [state, setState] = useState<State>("empty");
  const [size, setSize] = useState<Size>("md");
  const [where, setWhere] = useState<Where>("surface");
  const body = (
    <div className="flex flex-col gap-6">
      <Boxes state={state} size={size} />
      <Controls state={state} />
    </div>
  );
  return (
    <>
      <Axis label="状态" options={STATES} value={state} onValueChange={setState} />
      <Axis label="高度" options={SIZES} value={size} onValueChange={setSize} />
      <Axis label="位置" options={PLACES} value={where} onValueChange={setWhere} />
      {where === "card" ? (
        <Card>{body}</Card>
      ) : where === "page" ? (
        <div className="rounded-ui-lg bg-ui-bg-page p-4 ground-ui-page">{body}</div>
      ) : (
        body
      )}
    </>
  );
}
