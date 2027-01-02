import { Settings } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/admin/button";
import { ListGroup } from "@ui/admin/list-item";
import { toast } from "@ui/admin/toast";
import { MessageRow } from "../../components/message-row";
import { Row } from "../../row";

export function MessageRowDemo() {
  const [asking, setAsking] = useState(true);
  const handle = (result: string) => {
    setAsking(false);
    toast.success(result);
  };
  return (
    <Row label="要处理的、看过的、系统发的">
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
        <MessageRow
          title="李四在“季度经营报表”中提到你"
          description="第二页的合计和附表对不上，麻烦看一下。"
          time="昨天 18:42"
          name="李四"
          onClick={() => toast.success("打开了这一条")}
        />
        <MessageRow
          title="今晚 23:00 到 24:00 系统维护"
          description="期间不能登录，没保存的内容会丢失。"
          time="12-24 09:00"
          name="系统"
          icon={Settings}
        />
      </ListGroup>
    </Row>
  );
}
