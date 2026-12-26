import { Ellipsis, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageHeader } from "@/components/ui/page-header";
import { Tag } from "@/components/ui/tag";
import { ViewBar } from "@/components/ui/view-bar";

const back = () => {};
const VIEWS = [
  { value: "all", label: "全部", count: 1284, locked: true },
  { value: "mine", label: "我负责的", count: 36 },
  { value: "review", label: "待处理", count: 8 },
];

export function PageHeaderDemo() {
  const [view, setView] = useState("mine");
  const [modified, setModified] = useState(true);
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        type="list"
        title="全部内容"
        actions={
          <>
            <Button variant="outline">导入</Button>
            <Button variant="outline">导出</Button>
            <Button icon={Plus}>新建</Button>
          </>
        }
      />
      <PageHeader
        type="list"
        title="全部内容"
        views={
          <ViewBar
            views={VIEWS}
            value={view}
            onValueChange={(next) => {
              setView(next);
              setModified(true);
            }}
            modified={modified}
            onReset={() => setModified(false)}
            onSave={() => setModified(false)}
            onCreate={back}
          />
        }
        actions={<Button icon={Plus}>新建</Button>}
      />
      <PageHeader
        title="系统设置"
        description="改了以后对整个组织生效。"
        actions={<Button variant="outline">查看记录</Button>}
      />
      <PageHeader
        type="detail"
        title="季度经营报表"
        onBack={back}
        status={<Tag tone="success">已启用</Tag>}
        meta={
          <>
            <span>编号 A-1024</span>
            <span>张三 创建于 2026-12-01</span>
          </>
        }
        actions={
          <>
            <IconButton variant="outline" icon={Ellipsis} label="更多" />
            <Button variant="outline">停用</Button>
            <Button>编辑</Button>
          </>
        }
      />
      <PageHeader
        type="form"
        title="编辑内容"
        onBack={back}
        saved="14:32 已自动保存"
        actions={
          <>
            <Button variant="outline">存草稿</Button>
            <Button>发布</Button>
          </>
        }
      />
    </div>
  );
}
