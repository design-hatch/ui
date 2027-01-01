import { FileDown, FilePlus, FolderPlus, Plus, Save } from "lucide-react";
import { useState } from "react";
import { MenuDivider, MenuItem } from "@ui/desktop/dropdown-menu";
import { SplitButton } from "@ui/desktop/split-button";
import { Row } from "../../row";

const SPLIT_BUTTON_MENU = (
  <>
    <MenuItem icon={Save} shortcut="mod+shift+s">
      另存为…
    </MenuItem>
    <MenuItem icon={FileDown}>导出成 PDF</MenuItem>
  </>
);

const SPLIT_BUTTON_LOOKS = [
  { label: "主要", variant: "primary", size: "md" },
  { label: "次要", variant: "secondary", size: "md" },
  { label: "主要 40", variant: "primary", size: "lg" },
  { label: "次要 40", variant: "secondary", size: "lg" },
] as const;

export function SplitButtonDemo() {
  const [last, setLast] = useState("还没点");
  const [saving, setSaving] = useState(false);
  const save = (how: string) => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      setLast(how);
    }, 1200);
  };
  return (
    <>
      <div className="flex flex-col gap-4 rounded-ui-xl bg-ui-bg-surface ground-ui-surface p-6 shadow-ui-sm">
        {SPLIT_BUTTON_LOOKS.map(({ label, ...look }) => (
          <Row key={label} label={label}>
            <SplitButton {...look} menu={SPLIT_BUTTON_MENU}>
              保存
            </SplitButton>
            <SplitButton {...look} icon={Plus} menu={SPLIT_BUTTON_MENU}>
              新建
            </SplitButton>
            <SplitButton {...look} loading menu={SPLIT_BUTTON_MENU}>
              正在保存
            </SplitButton>
            <SplitButton {...look} disabled menu={SPLIT_BUTTON_MENU}>
              保存
            </SplitButton>
          </Row>
        ))}
        <Row label="整块禁用">
          <fieldset disabled className="flex gap-3">
            <SplitButton menu={SPLIT_BUTTON_MENU}>保存</SplitButton>
            <SplitButton variant="secondary" menu={SPLIT_BUTTON_MENU}>
              保存
            </SplitButton>
          </fieldset>
        </Row>
      </div>
      <Row label="窗口底色上">
        <SplitButton variant="secondary" menu={SPLIT_BUTTON_MENU}>
          保存
        </SplitButton>
        <SplitButton variant="secondary" disabled menu={SPLIT_BUTTON_MENU}>
          保存
        </SplitButton>
      </Row>
      <Row label="走一遍">
        <span className="w-40 text-ui-sm text-ui-text-secondary">刚才：{last}</span>
        <SplitButton
          loading={saving}
          onClick={() => save("保存")}
          menu={
            <>
              <MenuItem icon={Save} shortcut="mod+shift+s" onSelect={() => save("另存为")}>
                另存为…
              </MenuItem>
              <MenuItem icon={FileDown} onSelect={() => save("导出成 PDF")}>
                导出成 PDF
              </MenuItem>
              <MenuDivider />
              <MenuItem icon={FilePlus} onSelect={() => save("存成模板")}>
                存成模板
              </MenuItem>
              <MenuItem icon={FolderPlus} trailing="没有连上网络" disabled>
                存到云端
              </MenuItem>
            </>
          }
        >
          {saving ? "正在保存" : "保存"}
        </SplitButton>
      </Row>
    </>
  );
}
