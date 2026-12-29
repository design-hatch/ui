import { Columns3 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { type ColumnSetting, ColumnSettings } from "@/components/ui/column-settings";
import { IconButton } from "@/components/ui/icon-button";
import { Row } from "../../row";

const COLUMNS: readonly ColumnSetting[] = [
  { key: "name", title: "名称", visible: true, pinned: true, locked: true },
  { key: "status", title: "状态", visible: true },
  { key: "owner", title: "负责人", visible: true },
  { key: "department", title: "部门", visible: true },
  { key: "amount", title: "金额", visible: true },
  { key: "updated", title: "更新时间", visible: true },
  { key: "created", title: "创建时间", visible: false },
];

export function ColumnSettingsDemo() {
  const [columns, setColumns] = useState(COLUMNS);
  const [plain, setPlain] = useState<readonly ColumnSetting[]>(
    ["编号", "名称", "一个名称特别长、一行放不下的列"].map((title) => ({
      key: title,
      title,
      visible: true,
    })),
  );
  return (
    <>
      <Row label="点开看">
        <ColumnSettings
          align="start"
          trigger={<IconButton variant="outline" icon={Columns3} label="列设置" />}
          value={columns}
          onValueChange={setColumns}
          onReset={() => setColumns(COLUMNS)}
        />
        <ColumnSettings
          align="start"
          trigger={
            <Button variant="outline" icon={Columns3}>
              没有固定的列
            </Button>
          }
          value={plain}
          onValueChange={setPlain}
        />
      </Row>
      <Row label="现在的顺序">
        <span className="text-ui-md text-ui-text-primary">
          {columns
            .filter(({ visible }) => visible)
            .map(({ title }) => title)
            .join("、")}
        </span>
      </Row>
    </>
  );
}
