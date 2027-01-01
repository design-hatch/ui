import { Link } from "@tanstack/react-router";
import { Ellipsis } from "lucide-react";
import { useState } from "react";
import { Avatar } from "@ui/admin/avatar";
import { Button } from "@ui/admin/button";
import { IconButton } from "@ui/admin/icon-button";
import { DescriptionItem, DescriptionList } from "@ui/admin/description-list";
import { ActionsCell, DateCell, EditCell, NameCell, NumberCell } from "@ui/admin/table-cells";
import { toast } from "@ui/admin/toast";
import { Row } from "../../row";

/** 过一秒才有结果 */
const later = (ok: boolean) =>
  new Promise<boolean>((done) => {
    setTimeout(() => done(ok), 1000);
  });

export function TableCellsDemo() {
  const [name, setName] = useState("季度经营报表");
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
      <Row label="名称前面放东西">
        <div className="text-ui-md text-ui-text-primary">
          <NameCell leading={<Avatar name="李四" size="sm" />} description="lisi@example.com">
            李四
          </NameCell>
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
          <Button variant="ghost" size="sm">
            编辑
          </Button>
          <Button variant="ghost" size="sm">
            停用
          </Button>
          <IconButton icon={Ellipsis} label="更多操作" size="sm" />
        </ActionsCell>
      </Row>
      <Row label="点开改">
        <div className="group/row w-40 text-ui-md text-ui-text-primary">
          <EditCell
            value={name}
            label="名称"
            onSave={async (next) => {
              await later(true);
              setName(next);
            }}
          />
        </div>
        <div className="group/row w-40 text-ui-md text-ui-text-primary">
          <EditCell
            value="存不成的"
            label="存不成的例子"
            onSave={async () => {
              await later(false);
              toast.error("保存失败，请重试");
              return false;
            }}
          />
        </div>
        <div className="w-40 text-ui-md text-ui-text-primary">
          <EditCell disabled value="不能改的" label="不能改的例子" onSave={() => {}} />
        </div>
      </Row>
      <Row label="展开的详情">
        <DescriptionList columns="auto">
          <DescriptionItem label="编号">A-1024</DescriptionItem>
          <DescriptionItem label="创建人">张三</DescriptionItem>
          <DescriptionItem label="说明">每季度第一周更新</DescriptionItem>
        </DescriptionList>
      </Row>
    </>
  );
}
