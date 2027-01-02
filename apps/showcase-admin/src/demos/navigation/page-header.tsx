import { Ellipsis, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/admin/button";
import { IconButton } from "@ui/admin/icon-button";
import { PageHeader } from "@ui/admin/page-header";
import { Tag } from "@ui/admin/tag";
import { ViewBar } from "../../components/view-bar";
import { BackButton } from "../../components/back-button";
import { MetaLine } from "../../components/meta-line";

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
        variant="bar"
        title="全部内容"
        actions={
          <>
            <Button variant="outline">导入</Button>
            <Button variant="outline">导出</Button>
            <Button icon={Plus}>新建</Button>
          </>
        }
      />
      <PageHeader variant="bar" title="全部内容" actions={<Button icon={Plus}>新建</Button>}>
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
      </PageHeader>
      <PageHeader
        title="系统设置"
        description="改了以后对整个组织生效。"
        actions={<Button variant="outline">查看记录</Button>}
      />
      <PageHeader
        title="季度经营报表"
        leading={<BackButton onClick={back} />}
        badge={<Tag tone="success">已启用</Tag>}
        description={
          <MetaLine>
            <span>编号 A-1024</span>
            <span>张三 创建于 2026-12-01</span>
          </MetaLine>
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
        title="编辑内容"
        leading={<BackButton onClick={back} />}
        badge={<span className="text-ui-sm text-ui-text-secondary">14:32 已自动保存</span>}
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
