import { Bold, Columns3, Download, Italic, LayoutGrid, List, Plus, Underline } from "lucide-react";
import { useState } from "react";
import {
  ButtonGroup,
  GroupButton,
  GroupIconButton,
  SplitButton,
} from "@/components/ui/button-group";
import { MenuDivider, MenuItem } from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { Row } from "../row";

const VIEWS = [
  { value: "list", label: "列表", icon: List },
  { value: "grid", label: "卡片", icon: LayoutGrid },
  { value: "board", label: "看板", icon: Columns3 },
];
const STYLES = [
  { value: "bold", label: "加粗", icon: Bold },
  { value: "italic", label: "斜体", icon: Italic },
  { value: "underline", label: "下划线", icon: Underline },
];

export function ButtonGroupDemo() {
  const [view, setView] = useState("list");
  const [styles, setStyles] = useState<readonly string[]>(["bold"]);
  const [exporting, setExporting] = useState(false);
  const say = (text: string) => () => toast.text(text);
  const exportAll = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      toast.success("已导出");
    }, 1500);
  };
  const newMenu = (
    <>
      <MenuItem onSelect={say("从模板新建")}>从模板新建</MenuItem>
      <MenuItem onSelect={say("复制上一份")}>复制上一份</MenuItem>
      <MenuDivider />
      <MenuItem onSelect={say("批量导入")}>批量导入</MenuItem>
    </>
  );
  const exportMenu = (
    <>
      <MenuItem onSelect={say("导出当前页")}>导出当前页</MenuItem>
      <MenuItem onSelect={say("导出选中的")}>导出选中的</MenuItem>
    </>
  );
  return (
    <>
      <Row label="相连">
        <ButtonGroup aria-label="文件操作">
          <GroupButton onClick={say("已复制")}>复制</GroupButton>
          <GroupButton onClick={say("已移动")}>移动</GroupButton>
          <GroupButton onClick={say("已归档")}>归档</GroupButton>
        </ButtonGroup>
        <ButtonGroup aria-label="文件操作，有一个不能点">
          <GroupButton icon={Download}>下载</GroupButton>
          <GroupButton disabled>移动</GroupButton>
          <GroupButton loading>归档</GroupButton>
        </ButtonGroup>
      </Row>
      <Row label="主要加下拉">
        <SplitButton icon={Plus} menu={newMenu} onClick={say("新建")}>
          新建
        </SplitButton>
        <SplitButton icon={Plus} menu={newMenu} loading>
          新建
        </SplitButton>
        <SplitButton icon={Plus} menu={newMenu} disabled>
          新建
        </SplitButton>
      </Row>
      <Row label="描边加下拉">
        <SplitButton
          variant="outline"
          icon={Download}
          menu={exportMenu}
          loading={exporting}
          onClick={exportAll}
        >
          导出
        </SplitButton>
        <SplitButton variant="outline" icon={Download} menu={exportMenu} disabled>
          导出
        </SplitButton>
      </Row>
      <Row label="图标">
        <ButtonGroup aria-label="视图">
          {VIEWS.map(({ value, label, icon }) => (
            <GroupIconButton
              key={value}
              icon={icon}
              label={label}
              selected={value === view}
              onClick={() => setView(value)}
            />
          ))}
        </ButtonGroup>
        <ButtonGroup aria-label="文字样式">
          {STYLES.map(({ value, label, icon }) => (
            <GroupIconButton
              key={value}
              icon={icon}
              label={label}
              selected={styles.includes(value)}
              onClick={() =>
                setStyles(
                  styles.includes(value)
                    ? styles.filter((item) => item !== value)
                    : [...styles, value],
                )
              }
            />
          ))}
          <GroupIconButton icon={List} label="列表" disabled />
        </ButtonGroup>
      </Row>
    </>
  );
}
