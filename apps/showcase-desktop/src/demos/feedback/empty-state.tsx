import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@ui/desktop/button";
import { EmptyState } from "@ui/desktop/empty-state";
import { Row } from "../../row";

const emptyStateCard = "w-90 rounded-ui-xl bg-ui-bg-surface ground-ui-surface";

function EmptyStateRetry() {
  const [times, setTimes] = useState(0);
  return (
    <EmptyState
      type="error"
      announce
      action={<Button onClick={() => setTimes(times + 1)}>重试</Button>}
      secondaryAction={
        times >= 2 && (
          <Button variant="ghost" onClick={() => setTimes(0)}>
            查看详情
          </Button>
        )
      }
    />
  );
}

export function EmptyStateDemo() {
  return (
    <>
      <Row label="常用的几种">
        <div className={emptyStateCard}>
          <EmptyState action={<Button icon={Plus}>新建文档</Button>} />
        </div>
        <div className={emptyStateCard}>
          <EmptyState type="no-result" action={<Button variant="secondary">清空筛选</Button>} />
        </div>
        <div className={emptyStateCard}>
          <EmptyState type="offline" action={<Button variant="secondary">重新连接</Button>} />
        </div>
        <div className={emptyStateCard}>
          <EmptyState type="forbidden" action={<Button>申请权限</Button>} />
        </div>
        <div className={emptyStateCard}>
          <EmptyState type="done" />
        </div>
      </Row>
      <Row label="重试两次后多一个按钮">
        <div className={emptyStateCard}>
          <EmptyStateRetry />
        </div>
      </Row>
      <Row label="小的，放在表格里">
        <div className={emptyStateCard}>
          <EmptyState size="sm" title="还没有内容" description="新建或拖入文件后会显示在这里" />
        </div>
      </Row>
    </>
  );
}
