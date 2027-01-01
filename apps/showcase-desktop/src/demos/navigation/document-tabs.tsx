import { FileText, Image, Sheet } from "lucide-react";
import { useState } from "react";
import { type DocumentTab, DocumentTabs } from "@ui/desktop/document-tabs";
import { MenuItem } from "@ui/desktop/dropdown-menu";
import { Row } from "../../row";

const DOCUMENT_TABS: DocumentTab[] = [
  { value: "plan", label: "项目计划", icon: FileText, unsaved: true },
  { value: "notes", label: "会议记录", icon: FileText },
  { value: "budget", label: "预算表", icon: Sheet },
  { value: "cover", label: "封面图", icon: Image },
];
const DOCUMENT_TABS_MANY: DocumentTab[] = Array.from({ length: 12 }, (_, index) => ({
  value: `${index}`,
  label: index === 1 ? "第一次会议的记录和还没定下来的几件事" : `第 ${index + 1} 份文档`,
  icon: FileText,
  unsaved: index === 3,
}));

/** 页面管着打开了哪些、当前是哪个 */
function useDocumentTabs(initial: DocumentTab[]) {
  const [items, setItems] = useState(initial);
  const [value, setValue] = useState(initial[0]?.value ?? "");
  const [made, setMade] = useState(0);
  return {
    items,
    value,
    onValueChange: setValue,
    onClose: (closed: string, next: string | undefined) => {
      setItems((last) => last.filter((item) => item.value !== closed));
      setValue(next ?? "");
    },
    onOrderChange: (values: string[]) =>
      setItems((last) => values.flatMap((own) => last.find((item) => item.value === own) ?? [])),
    onAdd: () => {
      const own = `new-${made}`;
      setMade(made + 1);
      setItems((last) => [...last, { value: own, label: "没有标题", icon: FileText }]);
      setValue(own);
    },
  };
}

export function DocumentTabsDemo() {
  const tabs = useDocumentTabs(DOCUMENT_TABS);
  const many = useDocumentTabs(DOCUMENT_TABS_MANY);
  const [dropped, setDropped] = useState("还没拖出去过");
  const [over, setOver] = useState(false);
  return (
    <>
      <Row label="几种状态">
        <DocumentTabs
          className="w-full"
          shortcuts={false}
          items={[
            { value: "a", label: "当前", icon: FileText },
            { value: "b", label: "没有选中", icon: FileText },
            { value: "c", label: "没保存", icon: FileText, unsaved: true },
            { value: "f", label: "没保存，不能关", icon: FileText, unsaved: true, closable: false },
            { value: "d", label: "不能关", icon: FileText, closable: false },
            { value: "e", label: "没有图标" },
          ]}
          value="a"
          onValueChange={() => {}}
          onClose={() => {}}
        />
      </Row>
      <Row label="走一遍">
        <DocumentTabs
          {...tabs}
          className="w-full"
          addShortcut="mod+n"
          menu={(own) => (
            <>
              <MenuItem onSelect={tabs.onAdd}>新建文档</MenuItem>
              {own !== undefined && (
                <MenuItem onSelect={() => tabs.onValueChange(own)}>切换到这一份</MenuItem>
              )}
            </>
          )}
          onDropOutside={(value) => setDropped(`${value} 拖到了窗口外面`)}
          onDropOver={(value) => setDropped(`${value} 放在了内容上`)}
          onDragOver={(_, at) => setOver(at !== null)}
        />
        <div className="flex h-24 w-full items-center justify-center rounded-ui-xl bg-ui-bg-surface ground-ui-surface text-ui-sm text-ui-text-secondary shadow-ui-sm">
          {over ? "放在这里" : dropped}
        </div>
      </Row>
      <Row label="放不下">
        <DocumentTabs {...many} label="很多文档" className="w-full" shortcuts={false} />
      </Row>
    </>
  );
}
