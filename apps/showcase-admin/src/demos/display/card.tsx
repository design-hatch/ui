import { Ellipsis } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, MenuItem } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { toast } from "@/components/ui/toast";

const text = "text-ui-md text-ui-text-secondary";

export function CardDemo() {
  const [remind, setRemind] = useState(true);
  return (
    <div className="flex flex-wrap items-start gap-4">
      <Card className="w-90">
        <p className={text}>只有内容，四边都留 20。</p>
      </Card>
      <Card
        title="卡片标题"
        className="w-90"
        actions={
          <DropdownMenu align="end" trigger={<IconButton icon={Ellipsis} label="更多" size="sm" />}>
            <MenuItem>刷新</MenuItem>
            <MenuItem>导出</MenuItem>
          </DropdownMenu>
        }
      >
        <p className={text}>标题和操作在同一行。</p>
      </Card>
      <Card
        title="最近更新"
        description="近 7 天"
        className="w-90"
        actions={
          <Button variant="ghost" size="sm">
            查看全部
          </Button>
        }
      >
        <p className={text}>标题后面可以写一句补充说明。</p>
      </Card>
      <Card
        title="提醒方式"
        className="w-90"
        footer={
          <>
            <Button variant="outline" onClick={() => setRemind(true)}>
              取消
            </Button>
            <Button onClick={() => toast.success("已保存")}>保存</Button>
          </>
        }
      >
        <Checkbox checked={remind} onCheckedChange={setRemind}>
          每天 9:00 发到邮箱
        </Checkbox>
      </Card>
    </div>
  );
}
