import { useRef, useState } from "react";
import { Button } from "@ui/admin/button";
import { Popconfirm } from "@ui/admin/popconfirm";
import { Table } from "@ui/admin/table";
import { ActionsCell } from "@ui/admin/table-cells";
import { toast } from "@ui/admin/toast";
import { PersonCell } from "../../components/person-cell";
import { Row } from "../../row";

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));
const MEMBERS = ["张三", "李四", "王五"];

export function PopconfirmDemo() {
  const table = useRef<HTMLTableElement>(null);
  const [members, setMembers] = useState<readonly string[]>(MEMBERS);
  return (
    <>
      <Row label="点开看">
        <Popconfirm
          trigger={<Button variant="outline">停用</Button>}
          title="停用这个账号？"
          message="停用后不能登录，数据会保留。"
          confirmLabel="停用"
          onConfirm={async () => {
            await wait();
            toast.success("已停用");
          }}
        />
        <Popconfirm
          trigger={<Button variant="outline">没成功，留着再试</Button>}
          title="停用这个账号？"
          confirmLabel="停用"
          side="right"
          align="start"
          onConfirm={async () => {
            await wait();
            toast.error("停用失败，请重试");
            return false;
          }}
        />
        <Button variant="ghost" disabled={members.length === 3} onClick={() => setMembers(MEMBERS)}>
          恢复下面的表格
        </Button>
      </Row>
      <Row label="行里，确认后这一行没了">
        <Table
          ref={table}
          label="成员"
          variant="outline"
          className="w-120"
          rowKey={(name) => name}
          rows={members}
          columns={[
            { key: "name", title: "成员", render: (name) => <PersonCell name={name} /> },
            {
              key: "actions",
              title: "操作",
              width: 120,
              render: (name) => (
                <ActionsCell>
                  <Popconfirm
                    trigger={
                      <Button variant="ghost" size="sm">
                        移出
                      </Button>
                    }
                    align="end"
                    title={`把${name}移出这个组？`}
                    message="移出后看不到组里的内容，账号会保留。"
                    confirmLabel="移出"
                    focusAfterConfirm={table}
                    onConfirm={async () => {
                      await wait();
                      setMembers((now) => now.filter((item) => item !== name));
                      toast.success(`已移出${name}`);
                    }}
                  />
                </ActionsCell>
              ),
            },
          ]}
        />
      </Row>
    </>
  );
}
