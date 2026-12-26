import { Ellipsis, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageHeader } from "@/components/ui/page-header";
import { Tag } from "@/components/ui/tag";

const back = () => {};

export function PageHeaderDemo() {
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
