import { FileText, House, Table2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { type PageTabItem, PageTabs } from "@/components/ui/page-tabs";
import { renderLink } from "../../render-link";
import { Row } from "../../row";

const PAGES: readonly PageTabItem[] = [
  { value: "home", label: "工作台", icon: House, closable: false },
  { value: "list", label: "全部内容", icon: Table2 },
  { value: "edit", label: "编辑内容", icon: FileText, unsaved: true },
  { value: "report", label: "季度经营报表", icon: FileText },
];
const LINKS: readonly PageTabItem[] = [
  { value: "page-tabs", label: "多页签", href: "/component/page-tabs", closable: false },
  { value: "tabs", label: "标签页", href: "/component/tabs", closable: false },
  { value: "steps", label: "步骤条", href: "/component/steps", closable: false },
];

export function PageTabsDemo() {
  const [items, setItems] = useState(PAGES);
  const [value, setValue] = useState("list");
  const [asking, setAsking] = useState<{ value: string; next?: string }>();
  const [open, setOpen] = useState(false);
  const count = useRef(0);
  const current = useRef<HTMLElement>(null);

  const close = (closed: string, next?: string) => {
    setItems((all) => all.filter((item) => item.value !== closed));
    if (next !== undefined) setValue(next);
  };
  const add = () => {
    count.current += 1;
    const label = `详情 ${count.current}`;
    setItems((all) => [...all, { value: label, label, icon: FileText }]);
    setValue(label);
  };
  return (
    <>
      <PageTabs
        ref={current}
        items={items}
        value={value}
        onValueChange={setValue}
        onClose={(closed, next) => {
          if (!items.find((item) => item.value === closed)?.unsaved) return close(closed, next);
          setAsking({ value: closed, next });
          setOpen(true);
        }}
      />
      <Row label="打开更多">
        <Button variant="outline" onClick={add}>
          新开一页
        </Button>
        <Button variant="outline" onClick={() => setItems(PAGES)}>
          恢复
        </Button>
      </Row>
      <PageTabs items={LINKS} value="page-tabs" label="是链接的页签" renderLink={renderLink} />
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="不保存就关闭？"
        description="“编辑内容”里还没保存的改动会丢失。"
        confirmLabel="不保存，关闭"
        onConfirm={() => asking && close(asking.value, asking.next)}
        focusAfterConfirm={current}
      />
    </>
  );
}
