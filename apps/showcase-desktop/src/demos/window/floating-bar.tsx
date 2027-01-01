import {
  Bold,
  Image,
  Italic,
  Link,
  List,
  ListChecks,
  ListOrdered,
  Redo2,
  Strikethrough,
  Table,
  Underline,
  Undo2,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { FloatingBar } from "@ui/desktop/floating-bar";
import { SelectField } from "@ui/desktop/select-field";
import { Splitter } from "@ui/desktop/splitter";
import type { ToolbarTool } from "@ui/desktop/toolbar";
import { Row } from "../../row";

const FLOATING_BAR_STYLES = [
  { value: "p", label: "正文" },
  { value: "h1", label: "标题 1" },
  { value: "h2", label: "标题 2" },
] as const;

/** 拖右边的分栏条改宽度，看工具一个个收进“更多” */
function FloatingBarResizable({ children }: { children: ReactNode }) {
  const [width, setWidth] = useState(720);
  return (
    <div className="flex min-h-12 max-w-full gap-3">
      <div style={{ width }} className="min-w-0">
        {children}
      </div>
      <Splitter
        label="宽度"
        value={width}
        min={80}
        max={760}
        defaultValue={720}
        onValueChange={setWidth}
      />
      <span className="self-center text-ui-xs text-ui-text-tertiary tabular-nums">宽 {width}</span>
    </div>
  );
}

function FloatingBarEditor({ faded }: { faded?: boolean }) {
  const [style, setStyle] = useState<(typeof FLOATING_BAR_STYLES)[number]["value"]>("p");
  const [on, setOn] = useState<ReadonlySet<string>>(new Set(["bold"]));
  const [steps, setSteps] = useState(2);
  const toggle = (key: string, icon: ToolbarTool["icon"], label: string): ToolbarTool => ({
    key,
    icon,
    label,
    selected: on.has(key),
    onSelect: () => {
      const next = new Set(on);
      if (!next.delete(key)) next.add(key);
      setOn(next);
    },
  });
  return (
    <FloatingBar
      label="编辑工具"
      faded={faded}
      groups={[
        {
          key: "history",
          tools: [
            {
              key: "undo",
              icon: Undo2,
              label: "撤销",
              shortcut: "mod+z",
              disabled: steps === 0,
              onSelect: () => setSteps(steps - 1),
            },
            {
              key: "redo",
              icon: Redo2,
              label: "重做",
              shortcut: "mod+shift+z",
              disabled: steps === 2,
              onSelect: () => setSteps(steps + 1),
            },
          ],
        },
        {
          key: "style",
          content: (
            <SelectField
              label="段落样式"
              labelHidden
              className="w-28"
              options={FLOATING_BAR_STYLES}
              value={style}
              onValueChange={setStyle}
            />
          ),
        },
        {
          key: "text",
          tools: [
            { ...toggle("bold", Bold, "加粗"), shortcut: "mod+b" },
            { ...toggle("italic", Italic, "斜体"), shortcut: "mod+i" },
            { ...toggle("underline", Underline, "下划线"), shortcut: "mod+u" },
            toggle("strike", Strikethrough, "删除线"),
          ],
        },
        {
          key: "list",
          tools: [
            toggle("bullet", List, "无序列表"),
            toggle("ordered", ListOrdered, "有序列表"),
            toggle("todo", ListChecks, "待办"),
          ],
        },
        {
          key: "insert",
          tools: [
            { key: "link", icon: Link, label: "链接" },
            { key: "image", icon: Image, label: "图片" },
            { key: "table", icon: Table, label: "表格" },
          ],
        },
      ]}
      more={
        <>
          <MenuItem>插入分割线</MenuItem>
          <MenuDivider />
          <MenuItem>清除格式</MenuItem>
        </>
      }
    />
  );
}

export function FloatingBarDemo() {
  return (
    <>
      <Row label="编辑">
        <FloatingBarResizable>
          <FloatingBarEditor />
        </FloatingBarResizable>
      </Row>
      <Row label="停用后变淡">
        <div className="w-180 max-w-full">
          <FloatingBarEditor faded />
        </div>
      </Row>
    </>
  );
}
