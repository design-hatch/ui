import { KanbanColumnHeader } from "@/components/ui/kanban-column-header";
import { MenuItem } from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";
import { Row } from "../../row";

export function KanbanColumnHeaderDemo() {
  return (
    <>
      <Row label="带操作">
        <KanbanColumnHeader
          title="进行中"
          tone="info"
          count={8}
          onAdd={() => toast.success("点了添加")}
          menu={
            <>
              <MenuItem onSelect={() => toast.success("点了改名")}>改名</MenuItem>
              <MenuItem onSelect={() => toast.success("点了收起")}>收起这一列</MenuItem>
            </>
          }
          className="w-70"
        />
      </Row>
      <Row label="只有数量">
        <KanbanColumnHeader title="已完成" tone="success" count={128} className="w-70" />
        <KanbanColumnHeader
          title="名字很长很长的一列，放不下时省略"
          tone="neutral"
          count={0}
          onAdd={() => toast.success("点了添加")}
          className="w-70"
        />
      </Row>
    </>
  );
}
