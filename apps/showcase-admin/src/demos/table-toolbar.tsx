import { Columns3, LayoutGrid, List, ListFilter, Plus, RefreshCw, Rows3 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { SearchField } from "@/components/ui/search-field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TableToolbar } from "@/components/ui/table-toolbar";

const VIEWS = [
  { value: "table", label: "表格", icon: List },
  { value: "card", label: "卡片", icon: LayoutGrid },
] as const;

export function TableToolbarDemo() {
  const [text, setText] = useState("");
  const [view, setView] = useState<(typeof VIEWS)[number]["value"]>("table");
  const search = (
    <SearchField
      placeholder="搜索名称或编号"
      value={text}
      onValueChange={setText}
      className="w-60"
    />
  );
  const icons = (
    <>
      <IconButton icon={RefreshCw} label="刷新" />
      <IconButton icon={Rows3} label="行高" />
      <IconButton icon={Columns3} label="列设置" />
    </>
  );
  return (
    <>
      <TableToolbar
        actions={
          <>
            <SegmentedControl
              aria-label="看法"
              iconOnly
              options={VIEWS}
              value={view}
              onValueChange={setView}
            />
            {icons}
          </>
        }
      >
        {search}
        <Button variant="outline" icon={ListFilter}>
          筛选
        </Button>
      </TableToolbar>
      <TableToolbar
        framed
        actions={
          <>
            {icons}
            <Button variant="outline">导出</Button>
            <Button icon={Plus}>新建</Button>
          </>
        }
      >
        {search}
      </TableToolbar>
    </>
  );
}
