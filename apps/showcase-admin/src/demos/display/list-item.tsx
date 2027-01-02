import { Bell, FileText, Settings } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/admin/button";
import { ListGroup, ListItem } from "@ui/admin/list-item";
import { toast } from "@ui/admin/toast";
import { MessageRow } from "../../components/message-row";
import { PersonRow } from "../../components/person-row";
import { Row } from "../../row";

const ITEMS = [
  { id: "a", title: "差旅报销申请", description: "合计 3,260 元，等你审批。", name: "李四" },
  {
    id: "b",
    title: "年会物料采购，标题长到一行放不下时省略",
    description: "一行说明，放最关键的信息，太长也省略。",
    name: "周八",
  },
  { id: "c", title: "新增供应商", description: "两家，合同已经上传。", name: "赵六" },
];

export function ListItemDemo() {
  const [current, setCurrent] = useState("b");
  const [unread, setUnread] = useState<readonly string[]>(["a", "c"]);
  const [asking, setAsking] = useState(true);
  const handle = (result: string) => {
    setAsking(false);
    toast.success(result);
  };
  return (
    <>
      <Row label="用 ListRow 拼，点一条查看">
        <ListGroup label="待审批" className="w-80">
          {ITEMS.map(({ id, title, description, name }) => (
            <PersonRow
              key={id}
              title={title}
              description={description}
              name={name}
              time="14:30"
              selected={id === current}
              unread={unread.includes(id)}
              onClick={() => {
                setCurrent(id);
                setUnread(unread.filter((item) => item !== id));
              }}
            />
          ))}
        </ListGroup>
      </Row>
      <Row label="简写 ListItem">
        <ListGroup label="文件" className="w-80">
          <ListItem icon={FileText} title="季度经营报表" href="/component/list-item" />
          <ListItem
            icon={Bell}
            title="提醒方式"
            description="站内和邮箱"
            trailing="昨天"
            onClick={() => {}}
          />
          <ListItem title="不能点" description="只用来看。" />
          <ListItem
            icon={Settings}
            title="禁用"
            description="没有权限。"
            disabled
            onClick={() => {}}
          />
        </ListGroup>
      </Row>
      <Row label="整行能点，里面的按钮各点各的">
        <ListGroup label="消息" className="w-93.5">
          <MessageRow
            title="张三申请加入“产品部”"
            description="申请理由：参与第四季度的项目"
            time="10 分钟前"
            name="张三"
            unread={asking}
            onClick={() => toast.success("打开了这一条")}
            actions={
              asking && (
                <>
                  <Button size="sm" onClick={() => handle("已同意")}>
                    同意
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handle("已拒绝")}>
                    拒绝
                  </Button>
                </>
              )
            }
          />
        </ListGroup>
      </Row>
    </>
  );
}
