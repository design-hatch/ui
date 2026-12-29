import { Bot } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { MessageItem, MessageList } from "@/components/ui/message-item";
import { toast } from "@/components/ui/toast";

export function MessageItemDemo() {
  const [unread, setUnread] = useState<readonly string[]>(["mention", "apply"]);
  const [handled, setHandled] = useState(false);
  const read = (id: string) => setUnread((now) => now.filter((item) => item !== id));
  const handle = (result: string) => {
    setHandled(true);
    read("apply");
    toast.success(result);
  };
  return (
    <MessageList className="w-93.5">
      <MessageItem
        title="张三申请加入“产品部”"
        description="申请理由：参与第四季度的项目"
        time="10 分钟前"
        avatar={{ name: "张三" }}
        unread={unread.includes("apply")}
        onClick={() => read("apply")}
        actions={
          !handled && (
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
      <MessageItem
        title="张三在“季度经营报表”中提到你"
        description="这里的数字和上个月对不上，看一下"
        time="10 分钟前"
        avatar={{ name: "张三" }}
        unread={unread.includes("mention")}
        onClick={() => read("mention")}
      />
      <MessageItem
        title="季度经营报表已导出"
        description="文件保留 7 天"
        time="昨天 16:20"
        avatar={{ name: "系统", icon: Bot }}
        href="/component/message-item"
      />
      <MessageItem title="不能点的消息" time="12-21" avatar={{ name: "周八" }} />
    </MessageList>
  );
}
