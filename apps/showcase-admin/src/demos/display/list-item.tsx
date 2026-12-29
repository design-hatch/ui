import { FileText } from "lucide-react";
import { useState } from "react";
import { ListGroup, ListItem } from "@/components/ui/list-item";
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
  return (
    <>
      <Row label="点一条查看">
        <ListGroup label="待审批" className="w-80">
          {ITEMS.map(({ id, title, description, name }) => (
            <ListItem
              key={id}
              title={title}
              description={description}
              avatar={{ name }}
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
      <Row label="少写几样">
        <ListGroup label="文件" className="w-80">
          <ListItem
            title="季度经营报表"
            avatar={{ name: "文件", icon: FileText }}
            href="/component/list-item"
          />
          <ListItem title="只有标题，未读" unread time="昨天" onClick={() => {}} />
          <ListItem title="不能点" description="只用来看。" />
        </ListGroup>
      </Row>
    </>
  );
}
