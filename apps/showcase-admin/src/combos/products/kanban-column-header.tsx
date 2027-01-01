import { MenuItem } from "@ui/admin/dropdown-menu";
import { toast } from "@ui/admin/toast";
import { KanbanColumnHeader } from "../../components/kanban-column-header";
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
