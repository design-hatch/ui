import { Ellipsis, FileText } from "lucide-react";
import { type ReactNode, useMemo, useState } from "react";
import { Avatar } from "@ui/desktop/avatar";
import { AvatarGroup } from "@ui/desktop/avatar-group";
import { Badge } from "@ui/desktop/badge";
import { Button } from "@ui/desktop/button";
import { IconButton } from "@ui/desktop/icon-button";
import { ImageFill } from "@ui/desktop/image-fill";
import { Kbd } from "@ui/desktop/kbd";
import { Link } from "@ui/desktop/link";
import { ProgressBar } from "@ui/desktop/progress-bar";
import { ProgressRing } from "@ui/desktop/progress-ring";
import { SelectField } from "@ui/desktop/select-field";
import { StatusIcon } from "@ui/desktop/status-icon";
import { Switch } from "@ui/desktop/switch";
import { NameCell, Table, type TableColumn } from "@ui/desktop/table";
import { Tag } from "@ui/desktop/tag";
import photo from "../../assets/photos/old-bookstore.jpg";
import { Axis, Case, CHOICES, Swatch } from "../matrix";

const STATES = [
  { value: "plain", label: "平时" },
  { value: "selected", label: "选中" },
  { value: "disabled", label: "禁用" },
  { value: "loading", label: "加载中" },
] as const;
type State = (typeof STATES)[number]["value"];

const DENSITIES = [
  { value: "md", label: "一行 44" },
  { value: "sm", label: "一行 36" },
] as const;

type Content = { key: string; name: string; node: ReactNode };

/** 一行一种：中间那一格放什么 */
const CONTENTS: readonly Content[] = [
  { key: "text", name: "文字.txt", node: "一段文字" },
  { key: "none", name: "没有值.txt", node: null },
  { key: "tag", name: "标签.txt", node: <Tag tone="success">标签</Tag> },
  {
    key: "tags",
    name: "两个标签.txt",
    node: (
      <>
        <Tag>标签</Tag>
        <Tag variant="outline">标签</Tag>
      </>
    ),
  },
  { key: "badge", name: "徽标.txt", node: <Badge count={3} /> },
  { key: "gray", name: "灰徽标.txt", node: <Badge tone="neutral" count={12} /> },
  {
    key: "avatar",
    name: "头像加文字.txt",
    node: (
      <>
        <Avatar name="张三" size="sm" badge={<Badge />} />
        <span data-plain className="truncate">
          张三
        </span>
      </>
    ),
  },
  {
    key: "avatars",
    name: "头像组.txt",
    node: (
      <AvatarGroup max={2}>
        <Avatar name="张三" />
        <Avatar name="李四" />
        <Avatar name="王五" />
      </AvatarGroup>
    ),
  },
  {
    key: "status",
    name: "状态图标加文字.txt",
    node: (
      <>
        <StatusIcon tone="warning" size={16} />
        <span data-plain className="truncate">
          一段文字
        </span>
      </>
    ),
  },
  {
    key: "image",
    name: "图片.txt",
    node: <ImageFill src={photo} icon={FileText} className="h-7 w-10" />,
  },
  {
    key: "bar",
    name: "进度条.txt",
    node: <ProgressBar label="进度" hideLabel value={40} className="flex-1" />,
  },
  { key: "ring", name: "环形进度.txt", node: <ProgressRing label="进度" value={40} /> },
  { key: "switch", name: "开关.txt", node: <Switch aria-label="开关" defaultChecked /> },
  {
    key: "select",
    name: "选择框.txt",
    node: (
      <SelectField
        label="选择框"
        hideLabel
        options={CHOICES}
        defaultValue="one"
        className="flex-1"
      />
    ),
  },
  {
    key: "buttons",
    name: "按钮.txt",
    node: (
      <>
        <Button size="sm" variant="secondary">
          次要
        </Button>
        <Button size="sm" variant="ghost">
          文字
        </Button>
      </>
    ),
  },
  { key: "link", name: "链接.txt", node: <Link href="#top">链接</Link> },
  { key: "kbd", name: "键帽.txt", node: <Kbd shortcut="mod+k" /> },
  {
    key: "long",
    name: "名称和内容都很长很长很长很长很长很长很长很长很长很长.txt",
    node: "内容很长很长很长很长很长很长很长很长很长很长",
  },
];

const COLUMNS: readonly TableColumn<Content>[] = [
  {
    key: "name",
    title: "名称",
    sortable: true,
    render: ({ name }) => <NameCell icon={FileText}>{name}</NameCell>,
  },
  { key: "left", title: "靠左", width: 176, render: ({ node }) => node },
  { key: "right", title: "靠右", width: 176, align: "right", render: ({ node }) => node },
  { key: "time", title: "时间", width: 104, numeric: true, minor: true, render: () => "昨天" },
];

const more = ({ name }: Content) => (
  <IconButton icon={Ellipsis} label={`${name}的更多操作`} size="sm" />
);

/** 一格里能放的东西一行一种，靠左、靠右各放一遍。再换选中、禁用和一行多高 */
export function InTablesMatrix() {
  const [state, setState] = useState<State>("plain");
  const [density, setDensity] = useState<"md" | "sm">("md");
  const all = useMemo(() => new Set(CONTENTS.map(({ key }) => key)), []);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <Axis
          label="状态"
          options={STATES}
          value={state}
          onValueChange={(next) => {
            setState(next);
            setPicked(next === "selected" ? all : new Set());
          }}
        />
        <Axis label="密度" options={DENSITIES} value={density} onValueChange={setDensity} />
      </div>
      <Case label="铺满一张白卡片">
        <Swatch ground="surface" className="overflow-clip p-0">
          <Table
            padded
            label="单元格"
            columns={COLUMNS}
            rows={CONTENTS}
            rowKey={({ key }) => key}
            rowLabel={({ name }) => name}
            rowDisabled={() => state === "disabled" && "不能选的原因"}
            loading={state === "loading"}
            density={density}
            sort={{ key: "name", direction: "asc" }}
            selected={picked}
            onSelectedChange={setPicked}
            actions={more}
          />
        </Swatch>
      </Case>
    </div>
  );
}
