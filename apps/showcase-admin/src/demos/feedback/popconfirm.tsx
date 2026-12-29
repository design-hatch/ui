import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Popconfirm } from "@/components/ui/popconfirm";
import { Table } from "@/components/ui/table";
import { ActionsCell, PersonCell } from "@/components/ui/table-cells";
import { toast } from "@/components/ui/toast";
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
          description="停用后不能登录，数据会保留。"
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
          framed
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
                      <Button variant="ghost" size="sm" flush>
                        移出
                      </Button>
                    }
                    align="end"
                    title={`把${name}移出这个组？`}
                    description="移出后看不到组里的内容，账号会保留。"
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
