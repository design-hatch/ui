import { Link } from "@tanstack/react-router";
import { Ellipsis } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import {
  ActionsCell,
  DateCell,
  NameCell,
  NumberCell,
  PersonCell,
} from "@/components/ui/table-cells";
import { Row } from "../row";

export function TableCellsDemo() {
  return (
    <>
      <Row label="名称">
        <div className="w-40 text-ui-md text-ui-text-primary">
          <NameCell description="A-1024">季度经营报表</NameCell>
        </div>
        <div className="w-40 text-ui-md text-ui-text-primary">
          <NameCell
            description="点名称能跳转"
            render={<Link to="/component/$name" params={{ name: "table" }} />}
          >
            名称很长时在后面省略，停上去能看全
          </NameCell>
        </div>
      </Row>
      <Row label="人员">
        <div className="text-ui-md text-ui-text-primary">
          <PersonCell name="张三" />
        </div>
        <div className="text-ui-md text-ui-text-primary">
          <PersonCell name="李四" description="lisi@example.com" />
        </div>
      </Row>
      <Row label="数字、时间">
        <span className="text-ui-md text-ui-text-primary">
          <NumberCell>12,800.00</NumberCell>
        </span>
        <span className="text-ui-md">
          <DateCell>2026-12-23 14:30</DateCell>
        </span>
      </Row>
      <Row label="操作">
        <ActionsCell>
          <Button variant="ghost" size="sm" flush>
            编辑
          </Button>
          <Button variant="ghost" size="sm" flush>
            停用
          </Button>
          <IconButton icon={Ellipsis} label="更多操作" size="sm" />
        </ActionsCell>
      </Row>
    </>
  );
}
